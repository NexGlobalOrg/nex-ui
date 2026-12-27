---
id: IMP-0050
title: "Shared README and repository documentation standards"
repository: nex-ui
area: "documentation"
type: "documentation"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0048", "IMP-0049", "nexsignvault/frontend:IMP-0047"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0050 — Shared README and repository documentation standards

## 1. Executive Summary

Establish a canonical repository documentation and README standard for Nex UI
that matches the standard adopted by NexSignVault while keeping each project's
own identity, assets, commands, and product claims. The change defines one
centered theme-aware README identity block, consistent badge and navigation
rules, standardized screenshot organization, dimensions, naming, format, and
maintenance procedure, concise professional writing rules, and explicit
documentation-update triggers. It moves README screenshots into a dedicated
readme asset directory, updates the README and screenshot guide, extends the
existing README validator into repository documentation validation, updates
existing documentation-related skills and AGENTS instructions, and wires the
validator into the existing documentation quality gate without adding
dependencies.

## 2. Background and Context

Nex UI already has README validation in `tests/readme.test.ts` and screenshot
guidance in `docs/engineering/SCREENSHOT_GENERATION.md`. The README uses a
centered light/dark picture logo, workflow badges, and section links. The
current screenshot assets live under `docs/screenshots/documentation/`, the
legacy `docs/screenshots/nex-ui-*.png` files remain unreferenced, and the README
validation test still contains a negative mutation for an old screenshot path,
causing one focused test to fail. Documentation design standards currently
cover the component gallery and showcase routes, not repository Markdown,
README maintenance, screenshot asset hygiene, or local reference validation.

## 3. Problem Statement

Nex UI and NexSignVault present their READMEs, screenshot assets, and
documentation maintenance rules differently. Nex UI has duplicate asset
locations and obsolete screenshots, documentation checks are not invoked by the
documentation quality gate, local Markdown references outside the README are
not validated, and a change to documented functionality, commands, architecture,
or visual examples has no explicit repository-level update obligation.

## 4. Motivation

A single documented contract, enforced by a dependency-free validator, prevents
duplicated titles and logos, inconsistent hero alignment or badge/navigation
structure, stale or unpaired screenshots, broken local links, obsolete install
commands, and conflicting skill or agent instructions. Independent repositories
need local standards and validators so each remains buildable and verifiable on
its own.

## 5. Objectives

- Define the canonical README and repository documentation standard in
  `docs/engineering/DOCUMENTATION_STANDARDS.md`.
- Standardize the centered README identity block, logo presentation and
  proportions, badge organization, navigation order, and GitHub light/dark
  compatibility.
- Standardize README screenshot asset location, naming, WebP format, viewport
  dimensions, light/dark pairing, alt text, and screenshot-guide maintenance.
- Document concise, natural, professional writing rules and README update
  triggers for implementation changes that affect documented behavior.
- Update existing documentation-related skills and AGENTS guidance by linking
  to the canonical standard instead of duplicating it.
- Extend the existing README validation into repository documentation
  validation: README standard, local Markdown links/assets/anchors, screenshot
  integrity/orphans, commands, package references, and negative cases.
- Run the documentation validator from the existing documentation quality gate
  without adding dependencies or duplicating validation tools.
- Reorganize README screenshots and remove obsolete assets after reference
  verification.
- Complete pending IMP-0049 traceability and record this implementation in the
  changelog.

## 6. Non-Objectives

- No runtime component, package API, theme, build, or dependency changes.
- No visual gallery redesign, route changes, or new browser automation.
- No cross-repository runtime dependency; Nex UI must remain independently
  buildable and published.
- No replacement of existing design-governance, component-documentation, or
  source-comment validators; this change extends the existing README validator
  and documentation quality gate.
- No license, security, certification, or distribution claim changes.

## 7. Requirements

- Preserve Nex UI's exact wordmark and independent identity; do not reuse
  NexSignVault assets, copy, commands, or product claims.
- Use only Markdown and GitHub-supported HTML.
- Keep all README images under the approved repository screenshot path and use
  WebP captures with fixed desktop viewport dimensions.
- Keep local Markdown links, assets, and anchors resolvable within the
  repository; cross-repository references are outside standalone validation.
- Do not add dependencies; use Node built-ins, existing Vitest, Prettier, and
  existing scripts.
- Keep skill and AGENTS files within existing line limits and avoid duplicated
  or conflicting policies.

## 8. Acceptance Criteria

1. `docs/engineering/DOCUMENTATION_STANDARDS.md` exists and defines identity,
   badges, navigation, writing, screenshot, update-trigger, and validation rules,
   with project-specific paths and commands.
