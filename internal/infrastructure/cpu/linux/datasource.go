package linux

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"runtime"
	"strconv"
	"strings"

	applicationcpu "Gyscope/internal/application/cpu"

	"golang.org/x/sys/unix"
)

type LinuxCPUDataSource struct{}

const (
	procStatPath    = "/proc/stat"
	procLoadAvgPath = "/proc/loadavg"
	procCPUInfoPath = "/proc/cpuinfo"
	sysCPUPath      = "/sys/devices/system/cpu"
	thermalPath     = "/sys/class/thermal/thermal_zone*"
)

func NewLinuxCPUDataSource() *LinuxCPUDataSource {
	return &LinuxCPUDataSource{}
}

func (l *LinuxCPUDataSource) Read() (applicationcpu.RawCPUState, error) {
	statData, err := os.ReadFile(procStatPath)
	if err != nil {
		return applicationcpu.RawCPUState{}, fmt.Errorf("read %s: %w", procStatPath, err)
	}

	times, err := parseCPUTimes(statData)
	if err != nil {
		return applicationcpu.RawCPUState{}, fmt.Errorf("parse cpu times: %w", err)
	}

	loadAvgData, err := os.ReadFile(procLoadAvgPath)
	if err != nil {
		return applicationcpu.RawCPUState{}, fmt.Errorf("read %s: %w", procLoadAvgPath, err)
	}

	loadAverage, err := parseLoadAverage(loadAvgData)
	if err != nil {
		return applicationcpu.RawCPUState{}, fmt.Errorf("parse load average: %w", err)
	}

	info := readCPUInfo(procCPUInfoPath, sysCPUPath)
	cpuTemperature, temperatureAvailable := readCPUTemperature()

	return applicationcpu.RawCPUState{
		Times:                times,
		LogicalCores:         runtime.NumCPU(),
		PhysicalCores:        info.PhysicalCores,
		Model:                info.Model,
		Vendor:               info.Vendor,
		Architecture:         readArchitecture(),
		LoadAverage:          loadAverage,
		CPUTemp:              cpuTemperature,
		TemperatureAvailable: temperatureAvailable,
	}, nil
}

func parseCPUTimes(data []byte) (applicationcpu.CPUTimes, error) {
	scanner := bufio.NewScanner(strings.NewReader(string(data)))

	for scanner.Scan() {
		fields := strings.Fields(scanner.Text())

		if len(fields) == 0 || fields[0] != "cpu" {
			continue
		}

		if len(fields) < 8 {
			return applicationcpu.CPUTimes{}, fmt.Errorf("invalid cpu stats: not enough fields")
		}

		values := make([]uint64, 8)

		for i := range values {
			value, err := strconv.ParseUint(fields[i+1], 10, 64)
			if err != nil {
				return applicationcpu.CPUTimes{}, fmt.Errorf("invalid cpu stat %q: %w", fields[i+1], err)
			}

			values[i] = value
		}

		return applicationcpu.CPUTimes{
			User:    values[0] + values[1], // user + nice
			System:  values[2],
			Idle:    values[3],
			IOWait:  values[4],
			IRQ:     values[5],
			SoftIRQ: values[6],
			Steal:   values[7],
		}, nil
	}

	if err := scanner.Err(); err != nil {
		return applicationcpu.CPUTimes{}, fmt.Errorf("reading cpu stats: %w", err)
	}

	return applicationcpu.CPUTimes{}, fmt.Errorf("cpu stats not found")
}

func parseLoadAverage(data []byte) (applicationcpu.RawLoadAverage, error) {
	scanner := bufio.NewScanner(strings.NewReader(string(data)))

	for scanner.Scan() {
		fields := strings.Fields(scanner.Text())

		if len(fields) == 0 || len(fields) < 3 {
			return applicationcpu.RawLoadAverage{}, fmt.Errorf("invalid load average: not enough fields")
		}

		values := make([]float64, 3)

		for i := range values {
			value, err := strconv.ParseFloat(fields[i], 64)

			if err != nil {
				return applicationcpu.RawLoadAverage{}, fmt.Errorf("invalid load average value %q: %w", fields[i], err)
			}

			values[i] = value
		}

		return applicationcpu.RawLoadAverage{
			OneMinute:      values[0],
			FiveMinutes:    values[1],
			FifteenMinutes: values[2],
		}, nil
	}

	if err := scanner.Err(); err != nil {
		return applicationcpu.RawLoadAverage{}, fmt.Errorf("reading load average: %w", err)
	}

	return applicationcpu.RawLoadAverage{}, fmt.Errorf("load average not found")
}

type parsedCPUInfo struct {
	Model         string
	Vendor        string
	PhysicalCores *int
}

func readCPUInfo(procPath, sysPath string) parsedCPUInfo {
	info := parsedCPUInfo{}

	if data, err := os.ReadFile(procPath); err == nil {
		info = parseCPUInfo(data)
	}

	if info.PhysicalCores == nil && sysPath != "" {
		info.PhysicalCores = readTopologyPhysicalCores(sysPath)
	}

	return info
}

// parseCPUInfo extracts presentation metadata and physical core count from
// the Linux /proc/cpuinfo format. Physical cores are only counted from unique
// (physical id, core id) pairs; they are never inferred from logical cores.
func parseCPUInfo(data []byte) parsedCPUInfo {
	var info parsedCPUInfo

	var modelName, hardwareModel, processorModel, cpuModel string
	var vendorID, cpuImplementer string

	physicalCoreIDs := make(map[string]struct{})
	coreIDs := make(map[string]struct{})
	blockFields := make(map[string]string)

	flushBlock := func() {
		if len(blockFields) == 0 {
			return
		}

		if modelName == "" {
			modelName = strings.TrimSpace(blockFields["model name"])
		}
		if hardwareModel == "" {
			hardwareModel = strings.TrimSpace(blockFields["Hardware"])
		}
		if processorModel == "" {
			processorModel = strings.TrimSpace(blockFields["Processor"])
		}
		if cpuModel == "" {
			cpuModel = strings.TrimSpace(blockFields["cpu model"])
		}
		if vendorID == "" {
			vendorID = strings.TrimSpace(blockFields["vendor_id"])
		}
		if cpuImplementer == "" {
			cpuImplementer = strings.TrimSpace(blockFields["CPU implementer"])
		}

		physicalID := strings.TrimSpace(blockFields["physical id"])
		coreID := strings.TrimSpace(blockFields["core id"])
		if physicalID != "" && coreID != "" {
			physicalCoreIDs[physicalID+"\x00"+coreID] = struct{}{}
		} else if coreID != "" {
			coreIDs[coreID] = struct{}{}
		}

		blockFields = make(map[string]string)
	}

	scanner := bufio.NewScanner(strings.NewReader(string(data)))
	for scanner.Scan() {
		line := scanner.Text()
		if strings.TrimSpace(line) == "" {
			flushBlock()
			continue
		}

		key, value, found := strings.Cut(line, ":")
		if !found {
			continue
		}

		key = strings.TrimSpace(key)
		value = strings.TrimSpace(value)

		// Guard against fixtures without blank lines between processor blocks.
		if key == "processor" && len(blockFields) > 0 {
			flushBlock()
		}

		blockFields[key] = value
	}
	flushBlock()

	switch {
	case modelName != "":
		info.Model = modelName
	case hardwareModel != "":
		info.Model = hardwareModel
	case cpuModel != "":
		info.Model = cpuModel
	case processorModel != "":
		info.Model = processorModel
	}

	rawVendor := vendorID
	if rawVendor == "" {
		rawVendor = cpuImplementer
	}
	info.Vendor = normalizeCPUVendor(rawVendor)

	if len(physicalCoreIDs) > 0 {
		count := len(physicalCoreIDs)
		info.PhysicalCores = &count
	} else if len(coreIDs) > 0 {
		count := len(coreIDs)
		info.PhysicalCores = &count
	}

	return info
}

