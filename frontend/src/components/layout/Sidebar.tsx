import { Server } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { HostInfo, TelemetryConnection } from "@/types/monitoring";

import { GyscopeLogo } from "./GyscopeLogo";
import {
  NAV_ITEMS,
  type NavItem,
  type PageId,
} from "./navItems";

interface SidebarContentProps {
  host: HostInfo | null;
  connection: TelemetryConnection;
  currentPage: PageId;
  /** Collapsed 76px icon rail (md → lg) vs. expanded 244px panel. */
  collapsed?: boolean;
  onNavigate: (page: PageId) => void;
}

function feedBadge(connection: TelemetryConnection) {
  if (connection.mode === "mock") {
    return { label: "Mock", variant: "accent" as const };
  }
  if (connection.mode === "connecting") {
    return { label: "Connecting", variant: "accent" as const };
  }
  if (connection.mode === "disconnected" || connection.mode === "offline") {
    return { label: "Disconnected", variant: "critical" as const };
  }
  if (connection.freshness === "stale") {
    return { label: "Stale", variant: "warning" as const };
  }
  return { label: "Live", variant: "healthy" as const };
}

function connectionDotClass(connection: TelemetryConnection): string {
  if (connection.mode === "disconnected" || connection.mode === "offline") {
    return "bg-status-critical";
  }
  if (connection.mode === "live" && connection.freshness === "stale") {
    return "bg-status-warning";
  }
  if (connection.mode === "live") return "bg-status-healthy";
  return "bg-brand-cyan";
}

function connectionSummary(connection: TelemetryConnection): string {
  const intervalSeconds = Math.max(1, Math.round(connection.intervalMs / 1000));
  if (connection.mode === "mock") {
    return `Mock data · ${intervalSeconds}s interval`;
  }
  if (connection.mode === "connecting") {
    return `Connecting · ${intervalSeconds}s interval`;
  }
  if (connection.mode === "disconnected" || connection.mode === "offline") {
    return `Disconnected · retrying every ${intervalSeconds}s`;
  }
  if (connection.freshness === "stale") {
    return `Stale telemetry · ${intervalSeconds}s interval`;
  }
  return `Live telemetry · ${intervalSeconds}s interval`;
}

function SidebarNavItem({
  item,
  collapsed,
  activePage,
  onNavigate,
}: {
  item: NavItem;
  collapsed: boolean;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}) {
  const Icon = item.icon;
  const targetPage = item.status === "ready" ? item.page : undefined;
  const isActive = targetPage !== undefined && targetPage === activePage;
  const isPlanned = targetPage === undefined;

  const button = (
    <button
      type="button"
      aria-current={isActive ? "page" : undefined}
      aria-disabled={isPlanned ? true : undefined}
      onClick={targetPage ? () => onNavigate(targetPage) : undefined}
      className={cn(
        "group relative flex h-10 w-full items-center rounded-[11px] border text-[13px] font-medium outline-none transition-[color,background-color,border-color,box-shadow] duration-200 focus-visible:ring-2 focus-visible:ring-brand-cyan/60",
        collapsed ? "justify-center" : "gap-2.5 px-2.5",
        targetPage ? "cursor-pointer" : "cursor-default",
        isActive
          ? "glass-nav-active text-ink-50"
          : isPlanned
            ? "border-transparent text-ink-400 hover:border-white/[0.06] hover:bg-white/[0.035] hover:text-ink-300"
            : "border-transparent text-ink-400 hover:bg-white/[0.04] hover:text-ink-100",
      )}
    >
      {isActive ? (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-5 w-[2px] -translate-y-1/2 rounded-full bg-gradient-to-b from-brand-cyan to-brand-blue shadow-[0_0_10px_rgba(34,211,238,0.7)]"
        />
      ) : null}

      <span
        aria-hidden="true"
        className={cn(
          "glass-icon-badge flex size-7 shrink-0 items-center justify-center rounded-[8px] transition-colors duration-200",
          isActive
            ? "bg-brand-cyan/[0.14] text-brand-cyan shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_0_14px_-6px_rgba(56,189,248,0.7)]"
            : isPlanned
              ? "bg-white/[0.02] text-ink-500 group-hover:bg-white/[0.04] group-hover:text-ink-400"
              : "bg-white/[0.03] text-ink-400 group-hover:bg-white/[0.06] group-hover:text-ink-200",
        )}
      >
        <Icon className="size-[15px]" strokeWidth={1.8} aria-hidden="true" />
      </span>

      {!collapsed ? (
        <>
          <span className={cn("truncate", isActive && "font-medium")}>
            {item.label}
          </span>
          {isPlanned ? (
            <span className="ml-auto text-[10px] font-medium uppercase tracking-[0.12em] text-ink-500">
              Soon
            </span>
          ) : null}
        </>
      ) : null}
    </button>
  );

  if (isPlanned || collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent
          side={collapsed ? "right" : "top"}
          sideOffset={collapsed ? 12 : 8}
        >
          <p className="font-medium text-ink-100">{item.label}</p>
          {isPlanned ? (
            <p className="mt-0.5 text-ink-400">Planned for a later phase.</p>
          ) : null}
        </TooltipContent>
      </Tooltip>
    );
  }

  return button;
}

