import { useId } from "react";

import { cn } from "@/lib/utils";

interface MiniSparklineProps {
  /** Ordered samples; null marks a gap (e.g. an unavailable temperature). */
  data: Array<number | null>;
  /** SVG stroke/fill color (6-digit hex). */
  color: string;
  /** Accessible label. Omit to mark the sparkline decorative. */
  ariaLabel?: string;
  className?: string;
}

const VIEW_WIDTH = 160;
const VIEW_HEIGHT = 48;
const PAD_X = 3;
const PAD_Y = 6;

interface Point {
  x: number;
  y: number;
}

function smoothPath(points: Point[]): string {
  if (points.length === 0) return "";
  if (points.length === 1) {
    return `M ${points[0].x} ${points[0].y}`;
  }

  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[Math.max(0, i - 1)];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[Math.min(points.length - 1, i + 2)];

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function areaPath(points: Point[]): string {
  if (points.length === 0) return "";
  const line = smoothPath(points);
  const first = points[0];
  const last = points[points.length - 1];
  return `${line} L ${last.x} ${VIEW_HEIGHT} L ${first.x} ${VIEW_HEIGHT} Z`;
}

/**
 * Lightweight SVG sparkline for the CPU summary panels. Handles empty data,
 * a single sample (rendered as a dot), and null gaps without inventing points.
 * Uses preserveAspectRatio="none" with non-scaling strokes so it fits any
 * column width without distorting line weight.
 */
export function MiniSparkline({
  data,
  color,
  ariaLabel,
  className,
}: MiniSparklineProps) {
  const gradientId = `cpu-spark-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const finiteValues = data.filter(
    (value): value is number => typeof value === "number" && Number.isFinite(value),
  );

  if (finiteValues.length === 0) {
    return null;
  }

  const min = Math.min(...finiteValues);
  const max = Math.max(...finiteValues);
  const span = max - min;
  const usableHeight = VIEW_HEIGHT - PAD_Y * 2;
  const usableWidth = VIEW_WIDTH - PAD_X * 2;

  const xFor = (index: number): number => {
    if (data.length <= 1) return VIEW_WIDTH / 2;
    return PAD_X + (index / (data.length - 1)) * usableWidth;
  };

  const yFor = (value: number): number => {
    if (span <= 0) return VIEW_HEIGHT / 2;
    return PAD_Y + (1 - (value - min) / span) * usableHeight;
  };

  const segments: Point[][] = [];
  let current: Point[] = [];
  data.forEach((value, index) => {
    if (typeof value === "number" && Number.isFinite(value)) {
      current.push({ x: xFor(index), y: yFor(value) });
    } else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  });
  if (current.length > 0) segments.push(current);

  const solePoint = segments.length === 1 && segments[0].length === 1;

  return (
    <svg
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      preserveAspectRatio="none"
      className={cn("block h-full w-full overflow-visible", className)}
      role={ariaLabel ? "img" : undefined}
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity={0.24} />
          <stop offset="55%" stopColor={color} stopOpacity={0.07} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </linearGradient>
      </defs>

      {segments.map((points, index) =>
        points.length > 1 ? (
          <path
            key={`area-${index}`}
            d={areaPath(points)}
            fill={`url(#${gradientId})`}
          />
        ) : null,
      )}

      <g
        className="cpu-sparkline-glow"
        style={{ color }}
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {segments.map((points, index) =>
          points.length > 1 ? (
            <path
              key={`line-${index}`}
              d={smoothPath(points)}
              stroke={color}
              strokeWidth={1.9}
              vectorEffect="non-scaling-stroke"
            />
          ) : null,
        )}
      </g>

      {solePoint
        ? segments[0].map((point, index) => (
            <circle
              key={`dot-${index}`}
              cx={point.x}
              cy={point.y}
              r={2.4}
              fill={color}
              style={{
                filter: `drop-shadow(0 0 4px ${color})`,
              }}
            />
          ))
        : null}
    </svg>
  );
}
