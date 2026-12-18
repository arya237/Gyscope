package http

import (
	"testing"
	"time"

	"Gyscope/internal/domain/cpu"
	"Gyscope/internal/domain/system"
)

func TestMapSnapshotCPUFields(t *testing.T) {
	physical := 6
	snapshot := system.Snapshot{
		CollectedAt: time.Unix(1700000000, 0).UTC(),
		CPU: cpu.CPU{
			Usage:                42.5,
			LogicalCores:         12,
			PhysicalCores:        &physical,
			Model:                "Intel Core i7",
			Vendor:               "Intel",
			Architecture:         "x86_64",
			LoadAverage:          cpu.LoadAverage{OneMinute: 1.1, FiveMinutes: 0.8, FifteenMinutes: 0.5},
			Temperature:          68,
			TemperatureAvailable: true,
		},
	}

	response := MapSnapshot(snapshot)
	if response.CPU.PhysicalCores == nil || *response.CPU.PhysicalCores != 6 {
		t.Fatalf("physical cores not mapped: %v", response.CPU.PhysicalCores)
	}
	if response.CPU.Model == nil || *response.CPU.Model != "Intel Core i7" {
		t.Fatalf("model not mapped: %v", response.CPU.Model)
	}
	if response.CPU.Vendor == nil || *response.CPU.Vendor != "Intel" {
		t.Fatalf("vendor not mapped: %v", response.CPU.Vendor)
	}
	if response.CPU.Architecture == nil || *response.CPU.Architecture != "x86_64" {
		t.Fatalf("architecture not mapped: %v", response.CPU.Architecture)
	}
	if !response.CPU.TemperatureAvailable || response.CPU.LoadAverage.OneMinute != 1.1 {
		t.Fatalf("cpu fields not mapped: %+v", response.CPU)
	}
}

func TestMapSnapshotUnavailableCPUFieldsBecomeNull(t *testing.T) {
	response := MapSnapshot(system.Snapshot{
		CPU: cpu.CPU{
			LogicalCores:         4,
			TemperatureAvailable: false,
		},
	})

	if response.CPU.PhysicalCores != nil {
		t.Fatalf("expected nil physical cores, got %v", *response.CPU.PhysicalCores)
	}
	if response.CPU.Model != nil || response.CPU.Vendor != nil || response.CPU.Architecture != nil {
		t.Fatalf("expected nil optional metadata, got model=%v vendor=%v architecture=%v", response.CPU.Model, response.CPU.Vendor, response.CPU.Architecture)
	}
	if response.CPU.TemperatureAvailable {
		t.Fatal("expected temperature_available=false")
	}
}
