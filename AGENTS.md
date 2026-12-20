# AGENTS.md | Code Factory operating contract

## Mission and scope

Canonical repository: `AdityaSreevatsaK/Code-Factory`. Turn observed public GitHub activity into a recognisable 53-week calendar whose selected week powers seven source-backed factory lanes. Preserve Isometric Foundry and Pixel Works, static README images, interactive local preview and honest data semantics. The original Activity Studio concept is historical; do not modify sibling visualisations or the owner's profile as part of this project.

Use British English, concise evidence-based reporting and no employer or sensitive personal details in public copy.

## 1. Mandatory live-state bootstrap (every substantial task)

Do not start from an old AI summary, dated status table, assumed branch or previous green CI. Inspect first. A read-only audit does not authorise a write.

1. Establish repository identity, current directory and remote. Inspect the current checkout before fetching or editing:
   ```sh
   git rev-parse --show-toplevel
   git remote -v
   git status --short --branch
   git branch --show-current
   git rev-parse HEAD
   git branch -avv
   git diff --stat
   git diff
   git diff --cached
   git ls-files --others --exclude-standard
   git log -12 --oneline --decorate --all
   git show -1 --stat
   ```
   Preserve all staged, unstaged and untracked work. Do not reset, clean, stash, overwrite or discard it without explicit approval.
2. Fetch current refs without changing the worktree; determine the actual default branch and relationship to it:
   ```sh
   git fetch origin --prune
   git remote show origin
   git merge-base HEAD origin/master
   git log --oneline --left-right origin/master...HEAD
   git diff --stat origin/master...HEAD
   ```
   Substitute the verified default branch if it changes.
3. Inspect live PRs (including drafts, base/head SHA, reviews, conflicts, required checks), open issues, recent commits, branch protection/rules where accessible, workflows and relevant runs. Record exact run SHA, conclusion, failed job/step and useful logs. Inspect latest scheduled publication commit and snapshot, not just a badge. Check release/tag state when relevant.
4. Read this file, [current status](docs/PROJECT_STATUS.md), [README](README.md) and [handover](docs/AI_AGENT_HANDOVER.md). Read the relevant [architecture](docs/ARCHITECTURE.md), [contract](docs/DATA_CONTRACT.md), [design](docs/DESIGN_SPEC.md), [development](docs/DEVELOPMENT.md), [operations](docs/OPERATIONS.md), [security](SECURITY.md), actual source, tests, configuration, fixtures, asset manifests and workflow definitions. Verify commands against package.json.
5. Build an evidence-backed task matrix separating implementation, branch location and verification: **implemented on master**, **implemented on named review branch**, **partial**, **planned**, **deferred**, **retired**, **unverified**. A merged feature can be operationally unverified; passing unit tests do not establish a deployed workflow, visual acceptance or official contribution accuracy. Record evidence and blockers. Recheck before integration, especially after scheduled refreshes.

API-only fallback: inspect GitHub metadata, refs/trees, commit comparisons, PRs, checks and relevant file contents at exact SHAs. State that local worktree/dirty state and local runtime tests are unverified; never invent terminal results. If a fetch/check is blocked, disclose that limitation and use freshest available evidence. Inaccessible is not absent.

**Evidence order:** actual current source, tests, workflow definitions, refs and run results; then dated repository docs; then historical discussions and AI summaries. Use history for rationale, not present-state claims. Resolve contradictions in the authoritative document. Do not repeatedly rerun already-passing checks on unchanged inputs merely to produce another status report.

## 2. Product invariants

- 53 Sunday-start weeks × seven days, UTC snapshot cutoff; selected week drives seven day lanes. Every machine, parcel, count and signal traces to validated event/day/repository/stage; idle/future days never fabricate work.
- Canonical owner/name identity, not display name. Group by day/repo/kind, preserve source IDs, record counts and units. Draw at most two highest-unit groups/day, disclose overflow. Preserve complete model and accessible nonvisual ledger.
- Commit = parts forge, PR open = assembly, PR merge = sealing, issue open = inspection, release = dispatch. Merge is not deployment; issue is not proof of defect. Renderer accepts releases; collector currently does not collect them.
- Partial observed public event/stage units, not official GitHub contribution totals. Blank means no observed event, not proven zero. Preserve source/accuracy indicators and separate demo/public data.
- Pure deterministic 1200 × 430 SVGs; no render-time clock, random IDs, external images/fonts, tracking or runtime dependencies. Preserve distinct styles, dark/light contrast, bounded labels and reduced motion. Still SVGs for GitHub; browser animation is not a claim of animated GitHub rendering.

