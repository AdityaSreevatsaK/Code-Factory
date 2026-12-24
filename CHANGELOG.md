# Changelog

All significant Code Factory milestones are documented here. No release version or Git tag has been published.

## Unreleased | Search restarts when totals move, 24 December 2026

- Restart a public PR or issue search from scratch when its totals change or its windows do not add up, at most twice per collection, then fail closed. Results from an abandoned attempt are discarded. Refresh run 51524264068 failed because a total changed between pages.
- End searches at the snapshot cutoff, so an item opened later cannot upset the totals. HTTP errors and incomplete, truncated or malformed results still stop the refresh at once.
- Correct the artefact retention periods in the architecture and handover documents. No workflow, schedule, permission or snapshot schema change.

## Integrated via PR #11 | Scheduled refresh without the frozen baseline, 24 December 2026

- Stop passing `--baseline` to the scheduled refresh. Repeated anonymous checks of baseline repositories that are no longer publicly available had failed three refreshes with HTTP 403.
- Repositories in the previous live snapshot are still rechecked anonymously, and any API error still stops the refresh. The collector keeps `--baseline` for manual audits. No schedule or permission change.

## Integrated via PR #10 | Complete day ledger in the preview, 24 December 2026

- List every machine group for each day: the first four directly, the rest in a native disclosure that works with Space and Enter. Full repository names, counts and stage labels are kept.
- Cover the ledger and its keyboard controls in the preview and Chromium tests. No renderer, snapshot, SVG, schedule or permission change.

## Integrated via PR #9 | Search date windows, 23 December 2026

- Split public PR and issue searches above GitHub's 1,000-result cap into adjacent creation-time windows, and fail closed if totals change or do not add up. Refresh run 51392446936 failed at this cap.
- Pace search requests to GitHub's per-minute limit. Searches within the cap send the same requests as before; the snapshot schema is unchanged.

## Integrated via PR #8 | Animated live factory, 23 December 2026

- Publish four animated live SVGs beside the four stills, and show them in the README with stills for reduced motion.
- Larger, faster parcels, toothed gears, running belts and a power feed that reaches only days with recorded work. Parcels stay visible under reduced motion.
- Raise the smallest text from 9 to 11 units, wrap or widen repository names, and separate them from the overflow line; regenerate all exports from unchanged inputs.

## Integrated via PR #4 | Dense-label and mobile evidence follow-up, 20 December 2026

- Bound machine label advances within adjacent station slots without losing source identity; regenerate all 18 exports from unchanged inputs.
- Expand narrow-screen controls; measure real label boxes and capture separate mobile control and artwork screenshots.

## Integrated via PR #3 | Browser assurance and operational-state reconciliation, 20 December 2026

- Add dependency-free Chromium integration checks and short-lived screenshot evidence to CI; constrain mobile control widths.
- Reconcile documentation against merged PRs and successful post-integration production refreshes; retain fail-closed behaviour after the isolated 403.
- No renderer, live snapshot, generated SVG, refresh schedule, workflow permission, licence or profile change.

## Integrated via PR #2 | Collector security follow-up

- Separate public search/listing credentials from explicitly scoped repository-read credentials; keep historical metadata recovery anonymous and reject redirects.
- Verify public visibility and canonical identity of every represented or scanned repository before returning a snapshot, with fail-closed regression tests for visibility changes and API errors.
- Preserve existing workflow permissions, schedule, master snapshot and artwork; live workflow assurance remains pending.

## Integrated via PR #2 | Accessibility and assurance follow-up, 9 December 2026

- Verified successful Windows/Ubuntu CI on the initial reconciliation commit, plus the freshness of master and its preserved live snapshot.
- Improved light-theme text/selection contrast, inline calendar accessibility semantics and narrow-screen button wrapping; regenerated deterministic artwork from unchanged data and added regression checks.
- Recorded snapshot visibility-audit results, residual authenticated-collection visibility race, and pending browser and historical review. No licence, history or publication changes.

