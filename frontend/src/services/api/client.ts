/**
 * Minimal JSON client for the local Gyscope Go API.
 *
 * Requests use same-origin relative URLs. In development Vite proxies `/api`
 * to the Go server (see vite.config.ts); in production the frontend and API
 * are expected to be served from the same origin/reverse proxy, so no API
 * host is hardcoded and CORS is not required.
 */

export const API_BASE_PATH = "/api/v1";
export const REQUEST_TIMEOUT_MS = 3000;

export class ApiError extends Error {
  readonly status: number | null;
  readonly aborted: boolean;

  constructor(
    message: string,
    options: {
      status?: number | null;
      aborted?: boolean;
      cause?: unknown;
    } = {},
  ) {
    super(message, { cause: options.cause });
    this.name = "ApiError";
    this.status = options.status ?? null;
    this.aborted = options.aborted ?? false;
  }
}

export interface ApiRequestOptions {
  signal?: AbortSignal;
  timeoutMs?: number;
}

function isAbortError(error: unknown): boolean {
  return error instanceof DOMException && error.name === "AbortError";
}

/**
 * GET a JSON document with an HTTP status check, JSON parse guard, request
 * timeout, and caller-abort support. Returns `unknown` so callers validate
 * their own payload shape instead of trusting an assertion.
 */
export async function fetchApiJson(
  path: string,
  options: ApiRequestOptions = {},
): Promise<unknown> {
  const { signal: externalSignal, timeoutMs = REQUEST_TIMEOUT_MS } = options;
  const controller = new AbortController();
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", onExternalAbort, { once: true });
    }
  }

  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    const response = await fetch(path, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new ApiError(`API responded with HTTP ${response.status}`, {
        status: response.status,
      });
    }

    try {
      return (await response.json()) as unknown;
    } catch (cause) {
      if (controller.signal.aborted) throw cause;
      throw new ApiError("API returned invalid JSON", {
        status: response.status,
        cause,
      });
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (externalSignal?.aborted) {
      throw new ApiError("API request aborted", {
        aborted: true,
        cause: error,
      });
    }
    if (timedOut || isAbortError(error)) {
      throw new ApiError("API request timed out", { cause: error });
    }
    throw new ApiError("Unable to reach the Gyscope API", { cause: error });
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}
