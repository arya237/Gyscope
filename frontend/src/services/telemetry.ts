import type {
  TelemetryConnection,
  TelemetryState,
  TelemetryUpdate,
} from "@/types/monitoring";

/**
 * TelemetryFeed is the legacy mock-preview seam used only by the isolated
 * Phase 1 mock in src/mocks. The live Overview uses useSystemMetrics with
 * the real API client in src/services/api — never this mock.
 */
export interface TelemetryFeed {
  readonly connection: TelemetryConnection;
  /** Returns a populated state synchronously so the preview renders immediately. */
  getInitialState(): TelemetryState;
  /** Subscribes to new samples. Returns an unsubscribe function. */
  subscribe(listener: (update: TelemetryUpdate) => void): () => void;
}

/**
 * Reference-only legacy notes. The live client uses relative URLs
 * (`/api/v1/system`) proxied by Vite in development; see src/services/api.
 */
