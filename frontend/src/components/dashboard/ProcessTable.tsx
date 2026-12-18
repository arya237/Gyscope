import { useMemo } from "react";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { formatBytes, formatPercent, processMonogram } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ProcessInfo } from "@/types/monitoring";

const GIB = 1024 ** 3;
const MAX_DISPLAYED_PROCESSES = 15;

function formatProcessMemory(bytes: number): string {
  return formatBytes(bytes, bytes >= GIB ? 2 : 0);
}

/**
 * The backend exposes memory_usage in its DTO but currently leaves it at 0
 * (internal/application/process never assigns it). Prefer a populated API
 * value; otherwise derive the real RSS share from process.memory / total RAM
 * instead of showing a misleading 0.0% for every process.
 */
function resolveMemoryPercent(
  process: ProcessInfo,
  memoryTotal: number,
): number | null {
  if (Number.isFinite(process.memoryUsage) && process.memoryUsage > 0) {
    return process.memoryUsage;
  }
  if (Number.isFinite(memoryTotal) && memoryTotal > 0) {
    return (process.memory / memoryTotal) * 100;
  }
  return null;
}

interface ProcessTableProps {
  processes: ProcessInfo[];
  /** Total physical memory in bytes from the same snapshot. */
  memoryTotal: number;
  className?: string;
}

/**
 * Read-only live process table. Rows are sorted by resident memory descending
 * (matching the table description) and capped for a stable panel height.
 */
export function ProcessTable({
  processes,
  memoryTotal,
  className,
}: ProcessTableProps) {
  const displayed = useMemo(
    () =>
      [...processes]
        .sort((a, b) => b.memory - a.memory)
        .slice(0, MAX_DISPLAYED_PROCESSES),
    [processes],
  );

  const hasProcesses = displayed.length > 0;

  return (
    <Card className={cn("h-full min-w-0 overflow-hidden", className)}>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 z-10 h-px bg-gradient-to-r from-transparent via-brand-cyan/40 to-brand-indigo/25 opacity-80"
      />

      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-x-4 gap-y-2.5 px-5 pb-0 pt-5">
        <div className="min-w-0 space-y-1">
          <CardTitle>Processes</CardTitle>
          <CardDescription>
            Ranked by resident memory · live snapshot
          </CardDescription>
        </div>
        <span className="mt-0.5 inline-flex shrink-0 items-center gap-1.5 text-[11px] text-ink-400">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-brand-cyan shadow-[0_0_8px_rgba(34,211,238,0.55)]"
          />
          <span className="metric font-medium text-ink-200">
            {displayed.length}
          </span>
          {processes.length > displayed.length ? (
            <span className="metric">of {processes.length}</span>
          ) : null}
          shown
        </span>
      </CardHeader>

      <CardContent className="flex min-h-0 flex-1 flex-col px-0 pb-0.5 pt-4">
        <div className="process-scroll min-h-0 flex-1 overflow-auto">
          {hasProcesses ? (
            <table className="w-full table-fixed border-collapse text-left">
              <caption className="sr-only">
                Processes ranked by resident memory usage
              </caption>
              <colgroup>
                <col />
                <col className="w-[52px] sm:w-[68px]" />
                <col className="w-[58px] sm:w-[68px]" />
                <col className="w-[144px] sm:w-[176px]" />
              </colgroup>
              <thead>
                <tr>
                  <th
                    scope="col"
                    className="sticky top-0 z-10 border-b border-white/[0.06] bg-[rgb(10_18_34/0.82)] py-2.5 pl-4 pr-2 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-400 backdrop-blur-md sm:pl-5 sm:pr-3"
                  >
                    Process
                  </th>
                  <th
                    scope="col"
                    className="sticky top-0 z-10 border-b border-white/[0.06] bg-[rgb(10_18_34/0.82)] px-2 py-2.5 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-400 backdrop-blur-md sm:px-3"
                  >
                    PID
                  </th>
                  <th
                    scope="col"
                    className="sticky top-0 z-10 border-b border-white/[0.06] bg-[rgb(10_18_34/0.82)] px-2 py-2.5 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-400 backdrop-blur-md sm:px-3"
                  >
                    CPU
                  </th>
                  <th
                    scope="col"
                    className="sticky top-0 z-10 border-b border-white/[0.06] bg-[rgb(10_18_34/0.82)] py-2.5 pl-2 pr-4 text-right text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ink-400 backdrop-blur-md sm:pl-3 sm:pr-5"
                  >
                    Memory
                  </th>
                </tr>
              </thead>
              <tbody>
                {displayed.map((process) => {
                  const memoryPercent = resolveMemoryPercent(
                    process,
                    memoryTotal,
                  );
                  return (
                    <tr
                      key={process.pid}
                      className="border-b border-line-faint transition-colors duration-150 last:border-b-0 hover:bg-white/[0.035]"
                    >
                      <td className="py-1.5 pl-4 pr-2 sm:pl-5 sm:pr-3">
                        <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                          <span
                            aria-hidden="true"
                            className="glass-icon-badge flex size-6 shrink-0 items-center justify-center rounded-[7px] bg-white/[0.04] text-[10px] font-semibold text-ink-200"
                          >
                            {processMonogram(process.name)}
                          </span>
                          <span className="min-w-0 truncate text-[13px] font-medium text-ink-100">
                            {process.name}
                          </span>
                        </div>
                      </td>
                      <td className="metric tabular-nums whitespace-nowrap px-2 py-1.5 text-right font-mono text-[11px] text-ink-400 sm:px-3">
                        {process.pid}
                      </td>
                      <td className="metric tabular-nums whitespace-nowrap px-2 py-1.5 text-right text-[12.5px] text-ink-100 sm:px-3">
                        {process.cpuUsage.toFixed(1)}
                        <span className="text-ink-500">%</span>
                      </td>
                      <td className="metric tabular-nums whitespace-nowrap py-1.5 pl-2 pr-4 text-right text-[12.5px] text-ink-100 sm:pl-3 sm:pr-5">
                        <div className="flex items-center justify-end gap-2">
                          <span className="tabular-nums">
                            {formatProcessMemory(process.memory)}
                          </span>
                          {memoryPercent !== null ? (
                            <span className="shrink-0 whitespace-nowrap text-right text-[11px] tabular-nums text-ink-500">
                              {formatPercent(memoryPercent)}
                            </span>
                          ) : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-1.5 px-6 text-center">
              <p className="text-[13px] font-medium text-ink-200">
                No processes reported
              </p>
              <p className="text-[11.5px] text-ink-500">
                The latest snapshot from the local API contained no process
                rows.
              </p>
            </div>
          )}
        </div>
      </CardContent>

      <CardFooter className="mt-1 flex-wrap justify-between gap-x-4 gap-y-1 border-t border-line-subtle bg-gradient-to-r from-white/[0.02] via-white/[0.012] to-brand-blue/[0.03] px-5 py-3 text-[11.5px] text-ink-400">
        <span>Resident set size (RSS) ranking</span>
        <span>Live telemetry · 1s refresh</span>
      </CardFooter>
    </Card>
  );
}
