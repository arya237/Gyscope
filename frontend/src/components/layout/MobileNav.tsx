import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import type { HostInfo, TelemetryConnection } from "@/types/monitoring";

import type { PageId } from "./navItems";
import { SidebarContent } from "./Sidebar";

interface MobileNavProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  host: HostInfo | null;
  connection: TelemetryConnection;
  currentPage: PageId;
  onNavigate: (page: PageId) => void;
}

/** Off-canvas navigation drawer for narrow windows (below the md breakpoint). */
export function MobileNav({
  open,
  onOpenChange,
  host,
  connection,
  currentPage,
  onNavigate,
}: MobileNavProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        aria-describedby={undefined}
        className="p-0 md:hidden"
      >
        <SheetTitle className="sr-only">Navigation</SheetTitle>
        <SidebarContent
          host={host}
          connection={connection}
          currentPage={currentPage}
          onNavigate={(page) => {
            onNavigate(page);
            onOpenChange(false);
          }}
        />
      </SheetContent>
    </Sheet>
  );
}
