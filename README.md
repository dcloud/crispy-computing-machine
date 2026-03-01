# crispy-computing-machine

Event Explorer PRD

To run: `npm run serve`. Or, if you use mise, you can also `mise run`.

## Notes

### Initial thoughts

To DB or not DB? If my assumptions are correct, a database might be unnecessary for this project. Fuzzy-string matching is a useful tool in DBs like PostgreSQL, but probably not a good fit for a proof of concept that should run from a single command.

In the long term we'd want to consider how events scale, how frequently the data changes, etc. The statistics likely would be updated frequently, so any processing/ingestion would be frequent in a real world scenario.

I have thoughts and feelings about server-side rendering that I'll put aside given the technical expectations of this project.

### Parting Thoughts

I ended up handing off a lot to Claude than I have before, because it can get more done than I could hope to. I'd definitely spend more time reviewing what its written, but for a time-limited proof-of-concept, I got more done with AI than without. It feels like cheating, but I'd like to know what you think! Maybe we could talk about <https://builtin.com/articles/reimagining-coding-interview>

Also, I'd spend more time looking at accessibility, as Claude seems to be making poor a11y choices (and not just poor color contrast, but that is all over the place). I'm not convinced that a `<button role="switch">` is truly accessible, as I've learned that what WCAG and other a11y features don't always pass muster in the real world.

## Assumptions

- Running a recent Node.js verion with native Typescript support
- Files provided represent the API response of backend microservices
  - Source of truth for events and live-stats
  - The backend services ensure unique entries per event and event-stat
  - The live-stats service endpoint provides only "current" stats; we aren't interested in stats over time
- App does not need to maintain record of changes to data over time. App is only concerned with "current" data.
- Don't need to support changes to source data (at this time)
- An in-memory data model for the "events" could have a metadata field listing the sports, and a separate API endpoint for `/sports` would be redundant.

## API Design

I went for two endpoints, an `/events` endpoint that would serve the merged event+stats data, along with the list of sports. Claude had suggested another endpoint for the sports, but I decided one less API call was desirable.

## Data loading and merging

Claude and I talked about it, Claude generated the initial version of the code, which I committed despite knowing we'd revise it. I manually fixed a minor TypeScript issue, then told Claude that its implementation could be more efficient:

> That looks good. I'd like us to examine [@events.service.ts](file:///Users/dcloud/code/flosports/crispy-computing-machine/server/src/events/events.service.ts) from an efficiency perspective. Are the two `map` calls the most efficient way to merge these two data files? Since we know that LiveStats are only available for currently live events, are we processing our Event array in the optimal manner? And for the "sports" Set, can we build that as we process our events, rather than iterate through the events again?

Claude made the changes and told me:

> The only remaining "double pass" is the `liveStats.map()` inside the `Map` constructor, but that's O(n) over the much smaller stats array (one entry per live event) and is unavoidable since we need the lookup structure before processing events.

## Backend decisions

For the limited scope of this proof-of-concept, I decided not to use a database or caching mechanism. The data exists in memory, and is recreated every time the server starts. Longer term, I'd want to be able to regenerate/modify this data when stats or events change (e.g. goes live or ends live). For example, a PostgreSQL database with some event triggers could possible handle ingestion/transformation/storage of new data.

## Trade-offs

- I'm not going to spend time on CSS/SCSS. I let Claude generate the styles, and didn't fix the a11y color contrast issues.
- I'm not going to look into optimizing data loading. In the real world, I'd expect we'd need to reload the live-stats frequently, maybe multiple times per second. Since I'm not pulling data from an actual stats service, I decided that is outside of the scope/time.
- Multiple Claude sessions can do a lot, but means I _should_ spend more time reviewing code. However, time is a factor. For a proof-of-concept, maybe its not as critical, but I wouldn't deploy this without more code review.

## AI tools: Claude Code

I was using Claude Code in the [Zed](https://zed.dev) IDE. There are some rough edges, so what Claude wanted to create as _commands_ didn't work in Zed, so my `CLAUDE.md` contains a version of that. After I read over the product requirements doc, I had Claude read it as well, then it generated the `CLAUDE.md` file (and we iterated on it when it created the commands).

I realized that I might be better of running multiple Claude Code sessions, one for server work, another for frontend work. Now I'm really in the prompt and monitor mode. I hope this helps me get farther along in implementation before I run out of time.

AI tools should be treated with caution, and one of the ways to work with AI in code is to commit more frequently. That can conflict with the principle of committing only working code, but we need assurances for when AI agents go wild more than a clean commit history.

My overall approach was to have a plan or work with Claude to come up with one, then have it generate features that we review and verify. When trying to use multiple sessions to move quickly, it is tempting to YOLO this, and that's a dangerous feeling.
