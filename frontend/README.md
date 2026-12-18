# Gyscope Frontend — Live Overview + CPU Performance

React + TypeScript + Vite frontend for Gyscope's Overview (`/`) and CPU
Performance (`/cpu`) dashboards. Both pages share one polling loop that reads
the real Go API once per second, renders live resource cards, gauges, rolling
charts, and the live process table, and clearly reports connection/freshness
state.

> **Backend contract:** the Go server in this repository listens on
> `127.0.0.1:8000` and exposes `GET /api/v1/system` (latest Snapshot only) and
> `GET /healthz`. The frontend never triggers collection and does not use the
> old mock simulation in the live path.

## Run backend + frontend together

From the repository root:

```bash
# Terminal 1 — Go backend + TUI (also serves the HTTP API)
go run ./cmd/Gyscope
# or: go build -o gyscope ./cmd/Gyscope && ./gyscope

# Terminal 2 — frontend dev server
cd frontend
npm install
npm run dev        # http://127.0.0.1:5173
```

The app requests the same-origin relative path `/api/v1/system`. Vite proxies
`/api` to `http://127.0.0.1:8000` in both `dev` and `preview`, so the browser
needs no CORS configuration and no hardcoded API origin. If the backend target
ever changes, override the proxy target:

```bash
GYSCOPE_API_TARGET=http://127.0.0.1:8001 npm run dev
```

The Go server address is currently hardcoded in `cmd/Gyscope/main.go`
(`127.0.0.1:8000`); `GYSCOPE_API_TARGET` only changes where Vite proxies `/api`.
For production, serve `dist/` behind a reverse proxy that forwards `/api` to
the Go server on the same origin (or add a proxy for your deployment).

Other scripts:

```bash
npm run typecheck  # tsc -b (strict TypeScript)
npm run build      # type-check + production bundle in dist/
npm run preview    # serve production build on http://127.0.0.1:4173 (with /api proxy)
```

Requires Node.js ≥ 20.19.

## Live data flow

```text
GET /api/v1/system (snake_case Go DTO)
  -> services/api/client.ts          # fetch, HTTP/JSON checks, timeout, abort
  -> services/api/system.ts          # parse/validate + snake_case -> camelCase map
  -> hooks/useSystemMetrics.ts       # one visibility-aware 1s polling loop
  -> hooks/useSystemHistory.ts       # rolling client-side history (Overview + CPU)
  -> App                             # History API route: / or /cpu
       -> AppShell + OverviewPage    # shared snapshot/history
       -> AppShell + CpuPage         # same snapshot/history, no second poll loop
```

- **API types:** `src/types/api.ts` mirrors `internal/delivery/http/dto.go`
  exactly (snake_case field names, arrays always present, units preserved).
- **Mapping:** `src/services/api/system.ts` validates every field without
  `any` and maps explicitly to camelCase presentation types in
  `src/types/monitoring.ts`. CPU metadata (`model`, `vendor`, `architecture`,
  `physical_cores`) is validated as nullable, and `temperature_available`
  carries the sensor availability flag.
- **Polling:** `useSystemMetrics` fetches immediately on mount, then schedules
  the next request 1000 ms after the previous one settles (no overlap). It
  pauses while the tab is hidden, fetches immediately when visible again, and
  aborts/cleans up on unmount. Exactly one loop drives whichever page is open;
  switching pages in the SPA keeps the loop and history alive.
- **Overview history:** each successful snapshot whose `collected_at` advances
  appends one CPU/memory/network point (no fabricated startup points). Points
  are pruned to 60 samples; repeated timestamps are deduplicated and
  missing/invalid timestamps fall back to receipt time. Network charts plot
  bytes/second speeds from the API, never cumulative totals.
- **CPU performance history:** the same advanced snapshot also appends one CPU
  point (usage, nullable temperature, 1/5/15-minute load averages), pruned to
  900 samples (~15 minutes). The page's shared `1m` / `5m` / `15m` range
  selector filters the last-N-minutes window anchored to the newest sample,
  driving both history charts and the gauge/sparkline Average/Min/Max stats.
  Temperature values are stored as `null` when unavailable and never plotted
  as `0°C`.
- **Host info:** the API exposes no hostname/OS/arch/uptime, so the live UI
  receives `host: null` and hides those fields instead of showing mock values.
  CPU architecture comes from the `cpu.architecture` metadata field.

## Connection, loading, stale, and recovery states

