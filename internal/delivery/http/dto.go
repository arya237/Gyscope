package http

import (
	"time"
)

type SystemResponse struct {
	CollectedAt time.Time         `json:"collected_at"`
	CPU         CPUResponse       `json:"cpu"`
	Memory      MemoryResponse    `json:"memory"`
	Disk        DiskResponse      `json:"disk"`
	GPUs        []GPUResponse     `json:"gpus"`
	Processes   []ProcessResponse `json:"processes"`
	Network     NetworkResponse   `json:"network"`
}

type CPUResponse struct {
	Usage                float64             `json:"usage"`
	LogicalCores         int                 `json:"logical_cores"`
	PhysicalCores        *int                `json:"physical_cores"`
	Model                *string             `json:"model"`
	Vendor               *string             `json:"vendor"`
	Architecture         *string             `json:"architecture"`
	LoadAverage          LoadAverageResponse `json:"load_average"`
	Temperature          float64             `json:"temperature"`
	TemperatureAvailable bool                `json:"temperature_available"`
}

type LoadAverageResponse struct {
	OneMinute      float64 `json:"one_minute"`
	FiveMinutes    float64 `json:"five_minutes"`
	FifteenMinutes float64 `json:"fifteen_minutes"`
}

type MemoryResponse struct {
	Total     uint64  `json:"total"`
	Used      uint64  `json:"used"`
	Available uint64  `json:"available"`
	Usage     float64 `json:"usage"`
}

type DiskResponse struct {
	Total uint64  `json:"total"`
	Used  uint64  `json:"used"`
	Free  uint64  `json:"free"`
	Usage float64 `json:"usage"`
}

type GPUResponse struct {
	Name                 string  `json:"name"`
	Usage                float64 `json:"usage"`
	MemoryUsed           uint64  `json:"memory_used"`
	MemoryTotal          uint64  `json:"memory_total"`
	Temperature          float64 `json:"temperature"`
	MemoryAvailable      bool    `json:"memory_available"`
	TemperatureAvailable bool    `json:"temperature_available"`
}

type ProcessResponse struct {
	PID         int     `json:"pid"`
	Name        string  `json:"name"`
	CPUUsage    float64 `json:"cpu_usage"`
	Memory      uint64  `json:"memory"`
	MemoryUsage float64 `json:"memory_usage"`
}

type NetworkResponse struct {
	DownloadSpeed uint64 `json:"download_speed"`
	UploadSpeed   uint64 `json:"upload_speed"`
	DownloadTotal uint64 `json:"download_total"`
	UploadTotal   uint64 `json:"upload_total"`
}
