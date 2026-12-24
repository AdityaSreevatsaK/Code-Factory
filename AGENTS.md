# AGENTS.md | Code Factory agent operating contract

> Required reading: this file, `docs/PROJECT_STATUS.md`, `README.md`, `docs/AI_AGENT_HANDOVER.md`, `docs/ARCHITECTURE.md`, `docs/DATA_CONTRACT.md`, `docs/DESIGN_SPEC.md` and `docs/DEVELOPMENT.md`. Read the relevant source and tests before changing code.

## 0. Mandatory live-state bootstrap

**Before every substantial task, establish the state of the checkout. Never begin from an old chat summary, a remembered branch, or a status document alone.**

1. Confirm repository identity and location: `pwd`, `git remote -v`, `git rev-parse --show-toplevel`.
2. Inspect the worktree before touching anything:
   ```sh
   git status --short --branch
   git branch --show-current
   git branch -avv
   git diff --stat
   git diff
   git diff --cached --stat
   git diff --cached
   git ls-files --others --exclude-standard
   ```
   Preserve all existing edits and untracked files. Do not reset, clean, stash, overwrite or discard them unless explicitly authorised.
3. Establish history and branch relationship:
   ```sh
   git log -12 --oneline --decorate --all
   git show -1 --stat --oneline
   git fetch --prune
   git status --short --branch
   git rev-parse HEAD
   git merge-base HEAD origin/master
   git log --oneline --left-right origin/master...HEAD
   ```
   If a remote fetch is unavailable, say so and work from the refs that can be verified.
4. Inspect the actual current default branch, open PRs, PR base/head SHAs, changed files, latest Actions runs and conclusions. A feature branch is not part of `master` until merged. Do not infer merge status from a previous conversation or a green run on another SHA.
5. Inspect operational publication as well: enabled workflow definitions, latest successful and failed refresh runs, job logs on failure, current live snapshot timestamp/coverage, generated asset paths, release/tag and hosting evidence where applicable. Do not confuse a green PR with published assets or a successful deployment. If permission or evidence is unavailable, mark that check unknown.
6. Inspect the current `package.json`, workflows, relevant source modules, tests, fixtures and generated assets. Verify that every command and claimed capability in the documentation exists in this checkout.
7. Classify each relevant capability as **implemented on this checkout**, **verified** (with exact test/runtime evidence), **partially implemented**, **under review**, **planned**, **deprecated/retired**, or **unverified**. Cite the code, tests, workflow or GitHub state that supports the classification. A checkbox or earlier AI statement is not proof.

If no local shell is available, use the GitHub repository API to inspect the default branch, current branch, tree, recent commits, PRs and Actions. Explicitly state that local worktree status and uncommitted changes could not be inspected. Never claim to have run local Git commands or tests that were not run.

**Evidence priority:** current code, tests, workflow definitions and live GitHub branch/PR/check state first; current project docs second; historical conversations and AI summaries as context only. When these disagree, trust verified implementation, correct the docs, and record the decision in `docs/PROJECT_STATUS.md`.

## 1. Mission and ownership

Code Factory turns validated, source-backed GitHub activity into a contribution-style 53-week calendar and seven miniature factory lanes for a selected week. Each machine and parcel must be explained by an actual event, date, repository and event stage. The factory is not a random simulation.

This is a standalone project, migrated from `AdityaSreevatsaK/GitHub-Activity-Studio`, branch `concept/code-factory`, historical draft PR #5. Do not modify that repository or sibling concepts such as Developer World or Open Source Metro as part of Code Factory work.

Before changes, inspect the owner-authorised private Engineering Control Centre through the authenticated account, its current instructions and the relevant project records. It coordinates independent repositories; it does not grant access or override this repository's merge/publication gates. Never copy private coordination links, policies, restricted details or credentials into public files, PRs, logs or artefacts.

The owner prefers British English, concise technical communication and accurate claims. Do not name the owner's employer in public project copy. Do not merge PRs, publish packages/releases, create tags, change repository visibility/licensing, or edit the owner's GitHub profile without explicit approval.

## 2. Non-negotiable product and data invariants

