import {
  chartColors,
  chartDotGlow,
  type ChartSeriesColor,
} from "./chartTheme";

interface ReadoutProps {
  color: ChartSeriesColor;
  label: string;
  value: string;
  hint?: string;
}

/** Compact "current value" readout shown at the top-right of a chart panel. */
export function Readout({ color, label, value, hint }: ReadoutProps) {
  return (
    <div className="flex flex-col items-end text-right">
      <span className="flex items-center gap-1.5 text-[10.5px] font-medium uppercase tracking-[0.14em] text-ink-400">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full"
          style={{
            backgroundColor: chartColors[color],
            boxShadow: chartDotGlow[color],
          }}
        />
        {label}
      </span>
      <span className="metric mt-1.5 text-[17px] font-semibold leading-none text-ink-50">
        {value}
        {hint ? (
          <span className="metric ml-1.5 text-[11px] font-normal tracking-normal text-ink-400">
            {hint}
          </span>
        ) : null}
      </span>
    </div>
  );
}

interface SeriesRowProps {
  color: ChartSeriesColor;
  label: string;
  value: string;
}

/** Two-row legend/readout used by the dual-series network chart. */
export function SeriesRow({ color, label, value }: SeriesRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 text-[11.5px]">
      <span className="flex items-center gap-1.5 text-ink-400">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full"
          style={{
            backgroundColor: chartColors[color],
            boxShadow: chartDotGlow[color],
          }}
        />
        {label}
      </span>
      <span className="metric font-medium text-ink-100">{value}</span>
    </div>
  );
}
