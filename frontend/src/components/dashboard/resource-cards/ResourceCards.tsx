import { Cpu, Gpu, HardDrive, MemoryStick, Thermometer } from "lucide-react";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatBytes, formatPercent } from "@/lib/format";
import type { SystemSnapshot } from "@/types/monitoring";

import {
  ResourceCard,
  ResourceMetaChip,
} from "./ResourceCard";

interface ResourceCardsProps {
  snapshot: SystemSnapshot;
}

/**
 * Four summary cards (CPU, Memory, GPU, Disk) driven entirely by the latest
 * telemetry snapshot. Units and availability flags follow the backend DTOs.
 */
export function ResourceCards({ snapshot }: ResourceCardsProps) {
  const { cpu, memory, disk, gpus } = snapshot;
  const gpu = gpus[0];
  const extraGpuCount = gpus.length - 1;
  const load = cpu.loadAverage;
  const gpuSubtitle =
    gpus.length > 1
      ? `Primary of ${gpus.length} GPUs`
      : "Graphics processor";

  return (
    <section
      aria-label="Resource summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5"
    >
      <ResourceCard
        icon={Cpu}
        accent="cyan"
        title="CPU"
        subtitle={`${cpu.logicalCores} logical cores`}
        value={cpu.usage.toFixed(1)}
        unit="%"
        context={
          <>
            Load avg{" "}
            <span className="metric text-ink-300">
              {load.oneMinute.toFixed(2)}
            </span>{" "}
            ·{" "}
            <span className="metric text-ink-300">
              {load.fiveMinutes.toFixed(2)}
            </span>{" "}
            ·{" "}
            <span className="metric text-ink-300">
              {load.fifteenMinutes.toFixed(2)}
            </span>
          </>
        }
        usage={cpu.usage}
        meterLabel={`CPU usage ${formatPercent(cpu.usage)}`}
        meta={
          cpu.temperature > 0 ? (
            <ResourceMetaChip icon={Thermometer}>
              {Math.round(cpu.temperature)}°C
            </ResourceMetaChip>
          ) : undefined
        }
      />

      <ResourceCard
        icon={MemoryStick}
        accent="blue"
        title="Memory"
        subtitle="Physical memory"
        value={memory.usage.toFixed(1)}
        unit="%"
        context={
          <>
            <span className="metric text-ink-300">
              {formatBytes(memory.used, 1)}
            </span>{" "}
            of{" "}
            <span className="metric text-ink-300">
              {formatBytes(memory.total, 0)}
            </span>{" "}
            used
          </>
        }
        usage={memory.usage}
        meterLabel={`Memory usage ${formatPercent(memory.usage)}`}
        meta={
          <ResourceMetaChip>
            {formatBytes(memory.available, 1)} free
          </ResourceMetaChip>
        }
      />

      {gpu ? (
        <ResourceCard
          icon={Gpu}
          accent="indigo"
          title="GPU"
          subtitle={gpuSubtitle}
          value={gpu.usage.toFixed(1)}
          unit="%"
          context={
            extraGpuCount > 0 ? (
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    tabIndex={0}
                    title={gpu.name}
                    className="block cursor-default truncate rounded-sm font-medium text-ink-200 outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60"
                  >
                    {gpu.name}
                  </span>
                </TooltipTrigger>
                <TooltipContent
                  side="bottom"
                  align="start"
                  className="max-w-[320px]"
                >
                  <p className="font-medium text-ink-100">
                    Detected GPUs · all {gpus.length}
                  </p>
                  <div className="mt-1.5 space-y-2">
                    {gpus.map((item, index) => (
                      <div key={`${item.name}-${index}`}>
                        <p className="text-ink-200">
                          {item.name}
                          {index === 0 ? " · primary" : ""}
                        </p>
                        <p className="metric mt-0.5 text-[11px] text-ink-400">
                          {formatPercent(item.usage)} util ·{" "}
                          {item.memoryAvailable
                            ? `${formatBytes(item.memoryUsed, 1)} / ${formatBytes(item.memoryTotal, 0)} VRAM`
                            : "VRAM unavailable"}{" "}
                          ·{" "}
                          {item.temperatureAvailable
                            ? `${Math.round(item.temperature)}°C`
                            : "temperature unavailable"}
                        </p>
                      </div>
                    ))}
                  </div>
                </TooltipContent>
              </Tooltip>
            ) : (
              <span
                className="block truncate font-medium text-ink-200"
                title={gpu.name}
              >
                {gpu.name}
              </span>
            )
          }
          detail={
            gpu.memoryAvailable ? (
              <>
                VRAM{" "}
                <span className="metric text-ink-400">
                  {formatBytes(gpu.memoryUsed, 1)}
                </span>{" "}
                of{" "}
                <span className="metric text-ink-400">
                  {formatBytes(gpu.memoryTotal, 0)}
                </span>
              </>
            ) : (
              "VRAM telemetry unavailable"
            )
          }
          usage={gpu.usage}
          meterLabel={`GPU utilization ${formatPercent(gpu.usage)}`}
          meta={
            gpu.temperatureAvailable ? (
              <ResourceMetaChip icon={Thermometer}>
                {Math.round(gpu.temperature)}°C
              </ResourceMetaChip>
            ) : undefined
          }
        />
      ) : (
        <ResourceCard
          icon={Gpu}
          accent="indigo"
          title="GPU"
          subtitle="No compatible device"
          value="—"
          unit=""
          context="No GPU telemetry detected"
          usage={0}
          meterLabel="GPU utilization unavailable"
          meta={<ResourceMetaChip>N/A</ResourceMetaChip>}
        />
      )}

      <ResourceCard
        icon={HardDrive}
        accent="violet"
        title="Disk"
        subtitle="Root filesystem"
        value={disk.usage.toFixed(1)}
        unit="%"
        context={
          <>
            <span className="metric text-ink-300">
              {formatBytes(disk.used, 0)}
            </span>{" "}
            of{" "}
            <span className="metric text-ink-300">
              {formatBytes(disk.total, 0)}
            </span>{" "}
            used
          </>
        }
        usage={disk.usage}
        meterLabel={`Disk usage ${formatPercent(disk.usage)}`}
        meta={
          <ResourceMetaChip>{formatBytes(disk.free, 0)} free</ResourceMetaChip>
        }
      />
    </section>
  );
}