1. **Calendar first:** retain 53 Sunday-start week columns and seven weekday rows. The selected week drives the seven daily lanes.
2. **Source lineage:** every visible machine, cargo item, count, tooltip and activity indicator must trace to validated `activity[]` records, including date, repository `full_name`, event `kind` and recorded `count`.
3. **Stage semantics:** commit = parts forge; PR opened = assembly; PR merged = sealing; issue opened = inspection; release = dispatch. A merge is not a deployment. An issue is not automatically a defect. The renderer accepts release records, but the built-in collector currently gathers commits, PRs and issues, not releases.
4. **Honest inactivity:** no observed input means no active machine. It does not prove zero GitHub contributions.
5. **Honest totals:** displayed values are observed event/stage units, not GitHub's official contribution count. PR opening and merging are separate observed stages.
6. **Repository identity:** group by canonical `owner/name`, never short name alone. Repeated same-repository/same-stage/day records may share a station, preserving record count and summed units.
7. **Time:** use UTC timestamps and the snapshot's `generated_at` cutoff. Do not count future or out-of-window events silently.
8. **Determinism:** same input and render options must produce byte-identical SVG. No random IDs, render-time clock reads, external image/font fetches or network calls.
9. **GitHub compatibility:** provide complete still SVGs, and animated versions of the live SVGs for README embedding. Animation is CSS or SMIL only, must work inside an `<img>`, must never suggest activity that is not in the data, and must not flash more than three times a second. The README must offer the still to readers who prefer reduced motion.
10. **Visual identity:** preserve distinct Isometric Foundry and Pixel Works layouts, dark/light themes, readable labels and the 1200 × 430 landscape canvas. Do not sacrifice the calendar-to-factory connection for decoration.

## 3. Privacy, security and data coverage

- Only publicly observable GitHub activity may enter committed snapshots or public examples. Never query private repositories, even if a token could access them.
- The collector searches public PRs/issues and scans authored commits on publicly owned default branches. It does not cover every upstream/organisation contribution or feature branch, and does not collect releases today.
- GitHub search is paginated and has a 1,000-result ceiling per query. The collector splits a larger PR or issue search into adjacent creation-time windows, down to one second. If totals change or do not add up, it discards that search and restarts it, at most twice per collection. A window that still exceeds the ceiling, totals still moving after those restarts, and incomplete, malformed, truncated or ambiguous collection, must fail closed and preserve the previous good snapshot.
- Treat all JSON, API responses, labels, repository names, IDs, URLs and timestamps as untrusted. Validate schema and bounds, escape XML, reject dangerous controls, and prevent SVG scripting, XSS, path traversal and token leakage.
- `GITHUB_TOKEN` is used only for public search/listing rate limits. Repository-specific requests are anonymous unless `CODE_FACTORY_REPO_READ_TOKEN` is explicitly supplied; use only a public-read or narrowly repository-scoped credential. Historical recovery is always anonymous. Revalidate public visibility and canonical identity before returning a snapshot; fail closed on ambiguity. Never log, persist, commit, upload or embed credentials.
- The approved six-hour workflow on `master` updates only `data/live-public-activity.json`, four `exports/live-*-still.svg` files and their four animated versions (`exports/live-{isometric,pixel}-{dark,light}.svg`) after tests and verification. Do not add publication targets or change the schedule without approval.
- `fixtures/adityasreevatsak-public-activity.json` is a frozen historical public snapshot. The scheduled live snapshot is separate. Other usernames' local snapshots are ignored by default; never commit them without provenance and privacy review.
- Reconciliation work must preserve the latest verified master snapshot and regenerate live SVGs from that exact input. Never replace it with an older review-branch capture. The first refresh omitted a previously observed public repository. The exact audit is in `docs/DATA_COVERAGE_AUDIT.md`. The anonymous recovery and final visibility safeguards are integrated through PR #2. Never silently treat a missing repository as zero activity.
- Repository visibility is public, but there is no `LICENSE` file or reuse licence. `package.json` is private and declares `UNLICENSED`. Do not choose a licence or claim the code is open-source without owner approval.

## 4. Architecture and current file contracts

