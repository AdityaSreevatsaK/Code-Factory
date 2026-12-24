# Architecture

## Intent and trust boundaries

Code Factory has two independent pipelines:

1. **Optional collection:** query only observable public GitHub activity and persist a dated `schema_version: "1"` snapshot.
2. **Deterministic visualisation:** load a snapshot locally, normalise and validate it, group events into 53 weeks and seven days, then render a factory SVG. No GitHub API call is required for rendering or previewing.

```mermaid
flowchart TD
  GitHub[Public GitHub REST endpoints] -->|optional refresh only| Collect[refresh-public-activity.mjs]
  Collect -->|validated, atomic write| Snapshot[fixtures/username-public-activity.json]
  Demo[fixtures/demo-activity.json] --> Model[calendar-factory.mjs validation + calendarModel]
  Snapshot --> Model
  Model --> Week[selectedModel: selected week 0..52]
  Week --> Lanes[7 source-backed daily lanes]
  Week --> Heatmap[53 x 7 heatmap]
  Lanes --> SVG[Deterministic 1200 x 430 SVG]
  Heatmap --> SVG
  SVG --> Assets[Committed exports and README images]
  Model --> Browser[preview.html interactive local module]
  Browser --> SVG
```

**Boundary A, GitHub:** public query results are untrusted, incomplete and rate-limited. Offline CI remains read-only. A separate approved six-hour scheduled GitHub Actions workflow uses `contents: write` only to commit validated public snapshot and SVG outputs. Collection failure never overwrites a known-good snapshot.

**Boundary B, JSON:** snapshot schema/version, UTC timestamps, repository identity, IDs, counts and labels are validated before drawing. An event is not assumed equivalent to a GitHub contributions-calendar increment.

**Boundary C, SVG/browser:** escaped labels and safe, bounded geometry only. No third-party assets, remotely loaded fonts, external JavaScript, network scripts, inline HTML or claims of real CI deployments.

## Source tree

- `calendar-factory.mjs`: main rendering engine and CLI.
- `factory-finish.mjs`: browser-safe, deterministic per-machine art and per-active-day conveyors, with optional reduced-motion-friendly CSS.
- `refresh-public-activity.mjs`: public REST collector with injectable `request` for offline mocks.
- `preview.html`: static single-page UI loading the renderer as a browser module. Supports local JSON file selection and static SVG download without uploading files.
- `fixtures/`: frozen historical public and synthetic test fixtures.
- `data/live-public-activity.json`: approved scheduled public account snapshot.
- `scripts/generate-live.mjs` and `scripts/verify-live.mjs`: four live stills and four animated live SVGs derived deterministically from the current snapshot.
- `scripts/create-factory.mjs`: a no-source-edit, public-only username CLI producing four standalone stills, a snapshot and Markdown in a separate output folder.
- `.github/workflows/generate-any-user.yml`: optional user-triggered workflow in a fork, storing output as a short-lived artefact with no commits or profile edits.
- `.github/workflows/refresh-activity.yml`: public-only collection, validation and scoped publication every six hours.
- `exports/`: the committed SVG deliverables. They are build outputs whose correctness is checked against the exact source renderer.
- `tests/`: Node model, collector and Python XML integrity/legacy tests; `tests/browser-preview.mjs` drives installed Chromium using Node 22 WebSocket/CDP against a loopback HTTP server. No external browsing, npm packages or live API collection.
- `scripts/verify-exports.mjs`: validates exact committed image reproduction cross-platform.
- `legacy/factory.py`: original pre-calendar Python design, kept separate for historical comparison.

## Renderer data flow

`validSnapshot(input)` verifies `schema_version`, source, bounds and UTC timestamps; maps repository `full_name` to canonical names; rejects conflicting IDs and dangerous XML characters; returns deduplicated chronological events and a `generated` snapshot time. It uses no I/O or system clock.

`calendarModel(input)` derives **53 Sunday-start week buckets** from the snapshot's `generated_at` UTC day: the preceding 52 complete weeks plus the current week. Every week contains seven days in Sunday-Saturday order. Each event is assigned by its real UTC time. Events outside the window or beyond the snapshot cutoff increment the disclosed filtered count. Days in the incomplete current week that have not yet occurred are marked future.

`selectedModel(input,weekIndex?)` chooses an explicit 0..52 column, or the latest week that contains observed data. It returns the current week and aggregates source-backed active repositories and stage counts.

`dayMachines(day)` groups same-repository + same-event-stage records into one machine per day, preserving sum of units, number of source records, and source IDs. The renderer draws at most two distinct stages per day and reports overflow records/stages; all input records still affect the heatmap.

`render(input,{layout,theme,animated,selectedWeek})` draws in this order: background/typography, 53×7 grid and selected column, seven day-level signal links, seven machine floors, event-specific machinery and source-backed cargo, and the summary/legend. Both isometric and pixel styles use original procedural SVG geometry. The pure `enhanceFactorySvg` finish adds identity-preserving five-stage detailing and only observed active-day belts. Motion is optional, and reduced-motion media queries disable decorative movement. The combined render remains pure and deterministic.

The CLI at the bottom of the module loads Node built-ins **only when invoked directly**. Browser imports must remain free from `node:` module dependencies.

## Collector boundaries and behaviour

