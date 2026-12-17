/**
 * Domain types for Gyscope monitoring data.
 *
 * Field names and units intentionally mirror the Go backend DTOs
 * (internal/delivery/http/dto.go — GET /api/v1/system) so that the future API
 * adapter is a thin mapper rather than a remodel:
 *   - byte counts:     uint64 -> number (bytes)
 *   - usage / temps:   float64 -> number (percentage points / °C)
 *   - network speeds:  bytes per second; totals in bytes
 *   - timestamps:      ISO-8601 strings
 */

export interface LoadAverage {
  oneMinute: number;
  fiveMinutes: number;
  fifteenMinutes: number;
}

export interface CpuMetrics {
  usage: number;
  logicalCores: number;
  loadAverage: LoadAverage;
  temperature: number;
}

export interface MemoryMetrics {
  total: number;
  used: number;
  available: number;
  usage: number;
}

export interface DiskMetrics {
  total: number;
  used: number;
  free: number;
  usage: number;
}

export interface GpuMetrics {
  name: string;
  usage: number;
  memoryUsed: number;
  memoryTotal: number;
  temperature: number;
  memoryAvailable: boolean;
  temperatureAvailable: boolean;
}

export interface NetworkMetrics {
  downloadSpeed: number;
  uploadSpeed: number;
  downloadTotal: number;
  uploadTotal: number;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpuUsage: number;
  memory: number;
  memoryUsage: number;
}

/** A full telemetry sample — equivalent to SystemResponse from the Go API. */
export interface SystemSnapshot {
  collectedAt: string;
  cpu: CpuMetrics;
  memory: MemoryMetrics;
  disk: DiskMetrics;
  gpus: GpuMetrics[];
  processes: ProcessInfo[];
  network: NetworkMetrics;
}

/* -------------------------------------------------------------------------- */
/* History series (built client-side from snapshots, kept in native units)    */
/* -------------------------------------------------------------------------- */

export interface CpuHistoryPoint {
  timestamp: number;
  /** Percent, 0–100. */
  usage: number;
}

export interface MemoryHistoryPoint {
  timestamp: number;
  /** Bytes. */
  used: number;
  /** Bytes. */
  total: number;
}

export interface NetworkHistoryPoint {
  timestamp: number;
  /** Bytes per second. */
  downloadSpeed: number;
  /** Bytes per second. */
  uploadSpeed: number;
}

export interface TelemetryHistory {
  cpu: CpuHistoryPoint[];
  memory: MemoryHistoryPoint[];
  network: NetworkHistoryPoint[];
}

/* -------------------------------------------------------------------------- */
/* Host + connection context (not part of the Phase 1 API surface)             */
/* -------------------------------------------------------------------------- */

export interface HostInfo {
  hostname: string;
  os: string;
  arch: string;
  uptimeSeconds: number;
}

export interface TelemetryState {
  host: HostInfo;
  snapshot: SystemSnapshot;
  history: TelemetryHistory;
}

export interface TelemetryUpdate {
  host: HostInfo;
  snapshot: SystemSnapshot;
}

/**
 * Telemetry connection state. "mock" is reserved for the isolated preview in
 * src/mocks (never imported by the live App); live Overview uses the API hook.
 */
export type ConnectionMode =
  | "mock"
  | "connecting"
  | "live"
  | "disconnected"
  | "offline";

export type TelemetryFreshness = "waiting" | "fresh" | "stale";

export interface TelemetryConnection {
  mode: ConnectionMode;
  intervalMs: number;
  freshness: TelemetryFreshness;
  /** Client receipt time (epoch ms) of the last successful snapshot. */
  lastSuccessAt: number | null;
  /** Last transport/validation error message, cleared on success. */
  error: string | null;
}

export type StatusTone = "info" | "healthy" | "warning" | "critical";

/**
 * Neutral connectivity/freshness status. This intentionally does not claim
 * overall host health: the backend exposes no health field.
 */
export interface TelemetryStatus {
  tone: StatusTone;
  label: string;
  shortLabel: string;
  description: string;
}
