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

export type NavItemStatus = "ready" | "planned";

export interface NavItem {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Only "overview" is implemented in Phase 1; the rest are visual placeholders. */
  status: NavItemStatus;
}

export const NAV_ITEMS: readonly NavItem[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard, status: "ready" },
  { id: "cpu", label: "CPU", icon: Cpu, status: "planned" },
  { id: "memory", label: "Memory", icon: MemoryStick, status: "planned" },
  { id: "gpu", label: "GPU", icon: Gpu, status: "planned" },
  { id: "disk", label: "Disk", icon: HardDrive, status: "planned" },
  { id: "network", label: "Network", icon: Network, status: "planned" },
  { id: "processes", label: "Processes", icon: ListTree, status: "planned" },
  { id: "settings", label: "Settings", icon: Settings, status: "planned" },
];
