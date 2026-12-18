import * as ProgressPrimitive from "@radix-ui/react-progress";
import type * as React from "react";

import { clamp } from "@/lib/format";
import { cn } from "@/lib/utils";

type ProgressProps = React.ComponentProps<typeof ProgressPrimitive.Root> & {
  /** 0–100. Values outside the range are clamped for safety. */
  value?: number | null;
  /** Tailwind classes for the filled indicator (gradient, glow, accent). */
  indicatorClassName?: string;
};

/** Thin glass progress meter built on Radix Progress. */
function Progress({
  className,
  value = 0,
  indicatorClassName,
  ...props
}: ProgressProps) {
  const safeValue = clamp(value ?? 0, 0, 100);

  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={safeValue}
      className={cn(
        "relative h-1 w-full rounded-full bg-white/[0.08] shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] ring-1 ring-inset ring-white/[0.05]",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 rounded-full transition-[transform,opacity] duration-700 ease-[var(--ease-out-soft)] will-change-transform",
          indicatorClassName,
        )}
        style={{
          transform: `translateX(-${100 - safeValue}%)`,
          opacity: safeValue > 0 ? 1 : 0,
        }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
