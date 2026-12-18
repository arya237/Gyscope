import { useMemo, useState } from "react";
import { Clock3 } from "lucide-react";

import { CpuInfoPanel } from "@/components/cpu/CpuInfoPanel";
import {
  CpuTemperatureHistoryPanel,
  CpuUsageHistoryPanel,
} from "@/components/cpu/CpuHistoryCharts";
import { CpuPageSkeleton } from "@/components/cpu/CpuPageSkeleton";
import { CpuTemperaturePanel } from "@/components/cpu/CpuTemperaturePanel";
import { CpuUsagePanel } from "@/components/cpu/CpuUsagePanel";
import { LoadAveragePanel } from "@/components/cpu/LoadAveragePanel";
import {
  CPU_TIME_RANGE_MS,
  getCpuRangePoints,
  type CpuTimeRange,
} from "@/hooks/useSystemHistory";
import { formatClock } from "@/lib/format";
import type {
  SystemSnapshot,
  TelemetryConnection,
  TelemetryHistory,
} from "@/types/monitoring";

interface CpuPageProps {
  snapshot: SystemSnapshot | null;
  history: TelemetryHistory;
  connection: TelemetryConnection;
}

/**
 * CPU Performance page: three summary cards (usage gauge, temperature gauge,
 * load average), two range-switchable history charts, and the metadata panel.
 * Consumes the app's single shared snapshot + rolling client-side history.
 */
export function CpuPage({ snapshot, history, connection }: CpuPageProps) {
  const [range, setRange] = useState<CpuTimeRange>("1m");

  const rangePoints = useMemo(
    () =>
      getCpuRangePoints(history.cpuPerformance, CPU_TIME_RANGE_MS[range]),
    [history.cpuPerformance, range],
  );

  if (snapshot === null) {
    return (
      <CpuPageSkeleton
        retrying={connection.mode === "disconnected"}
        error={connection.error}
      />
    );
  }

  const { cpu } = snapshot;
  const isDisconnected =
    connection.mode === "disconnected" || connection.mode === "offline";
  const isStale = connection.freshness === "stale";
  const showNotice = isDisconnected || isStale;
  const snapshotTime = formatClock(snapshot.collectedAt);
  const intervalSeconds = Math.max(1, Math.round(connection.intervalMs / 1000));

  const noticeText = isDisconnected
    ? `Showing the last snapshot from ${snapshotTime}. Reconnecting automatically.`
    : "Snapshot timestamps have stopped advancing. Showing the last received data.";

  return (
    <div className="dashboard-enter space-y-5 xl:space-y-6">
      {showNotice ? (
        <div
          role="status"
          title={connection.error ?? undefined}
          className="glass-floating inline-flex max-w-full flex-wrap items-center gap-x-2 gap-y-1 rounded-[11px] px-3.5 py-2 text-[11.5px] text-ink-200 [--glass-tint:rgba(251,191,36,0.08)] [--glass-tint-border:rgba(251,191,36,0.26)]"
        >
          <Clock3
            className="size-3.5 shrink-0 text-status-warning"
            strokeWidth={1.9}
            aria-hidden="true"
          />
          <span>{noticeText}</span>
          <span className="shrink-0 text-ink-500">
            Retrying every {intervalSeconds}s.
          </span>
        </div>
      ) : null}

      <section aria-label="CPU summary" className="cpu-top-grid">
        <CpuUsagePanel usage={cpu.usage} points={rangePoints} />
        <CpuTemperaturePanel
          temperature={cpu.temperature}
          temperatureAvailable={cpu.temperatureAvailable}
          points={rangePoints}
        />
        <LoadAveragePanel
          loadAverage={cpu.loadAverage}
          points={rangePoints}
        />
      </section>

      <section aria-label="CPU history charts" className="cpu-history-grid">
        <CpuUsageHistoryPanel
          data={rangePoints}
          range={range}
          onRangeChange={setRange}
        />
        <CpuTemperatureHistoryPanel
          data={rangePoints}
          range={range}
          onRangeChange={setRange}
          temperatureAvailable={cpu.temperatureAvailable}
        />
      </section>

      <CpuInfoPanel cpu={cpu} />
    </div>
  );
}
