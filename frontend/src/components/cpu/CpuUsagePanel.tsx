import { Activity } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CpuPerformanceHistoryPoint } from "@/types/monitoring";

import { CpuGauge } from "./CpuGauge";
import { CpuStatRows } from "./CpuStatRows";
import { MiniSparkline } from "./MiniSparkline";
import { formatCpuPercent, getUsageTone } from "./cpuTone";

interface CpuUsagePanelProps {
  /** Latest usage percentage from the live snapshot. */
  usage: number;
  /** Range-filtered CPU performance history samples. */
  points: readonly CpuPerformanceHistoryPoint[];
  className?: string;
}

function usageSummary(values: number[]) {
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
 * CPU Usage summary card: semicircular gauge, rolling sparkline, and real
 * Average/Min/Max stats from the same client-side history window.
 */
export function CpuUsagePanel({
  usage,
  points,
  className,
}: CpuUsagePanelProps) {
  const tone = getUsageTone(usage);
  const usageValues = points
    .map((point) => point.usage)
    .filter((value) => Number.isFinite(value));
  const summary = usageSummary(usageValues);
  const gaugeText = formatCpuPercent(usage);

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
            CPU Usage
          </h2>
          <Activity
            className="size-[17px] transition-colors duration-300"
            style={{ color: tone.color }}
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </div>

        <div className="mt-3 flex flex-1 items-center gap-2 sm:gap-3">
          <div className="cpu-gauge-column shrink-0">
            <CpuGauge
              value={usage}
              color={tone.color}
              valueText={gaugeText}
              valueClassName={tone.valueClass}
              label="Current Usage"
              ariaLabel={`Current CPU usage ${gaugeText}`}
            />
          </div>

          <div className="min-w-0 flex-1 border-white/[0.07] sm:border-l sm:pl-3">
            <div className="h-[46px] w-full">
              {usageValues.length > 0 ? (
                <MiniSparkline
                  data={usageValues}
                  color={tone.color}
                  ariaLabel={`CPU usage trend for the selected range. Average ${summary ? formatCpuPercent(summary.average) : "unavailable"}.`}
                />
              ) : null}
            </div>
            <div className="mt-2">
              <CpuStatRows
                average={summary ? formatCpuPercent(summary.average) : "—"}
                min={summary ? formatCpuPercent(summary.min) : "—"}
                max={summary ? formatCpuPercent(summary.max) : "—"}
              />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
