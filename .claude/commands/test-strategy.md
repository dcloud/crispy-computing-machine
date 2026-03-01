# Testing Strategy

## Philosophy

Test behavior and business logic, not implementation details or framework wiring. Prioritize tests that would catch a real bug over tests that just exercise code paths.

## Server (`server/`) — Jest

**What to test:**
- **Service layer** — this is where the logic lives; test it thoroughly
  - Data merging: events with live stats correctly merged; events without live stats returned cleanly
  - Filtering: by `status`, `sport`, title search (case-insensitive, partial match); combinations of filters
  - Sports list: derived correctly from event data; sorted; deduplicated
  - Single event lookup: found and merged correctly; 404 behavior when not found
- **Edge cases** — no results, unknown filter values, missing live stats for a live event

**What not to test:**
- Controllers — they are thin wrappers; if the service is tested, the controller behavior is covered
- NestJS module wiring / DI setup
- Data file I/O itself (treat loaded data as a fixture in tests)

**Conventions:**
- Unit tests colocated in `src/` as `*.spec.ts`
- Use plain Jest — no extra libraries needed for service tests
- Provide test data as inline fixtures (small arrays), not the real data files
- E2e tests in `test/` cover the HTTP layer for the happy path of each endpoint

## Web (`web/`) — Vitest

**What to test:**
- **Filter bar component** — the core deliverable; test it well
  - Each filter emits the correct value when changed
  - Combinations of active filters are reflected in emitted state
  - Resetting a filter emits the cleared state
- **Custom UI components** (toggle, dropdown, search input)
  - Keyboard interactions (Space toggles, Escape closes dropdown, arrow keys move focus)
  - ARIA attribute updates reflect state (aria-checked, aria-expanded, aria-selected)
  - Output emissions on value change
- **Event list / results display**
  - Renders the correct number of items given input data
  - Shows live stats fields only when present

**What not to test:**
- HTTP service calls (mock them; don't test Angular's HttpClient)
- Component template markup for its own sake
- Routing configuration

**Conventions:**
- Use `@angular/build:unit-test` (Vitest + jsdom) via `npm run --workspace=web test`
- Prefer `TestBed` + `ComponentFixture` for component tests; use native DOM queries over Angular-specific selectors where possible
- Mock HTTP with `provideHttpClientTesting()` and `HttpTestingController`
