# API Design

## Endpoints

### `GET /events`
Returns the merged event list. Supports filtering via query params.

| Param | Type | Description |
|-------|------|-------------|
| `status` | `upcoming` \| `live` \| `completed` | Filter by event status |
| `sport` | string | Filter by sport (exact match, case-insensitive) |
| `title` | string | Filter by title (partial match, case-insensitive) |

All params are optional and combinable. Returns all events when none are provided.

**Response shape:**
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

`stats` is `null` for non-live events and populated for live events.

The `meta.sports` field contains the sorted, deduplicated list of all sports in the full event catalog (not just the current filtered results). This allows the frontend to populate the sport dropdown from a single initial request.

---

### `GET /events/:id`
Returns a single merged event by ID.

- **200** with the event object (same shape as items in the list above, without `meta`)
- **404** with `{ "message": "Event not found" }` when the ID doesn't exist

---

### `GET /sports` _(tentative)_
May be unnecessary if `meta.sports` on `GET /events` covers the frontend's needs. Revisit once the in-memory data model is defined — if sports are cheaply available as a derived value at load time, a dedicated endpoint adds little value.

---

## NestJS Structure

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

## Data Loading & Merging

- Both JSON files are loaded once at service startup (in `OnModuleInit`) and held in memory
- Merging happens in the service: build a `Map<eventId, LiveStats>` from the stats file, then map over events joining where available, setting `stats` to the matched entry or `null`
- The sorted, deduplicated sports list is derived **at load time** from the merged events and stored alongside them — it is not recomputed on every request
- Filtering is applied after merging, in memory
- If sources were real HTTP services: inject an `HttpService`, fetch in parallel with `Promise.all()`, same merge logic applies — the service interface doesn't change, only the data acquisition

## Design Decisions

- Wrap list responses in `{ data: [] }` for future pagination/metadata compatibility
- No pagination needed for the POC — return all matching events
- No response caching beyond the in-memory load at startup
- CORS enabled on the NestJS app so the Angular dev server can reach it
