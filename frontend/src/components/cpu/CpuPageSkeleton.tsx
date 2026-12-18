import { Cpu, Thermometer, BarChart3, Info } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface CpuPageSkeletonProps {
  retrying: boolean;
  error: string | null;
}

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

function GaugePanelSkeleton({ iconIndex }: { iconIndex: 0 | 1 }) {
  const Icon = iconIndex === 0 ? Cpu : Thermometer;
  return (
    <Card className="cpu-summary-card relative h-full overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <SkeletonBar className="h-3.5 w-24" />
          <Icon
            className="size-[17px] text-ink-600"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>
        <div className="mt-4 flex flex-1 items-center gap-3">
          <div className="cpu-gauge-column flex shrink-0 justify-center">
            <div className="relative aspect-[180/146] w-full">
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-[12%] mx-auto block aspect-square w-[78%] animate-pulse rounded-full border-[10px] border-white/[0.055] border-b-transparent border-l-transparent motion-reduce:animate-none"
                style={{ transform: "rotate(-45deg)" }}
              />
              <div className="absolute inset-x-0 top-[52%] flex -translate-y-1/2 flex-col items-center gap-2">
                <SkeletonBar className="h-7 w-16" />
                <SkeletonBar className="h-2.5 w-20 bg-white/[0.045]" />
              </div>
            </div>
          </div>
          <div className="min-w-0 flex-1 space-y-3 border-white/[0.06] sm:border-l sm:pl-3">
            <div className="flex h-[46px] items-end gap-1.5 opacity-60">
              {[42, 68, 54, 80, 62, 48, 72, 58].map((height, index) => (
                <span
                  key={index}
                  aria-hidden="true"
                  className="flex-1 animate-pulse rounded-t-[3px] bg-white/[0.055] motion-reduce:animate-none"
                  style={{
                    height: `${height}%`,
                    animationDelay: `${index * 60}ms`,
                  }}
                />
              ))}
            </div>
            <div className="space-y-1.5">
              <SkeletonBar className="h-2.5 w-full bg-white/[0.045]" />
              <SkeletonBar className="h-2.5 w-full bg-white/[0.04]" />
              <SkeletonBar className="h-2.5 w-full bg-white/[0.04]" />
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function LoadPanelSkeleton() {
  return (
    <Card className="cpu-summary-card cpu-load-card relative h-full overflow-hidden p-5">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-3">
          <SkeletonBar className="h-3.5 w-24" />
          <BarChart3
            className="size-[17px] text-ink-600"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </div>
        <div className="mt-4 grid flex-1 grid-cols-3 items-center">
          {[0, 1, 2].map((index) => (
            <div
              key={index}
              className={cn(
                "flex flex-col items-center gap-2.5 px-1.5 sm:px-3",
                index > 0 && "border-l border-white/[0.06]",
              )}
            >
              <SkeletonBar className="h-6 w-12" />
              <SkeletonBar className="h-2.5 w-9 bg-white/[0.045]" />
              <div className="flex h-[40px] w-full max-w-[132px] items-end gap-1 opacity-60">
                {[35, 62, 48, 74, 55, 68].map((height, barIndex) => (
                  <span
                    key={barIndex}
                    aria-hidden="true"
                    className="flex-1 animate-pulse rounded-t-[3px] bg-white/[0.05] motion-reduce:animate-none"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${barIndex * 60}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

function ChartPanelSkeleton({ accent }: { accent: "cyan" | "orange" }) {
  return (
    <Card className="cpu-chart-card h-full min-w-0 overflow-hidden">
      <span
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent to-transparent opacity-80",
          accent === "cyan" ? "via-brand-cyan/50" : "via-[#fb923c]/55",
        )}
      />
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2.5 px-5 pt-5">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="size-4 animate-pulse rounded-[5px] bg-white/[0.06] motion-reduce:animate-none"
          />
          <SkeletonBar className="h-3.5 w-36" />
        </div>
        <SkeletonBar className="h-6 w-28 rounded-full bg-white/[0.05]" />
      </div>
      <div className="px-1.5 pb-3 pt-4">
        <div className="cpu-chart-canvas overflow-hidden rounded-[10px] border border-white/[0.04] bg-gradient-to-b from-white/[0.03] via-white/[0.012] to-transparent">
          <div className="flex h-full flex-col justify-between px-5 py-5">
            <div className="flex h-full items-end gap-2.5 opacity-60">
              {[34, 48, 42, 58, 50, 68, 62, 55, 74, 60, 52, 46, 64, 58, 49].map(
                (height, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className="flex-1 animate-pulse rounded-t-[4px] bg-white/[0.055] motion-reduce:animate-none"
                    style={{
                      height: `${height}%`,
                      animationDelay: `${index * 45}ms`,
                    }}
                  />
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

function InfoPanelSkeleton() {
  return (
    <Card className="cpu-info-panel relative overflow-hidden p-5 sm:p-6">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent"
      />
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <Info
              className="size-4 text-ink-600"
              strokeWidth={1.9}
              aria-hidden="true"
            />
            <SkeletonBar className="h-3.5 w-32" />
          </div>
          <div className="cpu-info-grid mt-4">
            {[0, 1, 2, 3].map((index) => (
              <div key={index} className="cpu-info-item space-y-2">
                <SkeletonBar
                  className={cn(
                    "h-2.5 bg-white/[0.045]",
                    index === 0 ? "w-20" : "w-16",
                  )}
                />
                <SkeletonBar
                  className={cn(
                    index === 0 ? "h-6" : "h-4",
                    index === 2 ? "w-28" : "w-20",
                  )}
                />
              </div>
            ))}
          </div>
        </div>
        <div className="mx-auto h-[112px] w-[200px] shrink-0 animate-pulse rounded-[14px] border border-white/[0.05] bg-white/[0.025] motion-reduce:animate-none sm:w-[230px] lg:mx-0 lg:w-[190px] xl:w-[250px]" />
      </div>
    </Card>
  );
}

/**
 * Layout-preserving CPU Performance skeleton shown until the first live
 * snapshot arrives. Uses the same responsive grid classes as the real page.
 */
export function CpuPageSkeleton({ retrying, error }: CpuPageSkeletonProps) {
  return (
    <div
      className="dashboard-enter space-y-5 xl:space-y-6"
      aria-busy="true"
      aria-label="Loading CPU telemetry"
    >
      {retrying ? (
        <p
          role="status"
          className="glass-floating inline-flex max-w-full flex-wrap items-center gap-2 rounded-[10px] px-3 py-2 text-[11.5px] text-ink-400"
        >
          <span className="font-medium text-ink-200">
            Waiting for the local API
          </span>
          {error ? (
            <span className="metric truncate text-ink-400">{error}</span>
          ) : null}
          <span className="shrink-0 text-ink-500">Retrying…</span>
        </p>
      ) : null}

      <section aria-label="Loading CPU summary" className="cpu-top-grid">
        <GaugePanelSkeleton iconIndex={0} />
        <GaugePanelSkeleton iconIndex={1} />
        <LoadPanelSkeleton />
      </section>

      <section aria-label="Loading CPU history" className="cpu-history-grid">
        <ChartPanelSkeleton accent="cyan" />
        <ChartPanelSkeleton accent="orange" />
      </section>

      <InfoPanelSkeleton />

      <span className="sr-only" role="status">
        Loading CPU telemetry from the local Gyscope API.
      </span>
    </div>
  );
}
