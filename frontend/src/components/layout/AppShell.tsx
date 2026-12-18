import { useState, type ReactNode } from "react";

import type {
  HostInfo,
  TelemetryConnection,
  TelemetryStatus,
} from "@/types/monitoring";

import type { PageId, PageMeta } from "./navItems";

import { Header } from "./Header";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  host: HostInfo | null;
  status: TelemetryStatus;
  connection: TelemetryConnection;
  page: PageMeta;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
  children: ReactNode;
}

/**
 * Application shell: midnight ambient backdrop, persistent desktop sidebar /
 * compact rail, sticky glass header, and the responsive main content column.
 */
export function AppShell({
  host,
  status,
  connection,
  page,
  currentPage,
  onNavigate,
  children,
}: AppShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="relative min-h-dvh">
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-[10px] focus:border focus:border-brand-cyan/40 focus:bg-midnight-800 focus:px-4 focus:py-2 focus:text-[13px] focus:font-medium focus:text-ink-50 focus:shadow-lg"
      >
        Skip to main content
      </a>

      <Sidebar
        host={host}
        connection={connection}
        currentPage={currentPage}
        onNavigate={onNavigate}
      />
      <MobileNav
        open={mobileNavOpen}
        onOpenChange={setMobileNavOpen}
        host={host}
        connection={connection}
        currentPage={currentPage}
        onNavigate={onNavigate}
      />

      <div className="relative md:pl-[76px] lg:pl-[244px]">
        <Header
          page={page}
          status={status}
          connection={connection}
          onOpenNav={() => setMobileNavOpen(true)}
        />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto w-full max-w-[1640px] px-4 pb-10 pt-5 focus:outline-none sm:px-6 sm:pt-6 xl:px-8 xl:pb-12 xl:pt-7"
        >
          {children}
        </main>
      </div>
    </div>
  );
}
