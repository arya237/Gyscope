import { useCallback, useEffect, useState } from "react";

import { AppShell } from "@/components/layout/AppShell";
import {
  PAGE_META,
  pageIdFromPath,
  type PageId,
} from "@/components/layout/navItems";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSystemMetrics } from "@/hooks/useSystemMetrics";
import { deriveTelemetryStatus } from "@/lib/health";
import { CpuPage } from "@/pages/CpuPage";
import { OverviewPage } from "@/pages/OverviewPage";

export default function App() {
  const { host, snapshot, history, connection } = useSystemMetrics();
  const status = deriveTelemetryStatus(connection);
  const [currentPage, setCurrentPage] = useState<PageId>(() =>
    pageIdFromPath(window.location.pathname),
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPage(pageIdFromPath(window.location.pathname));
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const page = PAGE_META[currentPage];

  useEffect(() => {
    document.title = `${page.title} · Gyscope`;
  }, [page.title]);

  const navigate = useCallback((nextPage: PageId) => {
    const next = PAGE_META[nextPage];
    if (window.location.pathname !== next.path) {
      window.history.pushState({}, "", next.path);
    }
    setCurrentPage(nextPage);
    window.scrollTo({ top: 0, behavior: "auto" });
  }, []);

  return (
    <TooltipProvider>
      <AppShell
        host={host}
        status={status}
        connection={connection}
        page={page}
        currentPage={currentPage}
        onNavigate={navigate}
      >
        {currentPage === "cpu" ? (
          <CpuPage
            snapshot={snapshot}
            history={history}
            connection={connection}
          />
        ) : (
          <OverviewPage
            host={host}
            snapshot={snapshot}
            history={history}
            connection={connection}
          />
        )}
      </AppShell>
    </TooltipProvider>
  );
}
