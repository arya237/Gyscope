import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import type {
  TelemetryConnection,
  TelemetryStatus,
} from "@/types/monitoring";

import type { PageMeta } from "./navItems";

const statusToneStyles: Record<
  TelemetryStatus["tone"],
  { pill: string; dot: string }
> = {
  info: {
    pill: "[--glass-tint:rgba(34,211,238,0.08)] [--glass-tint-border:rgba(34,211,238,0.26)] text-brand-cyan",
    dot: "bg-brand-cyan shadow-[0_0_9px_rgba(34,211,238,0.55)]",
  },
  healthy: {
    pill: "[--glass-tint:rgba(52,211,153,0.08)] [--glass-tint-border:rgba(52,211,153,0.26)] text-status-healthy",
    dot: "bg-status-healthy shadow-[0_0_9px_rgba(52,211,153,0.55)]",
  },
  warning: {
    pill: "[--glass-tint:rgba(251,191,36,0.09)] [--glass-tint-border:rgba(251,191,36,0.28)] text-status-warning",
    dot: "bg-status-warning shadow-[0_0_9px_rgba(251,191,36,0.52)]",
  },
  critical: {
    pill: "[--glass-tint:rgba(251,113,133,0.09)] [--glass-tint-border:rgba(251,113,133,0.28)] text-status-critical",
    dot: "bg-status-critical shadow-[0_0_9px_rgba(251,113,133,0.52)]",
  },
};

interface HeaderProps {
  page: PageMeta;
  status: TelemetryStatus;
  connection: TelemetryConnection;
  onOpenNav: () => void;
}

function connectionPresentation(connection: TelemetryConnection) {
  const isLive = connection.mode === "live";
  const isConnecting = connection.mode === "connecting";
  const isDisconnected =
    connection.mode === "disconnected" || connection.mode === "offline";
  const isMock = connection.mode === "mock";
  const isStale = isLive && connection.freshness === "stale";

  if (isMock) {
    return {
      label: "Mock feed",
      title: "Simulated telemetry",
      description:
        "Isolated mock preview. The Go API is not connected in this preview.",
      dotClass: "bg-brand-cyan",
      ping: true,
      showInterval: true,
    };
  }

  if (isConnecting) {
    return {
      label: "Connecting",
      title: "Connecting to local API",
      description: "Requesting the latest snapshot from /api/v1/system.",
      dotClass: "bg-brand-cyan",
      ping: true,
      showInterval: true,
    };
  }

  if (isDisconnected) {
    return {
      label: "Disconnected",
      title: "API disconnected",
      description: `${connection.error ?? "Unable to reach the local Gyscope API."} Showing the last successful snapshot when available; retrying every second.`,
      dotClass: "bg-status-critical",
      ping: false,
      showInterval: false,
    };
  }

  if (isStale) {
    return {
      label: "Live",
      title: "Connected · stale telemetry",
      description:
        "The API is reachable, but snapshot timestamps have stopped advancing.",
      dotClass: "bg-status-warning",
      ping: false,
      showInterval: true,
    };
  }

  return {
    label: "Live",
    title: "Live telemetry",
    description: "Connected to the local Gyscope API; polling every second.",
    dotClass: "bg-status-healthy",
    ping: true,
    showInterval: true,
  };
}

/**
 * Top bar: page title, neutral telemetry freshness status, and the live API
 * connection indicator. Neither pill claims overall host health because the
 * backend exposes connectivity/freshness only.
 */
export function Header({
  page,
  status,
  connection,
  onOpenNav,
}: HeaderProps) {
  const tone = statusToneStyles[status.tone];
  const feed = connectionPresentation(connection);
  const intervalLabel = `${Math.max(1, Math.round(connection.intervalMs / 1000))}s`;
  const PageIcon = page.icon;

  return (
    <header className="glass-header sticky top-0 z-30 border-b border-line-subtle">
      <div className="flex h-[68px] items-center justify-between gap-3 px-4 sm:px-6 xl:px-8">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={onOpenNav}
            aria-label="Open navigation"
          >
            <Menu className="size-[18px]" strokeWidth={1.8} aria-hidden="true" />
          </Button>
          {PageIcon ? (
            <span
              aria-hidden="true"
              className="glass-icon-badge hidden size-9 shrink-0 items-center justify-center rounded-[11px] bg-brand-cyan/[0.12] text-brand-cyan xs:flex"
            >
              <PageIcon className="size-[18px]" strokeWidth={1.8} />
            </span>
          ) : null}
          <div className="min-w-0">
            <h1 className="truncate text-[16px] font-semibold tracking-[-0.02em] text-ink-50 sm:text-[18px]">
              {page.title}
            </h1>
            <p className="hidden truncate text-[12px] text-ink-400 sm:block">
              {page.subtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {page.id === "cpu" && connection.lastSuccessAt !== null ? (
            <span className="glass-floating hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px] text-ink-400 xl:inline-flex">
              Updated
              <span className="metric font-medium text-ink-100">
                {formatClock(connection.lastSuccessAt)}
              </span>
            </span>
          ) : null}

          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role="status"
                tabIndex={0}
                className={cn(
                  "glass-floating inline-flex cursor-default items-center gap-2 rounded-full px-2.5 py-1.5 text-[11.5px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-brand-cyan/60 sm:px-3",
                  tone.pill,
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("size-1.5 rounded-full", tone.dot)}
                />
                <span className="hidden sm:inline">{status.label}</span>
                <span className="sm:hidden">{status.shortLabel}</span>
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium text-ink-100">{status.label}</p>
              <p className="mt-0.5 text-ink-400">{status.description}</p>
              {connection.lastSuccessAt !== null ? (
                <p className="metric mt-1 text-[11px] text-ink-500">
                  Last successful update{" "}
                  {formatClock(connection.lastSuccessAt)}
                </p>
              ) : null}
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="hidden h-5 sm:block" />

          <Tooltip>
            <TooltipTrigger asChild>
              <span
                role="status"
                tabIndex={0}
                className="glass-floating hidden cursor-default items-center gap-2 rounded-full px-2.5 py-1.5 text-[11.5px] font-medium text-ink-200 outline-none transition-colors duration-150 hover:border-line-strong hover:text-ink-50 focus-visible:ring-2 focus-visible:ring-brand-cyan/60 sm:inline-flex sm:px-3"
              >
                <span className="relative flex size-1.5" aria-hidden="true">
                  {feed.ping ? (
                    <span
                      className={cn(
                        "absolute inline-flex h-full w-full rounded-full opacity-50 motion-safe:animate-ping",
                        feed.dotClass,
                      )}
                      style={{ animationDuration: "2.6s" }}
                    />
                  ) : null}
                  <span
                    className={cn(
                      "relative inline-flex size-1.5 rounded-full",
                      feed.dotClass,
                    )}
                  />
                </span>
                <span>{feed.label}</span>
                {feed.showInterval ? (
                  <span className="metric hidden text-[11px] text-ink-500 xs:inline">
                    {intervalLabel}
                  </span>
                ) : null}
              </span>
            </TooltipTrigger>
            <TooltipContent>
              <p className="font-medium text-ink-100">{feed.title}</p>
              <p className="mt-0.5 text-ink-400">{feed.description}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
