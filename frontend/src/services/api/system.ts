import type {
  CpuApi,
  DiskApi,
  GpuApi,
  LoadAverageApi,
  MemoryApi,
  NetworkApi,
  ProcessApi,
  SystemResponseApi,
} from "@/types/api";
import type { SystemSnapshot } from "@/types/monitoring";

import { API_BASE_PATH, ApiError, fetchApiJson } from "./client";

export const SYSTEM_ENDPOINT = `${API_BASE_PATH}/system`;

type JsonObject = Record<string, unknown>;

function invalid(path: string, expected: string): never {
  throw new ApiError(`Invalid API payload: ${path} must be ${expected}`);
}

function expectObject(value: unknown, path: string): JsonObject {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    invalid(path, "an object");
  }
  return value as JsonObject;
}

function expectArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) invalid(path, "an array");
  return value;
}

function expectField(obj: JsonObject, key: string, path: string): unknown {
  if (!Object.prototype.hasOwnProperty.call(obj, key)) {
    invalid(`${path}.${key}`, "present");
  }
  return obj[key];
}

function expectNumber(obj: JsonObject, key: string, path: string): number {
  const value = expectField(obj, key, path);
  if (typeof value !== "number" || !Number.isFinite(value)) {
    invalid(`${path}.${key}`, "a finite number");
  }
  return value;
}

function expectNonNegativeNumber(
  obj: JsonObject,
  key: string,
  path: string,
): number {
  const value = expectNumber(obj, key, path);
  if (value < 0) invalid(`${path}.${key}`, "a non-negative number");
  return value;
}

function expectInteger(
  obj: JsonObject,
  key: string,
  path: string,
  min: number,
): number {
  const value = expectNonNegativeNumber(obj, key, path);
  if (!Number.isInteger(value) || value < min) {
    invalid(`${path}.${key}`, `an integer >= ${min}`);
  }
  return value;
}

function expectString(obj: JsonObject, key: string, path: string): string {
  const value = expectField(obj, key, path);
  if (typeof value !== "string") invalid(`${path}.${key}`, "a string");
  return value;
}

function expectBoolean(obj: JsonObject, key: string, path: string): boolean {
  const value = expectField(obj, key, path);
  if (typeof value !== "boolean") invalid(`${path}.${key}`, "a boolean");
  return value;
}

function expectNullableString(
  obj: JsonObject,
  key: string,
  path: string,
): string | null {
  const value = expectField(obj, key, path);
  if (value === null) return null;
  if (typeof value !== "string") {
    invalid(`${path}.${key}`, "a string or null");
  }
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function expectNullableInteger(
  obj: JsonObject,
  key: string,
  path: string,
  min: number,
): number | null {
  const value = expectField(obj, key, path);
  if (value === null) return null;
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < min
  ) {
    invalid(`${path}.${key}`, `an integer >= ${min} or null`);
  }
  return value;
}

function parseLoadAverage(value: unknown, path: string): LoadAverageApi {
  const obj = expectObject(value, path);
  return {
    one_minute: expectNonNegativeNumber(obj, "one_minute", path),
    five_minutes: expectNonNegativeNumber(obj, "five_minutes", path),
    fifteen_minutes: expectNonNegativeNumber(obj, "fifteen_minutes", path),
  };
}

function parseCpu(value: unknown, path: string): CpuApi {
  const obj = expectObject(value, path);
  return {
    usage: expectNonNegativeNumber(obj, "usage", path),
    logical_cores: expectInteger(obj, "logical_cores", path, 0),
    physical_cores: expectNullableInteger(obj, "physical_cores", path, 0),
    model: expectNullableString(obj, "model", path),
    vendor: expectNullableString(obj, "vendor", path),
    architecture: expectNullableString(obj, "architecture", path),
    load_average: parseLoadAverage(
      expectField(obj, "load_average", path),
      `${path}.load_average`,
    ),
    temperature: expectNumber(obj, "temperature", path),
    temperature_available: expectBoolean(obj, "temperature_available", path),
  };
}

function parseMemory(value: unknown, path: string): MemoryApi {
  const obj = expectObject(value, path);
  return {
    total: expectNonNegativeNumber(obj, "total", path),
    used: expectNonNegativeNumber(obj, "used", path),
    available: expectNonNegativeNumber(obj, "available", path),
    usage: expectNonNegativeNumber(obj, "usage", path),
  };
}

function parseDisk(value: unknown, path: string): DiskApi {
  const obj = expectObject(value, path);
  return {
    total: expectNonNegativeNumber(obj, "total", path),
    used: expectNonNegativeNumber(obj, "used", path),
    free: expectNonNegativeNumber(obj, "free", path),
    usage: expectNonNegativeNumber(obj, "usage", path),
  };
}

