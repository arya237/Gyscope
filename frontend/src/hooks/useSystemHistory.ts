import type {
  CpuHistoryPoint,
  MemoryHistoryPoint,
  NetworkHistoryPoint,
  SystemSnapshot,
  TelemetryHistory,
} from "@/types/monitoring";

/** Number of samples kept per chart series (60 × 1s = a 60-second window). */
export const HISTORY_LIMIT = 60;

/** Empty history used before the first successful API snapshot arrives. */
export function createEmptyHistory(): TelemetryHistory {
  return { cpu: [], memory: [], network: [] };
}

function prune<T>(points: T[]): T[] {
  return points.length > HISTORY_LIMIT
    ? points.slice(-HISTORY_LIMIT)
    : points;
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
  };
}
