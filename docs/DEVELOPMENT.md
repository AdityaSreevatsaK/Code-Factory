# Development and local verification

## Requirements

- **Node.js 20+**, no third-party Node dependencies. `package.json` defines scripts only.
- **Python 3.11+**, standard library only, for legacy rendering and committed SVG XML checks.
- **Node.js 22 + installed Chromium/Google Chrome** for optional local browser integration; CI runs it as a separate job, not part of npm test or verify.ps1.
- **Windows PowerShell** is the primary contributor workflow. CI also verifies Windows and Ubuntu.
- Rendering, preview, tests and read-only CI work offline. The separately authorised six-hour GitHub Actions refresh collects public data over the network.

## Initial clone

```powershell
git clone https://github.com/AdityaSreevatsaK/Code-Factory.git
cd Code-Factory
node --version
python --version
npm test
python -m unittest discover -s tests -v
npm run verify:exports
npm run verify:live
```

Do not assume native tests passed merely because the earlier migration's isolated JavaScript harness passed. Always check the current GitHub Actions results and local exit codes. No `npm install` is required.

## Run the preview

```powershell
python -m http.server 8000
```

Visit `http://localhost:8000/preview.html`. Choose the public account or synthetic fixture, select a week, change art style/theme/motion, and inspect the event ledger. ES modules and JSON requests are not guaranteed to work with `file://` direct opening.

## Render a snapshot

```powershell
# Output 8 canonical combinations from demo input to exports/
node calendar-factory.mjs

# Prefer separate output directory while developing
node calendar-factory.mjs fixtures/demo-activity.json output/test
node calendar-factory.mjs fixtures/demo-activity.json output/week48 --week-index 48
```

Layouts: `isometric`, `pixel`. Themes: `dark`, `light`. The generated set includes one still and one optional animated variant per combination. The browser can instead call the exported `render()` function with `selectedWeek`.

The renderer is deterministic; generated output must not include an uncontrolled current timestamp or random ID. Do not overwrite committed exports for a speculative style experiment.

## Refresh an account safely

```powershell
# Public data only, output for the new account is ignored by default
node refresh-public-activity.mjs --username octocat --output fixtures/octocat-public-activity.json

# Render without embedding the new account's capture in committed README
node calendar-factory.mjs fixtures/octocat-public-activity.json output/octocat
```

`GITHUB_TOKEN` can be set locally for public search/listing rate limits. Repository-specific requests use anonymous access unless `CODE_FACTORY_REPO_READ_TOKEN` is explicitly supplied with public-read or narrowly repository-scoped access. Never use a broad private-repository token in the latter slot. Both workflows supply their built-in repository-scoped credential in both slots; the scheduled workflow sets `CODE_FACTORY_LIVE_USERNAME` to the fixed showcase account. The collector rejects redirects, performs final visibility and identity checks on every represented/scanned repository, fails closed on incomplete results or network/rate-limit errors, and writes atomically. Anonymous captures of larger accounts can exceed the rate limit; use an appropriately scoped credential or wait for reset. No credential is persisted. It does not gather GitHub's official contribution calendar.

`--since YYYY-MM-DD` overrides the rolling one-year start. GitHub Search caps results at 1,000 per query; the collector must reject overflow rather than silently dropping records. Do not relax these safeguards to make a refresh appear successful.

## Audit public coverage

```powershell
npm run audit:coverage
```

This compares the frozen public historical capture with the most recent public scheduled snapshot by source event ID, lists missing/new records by kind and repository, and flags owned repositories not present in the refreshed scan. These reports are diagnostic and do **not** establish GitHub's official contribution totals.

When a previously public owned repository is absent from GitHub's user-repository listing, the public collector re-verifies its current visibility **without a token** using optional historical hints. Only a newly verified public repository is scanned. Repositories that are no longer public are excluded; public metadata errors cause an atomic, fail-closed refresh.

```powershell
node refresh-public-activity.mjs --username AdityaSreevatsaK `
  --baseline fixtures/adityasreevatsak-public-activity.json `
  --output output/audited-public-activity.json
```

The scheduled workflow passes the historical baseline automatically. Keep any other locally collected users' data ignored and out of commits.

## Tests

```powershell
npm test
python -m unittest discover -s tests -v
npm run verify:exports
.\verify.ps1
```

`npm test`: Node built-in `node:test` suites for calendar model, deterministic SVG, source lineage, XML safety, accessibility, date boundaries, collector mock requests and public visibility.

`python -m unittest discover`: XML parser checks for committed SVG structure, accessibility metadata and source-backed cargo; separate tests cover preserved legacy Python code.

`npm run verify:live` checks the four automatically refreshed profile SVGs against `data/live-public-activity.json`.

`npm run verify:exports`: checks all **14 historical** committed SVGs against freshly generated in-memory renderer output, normalises only line endings, checks string-length budget and disallowed script/foreignObject markup, and fails on stale art.

