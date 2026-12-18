import type { HostInfo } from "@/types/monitoring";

/**
 * Centralized mock machine profile. Every simulated value in Phase 1 is
 * derived from these fixtures so the dashboard reads like one coherent
 * workstation rather than unrelated placeholder numbers.
 */

const KIB = 1024;
const MIB = KIB * 1024;
const GIB = MIB * 1024;

export const MOCK_HOST: HostInfo = {
  hostname: "gyscope-workstation",
  os: "Linux 6.11.4",
  arch: "x86_64",
  uptimeSeconds: 4 * 86_400 + 7 * 3_600 + 22 * 60,
};

export const MOCK_MACHINE = {
  logicalCores: 16,
  memoryTotal: 16 * GIB,
  diskTotal: Math.round(953.9 * GIB),
  diskUsed: Math.round(487.6 * GIB),
  networkDownloadTotal: Math.round(14.2 * GIB),
  networkUploadTotal: Math.round(2.7 * GIB),
  gpu: {
    name: "NVIDIA GeForce RTX 4070",
    memoryTotal: 12 * GIB,
  },
} as const;

export interface ProcessFixture {
  name: string;
  pid: number;
  /** Typical CPU share (percent of one core-equivalent scale used by the mock). */
  baseCpu: number;
  /** Resident memory in bytes. */
  memory: number;
}

/** Eight realistic Linux desktop/workstation processes, ranked by memory. */
export const PROCESS_FIXTURES: readonly ProcessFixture[] = [
  { name: "firefox", pid: 4821, baseCpu: 11.4, memory: Math.round(2.84 * GIB) },
  { name: "code", pid: 6137, baseCpu: 6.8, memory: Math.round(1.92 * GIB) },
  {
    name: "gnome-shell",
    pid: 2140,
    baseCpu: 2.1,
    memory: Math.round(864 * MIB),
  },
  { name: "dockerd", pid: 987, baseCpu: 1.1, memory: Math.round(412 * MIB) },
  { name: "postgres", pid: 3421, baseCpu: 0.5, memory: Math.round(286 * MIB) },
  { name: "node", pid: 7328, baseCpu: 4.6, memory: Math.round(248 * MIB) },
  { name: "pipewire", pid: 1578, baseCpu: 0.3, memory: Math.round(96 * MIB) },
  { name: "systemd", pid: 1, baseCpu: 0.1, memory: Math.round(42 * MIB) },
];
