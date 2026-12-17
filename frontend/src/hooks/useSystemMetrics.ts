import { useEffect, useState } from "react";

import { ApiError } from "@/services/api/client";
import { fetchSystemSnapshot } from "@/services/api/system";
import type {
  HostInfo,
  SystemSnapshot,
  TelemetryConnection,
  TelemetryHistory,
} from "@/types/monitoring";

import {
  appendSnapshotToHistory,
  createEmptyHistory,
} from "./useSystemHistory";

/** Poll the latest snapshot once per second, measured after each request. */
export const POLL_INTERVAL_MS = 1000;
/** Mark telemetry stale after roughly three missed/unchanged snapshots. */
export const STALE_AFTER_MS = 3000;

export interface SystemMetricsState {
  /** The Go API exposes no host metadata, so live host info stays null. */
  host: HostInfo | null;
  /** Null until the first successful snapshot arrives. */
  snapshot: SystemSnapshot | null;
  history: TelemetryHistory;
  connection: TelemetryConnection;
}

const initialState: SystemMetricsState = {
  host: null,
  snapshot: null,
  history: createEmptyHistory(),
  connection: {
    mode: "connecting",
    intervalMs: POLL_INTERVAL_MS,
    freshness: "waiting",
    lastSuccessAt: null,
    error: null,
  },
};

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return "Unknown telemetry error";
}

/**
 * Single visibility-aware polling loop for the Overview dashboard.
 *
 * - Fetches immediately on mount, then schedules the next request only after
 *   the previous one settled (no overlapping requests).
 * - Pauses while the tab is hidden and fetches immediately on return.
 * - Cleans up timers/listeners and aborts in-flight requests on unmount.
 * - Preserves the last successful snapshot/history on failures and retries.
 * - Builds one rolling 60s history sample per advanced snapshot timestamp.
 */
export function useSystemMetrics(
  intervalMs: number = POLL_INTERVAL_MS,
): SystemMetricsState {
  const [state, setState] = useState<SystemMetricsState>(() => ({
    ...initialState,
    history: createEmptyHistory(),
    connection: { ...initialState.connection, intervalMs },
  }));

  useEffect(() => {
    let disposed = false;
    let loopActive = false;
    let loopGeneration = 0;
    let timer: number | null = null;
    let controller: AbortController | null = null;

    let lastCollectedAtKey: string | null = null;
    let lastAdvanceAt: number | null = null;

    const staleAfterMs = Math.max(STALE_AFTER_MS, intervalMs * 3);

    const clearTimer = () => {
      if (timer !== null) {
        window.clearTimeout(timer);
        timer = null;
      }
    };

    const handleSuccess = (snapshot: SystemSnapshot) => {
      const receivedAt = Date.now();
      const advanced = lastCollectedAtKey !== snapshot.collectedAt;

      if (advanced) {
        lastCollectedAtKey = snapshot.collectedAt;
        lastAdvanceAt = receivedAt;
      }

      const freshness =
        lastAdvanceAt !== null && receivedAt - lastAdvanceAt >= staleAfterMs
          ? "stale"
          : "fresh";

      setState((previous) => ({
        ...previous,
        snapshot: advanced ? snapshot : (previous.snapshot ?? snapshot),
        history: advanced
          ? appendSnapshotToHistory(previous.history, snapshot, receivedAt)
          : previous.history,
        connection: {
          mode: "live",
          intervalMs,
          freshness,
          lastSuccessAt: receivedAt,
          error: null,
        },
      }));
    };

    const handleFailure = (error: unknown) => {
      const message = errorMessage(error);
      setState((previous) => ({
        ...previous,
        connection: {
          mode: "disconnected",
          intervalMs,
          freshness: previous.snapshot ? "stale" : "waiting",
          lastSuccessAt: previous.connection.lastSuccessAt,
          error: message,
        },
      }));
    };

    let stopPolling: () => void;

    const schedule = (generation: number, delay: number) => {
      clearTimer();
      if (disposed || generation !== loopGeneration) return;

      timer = window.setTimeout(() => {
        timer = null;
        void poll(generation);
      }, delay);
    };

    const poll = async (generation: number) => {
      if (disposed || document.hidden || generation !== loopGeneration) return;
      clearTimer();

      const requestController = new AbortController();
      controller = requestController;

      try {
        const snapshot = await fetchSystemSnapshot(requestController.signal);
        if (
          disposed ||
          generation !== loopGeneration ||
          requestController.signal.aborted
        ) {
          return;
        }
        handleSuccess(snapshot);
      } catch (error) {
        if (
          disposed ||
          generation !== loopGeneration ||
          requestController.signal.aborted
        ) {
          return;
        }
        handleFailure(error);
      } finally {
        if (controller === requestController) controller = null;
        if (generation === loopGeneration && !disposed && !document.hidden) {
          schedule(generation, intervalMs);
        }
      }
    };

    stopPolling = () => {
      loopActive = false;
      loopGeneration += 1;
      clearTimer();
      controller?.abort();
      controller = null;
    };

    const startPolling = () => {
      if (disposed || document.hidden || loopActive) return;
      loopActive = true;
      const generation = ++loopGeneration;
      void poll(generation);
    };

    // Defer the first poll to the next tick so React StrictMode's
    // setup -> cleanup -> setup cycle cancels the first schedule before any
    // request is sent, keeping a single in-flight fetch even in dev.
    let startTimer: number | null = window.setTimeout(() => {
      startTimer = null;
      startPolling();
    }, 0);

    const onVisibilityChange = () => {
      if (disposed) return;
      if (document.hidden) {
        stopPolling();
      } else {
        startPolling();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      disposed = true;
      if (startTimer !== null) {
        window.clearTimeout(startTimer);
        startTimer = null;
      }
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stopPolling();
    };
  }, [intervalMs]);

  return state;
}
