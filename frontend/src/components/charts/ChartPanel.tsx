import type { ReactNode } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type ChartAccent = "cyan" | "blue" | "dual" | "neutral";

const accentHairlines: Record<ChartAccent, string> = {
  cyan: "from-transparent via-brand-cyan/55 to-transparent",
  blue: "from-transparent via-brand-blue/55 to-transparent",
  dual: "from-transparent via-brand-cyan/50 to-brand-violet/35",
  neutral: "from-transparent via-brand-cyan/40 to-brand-indigo/25",
};

interface ChartPanelProps {
  title: string;
  description: string;
  accent?: ChartAccent;
  headerRight?: ReactNode;
  footerLeft?: ReactNode;
  footerRight?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
}

/**
 * Shared glass frame for every performance chart: title block, optional
 * current-value readout, chart body, and a slim summary footer.
 */
export function ChartPanel({
  title,
  description,
  accent = "cyan",
  headerRight,
  footerLeft,
  footerRight,
  children,
  className,
  bodyClassName,
}: ChartPanelProps) {
  return (
    <Card className={cn("h-full min-w-0 overflow-hidden", className)}>
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r opacity-80",
          accentHairlines[accent],
        )}
      />

      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-2.5 px-5 pb-0 pt-5">
        <div className="min-w-0 space-y-1">
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </div>
        {headerRight ? (
          <div className="ml-auto shrink-0">{headerRight}</div>
        ) : null}
      </CardHeader>

      <CardContent
        className={cn(
          "flex min-h-0 flex-1 flex-col px-1.5 pb-1 pt-4",
          bodyClassName,
        )}
      >
        {children}
      </CardContent>

      {(footerLeft || footerRight) && (
        <CardFooter className="mt-1 flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line-subtle bg-gradient-to-r from-white/[0.02] via-white/[0.012] to-brand-blue/[0.03] px-5 py-3 text-[11.5px] text-ink-400">
          <div className="min-w-0">{footerLeft}</div>
          <div className="min-w-0">{footerRight}</div>
        </CardFooter>
      )}
    </Card>
  );
}
