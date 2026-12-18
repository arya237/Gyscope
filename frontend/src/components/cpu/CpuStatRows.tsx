interface CpuStatRowsProps {
  average: string;
  min: string;
  max: string;
}

/** Average / Min / Max rows shared by the CPU usage & temperature cards. */
export function CpuStatRows({ average, min, max }: CpuStatRowsProps) {
  return (
    <dl className="space-y-1 text-[11px] leading-tight">
      <div className="flex items-baseline justify-between gap-2">
        <dt className="text-ink-400">Avg:</dt>
        <dd className="metric text-right font-medium text-ink-100">
          {average}
        </dd>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <dt className="text-ink-400">Min:</dt>
        <dd className="metric text-right font-medium text-ink-100">{min}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <dt className="text-ink-400">Max:</dt>
        <dd className="metric text-right font-medium text-ink-100">{max}</dd>
      </div>
    </dl>
  );
}