| Path | Responsibility |
| --- | --- |
| `calendar-factory.mjs` | Browser-safe snapshot validation, 53×7 model, selected-week aggregation, adaptive intensity, machine grouping, SVG renderer and zero-dependency Node CLI |
| `factory-finish.mjs` | Pure deterministic stage-specific machinery, active-day conveyors and reduced-motion-aware SVG finish |
| `refresh-public-activity.mjs` | Public GitHub REST collector, anonymous rechecks for previously public repositories and atomic snapshot CLI; injectable request function for offline tests |
| `scripts/create-factory.mjs` | Any-username/offline-snapshot bundle: four static SVGs, public JSON and README embed Markdown in an isolated output directory |
| `scripts/audit-coverage.mjs` | Offline event-ID and repository-scan reconciliation |
| `preview.html` | Framework-free local browser preview; committed source switch, local public JSON import and selected still-SVG download |
| `fixtures/demo-activity.json` | Stable synthetic regression fixture |
| `fixtures/adityasreevatsak-public-activity.json` | Frozen historical public capture |
| `data/live-public-activity.json` | Approved scheduled public account snapshot |
| `exports/` | 14 historical/demo SVGs plus eight scheduled live SVGs (four still, four animated) |
| `scripts/generate-live.mjs`, `scripts/verify-live.mjs` | Generate and verify four live stills and four animated live SVGs |
| `.github/workflows/generate-any-user.yml` | Manual public-only workflow that uploads a temporary artefact; no commit or profile edits |
| `tests/test_coverage_audit.mjs`, `tests/test_factory_finish.mjs`, `tests/test_create_factory.mjs`, `tests/test_preview.mjs` | Coverage, artwork, generic bundle and local-preview regressions |
| `scripts/verify-exports.mjs` | Byte-for-byte verification of 14 historical exports |
| `verify.ps1` | Native Windows test and all-22-export verifier |
| `legacy/factory.py`, `tests/test_factory.py` | Retained pre-calendar Python prototype and its tests; not the current renderer |
| `tests/` | Node regression/collector tests and Python XML/legacy tests |
| `tests/browser-preview.mjs` | Node 22 + Chromium CDP integration, keyboard and accessibility tree, responsive geometry and screenshot evidence |
| `.github/workflows/ci.yml` | Read-only Ubuntu/Windows Node/Python and separate Ubuntu Chromium CI |
| `.github/workflows/refresh-activity.yml` | Approved six-hour public snapshot refresh and nine-file publication |
| `docs/PROJECT_STATUS.md` | Dated status record for default branch, review branches, tests and open gaps |
| `docs/` | Architecture, design, data contract, development, history, security and roadmap |

Check `package.json` and the actual tree before relying on this map. Feature-branch-only files and capabilities are identified in `docs/PROJECT_STATUS.md`; do not describe them as shipped on `master`.

## 5. Verification commands

The core commands below are implemented on master. Check `docs/PROJECT_STATUS.md` and live refs for new review-branch work before using it.

Requires Node.js 20+. Python 3.11+ is used for XML integrity and legacy tests. No `npm install` or runtime dependency installation is required.

```powershell
npm test
python -m unittest discover -s tests -v
npm run verify:exports
npm run verify:live
.\verify.ps1
node calendar-factory.mjs
node refresh-public-activity.mjs --username octocat --output output/octocat.json
node calendar-factory.mjs output/octocat.json output/octocat
python -m http.server 8000
```

The preview is at `http://localhost:8000/preview.html`. The collector and one-command factory bundle use public data only. Use `--snapshot` for offline bundle generation. The preview accepts a local JSON snapshot and exports the selected still SVG without uploading the file. Keep outputs in a separate ignored directory.

- `npm test`: the Node suites listed explicitly in `package.json`.
- `npm run verify:exports`: 14 frozen historical/demo SVGs.
- `npm run verify:live`: eight live SVGs against the committed live snapshot.
- `.\verify.ps1`: Windows native Node/Python tests and comparison of all 22 SVGs. `-Regenerate` intentionally rewrites derived assets; inspect every diff.
- `npm run render:live`: regenerate the eight live SVGs from the current committed live snapshot. It does not collect data.
- `npm run audit:coverage`: compare the frozen public capture with the latest live snapshot by event ID.
- `node tests/browser-preview.mjs`: Node 22 and installed Chrome/Chromium (`CHROME_BIN`), local-only browser integration; screenshots in ignored `output/browser-evidence/`. Automated accessibility checks are not manual screen-reader acceptance.

Do not claim a command or test ran unless its actual exit status/result was observed. Report missing runtimes and unverified checks precisely.

## 6. Required change procedure

