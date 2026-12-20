# Operations and maintenance runbook

Code Factory publishes static SVGs via Git commits, not a deployed web application. Preview is local HTTP; no backend, database, login, Pages deployment or third-party service required. GitHub Actions is the production automation. Live evidence: [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Workflow inventory and credentials

| Workflow | Trigger and runtime | Permission / output |
| --- | --- | --- |
| [CI](../.github/workflows/ci.yml) | master push, PR, manual; Node 20/Python 3.11 Ubuntu + Windows, separate Ubuntu Node 22/Chrome | contents: read; offline regression, 14 historical + 4 live SVG verifiers, Windows PowerShell, Chromium; screenshot evidence retained 7 days |
| [Refresh public activity](../.github/workflows/refresh-activity.yml) | cron `17 */6 * * *` (00:17, 06:17, 12:17, 18:17 UTC; approximate), dispatch, master push changing workflow file; canonical repo/master only; Ubuntu Node 20, 20-minute timeout | contents: read globally, write only refresh job; five generated files, no profile edit |
| [Generate any user](../.github/workflows/generate-any-user.yml) | manual username input; Ubuntu Node 20, 15-minute timeout | contents: read; `code-factory-generated` artefact (14 days), no commit/hosting |

CI concurrency cancels obsolete runs for the same workflow/ref; refresh serialises its own runs without cancellation. It is not locked against human merges; non-fast-forward publication pushes can fail safely.

| Configuration | Meaning |
| --- | --- |
| `GITHUB_TOKEN` | Optional public search/listing rate-limit credential, never used on repo-specific endpoints |
| `CODE_FACTORY_REPO_READ_TOKEN` | Optional public-read/narrow repo-scoped credential for repository-specific requests; anonymous by default |
| `CODE_FACTORY_LIVE_USERNAME` | Workflow account identity checked by live generator if supplied |
| `CHROME_BIN` | Installed browser executable for Node 22 browser test (default google-chrome) |
| `FACTORY_USERNAME` | Manual workflow input passed to username CLI |

Both collection workflows explicitly pass the existing built-in repo-scoped token in both slots. No custom secret or broad PAT required. Historical missing-repository checks always omit credentials. See [security](../SECURITY.md) for scope and residual race.

## Refresh pipeline

1. Checkout canonical master and run `npm test`.
2. Collect public activity with `--username`, `--baseline fixtures/adityasreevatsak-public-activity.json`, `--output data/live-public-activity.json`. Existing output and baseline supply names only as hints. Temporary file/rename only after successful search/scans/final visibility checks.
3. `node scripts/generate-live.mjs`: create four stills, latest observed active week (week 52 if empty).
4. Run `npm run verify:exports` and `npm run verify:live`; any failure stops publication.
5. Stage only JSON and `exports/live-{isometric,pixel}-{dark,light}-still.svg`. Commit as github-actions[bot] with `[skip ci]` and push master. Prior valid files remain in GitHub on failure. Frozen historical/demo fixtures never change.

Inspect [Actions](https://github.com/AdityaSreevatsaK/Code-Factory/actions), conclusion, failed step/log and exact committed snapshot timestamp. Scheduled run head is the pre-publication checkout SHA, not necessarily the new generated commit. Verify master and matching outputs, not SHA equality between run head and generated commit.

## Troubleshooting

| Symptom | Investigate / recover |
| --- | --- |
| 403/429 or unavailable API | Identify route/step and anonymous vs authenticated request; review limits/permissions. 403 is not proof of deletion. Never bypass anonymous checks; preserve prior output, retry normal workflow if authorised. |
| 404/redirect/visibility change | Historical missing hint may be excluded; final represented/scanned identity change invalidates capture. Never query private contents. Audit history separately. |
| Search incomplete/over 1,000 | Abort; narrower `--since` changes measurement window and must be disclosed. Full date-window pagination is future work. |
| Lower count | Compare IDs/coverage via `npm run audit:coverage`; check window, discovery and visibility. Never copy old events into current snapshot. |
| Stale SVG | Reproduce exact input/options; see [DEVELOPMENT.md](DEVELOPMENT.md). Never hand-edit. |
| Conflict/non-fast-forward | Fetch master, compare paths, retain latest JSON blob, regenerate live assets with proposed renderer if needed; reconcile other edits, no force-push. Rerun exact-head CI. |
| Browser CI fails | Inspect failed job/log, retrieve screenshot artefact (may be partial on failure). Reproduce Node 22/Chrome. Native key events need correct CDP payload, focus and observed DOM/AX state. Do not weaken tests or equate screenshots with screen-reader results. |
| Preview fails | Serve repo root over local HTTP, inspect console and source path. Fallback SVG is not proof of interactive load. |
| Manual bundle | Check username, scoped token and limits; download artefact, host images separately if authorised. Workflow existence is not invocation success. |

## Integration and release

Follow [AGENTS.md](../AGENTS.md) for approval, exact-head guards and gates. Read-only audits do not authorise dispatch, merge, profile edits or publication changes. After approved merge verify master, CI and relevant subsequent normal refresh. Do not add schedules/accounts or alter permissions. Licence selection, versioned release, metadata application, profile integration and history remediation remain owner decisions. No paid API, mandatory server or npm install required; hosted Actions usage subject to GitHub allowances.
