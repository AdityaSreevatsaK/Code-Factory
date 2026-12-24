# GitHub Actions housekeeping and zero-cost operation

## Workflow contract

| Workflow | Trigger and role | Storage policy |
| --- | --- | --- |
| CI | Master pushes, PRs, manual dispatch; Ubuntu/Windows Node 20 + Python 3.11, Ubuntu Node 22 Chromium. Cancel superseded runs for the same ref. | Browser runs always execute. Successful visual-input PRs or explicitly requested manual screenshots: 1 day. Failed browser runs: 7 days. Ordinary success: logs only, no upload. |
| Refresh public activity | Existing six-hour schedule, canonical master and scoped manual/workflow-file trigger; non-cancelling publication. | No Actions artefacts or caches; exactly one JSON and eight SVGs committed after checks. Preserve prior good publication on failure. |
| Generate Code Factory for a public username | Manual only; read-only generation and deliverable upload. | 7 days for requested downloadable bundle. Upload is required for successful delivery. No profile edits. |

Windows native PowerShell verifier runs Node/Python tests and all 22 export comparisons, including the live verifier; CI retains the separate historical in-memory verifier on both platforms but no longer repeats Node, Python or live verification on Windows. Ubuntu remains independent. No package install or dependency cache is needed. Read-only checkouts do not persist credentials. No schedule, write permissions, CI check names, test suites or deployment targets are changed.

CI visual-input detection compares the PR merge commit with its first parent (depth two); uncertainty retains evidence. Manual screenshots are opt-in. The optional upload steps may warn on quota failure; test failures still fail CI. An absent screenshot is not proof of visual acceptance. Save necessary evidence privately before expiry or request a manual screenshot run; avoid repeating a successful suite just to produce redundant copies.

## Maintenance checklist

Inspect actual Actions workflows, run history, artefact sizes and expiry, cache keys/refs/last use, branch/PR state, required checks and consumers. Keep unique active review, incident, release and rollback evidence. Remove obsolete artefacts/caches only by verified IDs; preserve run logs supporting decisions, do not delete workflows that still provide necessary verification, and never change branch protection or paid budget to clear a quota. Check zero-cost usage with the owner when billing access is unavailable. Review at every material workflow change and during periodic maintenance, without adding a scheduled monitoring job. Sync material changes privately to the Engineering Control Centre; keep source documentation free of private metadata.

## Verified housekeeping, 20 December 2026

Before work: three active workflows, 115 historical runs inspected in two pages, nine screenshot artefacts totalling 7,262,968 bytes. All three workflows had a purpose; no obsolete workflow or run was established. The one-time repository-scoped [housekeeping run #50607845952](https://github.com/AdityaSreevatsaK/Code-Factory/actions/runs/50607845952) removed exactly three confirmed redundant screenshot artefacts (IDs 17358540897, 17358222586, 17356375071), 2,839,444 logical bytes, and verified zero existing caches. Retained active visual PR evidence, previous reviewed visual evidence and failure diagnostics. A documentation merge created another screenshot before the new policy took effect; existing artefacts retain original expiry. Historical logs, Git history and all published data/assets were untouched. Billing recalculation and account-wide usage are not established by repository byte totals. The one-time workflow is removed from the candidate tree and is not installed on master; its run is retained as the deletion audit. No extra paid resources or scheduled jobs.

This checkpoint is dated; verify the live inventory and CI before subsequent maintenance.
