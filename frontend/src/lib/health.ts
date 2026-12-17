import type {
  TelemetryConnection,
  TelemetryStatus,
} from "@/types/monitoring";

/**
 * Derive neutral connectivity/freshness wording from the telemetry connection.
 *
 * The Go API has no health field, so connectivity (the polling transport) and
 * freshness (whether snapshot timestamps keep advancing) are reported
 * separately from any claim about overall system health.
 */
export function deriveTelemetryStatus(
  connection: TelemetryConnection,
): TelemetryStatus {
  if (connection.mode === "mock") {
    return {
      tone: "info",
      label: "Mock telemetry",
      shortLabel: "Mock",
      description:
        "Isolated simulated preview data. The live Gyscope API is not connected.",
    };
  }

  if (connection.mode === "connecting") {
    return {
      tone: "info",
      label: "Connecting",
      shortLabel: "Connecting",
      description:
        "Waiting for the first live snapshot from GET /api/v1/system.",
    };
  }

  if (connection.mode === "disconnected") {
    if (connection.lastSuccessAt !== null) {
      return {
        tone: "warning",
        label: "Telemetry stale",
        shortLabel: "Stale",
        description:
          "The API is unreachable. Showing the last successful snapshot; retrying every second.",
      };
    }
    return {
      tone: "critical",
      label: "No telemetry",
      shortLabel: "Offline",
      description:
        "Unable to reach the local Gyscope API. Retrying every second.",
    };
  }

  if (connection.freshness === "stale") {
    return {
      tone: "warning",
      label: "Telemetry stale",
      shortLabel: "Stale",
      description:
        "The API is responding, but snapshot timestamps have stopped advancing.",
    };
  }

  return {
    tone: "healthy",
    label: "Telemetry live",
    shortLabel: "Live",
    description:
      "Latest snapshot is fresh. This reports data freshness, not overall host health.",
  };
}
