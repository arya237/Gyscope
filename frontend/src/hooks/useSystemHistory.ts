import type {
  CpuHistoryPoint,
  CpuPerformanceHistoryPoint,
  MemoryHistoryPoint,
  NetworkHistoryPoint,
  SystemSnapshot,
  TelemetryHistory,
} from "@/types/monitoring";

/** Number of samples kept per Overview chart series (60 × 1s = 60 seconds). */
export const HISTORY_LIMIT = 60;
/** CPU Performance page rolling window (900 × 1s = 15 minutes). */
export const CPU_PERFORMANCE_HISTORY_LIMIT = 900;

export type CpuTimeRange = "1m" | "5m" | "15m";

/** Selectable CPU Performance history ranges, in milliseconds. */
export const CPU_TIME_RANGE_MS: Record<CpuTimeRange, number> = {
  "1m": 60_000,
  "5m": 300_000,
  "15m": 900_000,
};

export const CPU_TIME_RANGE_OPTIONS: readonly CpuTimeRange[] = [
  "1m",
  "5m",
  "15m",
];

/**
 * Return the samples in the selected rolling window. The window is anchored
 * to the newest received sample (not wall-clock time) so a disconnected or
 * stale last snapshot keeps its chart/history visible until recovery.
 * No startup points are synthesized when fewer samples exist.
 */
export function getCpuRangePoints(
  points: readonly CpuPerformanceHistoryPoint[],
  rangeMs: number,
): CpuPerformanceHistoryPoint[] {
  if (points.length === 0 || !Number.isFinite(rangeMs) || rangeMs <= 0) {
    return [];
  }

  const anchor = points[points.length - 1].timestamp;
  const cutoff = anchor - rangeMs;
  let start = 0;
  while (start < points.length && points[start].timestamp < cutoff) {
    start += 1;
  }
  return start === 0 ? [...points] : points.slice(start);
}

/** Empty history used before the first successful API snapshot arrives. */
export function createEmptyHistory(): TelemetryHistory {
  return { cpu: [], memory: [], network: [], cpuPerformance: [] };
}

function prune<T>(points: T[], limit: number = HISTORY_LIMIT): T[] {
  return points.length > limit ? points.slice(-limit) : points;
}

/**
 * Parse the backend's RFC3339 timestamp. Missing or unparseable timestamps
 * fall back to the client receipt time rather than producing NaN chart axes.
 */
export function parseSnapshotTimestamp(collectedAt: string): number | null {
  const parsed = Date.parse(collectedAt);
  return Number.isNaN(parsed) ? null : parsed;
}

/**
 * Resolve a monotonic chart timestamp. Returns null for a repeated snapshot
 * timestamp so the same sample is never appended twice.
 */
function resolveHistoryTimestamp(
  snapshot: SystemSnapshot,
  receivedAt: number,
  lastTimestamp: number | undefined,
): number | null {
  const parsed = parseSnapshotTimestamp(snapshot.collectedAt);
  let timestamp = parsed ?? receivedAt;

  if (lastTimestamp !== undefined && timestamp <= lastTimestamp) {
    if (timestamp === lastTimestamp) return null;
    // Clock moved backwards: keep the time axis monotonic using receipt time.
    timestamp = Math.max(receivedAt, lastTimestamp + 1);
  }

  return timestamp;
}

/**
 * Append exactly one sample for a successful snapshot to each chart series,
 * then prune to the rolling 60-sample window. Repeated timestamps are ignored
 * so cached/duplicate responses cannot create overlapping chart points.
 */
export function appendSnapshotToHistory(
  history: TelemetryHistory,
  snapshot: SystemSnapshot,
  receivedAt: number,
): TelemetryHistory {
  const lastTimestamp = history.cpu.at(-1)?.timestamp;
  const timestamp = resolveHistoryTimestamp(
    snapshot,
    receivedAt,
    lastTimestamp,
  );

  if (timestamp === null) return history;

  const cpuPoint: CpuHistoryPoint = {
    timestamp,
    usage: snapshot.cpu.usage,
  };
  const cpuPerformancePoint: CpuPerformanceHistoryPoint = {
    timestamp,
    usage: snapshot.cpu.usage,
    temperature: snapshot.cpu.temperatureAvailable
      ? snapshot.cpu.temperature
      : null,
    loadAverage: {
      oneMinute: snapshot.cpu.loadAverage.oneMinute,
      fiveMinutes: snapshot.cpu.loadAverage.fiveMinutes,
      fifteenMinutes: snapshot.cpu.loadAverage.fifteenMinutes,
    },
  };
  const memoryPoint: MemoryHistoryPoint = {
    timestamp,
    used: snapshot.memory.used,
    total: snapshot.memory.total,
  };
  const networkPoint: NetworkHistoryPoint = {
    timestamp,
    downloadSpeed: snapshot.network.downloadSpeed,
    uploadSpeed: snapshot.network.uploadSpeed,
  };

  return {
    cpu: prune([...history.cpu, cpuPoint]),
    memory: prune([...history.memory, memoryPoint]),
    network: prune([...history.network, networkPoint]),
    cpuPerformance: prune(
      [...history.cpuPerformance, cpuPerformancePoint],
      CPU_PERFORMANCE_HISTORY_LIMIT,
    ),
  };
}