- **Initial load:** both Overview and CPU Performance render layout-preserving
  glass skeletons (Overview: context strip, four resource cards, four
  performance panels; CPU: three summary cards, two history charts, info
  panel) while the first snapshot is pending; header/sidebar show `Connecting`.
- **Live:** header shows `Telemetry live` (freshness) and `Live` (connection)
  with the interval, plus page-aware title/subtitle (and `Updated HH:MM:SS` on
  the CPU page at wide breakpoints). The header pill intentionally reports data
  freshness only—the backend has no health field, so the UI does not claim
  overall host health.
- **Stale telemetry:** if the API keeps answering with a non-advancing
  `collected_at`, the header switches to `Telemetry stale` while the connection
  remains `Live`; the Overview pill changes to `Stale`, and the CPU page shows a
  non-blocking notice while keeping the last snapshot, charts, and stats
  visible without appending duplicate samples.
- **Disconnected:** failed/timed-out/invalid requests leave the last successful
  snapshot, history charts (including the CPU gauge/sparkline stats), and
  metadata panel on screen, switch connection to `Disconnected`, mark the
  Overview pill `Last update … · Stale`, and keep retrying every second. On the
  CPU page a non-blocking notice reports the last snapshot time. If no
  snapshot has arrived yet, the skeleton shows a compact retrying hint instead
  of an error dialog.
- **Recovery:** when the backend returns, the next poll succeeds, restores
  `Telemetry live`/`Live`, clears the stale/disconnected notice and resumes
  appending history automatically without reloading the page.
- **CPU unavailable states:** when `temperature_available` is false (no
  recognized/readable thermal sensor), the temperature gauge shows `—` with an
  `Unavailable` label, stats show `—`, and the temperature chart shows an
  explicit sensor-unavailable message instead of plotting `0°C`. Nullable CPU
  metadata (`model`, `vendor`, `architecture`) renders `Unavailable` rather
  than a guess; `physical_cores` is exposed by the API but is intentionally not
  shown in the four reference info columns and is never inferred from logical
  cores.
- **Resources:** CPU shows usage, logical cores, load averages, and temperature.
  CPU summary colors reflect thresholds only (usage <70% cyan, ≥70% orange,
  ≥90% red; temperature <70°C orange, ≥70°C stronger orange, ≥90°C red) with no
  alarming state wording. GPU shows the primary device plus `Primary of N GPUs`
  and a tooltip listing every detected GPU's usage, VRAM availability, and
  temperature availability. Memory/disk use bytes from the API. The process
  table ranks by RSS, caps at 15 visible rows, and shows real
  names/PIDs/CPU/RSS; because the backend currently returns `memory_usage: 0`
  for every process, the table derives the displayed memory share from
  `process.memory / memory.total` when the API value is zero.

## Backend limitations observed

- `GET /api/v1/system` has no host metadata, health field, per-metric error
  flags, or history; only the latest snapshot is returned. CPU history,
  range selection, and stale/reconnect preservation are client-side only.
- CPU metadata (`model`, `vendor`, `architecture`, `physical_cores`) is
  nullable. `physical_cores` is only reported when unique
  `(physical id, core id)` pairs (or equivalent sysfs topology) are readable;
  it is never derived from `logical_cores`.
- CPU temperature includes `temperature_available`. When no recognized thermal
  zone is readable the API returns `temperature_available: false` with a
  placeholder temperature of `0`; the frontend keys off the flag and never
  displays or charts that placeholder.
- GPU availability flags exist per device (`memory_available`,
  `temperature_available`); GPU collection is fail-fast across backends.
- `ProcessResponse.memory_usage` is always `0` because the Go application
  layer never assigns `MemoryUsage`.
- Disk collection covers the root filesystem only and exposes no device or
  filesystem name.

## Isolated mock preview (not used by live App)

`src/mocks/` and `src/hooks/useTelemetry.ts` retain the earlier Phase 1
simulation strictly as an isolated preview/test fixture. `App.tsx` does not
import them, and there is no mock fallback in the live Overview path. The
`TelemetryFeed` interface in `src/services/telemetry.ts` is likewise legacy
mock-only plumbing; live data goes through `src/services/api/`.

## Structure

