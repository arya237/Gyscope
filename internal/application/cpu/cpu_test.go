package cpu

import (
	"testing"

	"Gyscope/internal/domain/cpu"
)

type fakeCPUDataSource struct {
	states []RawCPUState
	index  int
}

func (f *fakeCPUDataSource) Read() (RawCPUState, error) {
	state := f.states[f.index]
	if f.index < len(f.states)-1 {
		f.index++
	}
	return state, nil
}

func TestCpuUseCaseMapsMetadataAndAvailability(t *testing.T) {
	physical := 4
	source := &fakeCPUDataSource{
		states: []RawCPUState{
			{
				Times:                CPUTimes{User: 100, Idle: 100},
				LogicalCores:         8,
				PhysicalCores:        &physical,
				Model:                "Test CPU",
				Vendor:               "Test Vendor",
				Architecture:         "x86_64",
				LoadAverage:          RawLoadAverage{OneMinute: 1.5, FiveMinutes: 1.2, FifteenMinutes: 0.9},
				CPUTemp:              65,
				TemperatureAvailable: true,
			},
			{
				Times:                CPUTimes{User: 200, System: 20, Idle: 180},
				LogicalCores:         8,
				PhysicalCores:        &physical,
				Model:                "Test CPU",
				Vendor:               "Test Vendor",
				Architecture:         "x86_64",
				LoadAverage:          RawLoadAverage{OneMinute: 1.7, FiveMinutes: 1.3, FifteenMinutes: 1.0},
				CPUTemp:              70,
				TemperatureAvailable: true,
			},
		},
	}

	useCase := NewCpuUseCase(source)

	first, err := useCase.GetState()
	if err != nil {
		t.Fatalf("first GetState: %v", err)
	}
	if first.Usage != 0 {
		t.Fatalf("first sample usage should be 0, got %v", first.Usage)
	}
	if first.Model != "Test CPU" || first.Vendor != "Test Vendor" || first.Architecture != "x86_64" {
		t.Fatalf("metadata was not mapped: %+v", first)
	}
	if first.PhysicalCores == nil || *first.PhysicalCores != 4 {
		t.Fatalf("physical cores not mapped: %v", first.PhysicalCores)
	}
	if !first.TemperatureAvailable || first.Temperature != 65 {
		t.Fatalf("temperature availability not mapped: %+v", first)
	}

	second, err := useCase.GetState()
	if err != nil {
		t.Fatalf("second GetState: %v", err)
	}
	// Deltas: user 100, system 20, idle 80 => 120 busy / 200 total = 60%.
	if second.Usage != 60 {
		t.Fatalf("expected 60%% usage, got %v", second.Usage)
	}
	if second.LoadAverage.OneMinute != 1.7 {
		t.Fatalf("load average not mapped: %+v", second.LoadAverage)
	}
}

func TestCpuUseCaseUnavailableMetadata(t *testing.T) {
	source := &fakeCPUDataSource{
		states: []RawCPUState{
			{
				Times:                CPUTimes{User: 10, Idle: 20},
				LogicalCores:         2,
				LoadAverage:          RawLoadAverage{},
				CPUTemp:              0,
				TemperatureAvailable: false,
			},
		},
	}

	state, err := NewCpuUseCase(source).GetState()
	if err != nil {
		t.Fatalf("GetState: %v", err)
	}
	if state.PhysicalCores != nil || state.Model != "" || state.Vendor != "" || state.Architecture != "" {
		t.Fatalf("expected unavailable metadata, got %+v", state)
	}
	if state.TemperatureAvailable {
		t.Fatal("expected unavailable temperature flag")
	}
}

func TestCpuUseCaseCounterResetProducesZero(t *testing.T) {
	previous := CPUTimes{User: 200, System: 30, Idle: 500}
	current := CPUTimes{User: 10, System: 2, Idle: 50}
	if usage := calculateUsage(previous, current); usage != 0 {
		t.Fatalf("expected zero usage on counter reset, got %v", usage)
	}

	var zero cpu.CPU
	if zero.Usage != 0 {
		t.Fatal("unused import guard")
	}
}
