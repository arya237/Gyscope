import type { TelemetryFeed } from "@/services/telemetry";
import type { TelemetryUpdate } from "@/types/monitoring";

import { createMockSimulation, MOCK_INTERVAL_MS } from "./simulation";

/**
 * In-browser telemetry feed. Shares one interval across all subscribers and
 * tears it down when the last subscriber leaves (StrictMode-safe).
 */
export function createMockTelemetryFeed(): TelemetryFeed {
  const simulation = createMockSimulation(Date.now());
  const listeners = new Set<(update: TelemetryUpdate) => void>();
  let timer: ReturnType<typeof setInterval> | null = null;

  const stop = () => {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  };

  return {
    connection: {
      mode: "mock",
      intervalMs: MOCK_INTERVAL_MS,
      freshness: "fresh",
      lastSuccessAt: Date.now(),
      error: null,
    },
    getInitialState: () => simulation.initialState,
    subscribe(listener) {
      listeners.add(listener);

      if (timer === null) {
        timer = setInterval(() => {
          const update = simulation.tick(Date.now());
          for (const subscriber of listeners) {
            subscriber(update);
          }
        }, MOCK_INTERVAL_MS);
      }

      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) stop();
      };
    },
  };
}
