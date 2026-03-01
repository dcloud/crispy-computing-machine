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

### Web (`web/`)

Angular 21 app configured for SSR (server-side rendering with hydration + event replay). Key files:

- `src/app/app.ts` — root component (uses `signal`-based reactivity)
- `src/app/app.config.ts` — client-side providers (router, hydration)
- `src/app/app.config.server.ts` — server-side providers
- `src/app/app.routes.ts` — route definitions
- `src/server.ts` — Express SSR server entry point
- `src/main.server.ts` — Angular server bootstrap

Components use SCSS (configured as the default style format). Tests use Vitest + jsdom via `@angular/build:unit-test`.

### Data assumptions

Source data files represent microservice API responses providing events and live-stats. The backend guarantees unique entries per event and event-stat. No database is needed for this POC.
