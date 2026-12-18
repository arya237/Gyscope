import {
  Cpu,
  Gpu,
  HardDrive,
  LayoutDashboard,
  ListTree,
  MemoryStick,
  Network,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type PageId = "overview" | "cpu";
export type NavItemStatus = "ready" | "planned";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Ready destinations navigate to a page; planned entries are placeholders. */
  status: NavItemStatus;
  page?: PageId;
}

export interface PageMeta {
  id: PageId;
  path: string;
  title: string;
  subtitle: string;
  /** Optional icon shown beside the header title. */
  icon?: LucideIcon;
}

export const PAGE_META: Record<PageId, PageMeta> = {
  overview: {
    id: "overview",
    path: "/",
    title: "Overview",
    subtitle: "Real-time system telemetry",
  },
  cpu: {
    id: "cpu",
    path: "/cpu",
    title: "CPU Performance",
    subtitle: "Real-time CPU usage, temperature and load",
    icon: Cpu,
  },
};

export const NAV_ITEMS: readonly NavItem[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LayoutDashboard,
    status: "ready",
    page: "overview",
  },
  {
    id: "cpu",
    label: "CPU",
    icon: Cpu,
    status: "ready",
    page: "cpu",
  },
  { id: "memory", label: "Memory", icon: MemoryStick, status: "planned" },
  { id: "gpu", label: "GPU", icon: Gpu, status: "planned" },
  { id: "disk", label: "Disk", icon: HardDrive, status: "planned" },
  { id: "network", label: "Network", icon: Network, status: "planned" },
  { id: "processes", label: "Processes", icon: ListTree, status: "planned" },
  { id: "settings", label: "Settings", icon: Settings, status: "planned" },
];

/** Map the browser pathname to a supported top-level page. */
export function pageIdFromPath(pathname: string): PageId {
  const normalized = pathname.replace(/\/+$/, "") || "/";
  return normalized === PAGE_META.cpu.path ? "cpu" : "overview";
}
