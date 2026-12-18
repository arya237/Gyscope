import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { cn } from "@/lib/utils";

/**
 * shadcn/ui-style Badge with Gyscope semantic variants.
 * Tones are translucent tints so status colors never flood a surface.
 */
const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-medium tracking-[0.02em] transition-colors [&_svg]:pointer-events-none [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "border-line-subtle bg-white/[0.035] text-ink-300",
        accent:
          "border-brand-cyan/25 bg-brand-cyan/[0.09] text-brand-cyan shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]",
        healthy:
          "border-status-healthy/25 bg-status-healthy/[0.08] text-status-healthy",
        warning:
          "border-status-warning/25 bg-status-warning/[0.08] text-status-warning",
        critical:
          "border-status-critical/25 bg-status-critical/[0.08] text-status-critical",
        outline: "border-line bg-transparent text-ink-400",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants>;

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