func normalizeCPUVendor(raw string) string {
	trimmed := strings.TrimSpace(raw)
	switch trimmed {
	case "GenuineIntel":
		return "Intel"
	case "AuthenticAMD":
		return "AMD"
	case "HygonGenuine":
		return "Hygon"
	case "CentaurHauls":
		return "Centaur"
	case "SiS SiS SiS":
		return "SiS"
	case "VIA VIA VIA":
		return "VIA"
	}

	if name, ok := armImplementerVendors[strings.ToLower(trimmed)]; ok {
		return name
	}

	return trimmed
}

var armImplementerVendors = map[string]string{
	"0x41": "ARM",
	"0x42": "Broadcom",
	"0x43": "Cavium",
	"0x44": "DEC",
	"0x46": "Fujitsu",
	"0x48": "HiSilicon",
	"0x49": "Intel",
	"0x4e": "NVIDIA",
	"0x50": "APM",
	"0x51": "Qualcomm",
	"0x53": "Samsung",
	"0x56": "Marvell",
	"0x61": "Apple",
	"0x69": "Intel",
	"0xc0": "Ampere",
}

func readTopologyPhysicalCores(sysCPUPath string) *int {
	cpuDirs, err := filepath.Glob(filepath.Join(sysCPUPath, "cpu[0-9]*"))
	if err != nil || len(cpuDirs) == 0 {
		return nil
	}

	pairs := make(map[string]struct{})

	for _, dir := range cpuDirs {
		packageID, packageErr := readTrimmedFile(filepath.Join(dir, "topology", "physical_package_id"))
		coreID, coreErr := readTrimmedFile(filepath.Join(dir, "topology", "core_id"))
		if packageErr != nil || coreErr != nil || packageID == "" || coreID == "" {
			continue
		}

		pairs[packageID+"\x00"+coreID] = struct{}{}
	}

	if len(pairs) == 0 {
		return nil
	}

	count := len(pairs)
	return &count
}

func readTrimmedFile(path string) (string, error) {
	content, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	return strings.TrimSpace(string(content)), nil
}

func readArchitecture() string {
	var uts unix.Utsname
	if err := unix.Uname(&uts); err != nil {
		return runtime.GOARCH
	}

	arch := strings.TrimSpace(unix.ByteSliceToString(uts.Machine[:]))
	if arch == "" {
		return runtime.GOARCH
	}

	return arch
}

func readCPUTemperature() (float64, bool) {
	return readCPUTemperatureAt(thermalPath)
}

// readCPUTemperatureAt reads the first recognized CPU thermal zone. A missing
// or unreadable sensor is reported as unavailable instead of failing the whole
// CPU collection (usage and load average remain valid without a sensor).
func readCPUTemperatureAt(pattern string) (float64, bool) {
	zones, err := filepath.Glob(pattern)
	if err != nil {
		return 0, false
	}

	for _, zone := range zones {
		typeContent, err := os.ReadFile(filepath.Join(zone, "type"))
		if err != nil {
			continue
		}

		zoneType := strings.TrimSpace(string(typeContent))
		if !isCPUThermalZone(zoneType) {
			continue
		}

		tempContent, err := os.ReadFile(filepath.Join(zone, "temp"))
		if err != nil {
			continue
		}

		temp, err := strconv.ParseInt(strings.TrimSpace(string(tempContent)), 10, 64)
		if err != nil {
			continue
		}

		return float64(temp) / 1000, true
	}

	return 0, false
}

func isCPUThermalZone(zoneType string) bool {
	switch zoneType {
	case "x86_pkg_temp", "cpu-thermal", "cpu_thermal":
		return true
	default:
		return false
	}
}
