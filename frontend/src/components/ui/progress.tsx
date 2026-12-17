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
        "relative h-1 w-full overflow-hidden rounded-full bg-white/[0.055] shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] ring-1 ring-inset ring-white/[0.04]",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className={cn(
          "h-full w-full flex-1 rounded-full transition-transform duration-700 ease-[var(--ease-out-soft)] will-change-transform",
          indicatorClassName,
        )}
        style={{ transform: `translateX(-${100 - safeValue}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };
