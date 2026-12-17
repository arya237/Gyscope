import { ArrowDown, ArrowUp } from "lucide-react";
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

import {
  bytesPerSecondToMbps,
  formatBitrate,
  formatBytes,
  formatClock,
} from "@/lib/format";
import type { NetworkHistoryPoint, NetworkMetrics } from "@/types/monitoring";

import { ChartPanel } from "./ChartPanel";
import { SeriesRow } from "./ChartReadout";
import { ChartTooltip } from "./ChartTooltip";
import {
  chartColors,
  chartMargins,
  chartTick,
  type ChartSeriesColor,
} from "./chartTheme";

interface NetworkTrafficChartProps {
  data: NetworkHistoryPoint[];
  network: NetworkMetrics;
  className?: string;
}

interface NetworkChartDatum {
  timestamp: number;
  /** Megabits per second. */
  download: number;
  /** Megabits per second. */
  upload: number;
}

const DOWN_COLOR: ChartSeriesColor = "cyan";
const UP_COLOR: ChartSeriesColor = "violet";

function formatMbps(value: number): string {
  return `${value.toFixed(1)} Mbps`;
}

function NetworkTooltipContent({
  active,
  payload,
}: TooltipContentProps) {
  if (!active || !payload || payload.length === 0) return null;
  const datum = payload[0]?.payload as NetworkChartDatum | undefined;
  if (!datum) return null;

  return (
    <ChartTooltip
      label={formatClock(datum.timestamp)}
      rows={[
        {
          key: "download",
          label: "Download",
          value: formatMbps(datum.download),
          color: chartColors[DOWN_COLOR],
        },
        {
          key: "upload",
          label: "Upload",
          value: formatMbps(datum.upload),
          color: chartColors[UP_COLOR],
        },
      ]}
    />
  );
}

export function NetworkTrafficChart({
  data,
  network,
  className,
}: NetworkTrafficChartProps) {
  const points = useMemo<NetworkChartDatum[]>(
    () =>
      data.map(({ timestamp, downloadSpeed, uploadSpeed }) => ({
        timestamp,
        download: bytesPerSecondToMbps(downloadSpeed),
        upload: bytesPerSecondToMbps(uploadSpeed),
      })),
    [data],
  );

  // Explicit "nice" axis: multiples of 20 with 4 even intervals, so labels are
  // always clean integers (e.g. 0 / 15 / 30 / 45 / 60) and never jitter.
  const { axisMax, ticks } = useMemo(() => {
    let peak = 0;
    for (const point of points) {
      peak = Math.max(peak, point.download, point.upload);
    }
    const max = Math.max(20, Math.ceil((peak * 1.15) / 20) * 20);
    return {
      axisMax: max,
      ticks: [0, 0.25, 0.5, 0.75, 1].map((fraction) => fraction * max),
    };
  }, [points]);

  return (
    <ChartPanel
      title="Network Traffic"
      description="Mbps · last 60 seconds"
      accent="dual"
      className={className}
      headerRight={
        <div className="flex w-[172px] flex-col gap-1.5">
          <SeriesRow
            color={DOWN_COLOR}
            label="Download"
            value={formatBitrate(network.downloadSpeed)}
          />
          <SeriesRow
            color={UP_COLOR}
            label="Upload"
            value={formatBitrate(network.uploadSpeed)}
          />
        </div>
      }
      footerLeft={<span>Session totals</span>}
      footerRight={
        <span className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <ArrowDown
              className="size-3 text-brand-cyan"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <span className="metric text-ink-200">
              {formatBytes(network.downloadTotal, 1)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1">
            <ArrowUp
              className="size-3 text-brand-violet"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <span className="metric text-ink-200">
              {formatBytes(network.uploadTotal, 1)}
            </span>
          </span>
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
            aria-label={`Network throughput over the last 60 seconds. Download ${formatBitrate(network.downloadSpeed)}, upload ${formatBitrate(network.uploadSpeed)}.`}
          >
            <defs>
              <linearGradient
                id="gyscope-network-download-fill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={chartColors.cyan}
                  stopOpacity={0.17}
                />
                <stop
                  offset="60%"
                  stopColor={chartColors.cyan}
                  stopOpacity={0.04}
                />
                <stop
                  offset="100%"
                  stopColor={chartColors.cyan}
                  stopOpacity={0}
                />
              </linearGradient>
              <linearGradient
                id="gyscope-network-upload-fill"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="0%"
                  stopColor={chartColors.violet}
                  stopOpacity={0.14}
                />
                <stop
                  offset="60%"
                  stopColor={chartColors.violet}
                  stopOpacity={0.04}
                />
                <stop
                  offset="100%"
                  stopColor={chartColors.violet}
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
              tickFormatter={(value: number) => `${Math.round(value)}`}
              tick={chartTick}
              tickLine={false}
              axisLine={false}
              width={34}
              tickMargin={4}
            />
            <Tooltip
              cursor={{
                stroke: chartColors.cursor,
                strokeWidth: 1,
                strokeDasharray: "3 3",
              }}
              content={NetworkTooltipContent}
            />
            <Area
              type="monotone"
              dataKey="upload"
              className="chart-line-glow-violet"
              stroke={chartColors.violet}
              strokeWidth={1.6}
              fill="url(#gyscope-network-upload-fill)"
              fillOpacity={1}
              dot={false}
              activeDot={{
                r: 3.5,
                fill: chartColors.violet,
                stroke: chartColors.dotStroke,
                strokeWidth: 2,
              }}
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="download"
              className="chart-line-glow-cyan"
              stroke={chartColors.cyan}
              strokeWidth={1.75}
              fill="url(#gyscope-network-download-fill)"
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
