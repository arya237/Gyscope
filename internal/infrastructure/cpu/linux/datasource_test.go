package linux

import (
	"os"
	"path/filepath"
	"testing"
)

func writeFixtureFile(t *testing.T, path, content string) {
	t.Helper()
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		t.Fatalf("mkdir %s: %v", path, err)
	}
	if err := os.WriteFile(path, []byte(content), 0o644); err != nil {
		t.Fatalf("write %s: %v", path, err)
	}
}

func TestParseCPUInfoX86MetadataAndPhysicalCores(t *testing.T) {
	fixture := `processor	: 0
vendor_id	: GenuineIntel
model name	: 12th Gen Intel(R) Core(TM) i7-12700K
physical id	: 0
core id		: 0

processor	: 1
vendor_id	: GenuineIntel
model name	: 12th Gen Intel(R) Core(TM) i7-12700K
physical id	: 0
core id		: 1

processor	: 2
vendor_id	: GenuineIntel
model name	: 12th Gen Intel(R) Core(TM) i7-12700K
physical id	: 0
core id		: 0

processor	: 3
vendor_id	: GenuineIntel
model name	: 12th Gen Intel(R) Core(TM) i7-12700K
physical id	: 0
core id		: 1
`

	info := parseCPUInfo([]byte(fixture))

	if info.Model != "12th Gen Intel(R) Core(TM) i7-12700K" {
		t.Errorf("unexpected model: %q", info.Model)
	}
	if info.Vendor != "Intel" {
		t.Errorf("expected normalized vendor Intel, got %q", info.Vendor)
	}
	if info.PhysicalCores == nil || *info.PhysicalCores != 2 {
		t.Fatalf("expected 2 unique physical cores, got %v", info.PhysicalCores)
	}
}

func TestParseCPUInfoMultipleSockets(t *testing.T) {
	fixture := `processor	: 0
vendor_id	: AuthenticAMD
model name	: AMD EPYC 7763 64-Core Processor
physical id	: 0
core id		: 0

processor	: 1
vendor_id	: AuthenticAMD
model name	: AMD EPYC 7763 64-Core Processor
physical id	: 1
core id		: 0
`
	info := parseCPUInfo([]byte(fixture))

	if info.Vendor != "AMD" {
		t.Errorf("expected AMD, got %q", info.Vendor)
	}
	if info.PhysicalCores == nil || *info.PhysicalCores != 2 {
		t.Fatalf("expected 2 physical cores across sockets, got %v", info.PhysicalCores)
	}
}

func TestParseCPUInfoARMFields(t *testing.T) {
	fixture := `processor	: 0
BogoMIPS	: 108.00
CPU implementer	: 0x41
CPU architecture: 8
CPU part	: 0xd08
CPU revision	: 3

Hardware	: Raspberry Pi 4 Model B Rev 1.4
Revision	: c03114
Serial		: 1000000012345678

processor	: 1
CPU implementer	: 0x41
CPU architecture: 8
CPU part	: 0xd08
CPU revision	: 3
`
	info := parseCPUInfo([]byte(fixture))

	if info.Model != "Raspberry Pi 4 Model B Rev 1.4" {
		t.Errorf("unexpected ARM model: %q", info.Model)
	}
	if info.Vendor != "ARM" {
		t.Errorf("expected ARM vendor, got %q", info.Vendor)
	}
	if info.PhysicalCores != nil {
		t.Errorf("expected unavailable physical cores, got %v", *info.PhysicalCores)
	}
}

func TestParseCPUInfoDoesNotInferPhysicalCores(t *testing.T) {
	fixture := `processor	: 0
model name	: Virtual CPU
processor	: 1
model name	: Virtual CPU
`
	info := parseCPUInfo([]byte(fixture))

	if info.PhysicalCores != nil {
		t.Fatalf("physical cores must stay unavailable without topology ids, got %d", *info.PhysicalCores)
	}
}

func TestReadTopologyPhysicalCores(t *testing.T) {
	root := t.TempDir()

	for cpu, topology := range map[string]struct {
		pkg  string
		core string
	}{
		"cpu0": {"0", "0"},
		"cpu1": {"0", "0"},
		"cpu2": {"0", "1"},
		"cpu3": {"1", "0"},
	} {
		base := filepath.Join(root, cpu, "topology")
		writeFixtureFile(t, filepath.Join(base, "physical_package_id"), topology.pkg+"\n")
		writeFixtureFile(t, filepath.Join(base, "core_id"), topology.core+"\n")
	}

	count := readTopologyPhysicalCores(root)
	if count == nil || *count != 3 {
		t.Fatalf("expected 3 unique package/core pairs, got %v", count)
	}
}

func TestReadTopologyPhysicalCoresUnavailable(t *testing.T) {
	if count := readTopologyPhysicalCores(t.TempDir()); count != nil {
		t.Fatalf("expected nil when no cpu topology exists, got %d", *count)
	}
}

func TestReadCPUTemperatureAt(t *testing.T) {
	root := t.TempDir()

	writeFixtureFile(t, filepath.Join(root, "thermal_zone0", "type"), "acpitz\n")
	writeFixtureFile(t, filepath.Join(root, "thermal_zone0", "temp"), "40000\n")
	writeFixtureFile(t, filepath.Join(root, "thermal_zone1", "type"), "x86_pkg_temp\n")
	writeFixtureFile(t, filepath.Join(root, "thermal_zone1", "temp"), "72500\n")

	temp, available := readCPUTemperatureAt(filepath.Join(root, "thermal_zone*"))
	if !available {
		t.Fatal("expected recognized thermal zone to be available")
	}
	if temp != 72.5 {
		t.Fatalf("expected 72.5°C, got %v", temp)
	}
}

func TestReadCPUTemperatureUnavailable(t *testing.T) {
	root := t.TempDir()

	writeFixtureFile(t, filepath.Join(root, "thermal_zone0", "type"), "acpitz\n")
	writeFixtureFile(t, filepath.Join(root, "thermal_zone0", "temp"), "40000\n")
	writeFixtureFile(t, filepath.Join(root, "thermal_zone1", "type"), "x86_pkg_temp\n")

	temp, available := readCPUTemperatureAt(filepath.Join(root, "thermal_zone*"))
	if available || temp != 0 {
		t.Fatalf("expected unavailable temperature, got %.2f available=%v", temp, available)
	}
}

func TestParseCPUTimesAndLoadAverage(t *testing.T) {
	stat := []byte("cpu  100 20 30 400 50 6 7 8 0 0\ncpu0 1 2 3 4 5 6 7 8\n")
	times, err := parseCPUTimes(stat)
	if err != nil {
		t.Fatalf("parse cpu times: %v", err)
	}
	if times.User != 120 || times.System != 30 || times.Idle != 400 || times.IOWait != 50 || times.SoftIRQ != 7 || times.Steal != 8 {
		t.Fatalf("unexpected parsed times: %+v", times)
	}

	load, err := parseLoadAverage([]byte("2.45 1.82 1.31 3/540 12345\n"))
	if err != nil {
		t.Fatalf("parse load average: %v", err)
	}
	if load.OneMinute != 2.45 || load.FiveMinutes != 1.82 || load.FifteenMinutes != 1.31 {
		t.Fatalf("unexpected load average: %+v", load)
	}
}
