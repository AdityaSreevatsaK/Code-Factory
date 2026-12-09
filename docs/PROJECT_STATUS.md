# Project status and implementation matrix

> Verified on **9 December 2026** against the GitHub repository tree, default branch, open PR, commit comparison, live snapshot and Actions records. This is a dated checkpoint, not a substitute for the live-state bootstrap in `AGENTS.md`.

## Repository state

| Item | Verified state |
| --- | --- |
| Repository | [AdityaSreevatsaK/Code-Factory](https://github.com/AdityaSreevatsaK/Code-Factory), public |
| Default branch | `master` |
| Latest live-data refresh commit | `1a6cf9d77012e6cb4c7e22d7fc8043802a927e0b`, latest verified master, 9 Dec 2026 IST |
| Latest live snapshot | `2026-12-09T11:30:33Z` |
| Live snapshot size | **2,777 observed records** across **43 represented repositories** |
| Last successful refresh | [Run #48292047460](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48292047460) |
| Open development PR | [Draft PR #1](https://github.com/AdityaSreevatsaK/Code-Factory/pull/1), `feat/public-coverage-and-factory-density` |
| Isolated reconciliation | `reconcile/public-coverage-and-factory-density`; no merge into master or update to original draft PR authorised |
| Licence/releases | No `LICENSE` file, no selected source licence, no published GitHub release. `package.json` is `private: true` and `UNLICENSED`. |

The live record count is the number of observed event/stage records in that snapshot. It is not GitHub's official contribution total and will change with each refresh.

## Implemented on `master`

- Standalone 53-week Sunday-start calendar with a selected week driving seven source-backed daily factory lanes.
- Isometric and pixel-art layouts, dark/light themes, still and optional local-browser animated SVG variants.
- Five renderer event kinds: commit, PR opened, PR merged, issue opened and release. The built-in collector currently collects commits, PRs and issues only.
- Public-only GitHub REST collector for PRs/issues and authored commits on public owned default branches; normalised v1 snapshots and atomic output.
- Interactive local browser preview, synthetic demo and frozen historical account fixture.
- Four static account SVGs refreshed approximately every six hours by the approved `master` workflow. Refresh publication is limited to the JSON snapshot and four live SVGs.
- Offline Node and Python tests, exact historical/live SVG verification, native PowerShell verifier and Ubuntu/Windows CI.
- Generic use is possible as a two-step process: collect a public user's JSON snapshot, then render that snapshot to a separate directory.

## Implemented on the review branch only

[Draft PR #1](https://github.com/AdityaSreevatsaK/Code-Factory/pull/1) contains the following work. None of it is on `master` until the PR is merged.

- Public coverage recovery: use previous public repository names only as hints, recheck omitted repositories through anonymous metadata, and scan only if current ownership and public visibility are confirmed.
- Offline event-ID coverage audit and a report of the 1,219-to-894 discrepancy.
- Logarithmic yearly activity intensity, daily source-backed load meters and selection of the two highest-volume machine groups on crowded days.
- Five distinct stage-specific machinery details, active-day-only conveyors, animated gears/belts and reduced-motion-aware motion.
- One-command username bundle: four still SVGs, public snapshot and `README-embed.md`; optional offline `--snapshot` input and validated HTTPS asset base URL.
- Manual, forkable GitHub Actions workflow that uploads temporary artefacts only. It does not commit files, host assets or edit a profile.
- Local JSON snapshot import and still-SVG download in the browser preview.

### Reconciliation checkpoint, 9 December 2026

The original draft branch (`f267ed07de76208541edc28be62017dabfa50d37`) was 37 commits ahead and 41 behind `master` (`a783232af42b8c6494bf337bd68199ddbed6d5a0`); the common ancestor was `becd89cff09b59846d6c68fc71058cc6005f483a`. GitHub reported the draft as dirty. Both original refs are preserved. The separate reconciliation tree retains the feature implementation and both histories; its initial live JSON was the exact master blob `04cf4021dd0db0a6d54c86bd2badfcb71607666a` (2,744 records, 42 represented repositories). The older feature snapshot had 894 records across 32 repositories. No collection was performed or older records copied into the master snapshot.

All 14 historical SVGs and all four original feature live SVGs reproduced exactly in an isolated JavaScript evaluation of the pure renderer and live generation functions (normalising only CRLF). The four replacement live SVGs were generated from the preserved master snapshot with the same renderer; the selected week is 52 with 82 observed records. Native Node/Python/PowerShell tests, both export verifiers and Ubuntu/Windows CI subsequently passed on reconciliation commit `a215a47b6f139b0f3fce68b1211cebe61888dfc8`: [run #48266363112](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48266363112). The follow-up accessibility changes below require a new exact-head CI run. The previous passing CI [run #44331190624](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/44331190624) applies to the older feature head only.

The reconciliation retains feature versions of overlapping documentation after comparing them with master, retains master-specific status warnings, and updates the changelog and this checkpoint. The original draft PR remains unmerged. Recheck the live master head and snapshot before any integration; obtain owner approval before updating PR #1 or merging. Visual/accessibility and historical public-visibility review remain release gates.

### Post-CI assurance, 9 December 2026

- Draft PR #2 was mergeable and zero commits behind master at the review checkpoint; the master snapshot and original draft PR #1 remain unchanged.
- Checked metadata for all 44 unique repository identifiers in the live and historical fixtures using the authenticated repository connector: 42 directly public, one historical rename verified by matching the redirect repository ID to its public canonical repository, and one historical identifier returned 404 (two historical records, zero live records). A 404 does not establish whether the repository is deleted or private. Historical fixtures and Git history were not rewritten; full Git-history review remains pending.
- Source review confirmed labelled native controls, a keyboard-selectable calendar, local-only uploads, reduced-motion defaults and detail zoom. The light palette was adjusted for 4.5:1 contrast against the principal light backgrounds; the inline SVG now exposes group semantics while exported still SVGs retain image semantics. Mobile control wrapping was added. All 18 derived exports are rendered from the unchanged inputs. New regression checks cover contrast and inline semantics; native Ubuntu/Windows CI passed on `ad220c9c32dac759f2d17f801c929cfaf7429a04` ([run #48268879160](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48268879160)).
- Actual desktop/mobile Chromium rendering and assistive-technology testing remain unverified: the execution environment has Chromium but cannot resolve GitHub, and the connector does not provide a checkout. Source inspection is not equivalent to visual acceptance.
- The collector's public visibility checks do not eliminate a time-of-check/time-of-use race when authenticated commit requests can read a repository that becomes private mid-collection. Use only a public-read or repository-scoped credential, not a broad private-repository token. A stricter credential strategy and rate-limit-aware final visibility check require separate operational validation before release. No collection or credential-policy change was made during this review.

### Scheduled-refresh reconciliation, 9 December 2026

Master advanced by one scheduled refresh commit (`1a6cf9d77012e6cb4c7e22d7fc8043802a927e0b`). Only the live snapshot and four generated live stills changed on master since the previous common ancestor. This reconciliation preserves the exact new master JSON blob `b7aca9df00390f1e8044a54134b2350ed64b0c41` (2,777 observed records, 43 repositories, captured `2026-12-09T11:30:33Z`), and regenerates the four live SVGs using the accessibility-enhanced review renderer (selected week 52, 115 observed records). Two pure-render evaluations matched exactly; the historical SVGs, renderer, accessibility changes and original PR #1 remain untouched. No new collection was performed. Native CI passed on merge head `d3c20e5cbb637bf782cc997e69d5d9eb1e4a4800` ([run #48376530387](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48376530387)); both Ubuntu and Windows succeeded. Recheck master freshness before integration; the remaining security, historical privacy and browser assurance gates are unchanged.

### Collector security follow-up

The reconciliation branch separates general-purpose search/listing credentials from explicit repository-read credentials, rejects redirects, validates owned repository paths and rechecks every represented or scanned repository for canonical identity and public visibility before returning a capture. Both workflow definitions explicitly supply their existing built-in repository-scoped token for the repository-read slot; permissions and schedules are unchanged. Local large captures may need a separately scoped credential. New mock regressions cover credential isolation, redirect rejection, visibility/identity changes, upstream search-only sources, malformed paths and rate-limit failure. Native CI and live operational validation remain pending on this change. No live capture, release or master update was performed. A visibility race cannot be eliminated atomically and the scope of a user-supplied credential cannot be independently verified. Historical fixture/history and browser assurance gates remain open.

## Planned, deferred and retired

| Status | Work |
| --- | --- |
| Next | Desktop/mobile visual inspection at real GitHub README scale; dense-day and label legibility; keyboard/screen-reader and contrast review; offline visual screenshot regression. |
| Next | Recheck historical public fixture and Git history for repositories that may no longer be public. Do not rewrite history without explicit approval. |
| Planned | Improve contributor onboarding, issue triage, accessibility evidence, error messages and release documentation. |
| Deferred | Profile README integration, animated GIF output and first stable release. Revisit only after data accuracy and visual quality are accepted. |
| Approval-gated | Licence selection, version/tag strategy, package publication, hosted preview, profile changes, visibility changes and new publication targets. |
| Retired | Original pre-calendar Python artwork is preserved in `legacy/`; it is not the active renderer. Unrelated Activity Studio concepts remain separate. |

## Status maintenance rules

- Re-check the GitHub default branch, branch heads, PR merge state, recent commits and Actions checks before every substantial task.
- Update this file when implementation or review status changes. Record the commit/branch and evidence, not an AI assertion.
- Distinguish the default branch from open PRs. A green check on a PR SHA does not prove that the same code is on `master`.
- Keep current snapshot timestamps and counts here, not duplicated across several handover documents.