## 3. Privacy, security and authority

Read [SECURITY.md](SECURITY.md) and [OPERATIONS.md](docs/OPERATIONS.md). Treat API/JSON/label input as untrusted. Preserve v1 validation, bounds, XML escaping and safe URLs. Local file import is local-only; schema validation or a source label alone does not prove public provenance.

Only public data may enter published snapshots. Preserve public search, explicitly public owned default-branch scans, anonymous historical hints, redirect rejection and final visibility/identity rechecks. Never access private contents to recover coverage. Fail closed on incomplete, contradictory, ambiguous or rate-limited data. Do not weaken checks to pass CI or inflate counts. General credentials must not reach repo-specific endpoints; only explicitly public-read or narrow repo-scoped credentials belong in the separate repo-read slot. No tokens in browser code, logs, artefacts or commits. Residual visibility races remain.

The approved master refresh may update only live JSON and four live stills. Historical and demo fixtures remain frozen. Do not alter history/historical data, introduce private identities into public docs, change permissions/schedule/visibility, publish packages/releases/tags, select a licence, edit a profile, add publication targets or merge a PR without explicit owner approval. Scoped implementation on an approved review branch is allowed when requested. Do not force-push, delete branches or bypass required checks without specific authorisation.

## 4. Delivery procedure

1. Complete bootstrap; identify acceptance criteria, branch, affected interfaces/assets/tests/security/docs. Check existing PRs to avoid competing changes.
2. Create a focused branch or extend the explicitly relevant review branch. Preserve unrelated work. API-only changes must use exact-head compare-and-update/expected SHA guards.
3. Implement the smallest complete solution. Keep I/O outside the pure renderer. Add targeted regressions and maintain cross-platform compatibility. Fix actual causes, not assertions solely to make CI green.
4. Run [native verification](docs/DEVELOPMENT.md) applicable to changes; inspect affected outputs and visual evidence. Syntax checks or isolated evaluation are not native CI. Report skipped checks.
5. If master advanced through a refresh, compare refs and preserve the newest verified master JSON blob; regenerate four live stills from that exact input using the proposed renderer. Do not blindly take old branch assets, hand-edit SVGs, overwrite frozen inputs or force-push. Non-generated changes require deliberate reconciliation. Rerun exact-head CI after relevant changes. Docs/preview-only changes should not regenerate artwork.
6. Update the relevant authoritative docs (map below), check links/examples and status claims. Review the complete diff for secrets, private details, generated changes and unrelated modifications.
7. Open/update PR with exact commit, tests, scope, remaining risks and owner actions. Recheck base/head/checks before an authorised merge; verify merge, applicable post-merge CI and production publication. Never claim success before evidence.

## 5. Documentation ownership

| Document | Owns |
| --- | --- |
| README.md | User-facing purpose, examples, quick start |
| docs/PROJECT_STATUS.md | Dated branch/PR/CI/snapshot evidence, capability matrix, blockers |
| docs/AI_AGENT_HANDOVER.md | Vision, evolution, decisions, failures and lessons |
| docs/ARCHITECTURE.md | Components, boundaries, source map and flow |
| docs/DATA_CONTRACT.md | v1 schema and semantics |
| docs/DESIGN_SPEC.md | Visual and accessibility requirements |
| docs/DEVELOPMENT.md | Commands, test matrix and regeneration |
| docs/OPERATIONS.md | Workflows, credentials, publication and incident runbook |
| SECURITY.md | Threat boundaries, disclosure and privacy |
| docs/ROADMAP.md | Prioritised future work and approval gates |
| docs/DATA_COVERAGE_AUDIT.md, docs/MIGRATION.md | Dated historical evidence; preserve original findings |
| docs/REPOSITORY_METADATA.md | Proposed About/topics and application instructions |
| CONTRIBUTING.md, CHANGELOG.md | Contributor procedure and milestones |

Update status/changelog for meaningful milestones and technical contracts when behaviour changes. Do not duplicate volatile counts, SHAs or PR state across files. A dated checkpoint is not a live API. Mark historical statements as historical, replace obsolete instructions, link rather than duplicate. Label unverified claims. No new agent should need previous chats.

## 6. Definition of done

Requested behaviour implemented in intended scope; relevant tests/assets verified; exact PR/CI state accurately reported; user data/history preserved; authoritative docs reconciled; remaining risks and required owner decisions stated. Use [roadmap](docs/ROADMAP.md) for next work, not an outdated task list.
