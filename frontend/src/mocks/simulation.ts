import { clamp } from "@/lib/format";
import type {
  CpuHistoryPoint,
  CpuMetrics,
  DiskMetrics,
  GpuMetrics,
  HostInfo,
  MemoryHistoryPoint,
  NetworkHistoryPoint,
  NetworkMetrics,
  ProcessInfo,
  SystemSnapshot,
  TelemetryState,
  TelemetryUpdate,
} from "@/types/monitoring";

import { MOCK_HOST, MOCK_MACHINE, PROCESS_FIXTURES } from "./fixtures";

/**
 * Local, seeded simulation for Phase 1.
 *
 * Nothing here touches the network or claims to represent real telemetry: it
 * generates a believable 60-second history on load, then advances values with
 * bounded mean-reverting walks so charts move smoothly and predictably.
 */

export const MOCK_INTERVAL_MS = 1000;
export const MOCK_HISTORY_POINTS = 60;

const GIB = 1024 ** 3;

/** Deterministic PRNG (mulberry32) so the seeded history is reproducible. */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4_294_967_296;
  };
}

interface WalkOptions {
  step: number;
  min: number;
  max: number;
  /** How strongly the value is pulled back toward its target each tick. */
  pull?: number;
}

function meanRevert(
  rng: () => number,
  current: number,
  target: number,
  { step, min, max, pull = 0.14 }: WalkOptions,
): number {
  const drift = (target - current) * pull;
  const noise = (rng() * 2 - 1) * step;
  return clamp(current + drift + noise, min, max);
}

function mbpsToBytesPerSecond(mbps: number): number {
  return (mbps * 1_000_000) / 8;
}

function deriveLoadAverage(usage: number): CpuMetrics["loadAverage"] {
  const oneMinute = Math.max(
    0.05,
    (usage / 100) * MOCK_MACHINE.logicalCores * 0.42 + 0.12,
  );
  return {
    oneMinute: round(oneMinute, 2),
    fiveMinutes: round(oneMinute * 0.94 + 0.08, 2),
    fifteenMinutes: round(oneMinute * 0.86 + 0.16, 2),
  };
}

function deriveTemperature(
  rng: () => number,
  base: number,
  load: number,
  loadFactor: number,
  min: number,
  max: number,
): number {
  return clamp(base + load * loadFactor + (rng() * 2 - 1) * 0.7, min, max);
}

