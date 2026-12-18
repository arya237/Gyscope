import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { clamp } from "@/lib/format";
import { cn } from "@/lib/utils";

export type ResourceAccent = "cyan" | "blue" | "indigo" | "violet";

/**
 * Accent tokens per metric. Full literal class strings so Tailwind can see
 * them statically. Accents tint the icon badge, a top hairline, a faint corner
 * wash, and the thin meter — never large surfaces.
 */
const accentStyles: Record<
  ResourceAccent,
  { tile: string; hairline: string; wash: string; bar: string }
> = {
  cyan: {
    tile: "bg-brand-cyan/[0.10] text-brand-cyan",
    hairline: "via-brand-cyan/60",
    wash: "from-brand-cyan/[0.10]",
    bar: "from-brand-cyan/50 via-brand-cyan/85 to-brand-cyan text-brand-cyan",
  },
  blue: {
    tile: "bg-brand-blue/[0.10] text-brand-blue",
    hairline: "via-brand-blue/60",
    wash: "from-brand-blue/[0.10]",
    bar: "from-brand-blue/50 via-brand-blue/85 to-brand-blue text-brand-blue",
  },
  indigo: {
    tile: "bg-brand-indigo/[0.12] text-brand-indigo",
    hairline: "via-brand-indigo/60",
    wash: "from-brand-indigo/[0.11]",
    bar: "from-brand-indigo/50 via-brand-indigo/85 to-brand-indigo text-brand-indigo",
  },
  violet: {
    tile: "bg-brand-violet/[0.11] text-brand-violet",
    hairline: "via-brand-violet/55",
    wash: "from-brand-violet/[0.10]",
    bar: "from-brand-violet/50 via-brand-violet/85 to-brand-violet text-brand-violet",
  },
};

/** ≥ 75% utilization turns the meter into a cyan → amber warning gradient. */
const WARNING_THRESHOLD = 75;
const warningBar =
  "from-[#38bdf8] via-[#f59e0b] to-[#fbbf24] text-[#fbbf24]";

/**
 * Threshold text tint for the primary percentage value in KPI cards only.
 * Progress meters and chart readouts intentionally keep their own colors.
 *
 * - < 70%: crisp white
 * - 70%–89.9%: amber warning with a soft matching glow
 * - >= 90%: coral critical with a soft matching glow
 */
export function getUsageTextClass(percent: number): string {
  if (!Number.isFinite(percent)) return "text-[#f8fafc]";
  if (percent >= 90) {
    return "text-[#fb7185] [text-shadow:0_0_12px_rgba(251,113,133,0.28)]";
  }
  if (percent >= 70) {
    return "text-[#fbbf24] [text-shadow:0_0_12px_rgba(251,191,36,0.25)]";
  }
  return "text-[#f8fafc]";
}

interface ResourceCardProps {
  icon: LucideIcon;
  accent: ResourceAccent;
  title: string;
  subtitle: string;
  value: string;
  unit: string;
  /** Primary supporting line under the value. */
  context: ReactNode;
  /** Optional second supporting line (used by the GPU card). */
  detail?: ReactNode;
  /** 0–100, drives the bottom meter. */
  usage: number;
  /** Allow the amber ≥75% warning meter; set false to keep the metric accent. */
  warningMeter?: boolean;
  /** Accessible description of the meter, e.g. "CPU usage 34.8%". */
  meterLabel: string;
  meta?: ReactNode;
  className?: string;
}

/**
 * Shared structure for all four summary cards: icon + title block, optional
 * meta chip, tabular primary value, supporting context, and a bottom-aligned
 * utilization meter on the shared glass panel material.
 */
export function ResourceCard({
  icon: Icon,
  accent,
  title,
  subtitle,
  value,
  unit,
  context,
  detail,
  usage,
  meterLabel,
  meta,
  warningMeter = true,
  className,
}: ResourceCardProps) {
  const palette = accentStyles[accent];
  const isWarning = usage >= WARNING_THRESHOLD;
  const useWarningMeter = isWarning && warningMeter;

  return (
    <Card
      className={cn(
        "panel-interactive group relative h-full overflow-hidden p-5",
        isWarning &&
          "[--glass-tint:rgba(245,158,11,0.09)] [--glass-tint-border:rgba(251,191,36,0.30)]",
        className,
      )}
    >
      {/* Accent hairline + top light reflection */}
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent to-transparent opacity-80 transition-opacity duration-200 group-hover:opacity-100",
          isWarning ? "via-[#fbbf24]/60" : palette.hairline,
        )}
      />
      {/* Faint accent wash in the upper-right corner */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -right-16 -top-24 size-44 rounded-full bg-gradient-to-br to-transparent opacity-90 blur-2xl",
          isWarning ? "from-[#f59e0b]/[0.10]" : palette.wash,
        )}
      />

      <div className="relative flex h-full flex-col">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "glass-icon-badge flex size-9 shrink-0 items-center justify-center rounded-[11px]",
              palette.tile,
            )}
          >
            <Icon className="size-[17px]" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-[13.5px] font-semibold leading-tight tracking-[-0.01em] text-ink-100">
              {title}
            </h3>
            <p className="mt-1 truncate text-[11.5px] leading-tight text-ink-400">
              {subtitle}
            </p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-baseline gap-1">
            <span
              className={cn(
                "metric text-[31px] font-semibold leading-none tracking-[-0.03em] transition-[color,text-shadow] duration-300 ease-out",
                getUsageTextClass(usage),
              )}
            >
              {value}
            </span>
            <span className="metric text-[13px] font-medium leading-none text-ink-400">
              {unit}
            </span>
          </div>
          {meta ? <div className="shrink-0">{meta}</div> : null}
        </div>

        <p className="mt-2.5 text-[12px] leading-snug text-ink-400">
          {context}
        </p>
        {detail ? (
          <p className="mt-1 text-[11.5px] leading-snug text-ink-500">
            {detail}
          </p>
        ) : null}

        <div className="mt-auto pt-5">
          <Progress
            value={clamp(usage, 0, 100)}
            aria-label={meterLabel}
            className="h-1"
            indicatorClassName={cn(
              "bg-gradient-to-r shadow-[0_0_12px_-1px_currentColor]",
              useWarningMeter ? warningBar : palette.bar,
            )}
          />
        </div>
      </div>
    </Card>
  );
}

interface ResourceMetaChipProps {
  icon?: LucideIcon;
  children: ReactNode;
}

/** Small glass chip for a card's top-right contextual value (temperature, free space). */
export function ResourceMetaChip({ icon: Icon, children }: ResourceMetaChipProps) {
  return (
    <span className="glass-floating inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium text-ink-200">
      {Icon ? (
        <Icon
          className="size-3 text-ink-400"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ) : null}
      <span className="metric whitespace-nowrap">{children}</span>
    </span>
  );
}