/**
 * Shared sidebar body. Desktop renders it twice (rail at md, expanded at lg —
 * only one is visible per breakpoint); the mobile sheet always uses the
 * expanded layout.
 */
export function SidebarContent({
  host,
  connection,
  currentPage,
  collapsed = false,
  onNavigate,
}: SidebarContentProps) {
  const badge = feedBadge(connection);
  const dotClass = connectionDotClass(connection);
  const summary = connectionSummary(connection);
  const hostName = host?.hostname;
  const hostDetails = [host?.os, host?.arch].filter(Boolean).join(" · ");

  return (
    <div className="flex h-full flex-col">
      <div
        className={cn(
          "flex h-[68px] shrink-0 items-center gap-3 border-b border-white/[0.06]",
          collapsed ? "justify-center" : "px-5",
        )}
      >
        <GyscopeLogo />
        {!collapsed ? (
          <div className="min-w-0 leading-none">
            <p className="text-[15.5px] font-semibold tracking-[-0.015em] text-ink-50">
              Gyscope
            </p>
            <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-ink-500">
              System monitor
            </p>
          </div>
        ) : null}
      </div>

      <nav
        aria-label="Primary"
        className={cn("flex-1 pt-4", collapsed ? "px-3" : "px-4")}
      >
        {!collapsed ? (
          <div className="flex items-center gap-2 px-3 pb-2">
            <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-ink-500">
              Monitor
            </p>
            <span aria-hidden="true" className="h-px flex-1 bg-line-faint" />
          </div>
        ) : null}
        <ul className="space-y-1">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <SidebarNavItem
                item={item}
                collapsed={collapsed}
                activePage={currentPage}
                onNavigate={onNavigate}
              />
            </li>
          ))}
        </ul>
      </nav>

      {collapsed ? (
        <div className="flex shrink-0 flex-col items-center gap-2 border-t border-line-subtle px-3 pb-5 pt-4">
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={
                  hostName
                    ? `Local host: ${hostName}. ${summary}.`
                    : `Local API. ${summary}.`
                }
                className="glass-control relative flex size-10 cursor-default items-center justify-center rounded-[12px] text-ink-300 outline-none transition-colors duration-150 hover:border-line-strong hover:text-ink-100 focus-visible:ring-2 focus-visible:ring-brand-cyan/60"
              >
                <Server className="size-4" strokeWidth={1.7} aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -right-0.5 -top-0.5 size-2 rounded-full border-2 border-midnight-900",
                    dotClass,
                  )}
                />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" sideOffset={12}>
              <p className="font-medium text-ink-100">
                {hostName ?? "Local API"}
              </p>
              {hostDetails ? (
                <p className="mt-0.5 text-ink-400">{hostDetails}</p>
              ) : null}
              <p className="mt-1 text-ink-500">{summary}</p>
            </TooltipContent>
          </Tooltip>
        </div>
      ) : (
        <div className="shrink-0 border-t border-line-subtle px-4 pb-4 pt-4">
          <div className="glass-control rounded-[12px] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1.5">
              <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap text-[10.5px] font-medium uppercase tracking-[0.13em] text-ink-500">
                <Server className="size-3" strokeWidth={1.8} aria-hidden="true" />
                Local host
              </span>
              <Badge
                variant={badge.variant}
                className="px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.08em]"
              >
                {badge.label}
              </Badge>
            </div>
            {hostName ? (
              <p className="mt-2.5 truncate text-[13px] font-medium text-ink-100">
                {hostName}
              </p>
            ) : null}
            {hostDetails ? (
              <p className="mt-0.5 truncate text-[11.5px] text-ink-400">
                {hostDetails}
              </p>
            ) : null}
            {!hostName && !hostDetails ? (
              <p className="mt-2.5 text-[11.5px] text-ink-400">{summary}</p>
            ) : null}
          </div>
          <p className="mt-3 flex items-center justify-between px-1 text-[11px] text-ink-500">
            <span>Local API</span>
            <span className="metric">v0.1.0</span>
          </p>
        </div>
      )}
    </div>
  );
}

interface SidebarProps {
  host: HostInfo | null;
  connection: TelemetryConnection;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

/**
 * Persistent desktop navigation: full 244px panel at lg+, compact 76px rail
 * at md–lg. Below md the header menu button opens MobileNav instead.
 */
export function Sidebar({
  host,
  connection,
  currentPage,
  onNavigate,
}: SidebarProps) {
  return (
    <>
      <aside
        aria-label="Sidebar"
        className="fixed inset-y-0 left-0 z-40 hidden w-[76px] md:block lg:hidden"
      >
        <div className="glass-sidebar h-full">
          <SidebarContent
            host={host}
            connection={connection}
            currentPage={currentPage}
            collapsed
            onNavigate={onNavigate}
          />
        </div>
      </aside>
      <aside
        aria-label="Sidebar"
        className="fixed inset-y-0 left-0 z-40 hidden w-[244px] lg:block"
      >
        <div className="glass-sidebar h-full">
          <SidebarContent
            host={host}
            connection={connection}
            currentPage={currentPage}
            onNavigate={onNavigate}
          />
        </div>
      </aside>
    </>
  );
}