function round(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

interface LiveState {
  host: HostInfo;
  cpuUsage: number;
  cpuTemperature: number;
  loadAverage: CpuMetrics["loadAverage"];
  memoryUsed: number;
  gpuUsage: number;
  gpuMemoryUsed: number;
  gpuTemperature: number;
  downloadSpeed: number;
  uploadSpeed: number;
  downloadTotal: number;
  uploadTotal: number;
  processCpu: number[];
}

export interface MockSimulation {
  /** Populated snapshot + 60 seconds of history, ready for first paint. */
  initialState: TelemetryState;
  /** Advances the simulation and returns the next coherent update. */
  tick(now?: number): TelemetryUpdate;
}

export function createMockSimulation(now: number = Date.now()): MockSimulation {
  // Fixed seed keeps the first render consistent across reloads.
  const rng = createSeededRandom(0x63797363);
  const start = now - (MOCK_HISTORY_POINTS - 1) * MOCK_INTERVAL_MS;

  const cpuHistory: CpuHistoryPoint[] = [];
  const memoryHistory: MemoryHistoryPoint[] = [];
  const networkHistory: NetworkHistoryPoint[] = [];

  // Seed 60s of history with gentle waves around realistic idle-workstation levels.
  let cpu = 33;
  let memoryGiB = 9.98;
  let downloadMbps = 27;
  let uploadMbps = 6.2;
  let gpuUsage = 24;
  let gpuMemoryGiB = 4.55;

  for (let i = 0; i < MOCK_HISTORY_POINTS; i += 1) {
    const timestamp = start + i * MOCK_INTERVAL_MS;
    const progress = i / (MOCK_HISTORY_POINTS - 1);

    const cpuTarget =
      34 + 7 * Math.sin(i / 7.5) + 4.5 * Math.sin(i / 3.2 + 1.1);
    cpu = meanRevert(rng, cpu, cpuTarget, {
      step: 3.2,
      min: 12,
      max: 86,
      pull: 0.16,
    });

    const memoryTarget = 9.85 + 0.35 * progress + 0.06 * Math.sin(i / 6);
    memoryGiB = meanRevert(rng, memoryGiB, memoryTarget, {
      step: 0.05,
      min: 9.2,
      max: 11.4,
      pull: 0.2,
    });

    const downloadTarget =
      28 + 9 * Math.sin(i / 6.8 + 0.4) + 4 * Math.sin(i / 2.9);
    downloadMbps = meanRevert(rng, downloadMbps, downloadTarget, {
      step: 3.4,
      min: 5,
      max: 72,
      pull: 0.2,
    });

    const uploadTarget =
      6.4 + 2.1 * Math.sin(i / 7.4 + 2) + 0.9 * Math.sin(i / 3.1);
    uploadMbps = meanRevert(rng, uploadMbps, uploadTarget, {
      step: 1.05,
      min: 1.2,
      max: 18,
      pull: 0.2,
    });

    gpuUsage = meanRevert(
      rng,
      gpuUsage,
      25 + 8 * Math.sin(i / 8 + 0.6) + 3 * Math.sin(i / 3.4),
      { step: 3, min: 4, max: 78, pull: 0.16 },
    );
    gpuMemoryGiB = meanRevert(
      rng,
      gpuMemoryGiB,
      4.6 + 0.18 * Math.sin(i / 9),
      { step: 0.04, min: 4.2, max: 5.2, pull: 0.2 },
    );

    cpuHistory.push({ timestamp, usage: cpu });
    memoryHistory.push({
      timestamp,
      used: memoryGiB * GIB,
      total: MOCK_MACHINE.memoryTotal,
    });
    networkHistory.push({
      timestamp,
      downloadSpeed: mbpsToBytesPerSecond(downloadMbps),
      uploadSpeed: mbpsToBytesPerSecond(uploadMbps),
    });
  }

  const live: LiveState = {
    host: { ...MOCK_HOST },
    cpuUsage: cpu,
    cpuTemperature: 0,
    loadAverage: deriveLoadAverage(cpu),
    memoryUsed: memoryGiB * GIB,
    gpuUsage,
    gpuMemoryUsed: gpuMemoryGiB * GIB,
    gpuTemperature: 0,
    downloadSpeed: mbpsToBytesPerSecond(downloadMbps),
    uploadSpeed: mbpsToBytesPerSecond(uploadMbps),
    downloadTotal: MOCK_MACHINE.networkDownloadTotal,
    uploadTotal: MOCK_MACHINE.networkUploadTotal,
    processCpu: PROCESS_FIXTURES.map((process, index) =>
      clamp(
        process.baseCpu +
          1.1 * Math.sin((MOCK_HISTORY_POINTS + index * 5) / 9) +
          (rng() * 2 - 1) * 0.4,
        0,
        90,
      ),
    ),
  };

  live.cpuTemperature = deriveTemperature(rng, 36, live.cpuUsage, 0.36, 36, 88);
  live.gpuTemperature = deriveTemperature(rng, 36, live.gpuUsage, 0.38, 36, 88);

  function buildSnapshot(collectedAtMs: number): SystemSnapshot {
    const memoryAvailable = MOCK_MACHINE.memoryTotal - live.memoryUsed;
    const gpuMemoryAvailable = MOCK_MACHINE.gpu.memoryTotal - live.gpuMemoryUsed;

    const disk: DiskMetrics = {
      total: MOCK_MACHINE.diskTotal,
      used: MOCK_MACHINE.diskUsed,
      free: MOCK_MACHINE.diskTotal - MOCK_MACHINE.diskUsed,
      usage: (MOCK_MACHINE.diskUsed / MOCK_MACHINE.diskTotal) * 100,
    };

    const gpus: GpuMetrics[] = [
      {
        name: MOCK_MACHINE.gpu.name,
        usage: live.gpuUsage,
        memoryUsed: live.gpuMemoryUsed,
        memoryTotal: MOCK_MACHINE.gpu.memoryTotal,
        temperature: live.gpuTemperature,
        memoryAvailable: gpuMemoryAvailable > 0,
        temperatureAvailable: true,
      },
    ];

    const processes: ProcessInfo[] = PROCESS_FIXTURES.map((process, index) => ({
      pid: process.pid,
      name: process.name,
      cpuUsage: live.processCpu[index] ?? 0,
      memory: process.memory,
      memoryUsage: (process.memory / MOCK_MACHINE.memoryTotal) * 100,
    }));

    const network: NetworkMetrics = {
      downloadSpeed: live.downloadSpeed,
      uploadSpeed: live.uploadSpeed,
      downloadTotal: live.downloadTotal,
      uploadTotal: live.uploadTotal,
    };

    return {
      collectedAt: new Date(collectedAtMs).toISOString(),
      cpu: {
        usage: live.cpuUsage,
        logicalCores: MOCK_MACHINE.logicalCores,
        physicalCores: MOCK_MACHINE.logicalCores / 2,
        model: "Intel Core i7-12700K",
        vendor: "Intel",
        architecture: "x86_64",
        loadAverage: live.loadAverage,
        temperature: live.cpuTemperature,
        temperatureAvailable: true,
      },
      memory: {
        total: MOCK_MACHINE.memoryTotal,
        used: live.memoryUsed,
        available: memoryAvailable,
        usage: (live.memoryUsed / MOCK_MACHINE.memoryTotal) * 100,
      },
      disk,
      gpus,
      processes,
      network,
    };
  }

  const initialState: TelemetryState = {
    host: { ...live.host },
    snapshot: buildSnapshot(now),
    history: {
      cpu: cpuHistory,
      memory: memoryHistory,
      network: networkHistory,
      cpuPerformance: cpuHistory.map((point) => ({
        timestamp: point.timestamp,
        usage: point.usage,
        temperature: 40 + point.usage * 0.35,
        loadAverage: deriveLoadAverage(point.usage),
      })),
    },
  };

  function tick(tickNow: number = Date.now()): TelemetryUpdate {
    live.cpuUsage = meanRevert(rng, live.cpuUsage, 34, {
      step: 2.6,
      min: 8,
      max: 90,
      pull: 0.16,
    });

    live.memoryUsed = clamp(
      meanRevert(rng, live.memoryUsed / GIB, 10.05, {
        step: 0.045,
        min: 9.3,
        max: 11.6,
        pull: 0.12,
      }) * GIB,
      9.3 * GIB,
      11.6 * GIB,
    );

    live.gpuUsage = meanRevert(rng, live.gpuUsage, 26, {
      step: 2.8,
      min: 3,
      max: 84,
      pull: 0.16,
    });
    live.gpuMemoryUsed = clamp(
      meanRevert(rng, live.gpuMemoryUsed / GIB, 4.6, {
        step: 0.035,
        min: 4.1,
        max: 5.4,
        pull: 0.12,
      }) * GIB,
      4.1 * GIB,
      5.4 * GIB,
    );

    live.downloadSpeed = mbpsToBytesPerSecond(
      meanRevert(rng, live.downloadSpeed * 8 / 1_000_000, 28, {
        step: 3.2,
        min: 4,
        max: 75,
        pull: 0.16,
      }),
    );
    live.uploadSpeed = mbpsToBytesPerSecond(
      meanRevert(rng, live.uploadSpeed * 8 / 1_000_000, 6.4, {
        step: 0.95,
        min: 1,
        max: 20,
        pull: 0.16,
      }),
    );

    // 1-second sample: bytes/sec * 1s = bytes added to session totals.
    live.downloadTotal += live.downloadSpeed;
    live.uploadTotal += live.uploadSpeed;

    live.processCpu = PROCESS_FIXTURES.map((process, index) =>
      meanRevert(rng, live.processCpu[index] ?? process.baseCpu, process.baseCpu, {
        step: 0.45,
        min: 0,
        max: 90,
        pull: 0.2,
      }),
    );

    live.cpuTemperature = deriveTemperature(
      rng,
      36,
      live.cpuUsage,
      0.36,
      36,
      88,
    );
    live.gpuTemperature = deriveTemperature(
      rng,
      36,
      live.gpuUsage,
      0.38,
      36,
      88,
    );
    live.loadAverage = deriveLoadAverage(live.cpuUsage);
    live.host = {
      ...live.host,
      uptimeSeconds: live.host.uptimeSeconds + MOCK_INTERVAL_MS / 1000,
    };

    return {
      host: live.host,
      snapshot: buildSnapshot(tickNow),
    };
  }

  return { initialState, tick };
}
