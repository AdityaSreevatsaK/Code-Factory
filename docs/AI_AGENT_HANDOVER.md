# AI agent handover | Code Factory

Read [AGENTS.md](../AGENTS.md) first and [PROJECT_STATUS.md](PROJECT_STATUS.md) for live-state evidence. This file owns durable history and rationale, not volatile PR status. Future agents need no previous chat access.

## Vision and original requirements

Standalone member of GitHub Visualisations Lab. Make a distinctive contribution-calendar image that explains observed public GitHub activity as work in a miniature factory. The first attractive but disconnected factory was rejected: the calendar must be input, not decoration. The selected week drives seven daily lanes; real events determine repository, day, stage, machine, cargo and count. No fabricated production. Sparse accounts look sparse; dense accounts remain legible. Account-specific public artwork leads the README, with separately labelled synthetic examples.

Two distinct procedural directions emerged: **Isometric Foundry** (depth, industrial floors, machinery) and **Pixel Works** (blocky retro factory). Both share the model, dark/light palettes, static GitHub-compatible stills and optional local-browser motion. Reusable public-user generation should require no source edits. Offline-first rendering, optional public collection, no competing copy in Activity Studio, no automatic profile edits or mandatory hosted service.

## Evolution and source evidence

| Milestone | Decision / outcome |
| --- | --- |
| Original Studio concept, November 2026 | [Historical PR #5](https://github.com/AdityaSreevatsaK/GitHub-Activity-Studio/pull/5), `concept/code-factory`, baseline `fa69aad0e994d82924685d6e7291dde34f7505ae`. Commit history shows early standalone SVG factory, station-linked packages, calendar-first revision, selected-week lanes, grouped repeats, owner disambiguation, future dates, mobile zoom, keyboard focus and UTC fixes. |
| 17 November public example | Frozen 1,219 records / 26 repos: 499 commits, 332 PR opens, 273 merges, 115 issues. Four account stills, real data default, labelled demo. Original PR reported isolated JS validation, not native browser acceptance. |
| 18 November standalone migration | 25 concept files inspected, 14 SVGs transferred with matching blob hashes, fixtures retained, legacy Python isolated. Studio PR closed without merge. See [MIGRATION.md](MIGRATION.md). |
| 18 November onward | Six-hour master refresh, one JSON + four live stills. First capture discrepancy prompted event-ID audit, anonymous recovery and logarithmic intensity; richer stage detail and active-day conveyors. |
| 21–23 November | State-aware agent instructions, explicit Windows test paths, PowerShell verifier, reusable username/offline bundle and manual artefact workflow developed on PR #1. |
| 9 December | Conflict-prone draft reconciled via PR #2, both histories retained; current master JSON preserved and live stills regenerated. Light contrast, inline SVG semantics, token isolation and final public metadata verification improved. Both PRs merged. |
| 14–20 December | Anonymous metadata failure stopped publication; subsequent refreshes succeeded. PR #3 added native Chromium/AX-tree and screenshot CI; PR #4 bounded labels and improved mobile controls/screenshots. PR #5 addresses full ledger and historical privacy checkpoint; see status for current state. |

## Architectural decisions to preserve

- Normalised v1 snapshot independent of collector; pure browser-safe Node ES-module renderer. No raw API responses in view model. UTC dates, deterministic source IDs, stable grouping by canonical full name plus kind.
- Public REST rather than official authenticated contribution graph: explicit partial coverage; PR open and merge are different records. Release kind independent of collector. Preserve exact counts and truthful source labels.
- Five logarithmic active heatmap tiers calibrated to visible-year peak; prioritise top two groups by units, records, stable repo/kind. Disclose hidden work and preserve complete data and accessible ledger.
- Static SVG 1200 × 430 and original self-contained geometry; browser motion optional/reduced-motion-aware. No scripts, external imagery or proprietary sprites. Full canonical names in metadata/tooltips even with short labels.
- Frozen synthetic and historical fixtures independent of scheduled data. CI offline, public collection separate. Generated assets are reproducible deliverables, never hand-edited.
- Standalone repo independent. Source licence, releases, profile publication and history changes require owner approval.

## Failures, technical challenges and lessons

| Challenge | Lesson |
| --- | --- |
| Decorative factory disconnected from calendar | Never sacrifice source lineage for polish. Test day/repo/stage/count mapping. |
| Mixed UTC precision and invalid dates | Normalise timestamps, sort chronologically, reject invalid dates, handle exact cutoff/future days. |
| Legacy Python overwrote modern exports | Keep legacy output separate; use current JS renderer and generation scripts. |
| Unsafe labels / duplicate repo short names | Validate and escape hostile input, use canonical identity; retain full names behind bounded labels. |
| Discovery gap (455 missing IDs) | Compare IDs and coverage, not totals. Independently verify omitted candidates anonymously; never reuse old records as current. |
| Heatmap saturation | 11 and 100 units appeared alike; logarithmic yearly peak distinguishes low/high activity. |
| Isometric finish missed machine markup | Test both layouts; matcher tolerates supported whitespace/attributes and every machine receives correct stage detail. |
| Rich machinery exceeded original 150 KB budget | 180,000-character verifier threshold retained; inspect actual UTF-8 bytes too. |
| Windows wildcard/CRLF mismatches | Explicit Node paths, native PowerShell, CRLF-only normalisation. Syntax checks are not native execution. |
| Refresh drift conflicted with feature branches | Compare refs, preserve newest master JSON, regenerate needed SVGs with proposed renderer, rerun exact-head CI. Never discard publication or force-push. |
| Visibility race and credential scope | General token isolated; historical recovery anonymous, redirects rejected, final visibility/identity rechecked. Not atomic. |
| Anonymous HTTP 403 | Fail closed, retain previous publication; exact cause ambiguous. Review rate limits/availability, never authenticate around public check. |
| Browser accessibility/label overlap | Real Chromium AX/geometry/keyboard and screenshot evidence exposed issues static checks missed. Bound labels, preserve identity, scroll to artwork, use native controls. Manual screen-reader testing is separate. |
| Documentation drift / stale green checks | Inspect current refs, code and exact run SHA at start and before merge; document state once and link. |

See [architecture](ARCHITECTURE.md), [design](DESIGN_SPEC.md), [data contract](DATA_CONTRACT.md), [development](DEVELOPMENT.md), [operations](OPERATIONS.md) and [roadmap](ROADMAP.md). Current blockers belong in PROJECT_STATUS, not old milestones.
