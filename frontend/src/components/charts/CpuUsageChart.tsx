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

import { formatClock, formatPercent } from "@/lib/format";
import type { CpuHistoryPoint } from "@/types/monitoring";

import { ChartPanel } from "./ChartPanel";
import { Readout } from "./ChartReadout";
import { ChartTooltip } from "./ChartTooltip";
import {
  chartColors,
  chartMargins,
  chartTick,
  type ChartSeriesColor,
} from "./chartTheme";

interface CpuUsageChartProps {
  data: CpuHistoryPoint[];
  /** Latest usage from the snapshot (matches the final history point). */
  currentUsage: number;
  className?: string;
}

interface CpuChartDatum {
  timestamp: number;
  usage: number;
}

const CYAN: ChartSeriesColor = "cyan";

function CpuTooltipContent({ active, payload }: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as CpuChartDatum | undefined;
  if (!datum) return null;

  return (
    <ChartTooltip
      label={formatClock(datum.timestamp)}
      rows={[
        {
          key: "usage",
          label: "CPU usage",
          value: formatPercent(datum.usage),
          color: chartColors[CYAN],
        },
      ]}
    />
  );
}

export function CpuUsageChart({
  data,
  currentUsage,
  className,
}: CpuUsageChartProps) {
  const points = useMemo<CpuChartDatum[]>(
    () => data.map(({ timestamp, usage }) => ({ timestamp, usage })),
    [data],
  );

  const { average, peak } = useMemo(() => {
    if (points.length === 0) return { average: 0, peak: 0 };
    let total = 0;
    let max = 0;
    for (const point of points) {
      total += point.usage;
      max = Math.max(max, point.usage);
    }
    return { average: total / points.length, peak: max };
  }, [points]);

  return (
    <ChartPanel
      title="CPU Usage"
      description="All logical cores · last 60 seconds"
      accent="cyan"
      className={className}
      headerRight={
        <Readout
          color={CYAN}
          label="Current"
          value={formatPercent(currentUsage)}
        />
      }
      footerLeft={
        <span>
          Average{" "}
          <span className="metric text-ink-200">{formatPercent(average)}</span>
        </span>
      }
      footerRight={
        <span>
          Peak <span className="metric text-ink-200">{formatPercent(peak)}</span>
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
            aria-label={`CPU usage over the last 60 seconds. Current ${formatPercent(currentUsage)}, average ${formatPercent(average)}, peak ${formatPercent(peak)}.`}
          >
            <defs>
              <linearGradient id="gyscope-cpu-fill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor={chartColors.cyan}
                  stopOpacity={0.2}
                />
                <stop
                  offset="55%"
                  stopColor={chartColors.cyan}
                  stopOpacity={0.055}
                />
                <stop
                  offset="100%"
                  stopColor={chartColors.cyan}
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
              minTickGap={52}
              tickMargin={10}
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
                stroke: chartColors.cursor,
                strokeWidth: 1,
                strokeDasharray: "3 3",
              }}
              content={CpuTooltipContent}
            />
            <Area
              type="monotone"
              dataKey="usage"
              className="chart-line-glow-cyan"
              stroke={chartColors.cyan}
              strokeWidth={1.9}
              fill="url(#gyscope-cpu-fill)"
              fillOpacity={1}
              dot={false}
              activeDot={{
                r: 3.5,
                fill: chartColors.cyan,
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
