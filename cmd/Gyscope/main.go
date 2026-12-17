package main

import (
	"Gyscope/frontend"

	applicationcpu "Gyscope/internal/application/cpu"
	applicationdisk "Gyscope/internal/application/disk"
	applicationgpu "Gyscope/internal/application/gpu"
	applicationmemory "Gyscope/internal/application/memory"
	applicationmonitor "Gyscope/internal/application/monitor"
	applicationnetwork "Gyscope/internal/application/network"
	applicationprocess "Gyscope/internal/application/process"
	"context"
	"errors"
	"net/http"
	"time"

	"Gyscope/internal/delivery/tui"
	deliveryhttp "Gyscope/internal/delivery/http"
	"fmt"

	Linuxcpu "Gyscope/internal/infrastructure/cpu/linux"
	Linuxdisk "Gyscope/internal/infrastructure/disk/linux"
	Linuxgpu "Gyscope/internal/infrastructure/gpu/linux"
	Linuxmemory "Gyscope/internal/infrastructure/memory/linux"
	Linuxnetwork "Gyscope/internal/infrastructure/network/linux"
	Linuxprocess "Gyscope/internal/infrastructure/process/linux"

	tea "charm.land/bubbletea/v2"
)

func main() {

	fmt.Print("\033[2J\033[H")

	cpuDataSource := Linuxcpu.NewLinuxCPUDataSource()
	memoryDataSource := Linuxmemory.NewLinuxMemoryDataSoruce()
	diskDatasource := Linuxdisk.NewLinuxDiskDataSource()
	processDatasource := Linuxprocess.NewLinuxProcessDataSource()
	gpuDatasource := Linuxgpu.NewLinuxGPUDataSource()
	networkDatasource := Linuxnetwork.NewLinuxNetworkDatasource()

	cpuUsecase := applicationcpu.NewCpuUseCase(cpuDataSource)
	memoryUsecase := applicationmemory.NewMemoryUseCase(memoryDataSource)
	diskUsecase := applicationdisk.NewDiskUseCase(diskDatasource)
	processUsecase := applicationprocess.NewProcessUseCase(processDatasource)
	gpuUsecase := applicationgpu.NewGPUUsecase(gpuDatasource)
	networkUsecase := applicationnetwork.NewNetworkUseCase(networkDatasource)

	collector := applicationmonitor.NewCollector(
		applicationmonitor.Readers{
			CPU:     cpuUsecase,
			GPU:     gpuUsecase,
			Memory:  memoryUsecase,
			Process: processUsecase,
			Network: networkUsecase,
			Disk:    diskUsecase,
		},
		time.Second,
	)

	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()

	go collector.Run(ctx)

	for collector.Snapshot().CollectedAt.IsZero() {
		time.Sleep(10 * time.Millisecond)
	}

	frontendFS, err := frontend.DistFS()
	if err != nil {
		fmt.Printf("Warning: embedded frontend unavailable: %v\n", err)
	}

	server := deliveryhttp.NewServer("127.0.0.1:8000", collector, frontendFS)

	serverErrors := make(chan error, 1)

	webURL, listenErr := server.Listen()

	if listenErr == nil{
		go func() {
			err := server.Serve()
	
			if err != nil && !errors.Is(err, http.ErrServerClosed) {
				serverErrors <- err
			}
		}()
	}

	model := tui.NewModel(collector, webURL)
	program := tea.NewProgram(model)

	if _, err := program.Run(); err != nil {
		panic(err)
	}
	
	if listenErr == nil {
		shutdownCtx, shutdownCancel := context.WithTimeout(
			context.Background(),
			5*time.Second,
		)
		defer shutdownCancel()

		if err := server.Shutdown(shutdownCtx); err != nil {
			fmt.Printf("HTTP Server shutdown error: %v\n", err)
		}
	}

	select {
	case err := <-serverErrors:
		fmt.Printf("HTTP Server error: %v\n", err)

	default:
	}

}
