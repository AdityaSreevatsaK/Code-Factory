# Project status and implementation matrix

> Verified on **24 December 2026** against the default branch, PR states, live snapshot and Actions records. This is a dated checkpoint, not a substitute for the live-state bootstrap in `AGENTS.md`.

## Repository state

| Item | Verified state |
| --- | --- |
| Repository | [AdityaSreevatsaK/Code-Factory](https://github.com/AdityaSreevatsaK/Code-Factory), public |
| Default branch | `master` |
| Latest live-data refresh commit | `9da1e5ad3b28e65c7d84fe9d0fe4560de8113c90`, latest verified master, 24 Dec 2026 UTC |
| Latest live snapshot | `2026-12-24T05:00:56Z` |
| Live snapshot size | **4,122 observed records** across **50 represented repositories** |
| Last successful refresh | [Run #51513881355](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/51513881355), started by merging PR #11 |
| Integrated development | [PR #2](https://github.com/AdityaSreevatsaK/Code-Factory/pull/2), merge commit `b86a0a0d314770f43ba2f07c15eb99194649be04`; PR #1 automatically marked merged |
| Integrated browser assurance | [PR #3](https://github.com/AdityaSreevatsaK/Code-Factory/pull/3), merge commit `9d4e37034d1cb8c35dba26c1f5b6530684c79c33`; all three CI jobs passed |
| Integrated on 23 December | PR #8, animated live SVGs (`fa818a3`), and PR #9, search date windows (`f5b140c`) |
| Integrated on 24 December | PR #10, complete day ledger (`5dbb362`), and PR #11, scheduled refresh without the frozen baseline (`8768f13`) |
| Latest `master` CI | [Run #51516595621](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/51516595621) on `985b0ab`, passed on Ubuntu, Windows and Chromium |
| Current review | `fix/search-total-retry`, search restarts when totals move. PR #5 was closed unmerged on 24 December and replaced by PR #10. |
| Licence/releases | No `LICENSE` file, no selected source licence, no published GitHub release. `package.json` is `private: true` and `UNLICENSED`. |

The live record count is the number of observed event/stage records in that snapshot. It is not GitHub's official contribution total and will change with each refresh.

## Implemented on `master`

- Standalone 53-week Sunday-start calendar with a selected week driving seven source-backed daily factory lanes.
- Isometric and pixel-art layouts, dark/light themes, still and animated SVG variants.
- Five renderer event kinds: commit, PR opened, PR merged, issue opened and release. The built-in collector currently collects commits, PRs and issues only.
- Public-only GitHub REST collector for PRs/issues and authored commits on public owned default branches; normalised v1 snapshots and atomic output.
- Interactive local browser preview, synthetic demo and frozen historical account fixture. The day ledger lists every machine group: the first four directly, the rest in a native `details` disclosure.
- Eight account SVGs, four animated and four still, refreshed approximately every six hours by the approved `master` workflow. Refresh publication is limited to these and the JSON snapshot. The README shows the animated versions, with the stills for reduced motion.
- Offline Node and Python tests, exact historical/live SVG verification, native PowerShell verifier and Ubuntu/Windows CI.
- Generic use is possible as a two-step process: collect a public user's JSON snapshot, then render that snapshot to a separate directory.

## Further capabilities now implemented on master

PR #2 integrated the following capabilities from PR #1 and the reconciliation branch.

- Public coverage recovery: use previous public repository names only as hints, recheck omitted repositories through anonymous metadata, and scan only if current ownership and public visibility are confirmed.
- Offline event-ID coverage audit and a report of the 1,219-to-894 discrepancy.
- Logarithmic yearly activity intensity, daily source-backed load meters and selection of the two highest-volume machine groups on crowded days.
- Five distinct stage-specific machinery details, active-day-only conveyors, animated gears/belts and reduced-motion-aware motion.
- One-command username bundle: four still SVGs, public snapshot and `README-embed.md`; optional offline `--snapshot` input and validated HTTPS asset base URL.
- Manual, forkable GitHub Actions workflow that uploads temporary artefacts only. It does not commit files, host assets or edit a profile.
- Local JSON snapshot import and still-SVG download in the browser preview.

## Historical engineering checkpoints (pre-integration)

The following paragraphs describe the state at their original checkpoints, not current PR status.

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

## Post-integration operations, 20 December 2026

- Both PRs are merged. The final review head passed Ubuntu/Windows [CI #48378615901](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48378615901).
- The first post-merge [refresh #48379939561](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48379939561) passed. The 14 most recent scheduled refreshes were successful; the latest completed offline regression, collection, generation, all export checks and five-file publication.
- [Refresh #49306320667](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/49306320667) failed with HTTP 403 during an anonymous historical-repository metadata check. No new snapshot or artwork was published. Later runs succeeded. The exact reason for the 403 is not established; fail-closed behaviour remains unchanged.
- At this checkpoint the live snapshot was collected at 05:07:36 UTC and contained 3,229 observed records across 49 represented repositories. No new collection or generated-asset changes are needed for the browser follow-up.
- On the follow-up branch, a Node 22/Chromium CDP browser job tests the actual preview DOM, accessibility tree, keyboard navigation, reduced motion, still download, local file input and 320/390px responsive layouts; screenshots are uploaded as short-lived CI evidence. Native Node 20/Python jobs remain unchanged. Mobile control constraints prevent intrinsic input widths from overflowing. Browser CI and manual screenshot/screen-reader acceptance remain pending; no claim of visual acceptance is made.
- Local checkout was unavailable because GitHub DNS resolution failed. Repository refs and source were read via the connector; the new browser job must execute in GitHub Actions. Historical Git privacy review remains open, and no history rewrite, licence, profile or release change has been made.

## Operations, 23 and 24 December 2026

- Refresh #51392446936 failed because the account passed 1,000 public PRs in the collection window, GitHub's cap for one search. Nothing was published. Since PR #9 the collector splits such searches by creation time.
- Refreshes #50834538770 (21 December), #51394385106 and #51459015765 failed with HTTP 403 during anonymous checks of repositories that are in the frozen baseline but no longer publicly available. GitHub's low anonymous rate limit on shared runner addresses is the likely cause, not a confirmed one. Nothing was published. Since PR #11 the scheduled workflow no longer passes `--baseline`. Repositories in the previous live snapshot are still rechecked anonymously, and any API error still stops the refresh. A repository absent from that snapshot now returns only once GitHub lists it publicly again.
- [Refresh #51513881355](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/51513881355), started by merging PR #11, passed and published the JSON snapshot and eight SVGs. It scanned 51 repositories, with none needing an anonymous recheck and none unavailable. The first scheduled run with the PR #11 workflow failed later that day (next item).
- [Refresh #51524264068](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/51524264068), scheduled, on `985b0ab`, failed at 06:11 UTC because the public PR search total changed between pages. Nothing was published. A PR opened as collection began is the likely trigger, not a confirmed one. Branch `fix/search-total-retry` restarts such a search at most twice per collection and ends searches at the snapshot cutoff. It is under review, covered by offline tests only, and not yet proven by a live refresh.
- README playback was checked on github.com on 24 December, before that refresh, signed out in desktop Chrome at 1280px and in an emulated 390px mobile view, in light and dark. Both live charts loaded the right file and moved; with reduced motion the still loaded and did not move. Firefox, Safari and physical devices are unverified, and manual screen-reader testing is outstanding.

## Browser acceptance follow-up

PR #3 passed [CI #50600837418](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50600837418), including native Chromium and screenshot upload, and was merged. Desktop evidence revealed potentially overlapping long repository labels; mobile evidence captured controls but did not fully show the factory. This follow-up bounds machine-label advances to 58 SVG units (adjacent centres are 67 units apart), preserves full repository identity in titles and metadata, expands mobile source/week controls, and captures separate controls and artwork views. Browser checks measure label boxes in both layouts. All 18 exports are regenerated from unchanged inputs. It was merged as PR #4 on 20 December, and [post-merge CI #50604408773](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50604408773) passed; PR #8 later changed the label limits (see [DESIGN_SPEC.md](DESIGN_SPEC.md)). Manual screen-reader and historical Git privacy reviews are outstanding.

## Planned, deferred and retired

| Status | Work |
| --- | --- |
| Next | Inspect the Chromium CI screenshots at realistic README scale and complete manual assistive-technology acceptance. |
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
