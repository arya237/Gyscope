import { Monitor } from "lucide-react";

import { CpuUsageChart } from "@/components/charts/CpuUsageChart";
import { MemoryUsageChart } from "@/components/charts/MemoryUsageChart";
import { NetworkTrafficChart } from "@/components/charts/NetworkTrafficChart";
import { OverviewSkeleton } from "@/components/dashboard/OverviewSkeleton";
import { ProcessTable } from "@/components/dashboard/ProcessTable";
import { ResourceCards } from "@/components/dashboard/resource-cards/ResourceCards";
import { formatClock, formatUptime } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  HostInfo,
  SystemSnapshot,
  TelemetryConnection,
  TelemetryHistory,
} from "@/types/monitoring";

interface OverviewPageProps {
  host: HostInfo | null;
  snapshot: SystemSnapshot | null;
  history: TelemetryHistory;
  connection: TelemetryConnection;
}

interface SnapshotPillState {
  tag: string;
  dotClass: string;
  tagClass: string;
}

function snapshotPillState(connection: TelemetryConnection): SnapshotPillState {
  if (connection.mode === "mock") {
    return {
      tag: "Mock",
      dotClass: "bg-brand-cyan shadow-[0_0_8px_rgba(57,213,242,0.55)]",
      tagClass: "text-ink-400",
    };
  }
  if (connection.mode === "connecting") {
    return {
      tag: "Connecting",
      dotClass: "bg-brand-cyan shadow-[0_0_8px_rgba(57,213,242,0.55)]",
      tagClass: "text-brand-cyan",
    };
  }
  if (connection.mode === "disconnected" || connection.mode === "offline") {
    return {
      tag: "Stale",
      dotClass: "bg-status-critical shadow-[0_0_8px_rgba(251,113,133,0.48)]",
      tagClass: "text-status-warning",
    };
  }
  if (connection.freshness === "stale") {
    return {
      tag: "Stale",
      dotClass: "bg-status-warning shadow-[0_0_8px_rgba(251,191,36,0.48)]",
      tagClass: "text-status-warning",
    };
  }
  return {
    tag: "Live",
    dotClass: "bg-brand-cyan shadow-[0_0_8px_rgba(57,213,242,0.55)]",
    tagClass: "text-ink-400",
  };
}

/**
 * Overview dashboard: host meta strip (only when the API actually provides
 * host fields), four resource cards, and the 2 × 2 performance panels. All
 * widgets consume one shared snapshot + rolling client-side history.
 */
export function OverviewPage({
  host,
  snapshot,
  history,
  connection,
}: OverviewPageProps) {
  if (snapshot === null) {
    return (
      <OverviewSkeleton
        retrying={connection.mode === "disconnected"}
        error={connection.error}
      />
    );
  }

  const hostName = host?.hostname;
  const hostPlatform = [host?.os, host?.arch].filter(Boolean).join(" · ");
  const hasHostInfo =
    Boolean(hostName) ||
    Boolean(hostPlatform) ||
    host?.uptimeSeconds !== undefined;
  const pill = snapshotPillState(connection);

  return (
    <div className="dashboard-enter space-y-5 xl:space-y-6">
      {/* Context strip: available host identity, last update, and feed state */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-[12px] text-ink-400">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.035] text-ink-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Monitor className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            {hostName ? (
              <>
                <span className="font-medium text-ink-100">{hostName}</span>
                {hostPlatform || host?.uptimeSeconds !== undefined ? (
                  <span className="text-ink-600" aria-hidden="true">
                    ·
                  </span>
                ) : null}
              </>
            ) : null}
            {hostPlatform ? (
              <>
                <span>{hostPlatform}</span>
                {host?.uptimeSeconds !== undefined ? (
                  <span className="text-ink-600" aria-hidden="true">
                    ·
                  </span>
                ) : null}
              </>
            ) : null}
            {host?.uptimeSeconds !== undefined ? (
              <span>Up {formatUptime(host.uptimeSeconds)}</span>
            ) : null}
            {!hasHostInfo ? (
              <>
                <span className="font-medium text-ink-100">Local API</span>
                <span className="text-ink-600" aria-hidden="true">
                  ·
                </span>
                <span>
                  {Math.max(1, Math.round(connection.intervalMs / 1000))}s
                  polling
                </span>
              </>
            ) : null}
          </div>
        </div>

        <div
          className="glass-floating inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] text-ink-300"
          title={
            connection.mode === "disconnected"
              ? `${connection.error ?? "API unreachable"} · Last successful snapshot ${formatClock(snapshot.collectedAt)}`
              : undefined
          }
        >
          <span
            aria-hidden="true"
            className={cn("size-1.5 rounded-full", pill.dotClass)}
          />
          <span>
            {connection.mode === "disconnected" ? "Last update" : "Updated"}{" "}
            <span className="metric font-medium text-ink-100">
              {formatClock(snapshot.collectedAt)}
            </span>
          </span>
          <span aria-hidden="true" className="h-3 w-px bg-line-subtle" />
          <span
            className={cn(
              "text-[10px] font-semibold uppercase tracking-[0.12em]",
              pill.tagClass,
            )}
          >
            {pill.tag}
          </span>
        </div>
      </div>

      <ResourceCards snapshot={snapshot} />

      <section
        aria-label="Performance panels"
        className="dashboard-panels"
      >
        <CpuUsageChart
          data={history.cpu}
          currentUsage={snapshot.cpu.usage}
        />
        <MemoryUsageChart
          data={history.memory}
          memory={snapshot.memory}
        />
        <NetworkTrafficChart
          data={history.network}
          network={snapshot.network}
        />
        <ProcessTable
          processes={snapshot.processes}
          memoryTotal={snapshot.memory.total}
        />
      </section>
    </div>
  );
}