## Integrated via PR #2 | Isolated reconciliation, 9 December 2026

- Preserve both original branch histories and the latest verified master JSON snapshot (2,744 observed records across 42 repositories).
- Reproduce all 14 historical and four previous live assets with the feature renderer; regenerate the four live stills using the current master input.
- Reconcile overlapping documentation without treating the feature as shipped. Fresh cross-platform CI, privacy and visual review remain pending; no licence, release, profile or visibility changes.

## Unreleased | State-aware documentation, 21 November 2026

- Added mandatory live Git/worktree/branch/PR/CI inspection instructions for AI agents, with evidence-based implementation-state labels.
- Added a dated project-status matrix and updated the handover, architecture, data contract, development, security, contributor and roadmap documentation.
- Documented the distinction between `master` and PR #1, current snapshot drift, known data limitations and previous technical failures.
- Recorded known coverage limitations and branch-freshness requirements; kept PR #1 unmerged without licence, release, profile or visibility changes.
- Expanded the Windows PowerShell verifier to run the complete `npm test` suite, not only the original three test files.

## Integrated via PR #2 | Draft PR #1, public coverage, visual overhaul and reusable account bundles

Implemented on `feat/public-coverage-and-factory-density`, then merged to `master` through PR #2:

- Anonymous public-visibility rechecks for omitted previously observed repositories and offline event-ID coverage reconciliation.
- Logarithmic activity scale, daily load indicators, busiest-machine selection and stage-specific original machinery.
- Active-day-only conveyors, moving gears/belts and reduced-motion-aware browser animation; all 18 SVGs regenerated.
- Any-username bundle CLI with four static SVGs, public JSON and README Markdown; manual forkable workflow with temporary artefact output.
- Local JSON import and static SVG download in the browser preview.
- Expanded cross-platform tests. The pre-documentation code head passed CI run #44331190624; the current documentation and PowerShell-verifier changes still require a fresh check run. See `docs/PROJECT_STATUS.md`.

## Unreleased | Public coverage and factory intensity, 18 November 2026

- Audited the 1,219-to-894 public activity capture discrepancy: 457 older event IDs absent, 132 newer records, 455 missing from one omitted owned public-repository listing.
- Added anonymous current-public metadata rechecks for previously observed repositories and fail-closed collection behaviour; never copy old events merely to inflate new totals.
- Added reproducible offline source-coverage comparison and collector security tests.
- Recalibrated yearly heatmap intensity logarithmically, added source-backed five-segment daily load indicators and prioritised the busiest observed groups on dense days.
- Regenerated all 18 historical and live SVG exports for deterministic GitHub profile previews.
- Kept unrelated concepts, private data and live GitHub profile untouched. Development remains in a review branch pending CI and visual checks.

## Unreleased | Standalone repository migration, 18 November 2026

- Migrated the calendar-driven Code Factory renderer and interactive browser preview out of GitHub Activity Studio.
- Preserved 14 original SVG images, a synthetic demo contract fixture and a dated real public GitHub account snapshot.
- Added a generic public GitHub username CLI for future snapshot refreshes.
- Kept the historical Python pre-calendar renderer separate in `legacy/`.
- Added comprehensive `AGENTS.md`, AI handover, architecture, design, data contract, development, migration and contributor/security documentation.
- Added zero-dependency Node scripts, deterministic SVG asset verification, Windows PowerShell helper, and GitHub Actions CI on Windows and Linux.
- Maintained truthful public-event semantics; no official-contribution totals, private data, live profile edits, release tags or licence selection.
- Verified the migration in GitHub Actions on both Ubuntu and Windows; closed the superseded Activity Studio draft PR without merging or deleting the source branch.

### Earlier concept history

Original implementation was developed on `AdityaSreevatsaK/GitHub-Activity-Studio` branch `concept/code-factory`, draft PR #5. The decisive design revision linked the selected calendar week directly to source-backed daily workshop machines, signal lines and cargo rather than drawing an unrelated factory below a calendar.
