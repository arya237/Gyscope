import { AppShell } from "@/components/layout/AppShell";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSystemMetrics } from "@/hooks/useSystemMetrics";
import { deriveTelemetryStatus } from "@/lib/health";
import { OverviewPage } from "@/pages/OverviewPage";

export default function App() {
  const { host, snapshot, history, connection } = useSystemMetrics();
  const status = deriveTelemetryStatus(connection);

  return (
    <TooltipProvider>
      <AppShell host={host} status={status} connection={connection}>
        <OverviewPage
          host={host}
          snapshot={snapshot}
          history={history}
          connection={connection}
        />
      </AppShell>
    </TooltipProvider>
  );
}
