# Security policy and public-data boundaries

## Project status

Code Factory is an experimental public repository, not a hosted service and not a stable release. No support or disclosure SLA is promised. Do not post tokens, private repository information, unpublished vulnerability details or personal secrets in public issues.

If GitHub's **Private Vulnerability Reporting** is enabled for this repository, use its private security reporting interface. Otherwise, start by contacting the repository owner through an appropriate private GitHub channel. Never include reproduction credentials in public issue comments.

## Trusted and untrusted components

**Trusted local code:** the Node renderer, public collector, static preview code, test harness and committed synthetic fixture, subject to ordinary code review. **Untrusted input:** all JSON snapshots, GitHub API responses, repo names, event IDs, URLs, dates and API pagination.

Renderer protections:
- Strong v1 schema and UTC timestamp validation.
- Repository identity by owner/name and duplicate-ID conflict detection.
- Bounded event/repository counts, event units and SVG size budgets.
- Rejection of XML-illegal controls, bidi overrides and malformed Unicode.
- Escaped labels in SVG text, attributes, titles and descriptions.
- Standalone SVGs with no external imagery, scripts or `foreignObject`.

Collector protections:
- Restrict search to `is:public`; explicitly filter repositories marked public and owned by the requested login.
- Restrict commit scans to publicly owned default branches.
- Reject incomplete searches, over-limit pages, malformed API results and contradictory event ordering.
- Write to a temporary file, then rename only after successful completion.
- General `GITHUB_TOKEN` credentials are used for public search/listing only. Repository requests use anonymous access by default, or a separately configured `CODE_FACTORY_REPO_READ_TOKEN` with public-read or narrowly repository-scoped access. Never log or store either credential.
- Read-only CI runs only with committed snapshots and mocks. The separate scheduled refresh job uses the built-in GitHub token with scoped `contents: write`, fetching only public activity and committing only five generated files after verification.

## Handling temporarily missing public repositories

The recovery safeguard was integrated through PR #2. The collector remains a partial observation of public activity.

The collector may use historical public snapshots as **candidate repository names**, but a candidate must never gain access just because it was once public. A missing owned repository is checked through an **anonymous GitHub metadata request**, without `GITHUB_TOKEN`, and is scanned only if ownership and public visibility are verified on that fresh response. Deleted, renamed, private, ambiguous or inaccessible candidates are excluded. Unexpected public API errors fail closed. No earlier event records are copied forward merely to inflate the current total.

Historical fixtures can become sensitive if a previously public repository later becomes private or disappears. Before a broad public release, review historical examples and Git history for names, URLs and source details that should no longer be published. The bounded snapshot-history audit is documented in PROJECT_STATUS; it is not an all-file history or secret scan. Removing a file in a later commit does **not** erase it from Git history. Seek the owner's approval before any history rewrite.

### Visibility changes during collection

General-purpose credentials are excluded from repository-specific requests. Both workflows explicitly use their repository-scoped built-in credential in the separate repository-read slot. Local users should omit that slot or supply a public-read/narrowly scoped credential, never a broad private-repository token. Historical recovery stays anonymous; redirects are not followed. Before returning a snapshot, the collector rechecks every represented or scanned repository for public visibility and canonical identity. Any unavailable, renamed, non-public or ambiguous source aborts the capture, including API/rate-limit failures. This is defence in depth, not an atomic visibility guarantee; the collector cannot independently verify the scope of a user-supplied credential or prevent visibility changes after its final check. Large anonymous captures can hit rate limits; fail closed rather than silently truncate. Production refreshes have succeeded with these safeguards; an HTTP 403 on 14 December stopped publication as designed, and subsequent refreshes recovered. A 403 is ambiguous and must not be treated as proof of deletion or permission to bypass anonymous checks. Existing historical snapshots must be audited separately; HTTP 404 alone cannot distinguish deletion from private visibility.

## Release-event coverage

The renderer can display a validated `release` record, but the built-in collector currently gathers public PRs, issues and authored default-branch commits only. Do not claim the collector provides release coverage.

## Important known boundaries

The public REST strategy is **not equivalent to GitHub's official contribution calendar**. Do not represent blanks as authenticated zeroes, PR merges as deployments, or observed event units as GitHub's contribution totals.

The browser preview loads local JSON and imports a local ES module. Local uploaded snapshots are not sent to a server; their schema/source labels alone do not prove the data is public. Users must not publish private snapshots or derived images. Run it through a local HTTP server. Do not add a direct authenticated GitHub call, persistent cookies, user login or third-party telemetry without a documented threat model and consent.

A GitHub README image is a **static** SVG. Treat animated output as local-browser-only; no executable SVG is intended for README embedding.

## Mandatory checks before accepting public inputs

- Try malicious repo names, event IDs, Unicode controls, malformed timestamps and duplicate events.
- Ensure filenames and the username CLI option reject traversal.
- Confirm general-purpose tokens are isolated, anonymous historical verification remains anonymous, and repository-specific credentials are public-read/narrowly scoped; reject private/ambiguous final metadata. Do not test with broad private-repository access.
- Confirm API errors never overwrite existing known-good snapshots.
- Review `git diff` for accidental `.env`, token values, private file names, shell histories or captured screenshots.
- Check exported SVGs with the cross-platform verifier and XML parser tests.

## Dependencies and releases

There are no npm runtime dependencies; Node and Python standard libraries only. GitHub Actions CI is read-only; the separate approved refresh workflow has scoped write access for public generated files. No separate server, external collector service or paid API is required.

Source code is currently **unlicensed pending an explicit owner decision**. Do not treat public GitHub repository visibility as permission to redistribute or reuse third-party code; ensure introduced material is appropriately licensed if/when the project itself is licensed.

### Historical snapshot review, 20 December 2026

See the aggregate checkpoint in `docs/PROJECT_STATUS.md`. Current metadata identified two historical identities requiring owner review (one now private, one unavailable). Neither is present in the current live capture. Historical copies may remain accessible even if visibility changes; deleting current files does not erase Git history. No private repository contents were accessed and no history remediation has been authorised.