The public collector uses GitHub REST:
- `GET /search/issues` with `author:<login> is:pr is:public` or `is:issue is:public`, filtered by creation date from the start date to the snapshot cutoff. Searches above 1,000 results are split into adjacent creation-time windows whose totals must add up to the original. If totals move while the collector reads, it discards that search's results and starts it again, at most twice per collection across both searches, then fails. Other errors are never retried.
- `GET /users/<login>/repos?type=owner` to discover owned repositories, then filters the returned records to `private === false`, `visibility === "public"` and exact login ownership.
- `GET /repos/<owner>/<repo>/commits` for author, start/end date and the **public default branch only**.

The renderer accepts a `release` event in schema v1, but the built-in collector does not currently call the releases API. Do not describe release collection as implemented.

It handles GitHub search limits, page boundaries, malformed responses and API failures. A snapshot is written first to a temporary file and atomically renamed only when the full collection succeeds. `GITHUB_TOKEN` applies only to public search/listing; repository-specific requests are anonymous unless a separate public-read or narrowly repository-scoped `CODE_FACTORY_REPO_READ_TOKEN` is supplied. Redirects are not followed. Final visibility and canonical-identity checks cover both activity repositories and coverage-only scanned repositories; any change or API failure invalidates the capture. This does not make the REST API an atomic visibility snapshot.

### Exclusions and coverage limits

This public-REST strategy does **not** obtain GitHub's authoritative per-day contribution count. It generally misses commits only on feature branches, some external organisation/upstream work, restricted activity and private data. A PR open and merge are independent observed stages even when GitHub credits them differently. Document these omissions prominently.

## Coverage reconciliation and adaptive activity

GitHub's `/users/:login/repos` public listing may temporarily omit an owned repository that remains publicly accessible. The collector now accepts **previously public names as candidates only** from the last live snapshot and an optional frozen public baseline. The scheduled workflow uses only the live snapshot. For each omitted owned repository, it performs a **new public metadata request without bearer credentials**, and scans its commits only if its current ownership and `visibility: "public"` are independently confirmed. Missing/private candidates are excluded, and API failures abort the refresh without replacing the last validated snapshot.

Use `npm run audit:coverage` to compare event IDs across two captures. The [November 2026 discrepancy report](DATA_COVERAGE_AUDIT.md) records an exact reconciliation, not an assumption about GitHub's contribution counts.

The calendar model stores `peakUnits` across all visible days. The renderer's `calendarIntensity(units,peakUnits)` maps 0 to an empty tier and non-zero activity to five **logarithmically spaced** colour tiers. A 1-unit day remains distinct from high-volume activity even when daily counts exceed 100. Each selected-week lane has a matching five-segment load indicator, while the two visible machines on a dense day are prioritised by actual source-backed units and record counts. Hidden groups still contribute to the calendar and are explicitly disclosed.

## Browser architecture

`preview.html` is intentionally framework-free. It imports `calendar-factory.mjs`, fetches only **same-repository JSON fixtures or a user-selected local JSON file**, and embeds the freshly rendered SVG into the page. Users can switch between the live public snapshot, frozen historical account snapshot and synthetic demo, choose a week with chart clicks or keyboard, inspect a seven-day ledger, change layout/theme/motion and zoom horizontally on mobile.

The ledger lists every grouped stage per day: the first four directly and the remainder in a native `details` disclosure that works with the keyboard. Machine-label text advances are bounded to 72 SVG units against 76-unit adjacent station spacing; source identity is preserved in full metadata/tooltips. At 320px controls stack, while detail zoom scrolls within the figure. Never require a live GitHub token in the browser. Launch through a local HTTP server, not `file://`.

## Publication and verification boundaries

There is no required hosted app, database, package registry or profile integration. The approved canonical refresh publishes only the snapshot, four live stills and four animated live SVGs on master, using a non-cancelling concurrency group and scoped write job; CI is read-only. The manual any-username workflow uploads a 7-day artefact and never pushes. The browser CI keeps screenshots for 1 day when a successful run uploads them (pull requests that change visual inputs, or manual runs that ask for them) and failure diagnostics for 7 days; inspect screenshots rather than equating geometry tests with visual acceptance. The scheduled refresh uses Node 20; CI also tests Windows/Python 3.11 and native PowerShell. A concurrent refresh can advance the base ref; preserve the current master snapshot and use a fresh branch/merge check, not a force push.

## Asset matrix and provenance

22 committed SVGs:
- Demo: 2 layouts × 2 themes × animated/still = 8
- Two fixed alternate demo weeks: release week 48, inspection week 45
- Frozen personal historical showcase: 2 layouts × 2 themes × still only = 4, pinned week 51
- Live public account showcase: 2 layouts × 2 themes × animated/still = 8, selected latest observed active week

`scripts/verify-exports.mjs` generates 14 historical assets in memory from the corresponding committed fixture and compares exact content, normalising only CRLF/LF. `verify.ps1` additionally runs native test suites and checks independent CLI-produced files. Derived images must be regenerated whenever the renderer or fixtures change.

## Performance model and constraints

Validation is bounded to at most 5,000 repositories and 10,000 event records per snapshot. Event `count` is an integer of 1..100,000. Rendering avoids one graphic machine per raw event and groups per day. The SVG dimensions are 1200 × 430, with an 180 KB per-file test budget (measured on output bytes) for detailed real-account artwork. Future optimisation must retain data integrity and a readable, recognisable calendar.

## Compatibility and extensibility

The v1 JSON contract is intentionally independent of any collector implementation. A future alternative source can produce a compatible snapshot, but its provenance and semantics must be explicitly documented. Do not couple UI state to API calls, do not change the contract silently, and do not move this code into another Activity Studio visualisation. First-party Node APIs and standalone SVG are the baseline; new runtime dependencies require a design justification and tests.