```text
frontend/
├── src/
│   ├── components/
│   │   ├── charts/                 # ChartPanel, chart theme, Overview Recharts panels
│   │   ├── cpu/                    # CPU gauges, sparklines, history charts, info panel,
│   │   │                           # chip illustration, skeleton, threshold tones
│   │   ├── dashboard/              # ProcessTable, OverviewSkeleton, resource-cards/*
│   │   ├── layout/                 # AppShell, Sidebar, Header, MobileNav, navItems, logo
│   │   └── ui/                     # shadcn/ui-style primitives (Radix-based)
│   ├── hooks/
│   │   ├── useSystemMetrics.ts     # single visibility-aware polling loop
│   │   ├── useSystemHistory.ts     # rolling history, CPU range slicing helpers
│   │   └── useTelemetry.ts         # legacy isolated mock preview hook
│   ├── lib/                        # format, neutral telemetry status, utils
│   ├── mocks/                      # isolated preview fixtures/simulation (unused live)
│   ├── pages/
│   │   ├── OverviewPage.tsx        # Overview composition + state pills
│   │   └── CpuPage.tsx             # CPU Performance composition + range state
│   ├── services/
│   │   ├── api/client.ts           # fetch/HTTP/JSON/timeout/abort client
│   │   ├── api/system.ts           # validation + explicit DTO mapper
│   │   └── telemetry.ts            # legacy mock-only TelemetryFeed contract
│   ├── styles/globals.css          # design tokens, glass surfaces, ambient bg
│   └── types/
│       ├── api.ts                  # exact Go API snake_case response types
│       └── monitoring.ts           # camelCase presentation + history/status types
├── vite.config.ts                  # /api proxy (GYSCOPE_API_TARGET override)
└── package.json
```

## Design system

Tokens live in `src/styles/globals.css` under `@theme` (Tailwind CSS v4) and
material tokens on `:root`:

- **Surfaces:** Graphite Base `#090B10`, Secondary `#0C1017`, Subtle Graphite
  `#111722`, Elevated `#141A24`.
- **Glass materials** (centrally defined): `.glass-panel`, `.glass-sidebar` /
  `.glass-header`, `.glass-floating`, `.glass-control`, `.glass-tooltip`, with
  denser fallbacks for missing backdrop-filter / reduced transparency.
- **Accents:** Cyan `#39D5F2` (primary), Blue `#657BFF`, Indigo `#7775E8`,
  Violet `#9B8AFB`.
- **Status:** Healthy `#34D399`, Warning `#FBBF24`, Critical `#FB7185`, Info
  `#39D5F2` on neutral pills—used only for connectivity/freshness state.
- **Typography:** Inter Variable (bundled locally), tabular metrics.
- **Dashboard grid:** at `≥ 1280px`, Overview's CPU Usage, Memory Usage,
  Network Traffic, and Processes share one equal 2 × 2 grid (`29rem` rows),
  while CPU Performance shows its three summary cards in one row, two equal
  history charts, and a full-width metadata panel. Below `1280px` the CPU
  summary grid steps to 2 columns with Load Average spanning the row (`< 768px`:
  single column), charts sit side by side from `1024px` and stack below, and
  the info panel's four metadata columns step 4/2 with the chip illustration
  beside/above the text. No horizontal overflow at 320px.
- **Motion:** subtle card elevation, gauge/chart/selector/tooltip transitions,
  and one-time dashboard rise; all motion respects `prefers-reduced-motion`.

Recharts requires literal SVG colors; `src/components/charts/chartTheme.ts` and
`src/components/cpu/cpuTone.ts` mirror the CSS tokens.

## Navigation and responsive behaviour

**Overview** (`/`) and **CPU** (`/cpu`) are implemented client-side routes using
the History API with `popstate` handling, so browser back/forward and deep
links work (the Go server's SPA fallback serves `index.html` for `/cpu`). Both
sidebar/mobile-nav and the header title/subtitle/icon are page-aware and
preserve the shared telemetry snapshot/history while switching pages. Other
sidebar entries are marked **Soon**, `aria-disabled`, and show "Planned for a
later phase" on hover/focus.

- `≥ 1280px`: expanded 244px sidebar; Overview 4 cards + 2 × 2 panels; CPU 3
  summary cards in one row + 2 history charts + full-width info panel.
- `1024–1279px`: expanded sidebar; Overview 2-column cards/stacked panels; CPU
  2-column summary grid with load average spanning, 2 history charts, 4-column
  info panel.
- `768–1023px`: 76px rail sidebar; Overview 2-column cards/stacked panels; CPU
  2-column summary grid with load average spanning, stacked charts, 2-column
  info items with chip illustration.
- `< 768px`: off-canvas navigation drawer; single-column summary cards,
  charts, and info items; process table tightens padding and scrolls only if
  needed.
