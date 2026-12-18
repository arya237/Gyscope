package http

import (
	"strings"

	"Gyscope/internal/domain/system"
)

func MapSnapshot(snapshot system.Snapshot) SystemResponse {
	response := SystemResponse{
		CollectedAt: snapshot.CollectedAt,

		CPU: CPUResponse{
			Usage:                snapshot.CPU.Usage,
			LogicalCores:         snapshot.CPU.LogicalCores,
			PhysicalCores:        copyIntPointer(snapshot.CPU.PhysicalCores),
			Model:                optionalString(snapshot.CPU.Model),
			Vendor:               optionalString(snapshot.CPU.Vendor),
			Architecture:         optionalString(snapshot.CPU.Architecture),
			Temperature:          snapshot.CPU.Temperature,
			TemperatureAvailable: snapshot.CPU.TemperatureAvailable,
			LoadAverage: LoadAverageResponse{
				OneMinute:      snapshot.CPU.LoadAverage.OneMinute,
				FiveMinutes:    snapshot.CPU.LoadAverage.FiveMinutes,
				FifteenMinutes: snapshot.CPU.LoadAverage.FifteenMinutes,
			},
		},

		Memory: MemoryResponse{
			Total:     snapshot.Memory.Total,
			Used:      snapshot.Memory.Used,
			Available: snapshot.Memory.Available,
			Usage:     snapshot.Memory.Usage,
		},

		Disk: DiskResponse{
			Total: snapshot.Disk.Total,
			Used:  snapshot.Disk.Used,
			Free:  snapshot.Disk.Free,
			Usage: snapshot.Disk.Usage,
		},

		Network: NetworkResponse{
			DownloadSpeed: snapshot.Network.DownloadSpeed,
			UploadSpeed:   snapshot.Network.UploadSpeed,
			DownloadTotal: snapshot.Network.DownloadTotal,
			UploadTotal:   snapshot.Network.UploadTotal,
		},

		GPUs:      make([]GPUResponse, 0, len(snapshot.GPUs)),
		Processes: make([]ProcessResponse, 0, len(snapshot.Processes)),
	}

	for _, gpu := range snapshot.GPUs {
		response.GPUs = append(response.GPUs, GPUResponse{
			Name:                 gpu.Name,
			Usage:                gpu.Usage,
			MemoryUsed:           gpu.MemoryUsed,
			MemoryTotal:          gpu.MemoryTotal,
			Temperature:          gpu.Temperature,
			MemoryAvailable:      gpu.MemoryAvailable,
			TemperatureAvailable: gpu.TemperatureAvailable,
		})
	}

	for _, process := range snapshot.Processes {
		response.Processes = append(response.Processes, ProcessResponse{
			PID:         process.PID,
			Name:        process.Name,
			CPUUsage:    process.CPUUsage,
			Memory:      process.Memory,
			MemoryUsage: process.MemoryUsage,
		})
	}

	return response
}

func optionalString(value string) *string {
	trimmed := strings.TrimSpace(value)
	if trimmed == "" {
		return nil
	}
	copied := trimmed
	return &copied
}

func copyIntPointer(value *int) *int {
	if value == nil {
		return nil
	}
	copied := *value
	return &copied
}
