/**
 * Formatting helpers shared by the dashboard. All functions are pure and
 * locale-stable so incoming API values (bytes, percentages, epochs) render
 * consistently without layout shifts.
 */

const KIB = 1024;
const MIB = KIB * 1024;
const GIB = MIB * 1024;
const TIB = GIB * 1024;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function toGiB(bytes: number): number {
  return bytes / GIB;
}

export function bytesPerSecondToMbps(bytesPerSecond: number): number {
  return (bytesPerSecond * 8) / 1_000_000;
}

/** Format a binary byte count using familiar decimal unit labels (KB, MB, GB, TB). */
export function formatBytes(bytes: number, decimals = 1): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < KIB) return `${Math.round(bytes)} B`;
  if (bytes < MIB) return `${(bytes / KIB).toFixed(decimals)} KB`;
  if (bytes < GIB) return `${(bytes / MIB).toFixed(decimals)} MB`;
  if (bytes < TIB) return `${(bytes / GIB).toFixed(decimals)} GB`;
  return `${(bytes / TIB).toFixed(decimals)} TB`;
}

/** Compact bytes without trailing `.0` for secondary chips (e.g. "16 GB"). */
export function formatBytesCompact(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < GIB) return formatBytes(bytes, bytes < MIB ? 0 : 1);
  const value = bytes / GIB;
  return `${value >= 100 ? Math.round(value) : Number(value.toFixed(1))} GB`;
}

/** Format a network throughput value (bytes/second) in Mbps (or Gbps above 1 Gbps). */
export function formatBitrate(bytesPerSecond: number, decimals = 1): string {
  if (!Number.isFinite(bytesPerSecond) || bytesPerSecond < 0) return "—";
  const mbps = bytesPerSecondToMbps(bytesPerSecond);
  if (mbps >= 1000) return `${(mbps / 1000).toFixed(2)} Gbps`;
  return `${mbps.toFixed(decimals)} Mbps`;
}

/** Format a percentage value that is already expressed on a 0–100 scale. */
export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "—";
  return `${clamp(value, 0, 100).toFixed(decimals)}%`;
}

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/** HH:MM:SS clock label from an ISO timestamp, epoch millis, or Date. */
export function formatClock(value: string | number | Date): string {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return timeFormatter.format(date);
}

/** Human uptime such as "4d 7h" or "6h 12m". */
export function formatUptime(totalSeconds: number): string {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "—";
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

/** Single uppercase glyph used for process monograms (never an emoji). */
export function processMonogram(name: string): string {
  const cleaned = name.replace(/[^a-zA-Z0-9]/g, "");
  return (cleaned.charAt(0) || "•").toUpperCase();
}