1. Complete the live-state bootstrap above. Record the exact branch, HEAD SHA, worktree state, default-branch relationship and relevant PR/check status.
2. Define acceptance criteria and identify affected code, tests, docs, fixtures, workflows and derived assets.
3. Make the smallest focused change. Keep rendering pure and browser-safe; isolate filesystem/network work in CLI or workflow code.
4. Add regression tests for source lineage, edge cases, hostile inputs, data coverage and cross-platform behaviour.
5. Run the full relevant tests and exact asset verification. Test Windows and Linux when scripts, paths or CLI behaviour change.
6. Regenerate SVGs only when the source renderer/input/options changed. Never hand-edit generated SVGs to hide a failed verifier.
7. Update `docs/PROJECT_STATUS.md`, `CHANGELOG.md`, `AGENTS.md` and the relevant technical docs when implementation or status changes. Keep history and plans separate from shipped capabilities.
8. Review the complete diff, secrets, public fixture provenance and generated outputs before committing. Use a focused branch and preserve existing user work.
9. Report exact commits, paths, tests, current PR/merge state and remaining unverified work.
10. Synchronise the private Engineering Control Centre after material changes: read its live refs, coordination/security rules and open PRs; update only this project's curated passport/group/registry records as applicable, with exact source SHA, PR, CI, operational evidence, dependencies, blockers and next action. Distinguish branch-only, merged and verified states. Use a separate scoped PR, validate the central registry and tests, and record its commit/PR at handover. Do not alter unrelated records, counts, generated monitoring artefacts or private data. Routine scheduled nine-file refreshes need no manual record churn; material operational incidents and capability/contract changes do. If access or approval is blocked, report the pending sync instead of claiming completion.

## 7. Status and roadmap discipline

Use these meanings consistently:
- **Implemented:** present on the named branch and backed by code/tests/workflow; this does not itself establish successful execution.
- **Verified:** actual evidence for a specified capability and ref/environment, including test/run IDs or operational artefact. Separate automated, visual and manual acceptance.
- **Partially implemented:** only part of the end-to-end user journey exists.
- **Under review:** implemented on a named unmerged branch/PR, not shipped on the default branch.
- **Planned:** agreed future work without an implementation.
- **Deferred:** intentionally postponed.
- **Deprecated/retired:** retained only for compatibility/history.

Do not mark a PR-only feature as shipped on `master`. Do not mark a task complete because a previous agent said it was done. Refresh `docs/PROJECT_STATUS.md` after meaningful work and verify all status claims against GitHub.

Current priorities and release gates are in `docs/PROJECT_STATUS.md` and `docs/ROADMAP.md`. Use the most recent verified checkpoint in `docs/AI_AGENT_HANDOVER.md` when the status file is being updated in another PR. Manual assistive-technology acceptance, historical privacy remediation decisions and a licence decision remain important. Profile integration, GIF output and the first release are deferred until the data and visual work is accepted.

## GitHub Actions housekeeping and cost control

Read [the Actions housekeeping runbook](docs/ACTIONS_HOUSEKEEPING.md) before changing workflows or handling storage incidents. Maintain zero-cost operation: no paid runners, storage, services or increased budgets. Inspect enabled and historical workflows, paginated run/artefact/cache inventory, actual consumers, retention, CI triggers and concurrency at each material workflow change and periodically during maintenance. Prefer logs over uploads; use one day for routine visual-review evidence, seven days for useful failure diagnostics and requested generated deliverables, longer only with documented owner-approved need. Do not add redundant dependency caching. Keep the core tests, read-only CI, canonical non-cancelling publication and manual generation intact. Preserve exact-head validation, necessary recovery/rollback evidence, active PR evidence and incident history.

Delete only confirmed expired, superseded or redundant data after verifying exact IDs and relevance; never indiscriminately delete runs, unique deliverables, active evidence, branches or Git history. Use normal repository-scoped permissions; if deletion access is absent, report it or use a reviewed, explicitly authorised one-time scoped maintenance job, never a permanent broad privilege. Re-read inventory after cleanup, record observed bytes removed (not account billing), deletion IDs and remaining items, remove temporary workflow source before integration, and synchronise material results privately with the Control Centre. Optional diagnostic upload failures do not make successful tests fail or constitute proof of visual acceptance; never suppress a failing validation or mandatory deliverable upload.

## 8. Completion checklist

- [ ] Correct repository, branch, HEAD, worktree and PR state inspected
- [ ] Existing user edits preserved
- [ ] Implemented/partial/planned/deferred/retired claims evidence-checked
- [ ] Public-only provenance and stage semantics preserved
- [ ] Tests and all affected SVG exports verified
- [ ] Windows/Linux and accessibility implications reviewed
- [ ] Status, handover, roadmap and technical docs updated where needed
- [ ] Current publication evidence and exact CI head checked; outstanding manual verification labelled
- [ ] Private coordination records synchronised or blocker explicitly reported
- [ ] No unapproved merge, release, tag, licence, visibility or profile change
