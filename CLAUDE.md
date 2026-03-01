# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

"crispy-computing-machine" is an **Event Explorer** proof-of-concept — a monorepo with an npm workspaces setup containing two packages:

- `server/` — NestJS REST API (TypeScript, runs on port 3000)
- `web/` — Angular 21 SPA with SSR enabled via `@angular/ssr` + Express

The app consumes static data files representing API responses from backend microservices (events and live-stats). It is only concerned with "current" data, not historical records.

## Commands

All tasks are managed via `mise`. Node 25.7.0 is required (managed by mise).

### Development

```sh
mise run          # Start both server and web dev servers concurrently
mise run server   # NestJS server only (watch mode, port 3000)
mise run web      # Angular dev server only
```

### Per-workspace commands (run from repo root)

```sh
# Server
npm run --workspace=server build        # Compile NestJS
npm run --workspace=server lint         # ESLint with auto-fix
npm run --workspace=server test         # Jest unit tests
npm run --workspace=server test:watch   # Jest in watch mode
npm run --workspace=server test:cov     # Jest with coverage
npm run --workspace=server test:e2e     # E2e tests

# Web
npm run --workspace=web build           # Angular production build
npm run --workspace=web test            # Vitest unit tests
npm run --workspace=web serve:ssr:web   # Serve SSR build
```

## Architecture

### Server (`server/`)

Standard NestJS structure. Entry point: `src/main.ts`. The module/controller/service scaffold lives in `src/app.*`. Port is `3000` by default (overridable via `PORT` env var).

- Tests: `*.spec.ts` files colocated with source in `src/`; e2e tests in `test/` with a separate Jest config (`jest-e2e.json`)
- Linting: ESLint v9 flat config (`eslint.config.mjs`) + Prettier

Events feature structure:

```
server/src/
  events/
    events.controller.ts   # Route handlers — thin, delegates to service
    events.service.ts      # Data loading, merging, filtering logic
    events.module.ts       # Wires controller + service
    dto/
      event-query.dto.ts   # Query param validation/typing for GET /events
    interfaces/
      event.interface.ts   # TypeScript types for Event, LiveStats, MergedEvent
  app.module.ts            # Imports EventsModule
```

### Web (`web/`)

Angular 21 app configured for SSR (server-side rendering with hydration + event replay). Key files:

- `src/app/app.ts` — root component (uses `signal`-based reactivity)
- `src/app/app.config.ts` — client-side providers (router, hydration)
- `src/app/app.config.server.ts` — server-side providers
- `src/app/app.routes.ts` — route definitions
- `src/server.ts` — Express SSR server entry point
- `src/main.server.ts` — Angular server bootstrap

Component directory structure:

```
src/app/
  components/   # Shared/reusable UI primitives (toggle, dropdown, search-input)
  features/     # Page-level feature components (event-list, filter-bar)
```

### Data assumptions

Source data files (`events.json`, `live-stats.json`) represent microservice API responses. The backend guarantees unique entries per event and event-stat. No database is needed for this POC.

---

## API Design

### Endpoints

#### `GET /events`
Returns the merged event list. Supports filtering via query params — all optional and combinable.

| Param | Type | Description |
|-------|------|-------------|
| `status` | `upcoming` \| `live` \| `completed` | Filter by event status |
| `sport` | string | Exact match, case-insensitive |
| `title` | string | Partial match, case-insensitive |

Response shape:
```json
{
  "data": [
    {
      "id": "evt-0001",
      "title": "NAIA Outdoor Track & Field Championships - Day 1 Finals",
      "sport": "Track & Field",
      "league": "NAIA",
      "status": "upcoming",
      "startTime": "2026-02-21T12:15:00.000Z",
      "stats": null
    },
    {
      "id": "evt-0003",
      "title": "...",
      "sport": "...",
      "league": "...",
      "status": "live",
      "startTime": "...",
      "stats": {
        "viewerCount": 4171,
        "peakViewerCount": 4955,
        "streamHealth": "good",
        "lastUpdated": "2026-02-17T23:07:47.146Z"
      }
    }
  ],
  "meta": {
    "sports": ["Cheerleading", "Cycling", "Track & Field", "Wrestling"]
  }
}
```

