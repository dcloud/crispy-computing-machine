# Angular Component Approach

Follow these conventions when creating or modifying Angular components in the `web/` workspace.

## Core Rules

- **Standalone components only** — never use NgModules
- **No third-party UI component libraries** — no Angular Material, PrimeNG, ng-bootstrap, CDK, etc. Build all UI from scratch
- **SCSS for styling** — component-scoped styles via `styleUrl`, global tokens/resets in `src/styles.scss`
- **Signals for state** — use `signal()`, `computed()`, and `effect()` for component state; avoid `BehaviorSubject` for local state

## Component Structure

Each component lives in its own directory under `src/app/`:

```
src/app/
  components/         # Shared/reusable UI primitives (toggle, dropdown, search-input)
  features/           # Page-level feature components (event-list, filter-bar)
```

Prefer `input()` and `output()` signal-based APIs over `@Input()`/`@Output()` decorators.

## Accessibility Requirements

All interactive components must meet these minimums:

- Proper semantic HTML as the base (e.g., `<button>`, `<input>`, not `<div>` with click handlers)
- `aria-label` or visible label associated via `for`/`id` on every form control
- Full keyboard operability — toggle with `Space`, dropdown navigable with arrow keys, dismissible with `Escape`
- Focus visible at all times (never `outline: none` without a custom focus style)
- `role` and `aria-expanded`/`aria-selected`/`aria-checked` on custom controls

## Custom Component Patterns

### Toggle ("Live only")
- Render as `<button role="switch" aria-checked>` or a visually-styled `<input type="checkbox">`
- Emits a boolean value change

### Search Input
- Plain `<input type="search">` with a label
- Debounce input (300ms) before emitting to avoid hammering the API

### Sport Dropdown (single-select with search)
- Render the trigger as a `<button aria-haspopup="listbox" aria-expanded>`
- The options list uses `role="listbox"` / `role="option"` with `aria-selected`
- Internal search input filters the visible options locally (this is UI filtering of the options list, not event filtering)
- Closes on `Escape`, option selection, or outside click
- Selected value emitted via `output()`

## Filtering

All event filtering (by status, title, sport) happens **server-side** via API query params. Components emit filter values up to a parent that owns the HTTP call. Components do not filter data themselves.
