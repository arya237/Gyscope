import { Info } from "lucide-react";

import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { CpuMetrics } from "@/types/monitoring";

import { CpuChipIllustration } from "./CpuChipIllustration";

interface CpuInfoPanelProps {
  cpu: CpuMetrics;
  className?: string;
}

function presentValue(value: string | null | undefined): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

/**
 * Bottom CPU Information panel: four metadata columns from the live backend
 * plus the decorative chip illustration. Missing/null fields render a muted
 * "Unavailable" label instead of guesses; physical cores are never inferred
 * from logical cores.
 */
export function CpuInfoPanel({ cpu, className }: CpuInfoPanelProps) {
  const logicalCores =
    Number.isFinite(cpu.logicalCores) && cpu.logicalCores > 0
      ? String(cpu.logicalCores)
      : null;

  const items: ReadonlyArray<{
    label: string;
    value: string | null;
    emphasize?: boolean;
  }> = [
    { label: "Logical Cores", value: logicalCores, emphasize: true },
    { label: "Architecture", value: presentValue(cpu.architecture) },
    { label: "CPU Model", value: presentValue(cpu.model) },
    { label: "Vendor", value: presentValue(cpu.vendor) },
  ];

  return (
    <Card
      className={cn(
        "cpu-info-panel relative overflow-hidden p-5 sm:p-6",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-brand-blue/60 to-transparent opacity-80"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-16 right-0 size-56 rounded-full bg-[radial-gradient(circle,rgba(56,189,248,0.12),transparent_66%)]"
      />

      <div className="relative flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-6">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <span className="glass-icon-badge flex size-6 shrink-0 items-center justify-center rounded-full bg-brand-blue/[0.16] text-brand-blue">
              <Info className="size-3.5" strokeWidth={2} aria-hidden="true" />
            </span>
            <h2 className="text-[14px] font-semibold tracking-[-0.01em] text-ink-50">
              CPU Information
            </h2>
          </div>

          <dl className="cpu-info-grid mt-4">
            {items.map((item) => {
              const unavailable = item.value === null;
              return (
                <div key={item.label} className="cpu-info-item">
                  <dt className="text-[11.5px] leading-tight text-ink-400">
                    {item.label}
                  </dt>
                  <dd
                    className={cn(
                      "cpu-info-value metric mt-1.5 font-semibold leading-snug tracking-[-0.01em]",
                      item.emphasize ? "text-[20px]" : "text-[14px]",
                      unavailable ? "font-medium text-ink-500" : "text-ink-50",
                    )}
                  >
                    {item.value ?? "Unavailable"}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>

        <div className="mx-auto w-[200px] shrink-0 sm:w-[230px] lg:mx-0 lg:w-[190px] xl:w-[250px]">
          <CpuChipIllustration />
        </div>
      </div>
    </Card>
  );
}