`stats` is `null` for non-live events. `meta.sports` is the sorted, deduplicated list of all sports in the full catalog (not just the filtered results) — used to populate the sport dropdown from a single initial request.

#### `GET /events/:id`
Returns a single merged event by ID. Same event shape as above (no `meta`). Returns 404 `{ "message": "Event not found" }` when not found.

#### `GET /sports` _(tentative)_
May be unnecessary if `meta.sports` on `GET /events` covers the frontend's needs. Revisit once the in-memory data model is defined.

### Data Loading & Merging

- Both JSON files loaded once at service startup (`OnModuleInit`), held in memory
- Build a `Map<eventId, LiveStats>` from the stats file, then map over events joining where available (`stats: null` otherwise)
- Sports list derived **at load time** from merged events — sorted, deduplicated, stored alongside; not recomputed per request
- Filtering applied after merging, in memory
- If sources were real HTTP services: fetch in parallel with `Promise.all()`, same merge logic — only data acquisition changes

### Other decisions

- List responses wrapped in `{ data: [] }` for future pagination/metadata compatibility
- CORS enabled so the Angular dev server can reach the NestJS server

---

## Angular Component Conventions

- **Standalone components only** — no NgModules
- **No third-party UI libraries** — no Angular Material, PrimeNG, ng-bootstrap, CDK, etc. All UI built from scratch
- **SCSS** — component-scoped via `styleUrl`; global tokens/resets in `src/styles.scss`
- **Signals for state** — use `signal()`, `computed()`, `effect()`; avoid `BehaviorSubject` for local state
- Prefer `input()` / `output()` signal-based APIs over `@Input()` / `@Output()` decorators
- All event filtering (status, title, sport) is **server-side** — components emit filter values up to a parent that owns the HTTP call

### Accessibility requirements

- Semantic HTML as the base (`<button>`, `<input>`, not `<div>` with click handlers)
- Every form control has an `aria-label` or visible label via `for`/`id`
- Full keyboard operability: `Space` toggles, arrow keys navigate dropdown, `Escape` dismisses
- Focus always visible (never `outline: none` without a custom focus style)
- `role` + `aria-expanded` / `aria-selected` / `aria-checked` on custom controls

### Custom component patterns

**Toggle ("Live only"):** `<button role="switch" aria-checked>` or a visually-styled `<input type="checkbox">`. Emits a boolean.

**Search input:** `<input type="search">` with a label. Debounce 300ms before emitting.

**Sport dropdown (single-select with search):** Trigger is `<button aria-haspopup="listbox" aria-expanded>`. Options list uses `role="listbox"` / `role="option"` with `aria-selected`. Internal search filters the visible options list locally (not event data). Closes on `Escape`, selection, or outside click.

---

## Testing Strategy

Test behavior and business logic — not implementation details or framework wiring.

### Server — Jest

Test the **service layer** thoroughly; controllers are thin wrappers and don't need direct tests.

- Data merging: events with/without live stats merged correctly
- Filtering: by `status`, `sport`, title (case-insensitive partial); filter combinations
- Sports list: sorted, deduplicated, derived correctly
- Single event lookup: found+merged correctly; 404 when not found
- Edge cases: no results, missing live stats for a live event

Use inline fixtures (small arrays), not the real data files. E2e tests in `test/` cover the HTTP layer for each endpoint's happy path.

### Web — Vitest

Priorities:

- **Filter bar** — each filter emits correctly; combinations work; reset emits cleared state
- **Custom UI components** — keyboard interactions, ARIA attribute updates, output emissions
- **Event list** — correct item count given input; live stats fields only shown when present

Don't test HTTP service calls (mock them), template markup for its own sake, or routing config.

Use `TestBed` + `ComponentFixture`; prefer native DOM queries. Mock HTTP with `provideHttpClientTesting()` + `HttpTestingController`.
