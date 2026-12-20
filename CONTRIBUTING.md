# Contributing to Code Factory

Code Factory is a developing experiment. **The repository is public but its source licence has not yet been selected.** External contributions should be discussed with the owner before submitting code. Public visibility is not a grant of reuse rights.

## What belongs here

Work related to the Code Factory renderer, public-only collector, static and animated SVGs, interactive preview, data contract, accessibility, security, reproducible exports, CI and documentation. Work on Developer World, Open Source Metro, the owner's profile README, unrelated games or portfolio sites belongs in separate repositories.

## Before submitting

1. Read `AGENTS.md`, `docs/PROJECT_STATUS.md`, `docs/ARCHITECTURE.md`, `docs/DATA_CONTRACT.md` and `docs/DESIGN_SPEC.md`.
2. Before editing, inspect `git status --short --branch`, branch/HEAD, recent commits, staged/unstaged/untracked changes, default-branch relationship, open PRs and latest CI. Preserve existing work and distinguish review-branch code from `master`.
3. Confirm that the issue is reproducible with the synthetic fixture, and ideally with the dense public snapshot.
4. Create a focused branch from current `master`; do not overwrite historical fixtures or gallery assets just to make tests pass.
5. Add or update deterministic tests, including event source lineage and hostile-input cases where relevant.
6. Run `npm test`, `python -m unittest discover -s tests -v`, `npm run verify:exports`, `npm run verify:live` and `npm run audit:coverage`. On Windows run `.\verify.ps1`.
7. For preview, layout or accessibility changes run the Node 22/Chromium integration documented in [DEVELOPMENT.md](docs/DEVELOPMENT.md), inspect actual screenshots and distinguish AX-tree tests from manual screen-reader acceptance. Regenerate SVGs **only if necessary**, preserve newest master snapshot and provide before/after evidence.
8. Ensure new fixtures are synthetic or genuinely public with documented provenance. No private repo data, credentials or tokens.
9. Write a PR that states intent, scope, exact test results, visual impacts, coverage caveats and any unverified checks.

To verify generic use locally, try `node scripts/create-factory.mjs --snapshot fixtures/adityasreevatsak-public-activity.json --output output/test`. Never commit a generated person's activity snapshot without confirming public provenance and their consent where appropriate. The manual workflow only uploads temporary artefacts, not Git commits.

## Commit and PR style

Use succinct, descriptive commit messages such as `fix(renderer): preserve zero-activity lanes` or `test(collector): reject incomplete pagination`. A PR should explain the user-visible impact and whether the GitHub-README still remains faithful to the selected calendar week.

Do not call events official GitHub contribution counts. Never infer deployments or CI success from merged pull requests. Avoid introducing dependencies, external image resources or hosted services for tasks the built-in SVG engine already handles.

## Discussion and behavioural expectations

Keep feedback specific, technical and respectful. Prefer evidence and reproducible cases over opinions about colours alone. Avoid personal information, credentials, scraping bypass instructions or third-party copyrighted sprites. For vulnerabilities follow `SECURITY.md`, not a public exploit report.

## Project ownership

The owner decides licence, visibility, release tags, accepted contributions, merges, historical-data/history remediation and changes to their live GitHub profile. Follow [OPERATIONS.md](docs/OPERATIONS.md) for publication and incident recovery. Agent-initiated work is welcome as scoped code changes but should not silently alter these release/publication decisions.
