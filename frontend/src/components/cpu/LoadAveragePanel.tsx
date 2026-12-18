import { BarChart3 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type {
  CpuPerformanceHistoryPoint,
  LoadAverage,
} from "@/types/monitoring";

import { MiniSparkline } from "./MiniSparkline";

interface LoadAveragePanelProps {
  loadAverage: LoadAverage;
  /** Range-filtered CPU performance history samples. */
  points: readonly CpuPerformanceHistoryPoint[];
  className?: string;
}

const LOAD_COLOR = "#a78bfa";

type LoadKey = keyof LoadAverage;

const LOAD_COLUMNS: ReadonlyArray<{
  key: LoadKey;
  label: string;
  seriesLabel: string;
}> = [
  { key: "oneMinute", label: "1 min", seriesLabel: "1-minute" },
  { key: "fiveMinutes", label: "5 min", seriesLabel: "5-minute" },
  { key: "fifteenMinutes", label: "15 min", seriesLabel: "15-minute" },
];

function formatLoad(value: number): string {
  return Number.isFinite(value) ? value.toFixed(2) : "—";
}

/**
 * Load average panel: three equal columns with the live backend values and
 * purple mini sparklines built from real rolling history. Values remain raw
 * load averages (never converted to or presented as CPU usage percentages).
 */
export function LoadAveragePanel({
  loadAverage,
  points,
  className,
}: LoadAveragePanelProps) {
  return (
    <Card
      className={cn(
        "cpu-summary-card cpu-load-card relative h-full overflow-hidden p-5",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-violet/70 to-transparent opacity-80"
      />

      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink-50">
            Load Average
          </h2>
          <BarChart3
            className="size-[17px] text-brand-violet"
            strokeWidth={1.9}
            aria-hidden="true"
          />
        </div>

        <div className="mt-3 grid flex-1 grid-cols-3 items-center">
          {LOAD_COLUMNS.map((column, index) => {
            const value = loadAverage[column.key];
            const series = points.map((point) => point.loadAverage[column.key]);
            const formatted = formatLoad(value);

            return (
              <div
                key={column.key}
                className={cn(
                  "flex min-w-0 flex-col items-center px-1.5 sm:px-3",
                  index > 0 && "border-l border-white/[0.08]",
                )}
              >
                <span className="metric text-[21px] font-semibold leading-none tracking-[-0.02em] text-ink-50 sm:text-[23px]">
                  {formatted}
                </span>
                <span className="mt-1.5 text-[11px] leading-none text-ink-400 sm:text-[11.5px]">
                  {column.label}
                </span>
                <div className="mt-3 h-[40px] w-full max-w-[132px]">
                  <MiniSparkline
                    data={series}
                    color={LOAD_COLOR}
                    ariaLabel={`${column.seriesLabel} load average trend. Current ${formatted}.`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Card>
  );
}