2. README follows the standard: single centered theme-aware light/dark logo
   with correct ratio, no duplicate H1/logo, ordered navigation, compliant
   badges, accurate status language, and current screenshot references.
3. README screenshots use `docs/screenshots/readme/`, descriptive
   surface-theme-viewport WebP names, 1440×1000 desktop dimensions, matching
   light/dark pairs, descriptive alt text, and no orphans; legacy screenshots
   are removed after reference verification.
4. `docs/engineering/SCREENSHOT_GENERATION.md` documents the current assets,
   capture procedure, optimization, validation, cleanup, and review checklist.
5. Documentation validation runs from `pnpm docs:check` and covers README
   rules, local Markdown references, screenshot dimensions/pairs/orphans, and
   command/package consistency, with focused positive and negative tests.
6. Existing documentation-related skills and AGENTS files reference the
   canonical standard and require README updates for affected changes without
   exceeding line limits.
7. `pnpm quality` passes, or any pre-existing unrelated blocker is recorded
   honestly without suppressing validation.
8. IMP-0049 and IMP-0050 records and changelog entries reflect actual results.

## 9. Existing Implementation Analysis

- `README.md` uses separate centered paragraph blocks for the logo, description,
  badges, and navigation instead of the single centered hero block defined by
  the new shared standard; its navigation omits Capabilities and orders
  Documentation before Installation while the document places Capabilities
  first.
- `tests/readme.test.ts` validates README links, anchors, assets, logo,
  workflow badges, commands, package references, public component coverage, and
  negative mutations. Its screenshot mutation still references
  `docs/screenshots/nex-ui-light-desktop.png`, so one focused test fails.
- `docs/screenshots/documentation/` contains four 1440×1000 WebP assets; legacy
  `docs/screenshots/nex-ui-*.png` files remain but have no active references.
- `docs/engineering/SCREENSHOT_GENERATION.md` describes the old directory and
  filenames.
- Local Markdown link audit found 374 local references with no broken targets
  or fragments inside the repository; 15 historical record links point to the
  sibling NexSignVault workspace checkout and are outside standalone validation.
- `pnpm docs:check` currently runs governance, design checks, and component
  documentation checks; it does not run README or repository Markdown
  validation. Vitest already includes `tests/**/*.test.ts`.
- No existing dependencies are needed for Markdown, link, anchor, image-header,
  or HTML validation.

## 10. Impact Analysis

- `README.md` hero markup, navigation order, screenshot paths/alt text, and
  documentation links change.
- Screenshot assets move to `docs/screenshots/readme/`; legacy screenshot files
  are deleted.
- `tests/readme.test.ts` becomes the repository documentation validation suite
  (or is extended in place with focused tests) and runs through a new
  `test:docs` script included in `docs:check`.
- `docs/engineering/SCREENSHOT_GENERATION.md`,
  `docs/engineering/DOCUMENTATION_STANDARDS.md`,
  `docs/engineering/QUALITY_GATES.md`, `docs/design/README.md`,
  `docs/design/DOCUMENTATION_DESIGN.md`, AGENTS files, and existing skills are
  updated.
- `package.json` adds only documentation/validation scripts; no dependency
  changes.
- IMP-0049 is finalized and IMP-0050 is recorded in the changelog.

## 11. Architecture and Design

One canonical standard document owns shared requirements. README and screenshot
guide expose project-specific paths and evidence. The existing Vitest README
validator is the single validation implementation: it exports a pure
`validateDocumentation` (or retained `validateReadme` plus repository checks)
and includes a CLI-independent test suite; `docs:check` runs the focused test
through a `test:docs` script. The validator parses Markdown/HTML with internal
helpers, resolves local references, parses WebP headers for dimensions, and
reads the screenshot guide and package manifest. No new packages or duplicate
validators are introduced.

## 12. Alternatives Considered

- Add a Markdown lint dependency: rejected because no dependency is needed for
  the required checks and the repository already has Vitest and Prettier.
- Keep only the existing README test and add rules ad hoc: rejected because
  screenshot organization, repository-wide local links, and documentation
  standard consistency would remain unverified.
- Create a separate documentation skill and validator: rejected to avoid
  duplicating README checks; existing skills link to the canonical standard and
  the existing README test is extended.
- Copy NexSignVault README copy: rejected; only shared presentation and
  documentation rules are aligned, while product identity/content stays local.

## 13. Technical Decisions

- Standard screenshot contract: `docs/screenshots/readme/`, WebP, naming
  `surface-theme-viewport.webp`, desktop 1440×1000, optional mobile 390×844,
  theme pairs equal in size, alt text includes descriptive view/theme wording.
