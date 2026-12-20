# Roadmap and open decisions

[PROJECT_STATUS.md](PROJECT_STATUS.md) owns shipped state and exact PR/CI evidence. This roadmap prioritises future work; it never overrides live implementation.

## Immediate

| Priority | Outcome / acceptance |
| --- | --- |
| P0 | Complete review branch's accessible ledger and browser-test correction. All groups reachable; keyboard/AX checks and exact-head CI pass; merge only with approval. |
| P0 | Historical privacy decision: now-private identity in older live captures and unavailable identity in frozen history. Current live data unaffected. Agree whether to retain dated evidence, redact current historical references/regenerate affected assets, or separately authorise history remediation. No deletion/rewriting by default. |
| P1 | Manual screen-reader acceptance (e.g. Windows NVDA or equivalent): week selection, dynamic status, disclosures, download; record evidence and limits. |
| P1 | Preserve production reliability; examine recurrent failures and generated-asset drift without weakening public checks. Validate normal post-integration refresh when relevant. |

## Subsequent enhancements

- More complete public collection only with source integrity and rate-limit/visibility constraints: date-window pagination, explicit upstream/feature-branch limits, actual release-event collector if approved. A different source requires documented provenance; no official-total claims.
- Improve dense-day legibility and accessibility using real browser evidence, realistic README dimensions and actual assistive technology. Keep all groups accessible without cramming the miniature.
- Improve any-user onboarding, error messages/rate-limit guidance and real manual-workflow acceptance. Preserve isolated output.
- Maintain contributor guides, issue triage, reproducible tests and privacy audit process; consider full all-file history/secret scan as separately scoped assurance.

## Deferred / approval-gated

First stable release, source licence, version/tag/package strategy, hosted preview, profile installation, GIF export and additional publication destinations. Static SVG remains supported. No mandatory hosted service, private data collection, invented counts, copyrighted artwork, unrelated concept work or unapproved history rewriting. Completion requires implementation, tests, integration evidence and docs to agree.
