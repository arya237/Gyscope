import { useMemo } from "react";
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

import { formatBytes, formatClock } from "@/lib/format";
import type { MemoryHistoryPoint, MemoryMetrics } from "@/types/monitoring";

import { ChartPanel } from "./ChartPanel";
import { Readout } from "./ChartReadout";
import { ChartTooltip } from "./ChartTooltip";
import {
  chartColors,
  chartMargins,
  chartTick,
  type ChartSeriesColor,
} from "./chartTheme";

const GIB = 1024 ** 3;

interface MemoryUsageChartProps {
  data: MemoryHistoryPoint[];
  memory: MemoryMetrics;
  className?: string;
}

interface MemoryChartDatum {
  timestamp: number;
  usedGiB: number;
  totalGiB: number;
}

const INDIGO: ChartSeriesColor = "indigo";

function formatGiB(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)} GB`;
}

function MemoryTooltipContent({
  active,
  payload,
}: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as MemoryChartDatum | undefined;
  if (!datum) return null;

  return (
    <ChartTooltip
      label={formatClock(datum.timestamp)}
      rows={[
        {
          key: "used",
          label: "In use",
          value: formatGiB(datum.usedGiB),
          color: chartColors[INDIGO],
        },
        {
          key: "free",
          label: "Available",
          value: formatGiB(Math.max(0, datum.totalGiB - datum.usedGiB)),
          color: chartColors.muted,
        },
      ]}
    />
  );
}

export function MemoryUsageChart({
  data,
  memory,
  className,
}: MemoryUsageChartProps) {
  const points = useMemo<MemoryChartDatum[]>(
    () =>
      data.map(({ timestamp, used, total }) => ({
        timestamp,
        usedGiB: used / GIB,
        totalGiB: total / GIB,
      })),
    [data],
  );

  const { peak, axisMax } = useMemo(() => {
    if (points.length === 0) {
      return { peak: 0, axisMax: Math.ceil(memory.total / GIB) };
    }
    let maxUsed = 0;
    let maxTotal = 0;
    for (const point of points) {
      maxUsed = Math.max(maxUsed, point.usedGiB);
      maxTotal = Math.max(maxTotal, point.totalGiB);
    }
    return { peak: maxUsed, axisMax: Math.ceil(maxTotal) };
  }, [points, memory.total]);

  const ticks = useMemo(
    () => [0, 0.25, 0.5, 0.75, 1].map((fraction) => fraction * axisMax),
    [axisMax],
  );

  const peakLabel = formatBytes(peak * GIB, 1);

  return (
    <ChartPanel
      title="Memory Usage"
      description="Physical RAM in use · last 60 seconds"
      accent="blue"
      className={className}
      headerRight={
        <Readout
          color={INDIGO}
          label="In use"
          value={formatBytes(memory.used, 1)}
          hint={`of ${formatBytes(memory.total, 0)}`}
        />
      }
      footerLeft={
        <span>
          Available{" "}
          <span className="metric text-ink-200">
            {formatBytes(memory.available, 1)}
          </span>
        </span>
      }
      footerRight={
        <span>
          Peak <span className="metric text-ink-200">{peakLabel}</span>
        </span>
      }
      bodyClassName="px-1.5 pb-1 pt-4"
    >
      <div className="chart-canvas">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={points}
            margin={chartMargins}
            role="img"
            aria-label={`Memory usage over the last 60 seconds. ${formatBytes(memory.used, 1)} of ${formatBytes(memory.total, 0)} in use, ${formatBytes(memory.available, 1)} available.`}
          >
            <defs>
              <linearGradient
                id="gyscope-memory-fill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={chartColors.indigo}
                  stopOpacity={0.2}
                />
                <stop
                  offset="55%"
                  stopColor={chartColors.indigo}
                  stopOpacity={0.055}
                />
                <stop
                  offset="100%"
                  stopColor={chartColors.indigo}
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke={chartColors.grid}
              strokeDasharray="2 6"
            />
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={["dataMin", "dataMax"]}
              tickFormatter={(value: number) => formatClock(value)}
              tick={chartTick}
              tickLine={false}
              axisLine={false}
              minTickGap={44}
              tickMargin={10}
            />
            <YAxis
              domain={[0, axisMax]}
              ticks={ticks}
              tickFormatter={(value: number) => `${Number(value.toFixed(1))} GB`}
              tick={chartTick}
              tickLine={false}
              axisLine={false}
              width={48}
              tickMargin={4}
            />
            <Tooltip
              cursor={{
                stroke: chartColors.cursor,
                strokeWidth: 1,
                strokeDasharray: "3 3",
              }}
              content={MemoryTooltipContent}
            />
            <Area
              type="monotone"
              dataKey="usedGiB"
              className="chart-line-glow-indigo"
              stroke={chartColors.indigo}
              strokeWidth={1.8}
              fill="url(#gyscope-memory-fill)"
              fillOpacity={1}
              dot={false}
              activeDot={{
                r: 3.5,
                fill: chartColors.indigo,
                stroke: chartColors.dotStroke,
                strokeWidth: 2,
              }}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartPanel>
  );
}
