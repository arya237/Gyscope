/**
 * CPU Performance threshold colors and presentation helpers.
 *
 * The literal hex values match the Midnight Liquid Glass palette and are used
 * for SVG strokes/fills where Tailwind classes cannot reach. No state labels
 * or "danger" wording is derived from these thresholds — color only.
 */

export interface MetricTone {
  /** Arc / sparkline stroke color (6-digit hex). */
  color: string;
  /** Tailwind classes for the large gauge value. */
  valueClass: string;
}

const CYAN = "#22d3ee";
const ORANGE = "#fb923c";
const STRONG_ORANGE = "#f97316";
const RED = "#fb7185";
const MUTED = "#94a3b8";

/**
 * CPU usage: < 70% cyan, 70–89.9% orange, ≥ 90% red.
 * The numeric value stays crisp white below 70% (matching the reference),
 * then adopts the threshold tint so it remains readable at a glance.
 */
export function getUsageTone(percent: number): MetricTone {
  if (!Number.isFinite(percent)) {
    return { color: MUTED, valueClass: "text-ink-400" };
  }
  if (percent >= 90) {
    return {
      color: RED,
      valueClass: "text-[#fb7185] [text-shadow:0_0_14px_rgba(251,113,133,0.28)]",
    };
  }
  if (percent >= 70) {
    return {
      color: ORANGE,
      valueClass: "text-[#fb923c] [text-shadow:0_0_14px_rgba(251,146,60,0.26)]",
    };
  }
  return { color: CYAN, valueClass: "text-ink-50" };
}

/**
 * CPU temperature: < 70°C warm orange, 70–89.9°C stronger orange, ≥ 90°C red.
 * The unavailable state never calls this function for display values.
 */
export function getTemperatureTone(celsius: number): MetricTone {
  if (!Number.isFinite(celsius)) {
    return { color: MUTED, valueClass: "text-ink-400" };
  }
  if (celsius >= 90) {
    return {
      color: RED,
      valueClass: "text-[#fb7185] [text-shadow:0_0_14px_rgba(251,113,133,0.28)]",
    };
  }
  if (celsius >= 70) {
    return {
      color: STRONG_ORANGE,
      valueClass:
        "text-[#f97316] [text-shadow:0_0_14px_rgba(249,115,22,0.28)]",
    };
  }
  return { color: ORANGE, valueClass: "text-ink-50" };
}

export const unavailableTone: MetricTone = {
  color: MUTED,
  valueClass: "text-ink-400",
};

export function formatCpuPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "—";
  const clamped = Math.min(100, Math.max(0, value));
  return `${clamped.toFixed(decimals)}%`;
}

export function formatCpuTemperature(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${Math.round(value)}°C`;
}
