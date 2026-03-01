# crispy-computing-machine

Event Explorer PRD

## Notes

### Initial thoughts

To DB or not DB? If my assumptions are correct, a database might be unnecessary for this project. Fuzzy-string matching is a useful tool in DBs like PostgreSQL, but probably not a good fit for a proof of concept that should run from a single command.

In the long term we'd want to consider how events scale, how frequently the data changes, etc. The statistics likely would be updated frequently, so any processing/ingestion would be frequent in a real world scenario.

I have thoughts and feelings about server-side rendering that I'll put aside given the technical expectations of this project.

### Assumptions

- Running a recent Node.js verion with native Typescript support
- Files provided represent the API response of backend microservices
  - Source of truth for events and live-stats
  - The backend services ensure unique entries per event and event-stat
  - The live-stats service endpoint provides only "current" stats; we aren't interested in stats over time
- App does not need to maintain record of changes to data over time. App is only concerned with "current" data.
- Don't need to support changes to source data (at this time)
- An in-memory data model for the "events" could have a metadata field listing the sports, and a separate API endpoint for `/sports` would be redundant.
