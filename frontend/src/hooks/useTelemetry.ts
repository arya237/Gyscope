import { useEffect, useState } from "react";

import type { TelemetryFeed } from "@/services/telemetry";
import type {
  TelemetryHistory,
  TelemetryState,
  TelemetryUpdate,
} from "@/types/monitoring";

/** Number of samples kept per chart series (60 × 1s = a 60-second window). */
export const HISTORY_LIMIT = 60;

function appendSample(
  history: TelemetryHistory,
  update: TelemetryUpdate,
): TelemetryHistory {
  const parsed = Date.parse(update.snapshot.collectedAt);
  const timestamp = Number.isNaN(parsed) ? Date.now() : parsed;
  const { snapshot } = update;

  const cpuPoint = { timestamp, usage: snapshot.cpu.usage };
  const cpuPerformancePoint = {
    timestamp,
    usage: snapshot.cpu.usage,
    temperature: snapshot.cpu.temperatureAvailable
      ? snapshot.cpu.temperature
      : null,
    loadAverage: { ...snapshot.cpu.loadAverage },
  };

  return {
    cpu: [...history.cpu, cpuPoint].slice(-HISTORY_LIMIT),
    memory: [
      ...history.memory,
      {
        timestamp,
        used: snapshot.memory.used,
        total: snapshot.memory.total,
      },
    ].slice(-HISTORY_LIMIT),
    network: [
      ...history.network,
      {
        timestamp,
        downloadSpeed: snapshot.network.downloadSpeed,
        uploadSpeed: snapshot.network.uploadSpeed,
      },
    ].slice(-HISTORY_LIMIT),
    cpuPerformance: [
      ...history.cpuPerformance,
      cpuPerformancePoint,
    ].slice(-900),
  };
}

/**
 * Legacy Phase 1 mock-preview hook. Not used by the live App; live telemetry
 * comes from useSystemMetrics + the real API client in src/services/api.
 */
export function useTelemetry(feed: TelemetryFeed): TelemetryState {
  const [state, setState] = useState<TelemetryState>(() => feed.getInitialState());

  useEffect(() => {
    const unsubscribe = feed.subscribe((update) => {
      setState((previous) => ({
        host: update.host,
        snapshot: update.snapshot,
        history: appendSample(previous.history, update),
      }));
    });
    return unsubscribe;
  }, [feed]);

  return state;
}
