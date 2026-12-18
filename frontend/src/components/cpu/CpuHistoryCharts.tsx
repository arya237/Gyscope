import { useId, useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { TooltipContentProps } from "recharts";
import { Activity, Thermometer } from "lucide-react";

import { Card } from "@/components/ui/card";
import {
  CPU_TIME_RANGE_OPTIONS,
  type CpuTimeRange,
} from "@/hooks/useSystemHistory";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { CpuPerformanceHistoryPoint } from "@/types/monitoring";

import {
  chartColors,
  chartTick,
} from "@/components/charts/chartTheme";
import { formatCpuPercent, formatCpuTemperature } from "./cpuTone";

const CHART_MARGINS = { top: 10, right: 14, left: 0, bottom: 0 } as const;
const GRID_COLOR = "rgb(255 255 255 / 0.055)";
const USAGE_COLOR = chartColors.cyan;
const TEMPERATURE_COLOR = "#fb923c";

interface RangeSelectorProps {
  value: CpuTimeRange;
  onChange: (range: CpuTimeRange) => void;
  ariaLabel: string;
}

function RangeSelector({ value, onChange, ariaLabel }: RangeSelectorProps) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="glass-control inline-flex shrink-0 items-center gap-0.5 rounded-full p-1"
    >
      {CPU_TIME_RANGE_OPTIONS.map((option) => {
        const active = option === value;
        return (
          <button
            key={option}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option)}
            className={cn(
              "cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium leading-none outline-none transition-[color,background-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-brand-cyan/60",
              active
                ? "bg-brand-cyan/[0.18] text-ink-50 ring-1 ring-brand-cyan/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_16px_-6px_rgba(34,211,238,0.9)]"
                : "text-ink-400 hover:bg-white/[0.05] hover:text-ink-100",
            )}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

interface ChartTooltipCardProps {
  label: string;
  value: string;
  color: string;
}

function ChartTooltipCard({ label, value, color }: ChartTooltipCardProps) {
  return (
    <div className="glass-tooltip cpu-tooltip min-w-[108px] px-3 py-2">
      <div className="flex items-center gap-1.5">
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full"
          style={{
            backgroundColor: color,
            boxShadow: `0 0 8px ${color}`,
          }}
        />
        <span className="metric text-[13px] font-semibold leading-none text-ink-50">
          {value}
        </span>
      </div>
      <p className="metric mt-1 text-[10px] leading-none text-ink-400">
        {label}
      </p>
    </div>
  );
}

interface UsageDatum {
  timestamp: number;
  usage: number;
}

function UsageTooltipContent({ active, payload }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as UsageDatum | undefined;
  if (!datum) return null;

  return (
    <ChartTooltipCard
      label={formatClock(datum.timestamp)}
      value={formatCpuPercent(datum.usage)}
      color={USAGE_COLOR}
    />
  );
}

interface TemperatureDatum {
  timestamp: number;
  temperature: number | null;
}

function TemperatureTooltipContent({ active, payload }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as TemperatureDatum | undefined;
  if (
    !datum ||
    typeof datum.temperature !== "number" ||
    !Number.isFinite(datum.temperature)
  ) {
    return null;
  }

  return (
    <ChartTooltipCard
      label={formatClock(datum.timestamp)}
      value={formatCpuTemperature(datum.temperature)}
      color={TEMPERATURE_COLOR}
    />
  );
}

function buildXDomain(data: ReadonlyArray<{ timestamp: number }>): [number, number] {
  if (data.length > 1) {
    return [data[0].timestamp, data[data.length - 1].timestamp];
  }
  if (data.length === 1) {
    return [data[0].timestamp - 15_000, data[0].timestamp + 15_000];
  }
  return [0, 60_000];
}

interface CpuHistoryChartProps {
  data: readonly CpuPerformanceHistoryPoint[];
  range: CpuTimeRange;
  onRangeChange: (range: CpuTimeRange) => void;
  className?: string;
}

/**
 * CPU Usage History chart: cyan smooth area over the selected 1m / 5m / 15m
 * rolling window, with dark grid, crosshair tooltip, and highlighted point.
 */
export function CpuUsageHistoryPanel({
  data,
  range,
  onRangeChange,
  className,
}: CpuHistoryChartProps) {
  const gradientId = `cpu-usage-fill-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const points = useMemo<UsageDatum[]>(
    () =>
      data.map((point) => ({
        timestamp: point.timestamp,
        usage: point.usage,
      })),
    [data],
  );
  const xDomain = useMemo(() => buildXDomain(points), [points]);
  const hasData = points.length > 0;
  const singlePoint = points.length === 1;

  return (
    <Card className={cn("cpu-chart-card h-full min-w-0 overflow-hidden", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-brand-cyan/60 to-transparent opacity-80"
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-5 pt-5">
        <div className="flex min-w-0 items-center gap-2">
          <Activity
            className="size-4 shrink-0 text-brand-cyan"
            strokeWidth={2}
            aria-hidden="true"
          />
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink-50">
            CPU Usage History
          </h2>
        </div>
        <RangeSelector
          value={range}
          onChange={onRangeChange}
          ariaLabel="CPU usage history range"
        />
      </div>

      <div className="px-1.5 pb-3 pt-4">
        <div className="cpu-chart-canvas">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={points}
                margin={CHART_MARGINS}
                role="img"
                aria-label={`CPU usage history for the selected ${range} range, ${points.length} samples.`}
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={USAGE_COLOR} stopOpacity={0.3} />
                    <stop offset="55%" stopColor={USAGE_COLOR} stopOpacity={0.09} />
                    <stop offset="100%" stopColor={USAGE_COLOR} stopOpacity={0} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical
                  horizontal
                  stroke={GRID_COLOR}
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="timestamp"
                  type="number"
                  scale="time"
                  domain={xDomain}
                  tickFormatter={(value: number) => formatClock(value)}
                  tick={chartTick}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={64}
                  tickMargin={8}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickFormatter={(value: number) => `${value}%`}
                  tick={chartTick}
                  tickLine={false}
                  axisLine={false}
                  width={42}
                  tickMargin={4}
                />
                <Tooltip
                  cursor={{
                    stroke: "rgb(255 255 255 / 0.34)",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  wrapperStyle={{ outline: "none", zIndex: 12 }}
                  content={UsageTooltipContent}
                />
                <Area
                  type="monotone"
                  dataKey="usage"
                  className="chart-line-glow-cyan"
                  stroke={USAGE_COLOR}
                  strokeWidth={2.3}
                  fill={`url(#${gradientId})`}
                  fillOpacity={1}
                  dot={
                    singlePoint
                      ? {
                          r: 3.5,
                          fill: USAGE_COLOR,
                          stroke: chartColors.dotStroke,
                          strokeWidth: 2,
                        }
                      : false
                  }
                  activeDot={{
                    r: 4,
                    fill: USAGE_COLOR,
                    stroke: chartColors.dotStroke,
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-white/[0.07] bg-white/[0.012] px-4 text-center">
              <Activity
                className="size-5 text-ink-500"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <p className="text-[12.5px] font-medium text-ink-300">
                Collecting CPU usage samples
              </p>
              <p className="max-w-[280px] text-[11.5px] leading-relaxed text-ink-500">
                History builds from live one-second snapshots; no points are
                fabricated before data arrives.
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

interface CpuTemperatureHistoryPanelProps extends CpuHistoryChartProps {
  temperatureAvailable: boolean;
}

/**
 * CPU Temperature History chart. Temperature-unavailable samples are stored
 * as null and rendered as explicit empty states, never as zero-degree points.
 */
export function CpuTemperatureHistoryPanel({
  data,
  range,
  onRangeChange,
  temperatureAvailable,
  className,
}: CpuTemperatureHistoryPanelProps) {
  const gradientId = `cpu-temp-fill-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const points = useMemo<TemperatureDatum[]>(
    () =>
      data.map((point) => ({
        timestamp: point.timestamp,
        temperature:
          point.temperature !== null && Number.isFinite(point.temperature)
            ? point.temperature
            : null,
      })),
    [data],
  );

  const finiteTemperatures = useMemo(
    () =>
      points
        .map((point) => point.temperature)
        .filter(
          (value): value is number =>
            typeof value === "number" && Number.isFinite(value),
        ),
    [points],
  );

  const xDomain = useMemo(() => buildXDomain(points), [points]);
  const hasData = points.length > 0 && finiteTemperatures.length > 0;

  const { yMin, yMax, ticks } = useMemo(() => {
    if (finiteTemperatures.length === 0) {
      return { yMin: 25, yMax: 100, ticks: [25, 50, 75, 100] };
    }
    const minValue = Math.min(...finiteTemperatures);
    const maxValue = Math.max(...finiteTemperatures);
    const min = Math.min(25, Math.floor(minValue / 5) * 5);
    const max = Math.max(100, Math.ceil(maxValue / 10) * 10);
    const step = (max - min) / 3;
    return {
      yMin: min,
      yMax: max,
      ticks: [0, 1, 2, 3].map((index) => Math.round(min + step * index)),
    };
  }, [finiteTemperatures]);

  const singlePoint = hasData && finiteTemperatures.length === 1;

  return (
    <Card className={cn("cpu-chart-card h-full min-w-0 overflow-hidden", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#fb923c]/65 to-transparent opacity-80"
      />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-5 pt-5">
        <div className="flex min-w-0 items-center gap-2">
          <Thermometer
            className="size-4 shrink-0 text-[#fb923c]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink-50">
            CPU Temperature
          </h2>
        </div>
        <RangeSelector
          value={range}
          onChange={onRangeChange}
          ariaLabel="CPU temperature history range"
        />
      </div>

      <div className="px-1.5 pb-3 pt-4">
        <div className="cpu-chart-canvas">
          {hasData ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={points}
                margin={CHART_MARGINS}
                role="img"
                aria-label={`CPU temperature history for the selected ${range} range, ${finiteTemperatures.length} readings.`}
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="0%"
                      stopColor={TEMPERATURE_COLOR}
                      stopOpacity={0.32}
                    />
                    <stop
                      offset="55%"
                      stopColor={TEMPERATURE_COLOR}
                      stopOpacity={0.1}
                    />
                    <stop
                      offset="100%"
                      stopColor={TEMPERATURE_COLOR}
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  vertical
                  horizontal
                  stroke={GRID_COLOR}
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="timestamp"
                  type="number"
                  scale="time"
                  domain={xDomain}
                  tickFormatter={(value: number) => formatClock(value)}
                  tick={chartTick}
                  tickLine={false}
                  axisLine={false}
                  minTickGap={64}
                  tickMargin={8}
                />
                <YAxis
                  domain={[yMin, yMax]}
                  ticks={ticks}
                  tickFormatter={(value: number) => `${value}°C`}
                  tick={chartTick}
                  tickLine={false}
                  axisLine={false}
                  width={46}
                  tickMargin={4}
                />
                <Tooltip
                  cursor={{
                    stroke: "rgb(255 255 255 / 0.34)",
                    strokeWidth: 1,
                    strokeDasharray: "4 4",
                  }}
                  wrapperStyle={{ outline: "none", zIndex: 12 }}
                  content={TemperatureTooltipContent}
                />
                <Area
                  type="monotone"
                  dataKey="temperature"
                  className="chart-line-glow-amber"
                  stroke={TEMPERATURE_COLOR}
                  strokeWidth={2.3}
                  fill={`url(#${gradientId})`}
                  fillOpacity={1}
                  connectNulls={false}
                  dot={
                    singlePoint
                      ? {
                          r: 3.5,
                          fill: TEMPERATURE_COLOR,
                          stroke: chartColors.dotStroke,
                          strokeWidth: 2,
                        }
                      : false
                  }
                  activeDot={{
                    r: 4,
                    fill: TEMPERATURE_COLOR,
                    stroke: chartColors.dotStroke,
                    strokeWidth: 2,
                  }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-1.5 rounded-[10px] border border-dashed border-white/[0.07] bg-white/[0.012] px-4 text-center">
              <Thermometer
                className="size-5 text-ink-500"
                strokeWidth={1.7}
                aria-hidden="true"
              />
              <p className="text-[12.5px] font-medium text-ink-300">
                {temperatureAvailable
                  ? "Collecting CPU temperature samples"
                  : "Temperature unavailable"}
              </p>
              <p className="max-w-[300px] text-[11.5px] leading-relaxed text-ink-500">
                {temperatureAvailable
                  ? "History builds from live one-second snapshots; no points are fabricated before data arrives."
                  : "No readable CPU thermal sensor was reported by the local API. No temperature values are charted."}
              </p>
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
