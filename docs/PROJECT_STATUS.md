# Project status and implementation matrix

> Checkpoint: **20 December 2026**. Pinned evidence, not a live status service. Follow [AGENTS.md](../AGENTS.md) before relying on this page.

## Verified repository and operations

| Item | Evidence at checkpoint |
| --- | --- |
| Canonical repository | [Code-Factory](https://github.com/AdityaSreevatsaK/Code-Factory), public, default branch master |
| Master | `8ba6ae643f1afd64324c83c783d3c9f674f7e749` (PR #4 merge) |
| Integrated PRs | [#1](https://github.com/AdityaSreevatsaK/Code-Factory/pull/1), [#2](https://github.com/AdityaSreevatsaK/Code-Factory/pull/2), [#3](https://github.com/AdityaSreevatsaK/Code-Factory/pull/3), [#4](https://github.com/AdityaSreevatsaK/Code-Factory/pull/4) |
| Master CI | [#50604408773](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50604408773), success on exact master SHA |
| Open work | [PR #5](https://github.com/AdityaSreevatsaK/Code-Factory/pull/5), `feat/accessible-complete-ledger`; review branch only |
| PR #5 initial CI | [#50605834304](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50605834304), head `2f891bf3f247fed2d09b1b379b6b380ba4377876`: Ubuntu/Windows passed, Chromium timed out during Enter-key collapse. Revised test requires fresh CI. |
| Latest published live snapshot | 20 Dec 2026 05:07:36 UTC; **3,229 observed records**, **49 represented repositories**; publication commit `822eef58b87bad007583e5ebf71b72269ded2656` |
| Latest successful refresh | [#50584228564](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50584228564), all stages passed |
| Releases/licence | No published release returned by API; no LICENSE in master tree; package private, version 0.0.0, UNLICENSED. Tag inventory not independently verified here. |
| Open issues | None returned, excluding PRs |

The review branch preserves master snapshots and all 18 SVGs. Ledger, test correction and documentation refresh are not shipped until merged. PR #5 was mergeable at bootstrap, but the previous red check prevents safe integration. Recheck head/base and native CI. The historical count is 1,219 records across 26 repositories; neither count is an official contribution total.

## Capability matrix

| Capability | Implementation | Verification / limitation |
| --- | --- | --- |
| 53-week calendar, selected-week seven lanes, five event kinds, source grouping | Master | Native model and SVG tests |
| Isometric/pixel, light/dark, still/browser motion, adaptive heatmap, stage details | Master | 18 reproducible SVGs; reduced-motion and dense-label checks |
| Public REST collection, anonymous recovery, final visibility checks | Master | Mock tests and successful production refreshes; no atomic visibility guarantee |
| Six-hour public showcase | Master, operational | Last successful workflow above; schedule approximate |
| Any-public-username CLI and offline bundle | Master | Node tests; manual artefact workflow exists, end-to-end dispatch not independently verified here |
| Local preview, import/download, keyboard weeks, mobile zoom | Master | Chromium CI and screenshot review through PR #4 |
| Complete per-day repo/stage ledger | PR #5 only | Master lists four groups and overflow count; review adds native disclosures; revised browser test pending |
| Actual screen-reader acceptance | Unverified | Chromium AX-tree/keyboard tests are not NVDA, JAWS or VoiceOver testing |
| Public activity completeness | Partial by design | REST search/default-branch scope, 1,000-result ceiling, no release collection or official GraphQL totals |
| Historical privacy review | Partial audit completed | Owner remediation decision outstanding, below |
| Hosted app, automatic profile installation, GIF export, licence/release | Deferred / approval-gated | Not shipped; no Pages or package deployment claimed |

## Incidents and resolutions

- 18 November: first refresh 894 vs historical 1,219 records; 455 missing IDs tied to one omitted owned repository. See [coverage audit](DATA_COVERAGE_AUDIT.md). Recovery and calibrated artwork integrated via PR #2.
- 9 December: reconciliation preserved original histories, current master JSON and generated artwork; further refresh drift required regeneration from the exact latest master input. Security changes passed [CI #48378615901](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48378615901); first post-merge [refresh #48379939561](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/48379939561) passed.
- 14 December: [refresh #49306320667](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/49306320667) failed HTTP 403 on anonymous historical metadata. No publication; next 14 scheduled runs succeeded by checkpoint. Exact cause unproven; retain fail-closed behaviour.
- 20 December: PR #3 added real Chromium tests; [#50600837418](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50600837418) passed and produced screenshots. PR #4 corrected dense labels/mobile coverage; [#50601642584](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50601642584) and master CI passed. Screenshot review confirmed improved spacing/artwork visibility. PR #5 first browser run failed at Enter collapse, not collection or renderer verification.

## Historical privacy checkpoint

Reviewed 58 live snapshot path-history references reachable from master, original PR #1 head and frozen fixture (60 references). Every inspected event had a GitHub URL and matching repo entry. Of 52 distinct repository identities: 49 directly public, one verified public rename via repo ID, one now private, one unavailable (404). Live snapshot contains neither exceptional identity. Older live snapshots contain the now-private identity; frozen fixture contains two records for the unavailable identity. No private contents fetched. This is bounded snapshot-history/current metadata review, not a full all-file history/secret scan or proof of past visibility. Do not republish exceptional identities. No historical data changes/history rewrite authorised. Seek explicit decision before remediation. See [security](../SECURITY.md).

## Immediate next actions

1. Verify revised PR #5 native CI; inspect failure logs if any; integrate only with explicit approval and fresh mergeability checks.
2. Obtain historical-reference decision; do not treat 404 as proof of privacy/deletion or silently modify fixtures/history.
3. Complete manual screen-reader acceptance; automated accessibility and screenshot checks do not establish full conformance.
4. Monitor normal scheduled publication and validate a subsequent refresh after latest integration. Do not repeat completed checks unnecessarily.

See [roadmap](ROADMAP.md) and [handover](AI_AGENT_HANDOVER.md). Review used live GitHub refs, source, historical PRs/commits and run records. Local worktree and native local execution unavailable through repository connector.
