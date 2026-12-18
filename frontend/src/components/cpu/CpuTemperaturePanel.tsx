import { Thermometer } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CpuPerformanceHistoryPoint } from "@/types/monitoring";

import { CpuGauge } from "./CpuGauge";
import { CpuStatRows } from "./CpuStatRows";
import { MiniSparkline } from "./MiniSparkline";
import {
  formatCpuTemperature,
  getTemperatureTone,
  unavailableTone,
} from "./cpuTone";

interface CpuTemperaturePanelProps {
  /** Latest temperature in °C. Only shown when temperatureAvailable is true. */
  temperature: number;
  temperatureAvailable: boolean;
  /** Range-filtered CPU performance history samples. */
  points: readonly CpuPerformanceHistoryPoint[];
  className?: string;
}

function temperatureSummary(values: number[]) {
  if (values.length === 0) return null;
  let sum = 0;
  let min = Number.POSITIVE_INFINITY;
  let max = Number.NEGATIVE_INFINITY;
  for (const value of values) {
    sum += value;
    min = Math.min(min, value);
    max = Math.max(max, value);
  }
  return { average: sum / values.length, min, max };
}

/**
 * CPU Temperature summary card with the same gauge geometry as CPU Usage.
 * When the backend reports no readable sensor, the card renders an explicit
 * unavailable state and never plots a fabricated 0°C sample.
 */
export function CpuTemperaturePanel({
  temperature,
  temperatureAvailable,
  points,
  className,
}: CpuTemperaturePanelProps) {
  const available =
    temperatureAvailable &&
    typeof temperature === "number" &&
    Number.isFinite(temperature);
  const tone = available ? getTemperatureTone(temperature) : unavailableTone;
  const gaugeText = available ? formatCpuTemperature(temperature) : "—";
  const label = available ? "Current Temp" : "Unavailable";

  const temperatureValues = points
    .map((point) => point.temperature)
    .filter((value): value is number => typeof value === "number" && Number.isFinite(value));
  const summary = available ? temperatureSummary(temperatureValues) : null;

  return (
    <Card
      className={cn(
        "cpu-summary-card relative h-full overflow-hidden p-5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px opacity-80"
        style={{
          background: `linear-gradient(90deg, transparent, ${tone.color}80, transparent)`,
        }}
      />

      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink-50">
            Temperature
          </h2>
          <Thermometer
            className="size-[17px] transition-colors duration-300"
            style={{ color: tone.color }}
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </div>

        <div className="mt-3 flex flex-1 items-center gap-2 sm:gap-3">
          <div className="cpu-gauge-column shrink-0">
            <CpuGauge
              value={available ? temperature : null}
              color={tone.color}
              valueText={gaugeText}
              valueClassName={tone.valueClass}
              label={label}
              ariaLabel={
                available
                  ? `Current CPU temperature ${formatCpuTemperature(temperature)}`
                  : "CPU temperature unavailable"
              }
            />
          </div>

          <div className="min-w-0 flex-1 border-white/[0.07] sm:border-l sm:pl-3">
            {available ? (
              <>
                <div className="h-[46px] w-full">
                  {temperatureValues.length > 0 ? (
                    <MiniSparkline
                      data={temperatureValues}
                      color={tone.color}
                      ariaLabel={`CPU temperature trend for the selected range. Average ${summary ? formatCpuTemperature(summary.average) : "unavailable"}.`}
                    />
                  ) : null}
                </div>
                <div className="mt-2">
                  <CpuStatRows
                    average={
                      summary ? formatCpuTemperature(summary.average) : "—"
                    }
                    min={summary ? formatCpuTemperature(summary.min) : "—"}
                    max={summary ? formatCpuTemperature(summary.max) : "—"}
                  />
                </div>
              </>
            ) : (
              <div className="flex h-full flex-col justify-center gap-2">
                <div className="flex h-[46px] items-center justify-center rounded-[10px] border border-dashed border-white/[0.08] bg-white/[0.015] px-2">
                  <p className="text-center text-[10.5px] leading-tight text-ink-500">
                    No temperature sensor data
                  </p>
                </div>
                <CpuStatRows average="—" min="—" max="—" />
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