function parseGpu(value: unknown, path: string): GpuApi {
  const obj = expectObject(value, path);
  return {
    name: expectString(obj, "name", path),
    usage: expectNonNegativeNumber(obj, "usage", path),
    memory_used: expectNonNegativeNumber(obj, "memory_used", path),
    memory_total: expectNonNegativeNumber(obj, "memory_total", path),
    temperature: expectNumber(obj, "temperature", path),
    memory_available: expectBoolean(obj, "memory_available", path),
    temperature_available: expectBoolean(obj, "temperature_available", path),
  };
}

function parseProcess(value: unknown, path: string): ProcessApi {
  const obj = expectObject(value, path);
  return {
    pid: expectInteger(obj, "pid", path, 0),
    name: expectString(obj, "name", path),
    cpu_usage: expectNumber(obj, "cpu_usage", path),
    memory: expectNonNegativeNumber(obj, "memory", path),
    memory_usage: expectNonNegativeNumber(obj, "memory_usage", path),
  };
}

function parseNetwork(value: unknown, path: string): NetworkApi {
  const obj = expectObject(value, path);
  return {
    download_speed: expectNonNegativeNumber(obj, "download_speed", path),
    upload_speed: expectNonNegativeNumber(obj, "upload_speed", path),
    download_total: expectNonNegativeNumber(obj, "download_total", path),
    upload_total: expectNonNegativeNumber(obj, "upload_total", path),
  };
}

/** Validate the raw JSON payload before mapping it into presentation types. */
export function parseSystemResponseApi(payload: unknown): SystemResponseApi {
  const obj = expectObject(payload, "response");
  const gpus = expectArray(expectField(obj, "gpus", "response"), "response.gpus");
  const processes = expectArray(
    expectField(obj, "processes", "response"),
    "response.processes",
  );

  return {
    collected_at: expectString(obj, "collected_at", "response"),
    cpu: parseCpu(expectField(obj, "cpu", "response"), "response.cpu"),
    memory: parseMemory(
      expectField(obj, "memory", "response"),
      "response.memory",
    ),
    disk: parseDisk(expectField(obj, "disk", "response"), "response.disk"),
    gpus: gpus.map((gpu, index) => parseGpu(gpu, `response.gpus[${index}]`)),
    processes: processes.map((process, index) =>
      parseProcess(process, `response.processes[${index}]`),
    ),
    network: parseNetwork(
      expectField(obj, "network", "response"),
      "response.network",
    ),
  };
}

/** Explicit snake_case API DTO -> camelCase presentation model mapping. */
export function mapSystemResponse(api: SystemResponseApi): SystemSnapshot {
  return {
    collectedAt: api.collected_at,
    cpu: {
      usage: api.cpu.usage,
      logicalCores: api.cpu.logical_cores,
      physicalCores: api.cpu.physical_cores,
      model: api.cpu.model,
      vendor: api.cpu.vendor,
      architecture: api.cpu.architecture,
      loadAverage: {
        oneMinute: api.cpu.load_average.one_minute,
        fiveMinutes: api.cpu.load_average.five_minutes,
        fifteenMinutes: api.cpu.load_average.fifteen_minutes,
      },
      temperature: api.cpu.temperature,
      temperatureAvailable: api.cpu.temperature_available,
    },
    memory: {
      total: api.memory.total,
      used: api.memory.used,
      available: api.memory.available,
      usage: api.memory.usage,
    },
    disk: {
      total: api.disk.total,
      used: api.disk.used,
      free: api.disk.free,
      usage: api.disk.usage,
    },
    gpus: api.gpus.map((gpu) => ({
      name: gpu.name,
      usage: gpu.usage,
      memoryUsed: gpu.memory_used,
      memoryTotal: gpu.memory_total,
      temperature: gpu.temperature,
      memoryAvailable: gpu.memory_available,
      temperatureAvailable: gpu.temperature_available,
    })),
    processes: api.processes.map((process) => ({
      pid: process.pid,
      name: process.name,
      cpuUsage: process.cpu_usage,
      memory: process.memory,
      memoryUsage: process.memory_usage,
    })),
    network: {
      downloadSpeed: api.network.download_speed,
      uploadSpeed: api.network.upload_speed,
      downloadTotal: api.network.download_total,
      uploadTotal: api.network.upload_total,
    },
  };
}

/** Poll one latest snapshot from GET /api/v1/system. */
export async function fetchSystemSnapshot(
  signal?: AbortSignal,
): Promise<SystemSnapshot> {
  const payload = await fetchApiJson(SYSTEM_ENDPOINT, { signal });
  return mapSystemResponse(parseSystemResponseApi(payload));
}