- README hero contract: one centered wrapper, one light/dark picture logo, one
  concise description, one badge row, one navigation row; no H1 or duplicated
  brand title.
- Relative links are validated only when they stay inside the repository;
  workspace sibling references in historical records are outside standalone
  validation.
- Generic Markdown local link parsing, anchor slugs, HTML allowed tags, WebP
  dimension parsing, and screenshot pairing are implemented in the existing
  test file using Node built-ins.
- Existing design/component-documentation validators remain unchanged in
  responsibility; the new standard links to them rather than duplicating rules.

## 14. Implementation Strategy

1. Validate this record and planned changelog entry.
2. Add `docs/engineering/DOCUMENTATION_STANDARDS.md` and update the screenshot
   guide and design/governance references.
3. Update README hero/navigation/screenshot references and documentation links;
   move/rename screenshots and remove obsolete files after reference checks.
4. Extend `tests/readme.test.ts` for README standard, screenshot integrity,
   repository-wide local Markdown references, and negative mutations; add
   `test:docs` and include it in `docs:check`; update quality-gate docs.
5. Update AGENTS files and existing documentation-related skills with links to
   the standard and update obligations, staying within line limits.
6. Run focused tests, docs checks, format, implementation validation, and full
   quality; record results and blockers.
7. Finalize IMP-0050 and pending IMP-0049 records and changelog entries; leave
   changes unstaged because Git mutation is prohibited.

## 15. Atomic Commit Plan

- Planning boundary: IMP-0050 record and planned changelog entry.
- Documentation contract and assets boundary: standard, screenshot guide,
  README, screenshot reorganization, obsolete asset removal.
- Validation and instruction boundary: extended documentation test, docs:check
  wiring, AGENTS/skills, quality-gate docs.
- Final traceability boundary: recorded results and completed status updates.

The runtime prohibits staging and commits; all changes remain unstaged and this
boundary is reported to the user.

## 16. Detailed Implementation

Implementation has not started. Planned outputs and exact paths are recorded in
section 17 and will be verified in section 16 after execution.

## 17. Affected Files and Modules

- `README.md`: hero normalization, ordered navigation, screenshot references,
  documentation links.
- `docs/engineering/DOCUMENTATION_STANDARDS.md`: new canonical standard.
- `docs/engineering/SCREENSHOT_GENERATION.md`: updated paths, dimensions,
  naming, validation, and cleanup.
- `docs/engineering/QUALITY_GATES.md`, `docs/design/README.md`,
  `docs/design/DOCUMENTATION_DESIGN.md`: cross-references to the standard and
  docs validation gate.
- `docs/screenshots/readme/*.webp`: renamed/reorganized README assets.
- `docs/screenshots/documentation/*` and `docs/screenshots/nex-ui-*.png`:
  removed obsolete/replaced assets after reference verification.
- `tests/readme.test.ts` (and/or `tests/documentation.test.ts`): extended
  documentation validation and negative cases.
- `package.json`: `test:docs` script and `docs:check` integration.
- `AGENTS.md`, `docs/AGENTS.md`, `scripts/AGENTS.md`, and existing
  documentation-related skills: canonical standard references and update
  obligations.
- `docs/implementation-plan/0049-readme-screenshots-update.md`,
  `docs/implementation-plan/0050-readme-documentation-standards.md`, and
  `CHANGELOG.md`: traceability updates.

## 18. Public API and Contract Changes

None in the published component package. Package exports and runtime behavior
are unchanged. Repository documentation and validation contracts change.

## 19. Dependencies

None. No package.json dependencies, lockfile, or vendor artifacts change.

## 20. Data and State Changes

None.

## 21. Security Considerations

README validation allows only GitHub-supported HTML tags and rejects event-handler
and inline-style attributes; it does not fetch external URLs during quality
gates. Installation guidance keeps existing token/registry warnings and never
adds credentials. Image and link parsing uses local files only.

## 22. Performance Considerations

The validator walks Markdown files and reads image headers locally; the
repository has 131 Markdown files and validation runs in seconds. Screenshots
remain optimized WebP at existing 1440×1000 dimensions.

## 23. Accessibility Considerations

README screenshots keep descriptive alt text naming the view and theme; the logo
keeps the accessible name `Nex UI`; navigation labels are descriptive and
match headings. No visual UI component changes occur.

## 24. Internationalization Considerations

Repository documentation remains English. No application locale behavior
changes.

## 25. Theme and UI/UX Considerations

README logo uses the existing light/dark horizontal SVG assets selected through
GitHub's supported dark color-scheme source. No runtime UI or CSS changes occur.

