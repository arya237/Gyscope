import { Monitor } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

function SkeletonBar({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-pulse rounded-full bg-white/[0.065] motion-reduce:animate-none",
        className,
      )}
    />
  );
}

function ResourceCardSkeleton() {
  return (
    <Card className="relative h-full overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />
      <div className="flex items-center gap-2.5">
        <span
          aria-hidden="true"
          className="size-9 shrink-0 animate-pulse rounded-[11px] border border-white/[0.07] bg-white/[0.045] motion-reduce:animate-none"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBar className="h-3 w-20" />
          <SkeletonBar className="h-2.5 w-28 bg-white/[0.045]" />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <SkeletonBar className="h-8 w-28 rounded-[8px]" />
        <SkeletonBar className="h-5 w-16 rounded-full bg-white/[0.05]" />
      </div>
      <SkeletonBar className="mt-3 h-2.5 w-40 bg-white/[0.045]" />

      <div className="mt-auto pt-5">
        <span
          aria-hidden="true"
          className="block h-1 w-full animate-pulse rounded-full bg-white/[0.07] motion-reduce:animate-none"
        />
      </div>
    </Card>
  );
}

function ChartPanelSkeleton() {
  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-brand-cyan/35 to-transparent"
      />
      <div className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-2.5 px-5 pb-0 pt-5">
        <div className="min-w-0 space-y-2">
          <SkeletonBar className="h-3.5 w-28" />
          <SkeletonBar className="h-2.5 w-44 bg-white/[0.045]" />
        </div>
        <div className="flex flex-col items-end gap-2">
          <SkeletonBar className="h-2.5 w-16 bg-white/[0.045]" />
          <SkeletonBar className="h-4 w-20" />
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-1.5 pb-1 pt-4">
        <div className="chart-canvas overflow-hidden rounded-[10px] border border-white/[0.04] bg-gradient-to-b from-white/[0.03] via-white/[0.012] to-transparent">
          <div className="flex h-full flex-col justify-between px-5 py-5">
            <div className="flex h-full items-end gap-3 opacity-60">
              {[38, 56, 44, 68, 52, 74, 48, 62, 40, 58, 46, 70].map(
                (height, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className="flex-1 animate-pulse rounded-t-[4px] bg-white/[0.055] motion-reduce:animate-none"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${index * 70}ms`,
                    }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 border-t border-line-subtle bg-gradient-to-r from-white/[0.02] via-white/[0.012] to-brand-blue/[0.03] px-5 py-3">
        <SkeletonBar className="h-2.5 w-24 bg-white/[0.045]" />
        <SkeletonBar className="h-2.5 w-20 bg-white/[0.045]" />
      </div>
    </Card>
  );
}

function ProcessTableSkeleton() {
  return (
    <Card className="h-full min-w-0 overflow-hidden">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-brand-cyan/35 to-brand-indigo/25"
      />
      <div className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-2.5 px-5 pb-0 pt-5">
        <div className="min-w-0 space-y-2">
          <SkeletonBar className="h-3.5 w-24" />
          <SkeletonBar className="h-2.5 w-48 bg-white/[0.045]" />
        </div>
        <SkeletonBar className="mt-0.5 h-4 w-12" />
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-5 pb-0.5 pt-4">
        <div className="min-h-0 flex-1 space-y-2.5 overflow-hidden">
          {Array.from({ length: 6 }, (_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 border-b border-line-faint py-1.5 last:border-b-0"
            >
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="size-6 animate-pulse rounded-[7px] bg-white/[0.055] motion-reduce:animate-none"
                />
                <SkeletonBar
                  className="h-2.5 w-28 bg-white/[0.055] sm:w-36"
                />
              </div>
              <div className="flex items-center gap-5">
                <SkeletonBar className="hidden h-2.5 w-10 bg-white/[0.04] sm:block" />
                <SkeletonBar className="h-2.5 w-9 bg-white/[0.04]" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="mt-1 flex items-center justify-between gap-4 border-t border-line-subtle bg-gradient-to-r from-white/[0.02] via-white/[0.012] to-brand-blue/[0.03] px-5 py-3">
        <SkeletonBar className="h-2.5 w-32 bg-white/[0.045]" />
        <SkeletonBar className="h-2.5 w-24 bg-white/[0.045]" />
      </div>
    </Card>
  );
}

interface OverviewSkeletonProps {
  /** Show the retrying hint when the initial request has already failed. */
  retrying: boolean;
  error: string | null;
}

/**
 * Initial loading state that keeps the Overview's context strip, card grid,
 * and 2 × 2 panel layout in place until the first real snapshot arrives.
 */
export function OverviewSkeleton({ retrying, error }: OverviewSkeletonProps) {
  return (
    <div
      className="dashboard-enter space-y-5 xl:space-y-6"
      aria-busy="true"
      aria-label="Loading live telemetry"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 text-[12px] text-ink-400">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-[9px] border border-white/[0.08] bg-white/[0.035] text-ink-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
            <Monitor className="size-3.5" strokeWidth={1.8} aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
            <span className="font-medium text-ink-100">Local API</span>
            <span className="text-ink-600" aria-hidden="true">
              ·
            </span>
            <span>{retrying ? "Waiting for backend" : "Waiting for first snapshot"}</span>
          </div>
        </div>

        <div className="glass-floating inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] text-ink-300">
          <span
            aria-hidden="true"
            className={cn(
              "size-1.5 rounded-full",
              retrying
                ? "bg-status-critical shadow-[0_0_8px_rgba(251,113,133,0.5)]"
                : "animate-pulse bg-brand-cyan shadow-[0_0_8px_rgba(57,213,242,0.55)] motion-reduce:animate-none",
            )}
          />
          <span>
            {retrying ? "Retrying every 1s" : "Connecting to /api/v1/system"}
          </span>
        </div>
      </div>

      {retrying && error ? (
        <p
          role="status"
          className="glass-floating inline-flex max-w-full items-center gap-2 rounded-[10px] px-3 py-2 text-[11.5px] text-ink-400"
        >
          <span className="metric truncate">{error}</span>
          <span className="shrink-0 text-ink-500">Retrying…</span>
        </p>
      ) : null}

      <section aria-label="Loading resource summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4 xl:gap-5">
        <ResourceCardSkeleton />
        <ResourceCardSkeleton />
        <ResourceCardSkeleton />
        <ResourceCardSkeleton />
      </section>

      <section aria-label="Loading performance panels" className="dashboard-panels">
        <ChartPanelSkeleton />
        <ChartPanelSkeleton />
        <ChartPanelSkeleton />
        <ProcessTableSkeleton />
      </section>

      <span className="sr-only" role="status">
        Loading live telemetry from the local Gyscope API.
      </span>
    </div>
  );
}
