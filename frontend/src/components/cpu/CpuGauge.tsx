import { cn } from "@/lib/utils";

interface CpuGaugeProps {
  /**
   * 0–100 fill fraction, or null when the metric is unavailable. Unavailable
   * renders the empty track only; no fabricated zero value is shown.
   */
  value: number | null;
  color: string;
  /** Large centered value text, e.g. "42.7%" or "—". */
  valueText: string;
  /** Small label under the value, e.g. "Current Usage". */
  label: string;
  /** Tailwind text color for the large value (threshold aware). */
  valueClassName?: string;
  ariaLabel: string;
  className?: string;
}

const VIEW_WIDTH = 180;
const VIEW_HEIGHT = 146;
const CENTER_X = 90;
const CENTER_Y = 94;
const RADIUS = 76;
const STROKE_WIDTH = 12;
const START_ANGLE = 150;
const SWEEP_ANGLE = 240;

function polar(angleDegrees: number) {
  const radians = (angleDegrees * Math.PI) / 180;
  return {
    x: CENTER_X + RADIUS * Math.cos(radians),
    y: CENTER_Y + RADIUS * Math.sin(radians),
  };
}

const ARC_START = polar(START_ANGLE);
const ARC_END = polar(START_ANGLE + SWEEP_ANGLE);
const ARC_PATH = `M ${ARC_START.x.toFixed(2)} ${ARC_START.y.toFixed(2)} A ${RADIUS} ${RADIUS} 0 1 1 ${ARC_END.x.toFixed(2)} ${ARC_END.y.toFixed(2)}`;
const ARC_LENGTH = 2 * Math.PI * RADIUS * (SWEEP_ANGLE / 360);

/**
 * Semicircular (240°) gauge matching the reference CPU cards: rounded ends,
 * dark track, glowing progress arc, and a centered tabular value + caption.
 */
export function CpuGauge({
  value,
  color,
  valueText,
  label,
  valueClassName,
  ariaLabel,
  className,
}: CpuGaugeProps) {
  const hasValue = typeof value === "number" && Number.isFinite(value);
  const clamped = hasValue ? Math.min(100, Math.max(0, value)) : 0;
  const dashOffset = ARC_LENGTH * (1 - clamped / 100);

  return (
    <div
      className={cn("relative w-full select-none", className)}
      style={{ aspectRatio: `${VIEW_WIDTH} / ${VIEW_HEIGHT}` }}
    >
      <svg
        viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
        className="block h-auto w-full overflow-visible"
        role="img"
        aria-label={ariaLabel}
      >
        <path
          d={ARC_PATH}
          fill="none"
          stroke="rgb(148 163 184 / 0.2)"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
        />
        {hasValue ? (
          <path
            d={ARC_PATH}
            fill="none"
            stroke={color}
            strokeWidth={STROKE_WIDTH}
            strokeLinecap="round"
            strokeDasharray={ARC_LENGTH}
            strokeDashoffset={dashOffset}
            style={{
              filter: `drop-shadow(0 0 6px ${color}70)`,
              transition:
                "stroke-dashoffset 600ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease, filter 300ms ease",
            }}
          />
        ) : null}
      </svg>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[57%] flex -translate-y-1/2 flex-col items-center px-2 text-center"
      >
        <span
          className={cn(
            "metric cpu-gauge-value font-semibold leading-none tracking-[-0.03em] transition-colors duration-300",
            valueClassName ?? "text-ink-50",
          )}
        >
          {valueText}
        </span>
        <span className="mt-1.5 text-[11px] font-medium leading-tight text-ink-400 sm:text-[11.5px]">
          {label}
        </span>
      </div>
    </div>
  );
}
