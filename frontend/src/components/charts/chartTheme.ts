/**
 * SVG/Recharts color values. Mirrors the Midnight Liquid Glass CSS tokens in
 * src/styles/globals.css (@theme) — Recharts needs literal color strings for
 * strokes, gradient stops, and tick fills.
 */
export const chartColors = {
  cyan: "#22d3ee",
  blue: "#38bdf8",
  indigo: "#818cf8",
  violet: "#a78bfa",
  amber: "#fbbf24",
  muted: "#94a3b8",
  grid: "rgb(255 255 255 / 0.06)",
  axisText: "#94a3b8",
  cursor: "rgb(255 255 255 / 0.2)",
  dotStroke: "#060b16",
} as const;

/** Soft glow behind legend / readout dots (CSS box-shadow values). */
export const chartDotGlow = {
  cyan: "0 0 8px rgb(34 211 238 / 0.55)",
  blue: "0 0 8px rgb(56 189 248 / 0.5)",
  indigo: "0 0 8px rgb(129 140 248 / 0.5)",
  violet: "0 0 8px rgb(167 139 250 / 0.5)",
  amber: "0 0 8px rgb(251 191 36 / 0.5)",
  muted: "none",
} as const;

/** Shared tick typography for X/Y axes. */
export const chartTick = {
  fill: chartColors.axisText,
  fontSize: 11,
  fontWeight: 500,
} as const;

export const chartMargins = { top: 8, right: 12, left: 0, bottom: 0 } as const;

export type ChartSeriesColor =
  | "cyan"
  | "blue"
  | "indigo"
  | "violet"
  | "amber"
  | "muted";
