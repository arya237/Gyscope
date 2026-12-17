import { createMockTelemetryFeed } from "./mockTelemetryFeed";

/**
 * Isolated mock preview fixture for tests/design work only.
 * The live Overview never imports this module; see useSystemMetrics.
 */
export const mockTelemetryFeed = createMockTelemetryFeed();

export { MOCK_INTERVAL_MS } from "./simulation";
