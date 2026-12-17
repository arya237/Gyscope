/**
 * SVG/Recharts color values. Mirrors the graphite-glass CSS tokens in
 * src/styles/globals.css (@theme) — Recharts needs literal color strings for
 * strokes, gradient stops, and tick fills.
 */
export const chartColors = {
  cyan: "#39d5f2",
  blue: "#657bff",
  indigo: "#7775e8",
  violet: "#9b8afb",
  muted: "#8295ac",
  grid: "rgb(255 255 255 / 0.065)",
  axisText: "#9bafc6",
  cursor: "rgb(255 255 255 / 0.22)",
  dotStroke: "#0b1320",
} as const;

/** Soft glow behind legend / readout dots (CSS box-shadow values). */
export const chartDotGlow = {
  cyan: "0 0 8px rgb(57 213 242 / 0.55)",
  blue: "0 0 8px rgb(101 123 255 / 0.5)",
  indigo: "0 0 8px rgb(119 117 232 / 0.5)",
  violet: "0 0 8px rgb(155 138 251 / 0.5)",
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
  | "muted";