## 26. Error Handling

Validation emits actionable file/target findings and exits nonzero in test and
docs-check runs. Missing screenshot guide entries, malformed WebP headers,
broken relative links, invalid anchors, disallowed HTML, and unknown documented
commands each produce specific findings.

## 27. Edge Cases

- Relative links that traverse outside the repository are skipped as
  cross-repository references; in-repository links/fragments are enforced.
- Links inside fenced or inline code are ignored.
- Paths with URL encoding, query strings, fragments, directory targets, and
  trailing slashes are handled.
- Screenshot pairs are matched by surface and viewport; orphaned files in the
  readme screenshot directory and unreferenced legacy screenshot files are
  reported.
- External badge/workflow links are checked against existing workflow files
  where applicable.

## 28. Unit Testing Strategy

Extend focused Vitest tests for positive README standard validation and negative
mutations: broken local Markdown link/anchor/asset, missing section screenshot
guide entry, mismatched light/dark dimensions, orphan screenshot, wrong asset
directory/name/format, duplicate logo/H1, invalid navigation order, invalid
badge/HTML, unknown pnpm command, package API drift, and marketing/emoji
language. Keep all tests unit-only with local fixtures; no browser automation.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Documentation-only migration. README image paths change; existing external
links to internal repository files are not a supported contract. No runtime
API, package, or consumer migration is needed.

## 32. Rollback Strategy

Restore README, screenshot directories, standard/guide docs, AGENTS/skills,
validator/script, package scripts, record, and changelog from the working tree
or Git history. No data migration is required.

## 33. Risks and Mitigations

- Risk of README validator brittleness: centralize structural checks in
  `tests/readme.test.ts`, add negative mutations, and avoid matching incidental
  prose.
- Risk of false positives in repository-wide link scans: ignore code spans and
  cross-repository paths; verify baseline has no internal broken links.
- Risk of skill/instruction conflicts: link canonical standard and update
  existing skills instead of adding parallel rules; run agents/skills checks.
- Risk of missing obsolete assets: search all active references before removal
  and assert orphan absence in the validator.
- Risk of quality gate slowdown: use local fs checks only; no network fetches.

## 34. Known Limitations

Rendered GitHub light/dark README presentation cannot be directly inspected in
this environment; validation covers markup, assets, dimensions, links,
standard rules, and local screenshot inspection (where available). External
URLs are not fetched during validation. Cross-repository links in historical
records are outside standalone validation.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audited AGENTS/skills, README, screenshot assets, README tests, docs
  check scripts, package scripts, links, and existing standards; created this
  record and planned changelog entry. Implementation has not started.

## 37. Related Resources

- [NexSignVault counterpart record](../../../NexSignVault/frontend/docs/implementation-plan/0047-shared-readme-documentation-standards.md)
- [README](../../README.md)
- [Screenshot generation](../engineering/SCREENSHOT_GENERATION.md)
- [Documentation design standards](../design/DOCUMENTATION_DESIGN.md)
- [Brand identity](../design/BRAND_IDENTITY.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [IMP-0048 README redesign](./0048-readme-redesign.md)
- [IMP-0049 README screenshots update](./0049-readme-screenshots-update.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation, run `pnpm implementation:validate` and targeted Prettier
check on this record and `CHANGELOG.md`.

During implementation, verify:

- README hero has one centered block, one light/dark horizontal picture logo
  with correct SVG ratio, no H1/duplicate logo, compliant badges, ordered
  navigation, and only allowed GitHub HTML.
- Every README screenshot is a WebP under `docs/screenshots/readme/` with
  `surface-theme-viewport` naming, desktop 1440×1000 (mobile 390×844 if used),
  paired light/dark equal dimensions, descriptive alt text, and listed in
  `SCREENSHOT_GENERATION.md`; no orphan or legacy files remain.
- All in-repository Markdown links, assets, and anchors resolve; links in code
  are ignored and outside-repository references are skipped.
- Documented pnpm scripts, package name/version/exports, imports, workflow
  badges, and public component references match repository sources.
- AGENTS and skill line limits pass.

Commands:
`pnpm exec vitest run tests/readme.test.ts`, `pnpm docs:check`,
`pnpm implementation:validate`, `pnpm format:check`, `pnpm lint`,
`pnpm typecheck`, `pnpm test`, `pnpm quality`.

Accepted evidence: focused and full quality gates pass (or exact unrelated
blocker is recorded); obsolete assets have no active references; screenshot
guide and README match actual files; IMP-0049/IMP-0050 and changelog are
finalized with actual results; changes remain unstaged.