`.\verify.ps1`: runs the complete `npm test` Node suite, Python tests and exporter CLI in temporary directories to compare all 18 files. It uses the same Node test entry point as CI. `-Regenerate` rewrites all derived images intentionally. If a fixture or renderer changes, update the corresponding assets, verify differences and never commit a partially generated gallery.

## CI

The [CI workflow](../.github/workflows/ci.yml) runs on master pushes, PRs and manual dispatch: Ubuntu/Windows Node 20 + Python 3.11 plus separate Ubuntu Node 22/Chromium. It has contents: read only; tests use committed inputs/mocks and local HTTP, not live GitHub API calls. See [OPERATIONS.md](OPERATIONS.md) for workflow inventory, credentials, permissions, schedule and incident recovery.

## State-aware development bootstrap

Before a substantial change, follow `AGENTS.md`: inspect repository identity, `git status`, current branch and HEAD, recent history, staged/unstaged/untracked files, default-branch relationship, open PRs and current Actions checks. Preserve dirty work. If only GitHub API access is available, inspect live refs/trees/PRs/checks and state that local worktree status is unavailable.

Use `docs/PROJECT_STATUS.md` as a dated starting point, then verify every relevant claim against current code, tests and workflows. Do not treat a green check on an older SHA or an unmerged PR as default-branch functionality.

## Suggested development loop

1. Create a focused branch from current `master`.
2. Read `AGENTS.md`, the data contract and the impacted tests.
3. Reproduce the issue with synthetic and dense public fixtures, using small local test snapshots when helpful.
4. Write regression tests. For source mapping, assert exactly which date/repo/stage produces which machine/parcel and units.
5. Implement the smallest fix. Avoid crossing from browser-safe rendering into filesystem/network code.
6. Run all native checks. Regenerate assets if required and compare SVG diffs. Check static markdown images remain useful.
7. Update README and docs if interfaces, output semantics, requirements or public-data counts change.
8. Open a descriptive PR with evidence and unverified limitations. Do not tag a release or edit GitHub profile automatically.

## Troubleshooting

- **ES modules or JSON fetch fail in browser:** start a local HTTP server at repository root; ensure `preview.html` paths reference `fixtures/`.
- **SVGs appear stale:** run both export verifiers. For all 18 use `.\verify.ps1 -Regenerate` on Windows; `node calendar-factory.mjs` alone generates only the eight primary demo variants. For live-only regeneration use `npm run render:live`. Inspect the diff and never replace snapshots simply to pass a check.
- **Windows CRLF mismatch:** committed SVGs use LF via `.gitattributes`, and verifiers normalise CRLF/LF only.
- **GitHub API 403/429:** see [operations](OPERATIONS.md). Do not authenticate around anonymous historical metadata checks, substitute invented data or overwrite last-good output.
- **API 1,000 result cap:** narrow `--since` or implement tested date-window pagination that preserves all events; never truncate silently.
- **Current week shows incomplete activity:** future days after snapshot are explicitly future, not proven inactivity.
- **No generated private user image:** collector rejects private data by design. Do not work around this constraint.
- **Legacy Python renderer overwrites images:** use `legacy/factory.py` with its default `legacy/exports-legacy/`, never `exports/`.

## Review before publication

No release has been approved. Discuss a source licence with the owner before accepting outside code contributions. Review security guidance, source snapshot provenance, public data count labels, accessibility, test coverage and all SVGs. A public repository by itself is not a published package or an authorised integration into anyone's GitHub profile.

## Generate for arbitrary users

Run `node scripts/create-factory.mjs --username LOGIN --output output/LOGIN`, or use the manual GitHub Action in a fork. The offline `--snapshot` option supports tests and reproducible builds. Generated files are isolated from `data/live-public-activity.json` and `exports/`; no profile, source or repository files are changed. Embedded image URLs are relative until the user publishes the files or supplies a verified HTTPS image directory.

## Local browser preview of arbitrary accounts

`preview.html` supports opening a downloaded `public-activity.json` file via the browser file picker, without editing source or making live GitHub requests. After choosing a week, style and theme, `Download still SVG` exports the self-contained SVG. The file picker validates the shared snapshot contract and caps input size at 4 MB. Files are not uploaded.

## Chromium browser assurance

The CI Chromium job uses Node.js 22 and the runner's installed Google Chrome, with no npm dependencies or live GitHub requests. Run locally with Node 22 and Chrome installed: set `CHROME_BIN` to the browser executable (or leave the default `google-chrome`), then run `node tests/browser-preview.mjs`. Evidence defaults to ignored `output/browser-evidence/`. The job checks keyboard interaction, accessibility-tree exposure, local imports/downloads, reduced motion and fit/detail zoom at 320 and 390px; CI uploads screenshots for manual review. Automated accessibility-tree checks do not substitute for screen-reader acceptance.

PR #5 adds a fixed historical-week regression comparing every ledger group with source model, native Space/Enter disclosure activation and expanded accessibility-tree exposure. Check exact-head CI before calling it verified. This does not replace manual screen-reader testing.
