export interface ChartTooltipRow {
  key: string;
  label: string;
  value: string;
  color: string;
}

interface ChartTooltipProps {
  /** Clock label for the hovered sample, e.g. "23:41:08". */
  label: string;
  rows: ChartTooltipRow[];
}

/** Shared glass tooltip body rendered inside each chart's Recharts Tooltip. */
export function ChartTooltip({ label, rows }: ChartTooltipProps) {
  return (
    <div className="glass-tooltip min-w-[148px] px-3.5 py-2.5">
      <p className="metric text-[10.5px] font-medium uppercase tracking-[0.12em] text-ink-400">
        {label}
      </p>
      <div className="mt-1.5 space-y-1">
        {rows.map((row) => (
          <div
            key={row.key}
            className="flex items-center justify-between gap-5 text-[12px]"
          >
            <span className="flex items-center gap-1.5 text-ink-300">
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: row.color }}
              />
              {row.label}
            </span>
            <span className="metric font-medium text-ink-50">{row.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
