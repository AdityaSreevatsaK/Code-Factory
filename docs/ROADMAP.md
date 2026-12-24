# Roadmap and open decisions

Use the status labels below instead of treating a checked box in an old document as proof that a feature shipped. The evidence-backed current state is in [PROJECT_STATUS.md](PROJECT_STATUS.md).

## Completed on the default branch

- Standalone migration from GitHub Activity Studio.
- Calendar-first renderer, two visual layouts, two themes, local interactive preview and 22 deterministic SVG exports.
- Public-only GitHub collector and atomic snapshot generation.
- Approved six-hour public account refresh with scoped writes to one JSON snapshot and eight live SVGs.
- Offline Node/Python tests and Ubuntu/Windows CI.
- Complete day ledger in the preview, with overflow activity in a keyboard-operable native disclosure (PR #10).

## Integrated through PR #2

These capabilities are now on master:

- Anonymous public-visibility rechecks for previously observed repositories omitted from the owned-repository listing.
- Exact event-ID coverage audit and the 1,219-to-894 discrepancy report.
- Logarithmic heatmap intensity, source-backed daily load meters and deterministic high-volume machine prioritisation.
- Stage-specific machinery details, active-only conveyors and reduced-motion-aware motion.
- One-command public username-to-factory bundle, static SVGs, snapshot and Markdown embed.
- Manual forkable workflow producing temporary artefacts without commits or profile edits.
- Browser import of local public snapshots and still-SVG download.

## Remaining assurance work

1. Review the new Chromium desktop/mobile CI evidence and inspect the artwork at realistic GitHub README scale.
2. Complete manual screen-reader acceptance and dense-day readability review.
3. Review the historical fixture and Git history for privacy and current public visibility. File deletion alone does not remove Git history.
4. Preserve scheduled refresh operation; investigate recurrent failures without bypassing public visibility checks.

## After the data and visual milestone

- Improve high-density day legibility.
- Add offline browser screenshot/visual regression checks and accessibility tests.
- Refine keyboard and screen-reader experience, contrast and responsive layout.
- Improve public-username collection error reporting, rate-limit guidance and reproducibility.
- Improve contributor onboarding and issue/PR templates based on actual external use.

## Deferred and approval-gated

- GitHub profile README integration and automated profile changes.
- Animated GIF generation. README embeds use the animated live SVGs, with the static SVGs for readers who prefer reduced motion.
- First stable release, tags, package publication or hosted deployment.
- Source licence selection. The repository is public but currently unlicensed; `package.json` is `private: true` and `UNLICENSED`.
- New scheduled accounts, new publication targets, repository visibility changes or Git history rewriting.

## Non-goals

No private repository collection, invented contributions, fake build/deployment events, paid API dependency, mandatory cloud service, or merging unrelated Activity Studio concepts into this repository.

## Definition of done

A milestone is complete only when the code is present on the intended branch, tests cover the behaviour, generated SVGs reproduce, CI passes on the current commit, documentation reflects the actual implementation, privacy and accessibility implications are reviewed, and any approval-gated decision has explicit owner approval.
