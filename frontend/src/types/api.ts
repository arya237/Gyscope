/**
 * Raw Go API response types for GET /api/v1/system.
 *
 * Source of truth: internal/delivery/http/dto.go and mapper.go.
 * JSON is snake_case and mirrors Go's zero values without nullable fields:
 *   - uint64 counters/bytes -> JSON number
 *   - float64 usage/temps  -> JSON number (percentage points / °C)
 *   - gpus/processes       -> always arrays (empty [] when absent)
 *   - collected_at         -> RFC3339 string with nanoseconds
 *
 * Availability is only explicit per GPU (memory_available /
 * temperature_available). CPU temperature is a plain number with no flag.
 */

export interface LoadAverageApi {
  one_minute: number;
  five_minutes: number;
  fifteen_minutes: number;
}

export interface CpuApi {
  usage: number;
  logical_cores: number;
  load_average: LoadAverageApi;
  temperature: number;
}

export interface MemoryApi {
  total: number;
  used: number;
  available: number;
  usage: number;
}

export interface DiskApi {
  total: number;
  used: number;
  free: number;
  usage: number;
}

export interface GpuApi {
  name: string;
  usage: number;
  memory_used: number;
  memory_total: number;
  temperature: number;
  memory_available: boolean;
  temperature_available: boolean;
}

export interface ProcessApi {
  pid: number;
  name: string;
  cpu_usage: number;
  memory: number;
  memory_usage: number;
}

export interface NetworkApi {
  download_speed: number;
  upload_speed: number;
  download_total: number;
  upload_total: number;
}

export interface SystemResponseApi {
  collected_at: string;
  cpu: CpuApi;
  memory: MemoryApi;
  disk: DiskApi;
  gpus: GpuApi[];
  processes: ProcessApi[];
  network: NetworkApi;
}
