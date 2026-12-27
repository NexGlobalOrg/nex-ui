---
id: IMP-0047
title: "Documentation design skill standards and automated validation"
repository: nex-ui
area: "design-governance"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations:
  [
    "IMP-0018",
    "IMP-0029",
    "IMP-0035",
    "IMP-0040",
    "IMP-0042",
    "IMP-0045",
    "IMP-0046",
  ]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0047 — Documentation design skill standards and automated validation

## 1. Executive Summary

Audit and strengthen the existing Nex UI documentation design skills and design
governance so future documentation changes cannot regress structure or visual
quality. Add one canonical `docs/design/DOCUMENTATION_DESIGN.md` standard covering
route-based component documentation, persistent navigation and contextual table
of contents, typography/spacing, prose/code/preview/control separation, complete
component documentation, accessible light/dark themes, responsive layouts,
padding/alignment, and minimalist composition, with Resend, shadcn/ui, Material
UI, Mantine, and Adobe Spectrum as documented references. Update the existing
accessibility, component-development, design-system, and frontend-architecture
skills to reference this contract instead of creating redundant skills. Extend
design governance validation for the new document and skill references, and add
an automated documentation-design source validator plus tests that convert
measurable requirements into quality-gate failures. Keep subjective visual
quality under the mandatory manual visual review process. No application page or
component UI is redesigned in this task.

## 2. Background and Context

- Design governance currently has `docs/design/README.md`, `VISUAL_IDENTITY.md`,
  `COMPOSITION_PATTERNS.md`, `DESIGN_TOKENS.md`, responsive/motion/async docs, and
  `.github/skills/accessibility-visual-quality/SKILL.md`, validated by
  `scripts/documentation/validate-design-governance.mjs`.
- Documentation architecture now includes route-based docs (`routing.ts`,
  `showcase.tsx`), persistent sidebar/search/mobile drawer, contextual On this
  page outline (`on-this-page.tsx`), shared component template
  (`component-doc-view.tsx`), shared playground (`component-playground.tsx`),
  centralized code blocks (`code-block.tsx`), standardized API tables
  (`api-property-table.tsx`), runtime search index
  (`documentation-search-index.ts`), shared section titles
  (`documentation-sections.ts`), and component coverage/reference freshness
  validation (`scripts/documentation/validate-component-documentation.mjs`).
- Existing skills cover general visual quality, component development, design
  tokens, and frontend architecture, but do not state a single mandatory
  documentation design standard or map documentation-specific measurable
  requirements to automated validation. Existing tests cover many properties but
  are not organized as a documentation-design governance check.
- Existing design governance validation checks canonical document presence,
  required headings, and reference phrases; skill files are checked for line
  limits, required sections, and catalog activation by `check-governance.mjs`.
- Resend, shadcn/ui, Material UI, Mantine, and Adobe Spectrum documentation
  provide reference patterns for route-based pages, persistent navigation, table
  of contents, prose/code/preview separation, API tables, and restrained visual
  composition.

## 3. Problem Statement

Documentation design expectations are spread across several skills and ad hoc
tests without one canonical mandatory standard. Future changes could regress
route isolation, navigation/outline persistence, typography/spacing, content
separation, complete component documentation, theme/responsive behavior, table
alignment, or minimalist composition without a specific validation or clear
manual review requirement. Skills do not consistently reference documentation
design requirements, and measurable documentation constraints are not grouped in
a documentation-design governance check.

## 4. Motivation

Centralizing documentation design standards in one canonical document linked
from existing skills gives agents a single discoverable contract. Extending
automated governance checks for objectively measurable requirements catches
regressions in routing, navigation/outline, typography, separation, responsive
behavior, padding/alignment, theme-token usage, documentation completeness, and
minimalist composition. Keeping subjective design quality in a defined manual
visual review prevents false confidence from lint/tests while ensuring reviewers
record evidence and explicit limitations.

## 5. Objectives

- Create `docs/design/DOCUMENTATION_DESIGN.md` as the canonical documentation
  design standard with sections for reference analysis (Resend, shadcn/ui,
  Material UI, Mantine, Adobe Spectrum), route-based documentation, persistent
  navigation/contextual table of contents, typography/spacing, content
  separation, complete component documentation, accessible light/dark themes,
  responsive layouts, padding/alignment/table rules, minimalist composition,
  automated validation boundaries, and manual visual review.
- Update existing skills rather than creating redundant skills:
  - `accessibility-visual-quality`: mandatory documentation design review,
    canonical doc reference, documentation-specific checklist/manual visual
    review boundary, validation commands.
  - `component-development`: route-based shared documentation template, complete
    documentation fields, generated contracts, docs validation.
  - `design-system`: documentation typography/tokens/themes requirements and
    validation.
  - `frontend-architecture`: route-based showcase architecture reference and
    single-template/no-duplicate page layout rule.
  - Update `SKILL_ACTIVATION.md`/`README.md` activation descriptions and
    `docs/design/README.md` canonical reference to point to the new document.
  - Keep every skill at or below 200 physical lines and preserve required skill
    sections and catalog links.
- Extend `scripts/documentation/validate-design-governance.mjs` to require the new documentation
  design document, its required headings/reference phrases, and required
  documentation-design references in the updated skills; update its tests.
- Add `scripts/documentation/validate-documentation-design.mjs` (wired into `pnpm design:check`)
  that inspects actual showcase source/CSS/package config and fails on
  measurable documentation-design regressions:
  - route-based routing/resolution/selected-only component rendering;
  - persistent sidebar/contextual outline/search presence and sticky/hidden
    responsive CSS;
  - shared typography scale, flat article, token spacing, code/API/playground
    separation and metadata;
  - unified docs coverage/freshness gate wiring;
  - theme/light-dark token validation and no theme-specific/raw selector
    bypasses in documentation CSS;
  - responsive breakpoint/stacking/scroll containment and shared table
    alignment/padding rules;
  - minimalist constraints (no decorative shadows/gradients/uppercase in
    documentation CSS);
  - shared section-title/contract-driven documentation source usage.
- Add positive/negative tests for both validators using real snapshots and
  mutations for each measurable category.
- Document the new authority in design/quality docs and update
  implementation/changelog. Do not redesign unrelated application pages.

## 6. Non-Objectives

- Redesigning component documentation UI, showcase layout, components, themes,
  tokens, or consumer application pages.
- Adding new skills, public package components, or dependencies.
- Replacing existing tests; the new validator complements unit/integration
  documentation tests.
- Automating subjective visual judgment or adding browser/E2E/visual automation.
- Changing runtime component contracts or existing documentation content.

## 7. Requirements

- `docs/design/DOCUMENTATION_DESIGN.md` is the canonical documentation design
  contract and contains all mandatory standards:
  - Route-based component documentation: route per component/category/guide,
    stable direct URLs/fragments/refresh, one shared template, selected-only
    rendering, no monolithic all-component page, route/deep-link tests.
  - Persistent navigation and contextual table of contents: persistent grouped
    sidebar, active state, mobile drawer/compact, derived On this page outline
    from rendered headings, scroll/hash active state, direct anchors, no manual
    outline duplication, sticky desktop + hidden smaller screens.
  - Typography and spacing: shared documentation scale (page title, section,
    subsection/example, body/measure, metadata, inline code, code block), token
    spacing, flat article surfaces and section rhythm.
  - Content separation: distinct prose, inline code, code blocks with
    language/file/line/copy metadata, preview surfaces, playground Controls/
    Preview/Generated source regions, API tables.
  - Complete component documentation: every public component has complete
    required documentation fields, examples/playground/API reference, generated
    TypeScript properties/defaults/callbacks/types, coverage/freshness gate,
    runtime-generated search metadata, no manual duplicated metadata.
  - Accessible light and dark themes: semantic tokens only, no hardcoded colors
    or theme-specific component selectors, contrast, focus, reduced-motion, token
    parity validation.
  - Responsive layouts: desktop sidebar/outline, smaller-screen hide/collapse,
    stacked columns/playgrounds, bounded table/code scrolling, no page overflow.
  - Padding, alignment, and table rules: token padding/row rhythm, one
    authoritative header/cell alignment configuration, property/type/default/
    required/description columns, wrapping/complex details, consistent card/
    panel/control density.
  - Minimalist professional composition: neutral surfaces, subtle borders, no
    decorative shadows/gradients/nested card walls, restrained accent, compact
    hierarchy, reference alignment to Resend, shadcn/ui, Material UI, Mantine,
    Adobe Spectrum.
- Skills updated in place, referencing `DOCUMENTATION_DESIGN.md`; no new
  redundant skill; skill line limits and required sections remain valid.
- `pnpm design:check` runs both document governance and documentation source
  validation; `pnpm docs:check` and `pnpm quality` include it.
- Automated validator reports actionable findings for mutated snapshots in each
  measurable category and passes for current sources; tests cover positive and
  negative findings.
- Manual visual review requirement explicitly covers subjective visual quality
  (hierarchy, whitespace balance, professional/minimalist composition, visual
  rhythm, interaction feel, reading comfort) that automation cannot verify;
  requires recorded screen/viewport/theme/states/evidence and explicit
  `Visual gate: NOT VERIFIED — browser inspection unavailable` when uninspected.
- No rendered UI/application page changes in this task; validation records that
  the visual gate is not applicable to governance-only edits while preserving the
  future mandatory manual review requirement.

## 8. Acceptance Criteria

- `docs/design/DOCUMENTATION_DESIGN.md` exists with all required sections and
  references, and is linked from design index and existing skills.
- `accessibility-visual-quality`, `component-development`, `design-system`, and
  `frontend-architecture` skills state the mandatory documentation design
  expectations and reference the canonical doc; `SKILL_ACTIVATION.md`,
  `README.md`, and `docs/design/README.md` reflect the update.
- `scripts/documentation/validate-design-governance.mjs` validates the new document and skill
  references; its tests pass including negative cases.
- `scripts/documentation/validate-documentation-design.mjs` exists, is wired into
  `pnpm design:check`, passes on the current repository, and has positive/
  negative tests covering route, navigation/outline, typography/spacing,
  separation, completeness, theme, responsive, alignment/padding, and
  minimalist assertions.
- All existing tests, `pnpm design:check`, `pnpm docs:check`, `pnpm lint`,
  `pnpm typecheck`, `pnpm lint:styles`, `pnpm check:theme`, `pnpm format:check`,
  `pnpm test`, and `pnpm quality` pass (or remaining blockers are reported
  exactly).
- No unrelated application pages or component UI are redesigned.
- Implementation record and changelog are finalized and validated.

## 9. Existing Implementation Analysis

- `docs/design/README.md` indexes visual identity, composition patterns,
  inventory, tokens, brand/theme, responsive/audit, motion, async feedback; no
  documentation design standard exists.
- `scripts/documentation/validate-design-governance.mjs` checks canonical design docs, required
  sections, and phrase references for design index, visual identity, composition
  patterns, responsive components, async feedback, visual-quality skill, and
  root AGENTS. Its tests create a valid snapshot and mutate it for negative
  cases.
- `scripts/governance/validate-repository-governance.mjs` validates required documentation files, skill
  frontmatter/sections/limits, catalog activation, catalog references, and root
  agent policy.
- Existing skills: `accessibility-visual-quality` (169 lines; general visual
  quality, checklist, manual visual gate), `component-development` (90 lines;
  component docs entry fields), `design-system` (56 lines; tokens/themes),
  `frontend-architecture` (47 lines; package boundaries). All have required
  activation/implementation/validation/remediation/definition-of-done sections.
- Showcase implementation provides route-based rendering, persistent sidebar,
  contextual outline, search, shared playground, code blocks, API tables, and
  component contract coverage; existing tests verify behavior but there is no
  single source validator for documentation design architecture.
- No UI change is required; this is a documentation/governance/tooling task.

## 10. Impact Analysis

Affected:

- `docs/design/DOCUMENTATION_DESIGN.md` (new canonical documentation standard)
- `docs/design/README.md` (index reference)
- `.github/skills/accessibility-visual-quality/SKILL.md`
- `.github/skills/component-development/SKILL.md`
- `.github/skills/design-system/SKILL.md`
- `.github/skills/frontend-architecture/SKILL.md`
- `.github/skills/SKILL_ACTIVATION.md`, `.github/skills/README.md`
- `scripts/documentation/validate-design-governance.mjs`, `scripts/check-design-governance.test.mjs`
- `scripts/documentation/validate-documentation-design.mjs` (new), `scripts/check-documentation-design.test.mjs` (new)
- `scripts/governance/validate-repository-governance.mjs` required documentation list
- `package.json` `design:check` script (run both validators)
- `docs/engineering/QUALITY_GATES.md` (mention documentation design validation)
- `docs/implementation-plan/0047-documentation-design-skills-audit.md`, `CHANGELOG.md`

No source UI/component/page/CSS/token/runtime changes; no public package API or
dependency changes.

## 11. Architecture and Design

- Canonical documentation design document (`DOCUMENTATION_DESIGN.md`) defines
  mandatory standards by domain, a measurable requirement-to-validation table
  mapping (design:check document/source validator, docs:check/component
  documentation script, typography/theme/style tests, outline/template/table/
  playground tests, quality command), and a manual visual review checklist for
  subjective qualities. Reference analysis table captures Resend, shadcn/ui,
  Material UI, Mantine, Adobe Spectrum principles translated into Nex UI rules.
- Existing skills link the canonical doc and state role-specific obligations:
  accessibility skill owns documentation design review and manual visual review;
  component-development owns complete documentation entries/shared template;
  design-system owns documentation tokens/light-dark themes; frontend
  architecture owns route-based showcase structure and selected-only page
  rendering.
- Design governance validator extended with `documentationDesign` path,
  `requiredDocumentationDesignSections`, and required phrase entries for the new
  doc and updated skills. Existing `designGovernancePaths` count/message remains
  meaningful; tests fixture updated with valid new documents and negative cases.
- New `scripts/documentation/validate-documentation-design.mjs`:
  - Pure `inspectDocumentationDesign(files)` accepts repository-relative source
    contents map; validates measurable structural/style constraints with
    actionable findings. `runCheck(rootDirectory?)` reads required files and
    prints findings; main guard executes.
  - Checks grouped by standard category (route-based, navigation/outline,
    typography/spacing, content separation, complete documentation, themes,
    responsive, alignment/padding, minimalist composition).
  - Uses PostCSS (existing dependency) to inspect CSS declarations rather than
    brittle formatting-sensitive scans, and TypeScript-free text checks for
    source markers/paths; reports missing files/required substrings and
    forbidden CSS declarations.
  - `package.json` `design:check` chains `check-design-governance.mjs` and
    `check-documentation-design.mjs`; `check-governance.mjs` requires the new
    standard doc.
- Manifest/skill validation still runs via check-governance and design check;
  no browser automation introduced.
- Manual visual review boundary: automated checks reject objective regressions
  (routes, sticky nav/outline, type scale, flat surfaces, separation, responsive
  breakpoints, alignment/padding, token/theme policy, minimalist prohibitions);
  subjective composition/readability requires recorded manual review using the
  updated checklist and explicit unverified state when browser inspection is
  unavailable.

## 12. Alternatives Considered

- **Create a new documentation-design skill**: rejected; instruction governance
  prefers extending existing skills to avoid conflicting/redundant rules.
  Instead add one canonical design doc linked from existing skills.
- **Only add prose guidance to skills without automation**: rejected; measurable
  regressions like route isolation, shared typography, sticky outline, responsive
  breakpoints, shared alignment, and minimalist prohibitions can be validated
  objectively.
- **Only add tests, no design-check script**: existing tests cover behavior but
  a dedicated source validator makes architecture/style constraints part of
  `pnpm design:check`/`pnpm quality` and reports precise governance findings; use
  both tests and checker.
- **Encode all visual quality rules as hard lint checks**: rejected; subjective
  hierarchy, whitespace balance, and professional feel require manual review;
  document the boundary and retain explicit visual gate reporting.
- **Rework documentation UI** during this task: rejected explicitly out of scope;
  no application pages/components are redesigned.

## 13. Technical Decisions

- Canonical documentation design standards live in
  `docs/design/DOCUMENTATION_DESIGN.md`; skills reference it rather than copying
  all details.
- All five references (Resend, shadcn/ui, Material UI, Mantine, Adobe Spectrum)
  are documented in the reference analysis and governance phrase checks.
- Design governance validator includes new document/skills required references;
  new source validator is separate and uses PostCSS for CSS declaration checks.
- Automated validators fail on missing files, missing required source patterns,
  wrong declarations/values, theme-specific/raw colors where prohibited, and
  missing coverage/theme script wiring; subjective visual review remains manual.
- Existing skills are updated within their 200-line limit; catalog/activation
  matrix descriptions updated; no new skill directory created.
- Governance-only edit: no rendered interface change, so visual quality gate is
  not applicable to this implementation; updated manual review requirements are
  documented for future UI/documentation work.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Add `docs/design/DOCUMENTATION_DESIGN.md` and update `docs/design/README.md`.
3. Update existing skills (`accessibility-visual-quality`,
   `component-development`, `design-system`, `frontend-architecture`),
   activation matrix, and README; keep line limits/sections valid.
4. Extend `scripts/documentation/validate-design-governance.mjs` with new doc/skill paths,
   required headings/phrases; update its tests/fixtures.
5. Implement `scripts/documentation/validate-documentation-design.mjs` with grouped measurable
   source/CSS/package checks; wire into `package.json` `design:check`; require
   new doc in `scripts/governance/validate-repository-governance.mjs`; update quality docs.
6. Add `scripts/check-documentation-design.test.mjs` positive/negative tests
   (real snapshot passes; mutations trigger each category's findings).
7. Run focused checks (`pnpm design:check`, validator tests), then `pnpm lint`,
   `pnpm typecheck`, `pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`,
   `pnpm format:check`, `pnpm test`, and `pnpm quality`.
8. Update plan results/status and changelog; rerun
   `pnpm implementation:validate`. Record that no rendered UI changed so visual
   gate is not applicable to this governance-only task, while the manual review
   standard is now mandatory for future documentation changes.

## 15. Atomic Commit Plan

One Nex UI governance commit covering canonical documentation design standard,
existing skill/catalog updates, design/documentation validators and tests,
quality script/doc updates, record, and changelog. Runtime Git mutation is
prohibited; leave changes unstaged and report the boundary (workspace also holds
prior uncommitted IMP-0038–IMP-0046 work).

## 16. Detailed Implementation

Added `docs/design/DOCUMENTATION_DESIGN.md` as the canonical documentation design
standard with reference analysis for Resend, shadcn/ui, Material UI, Mantine,
and Adobe Spectrum; mandatory sections for route-based component documentation,
persistent navigation and contextual table of contents, typography and spacing,
content separation and code presentation, complete component documentation,
accessible light and dark themes, responsive layouts, padding/alignment/table
rules, minimalist visual composition, automated validation boundaries, and
manual visual review. Updated `docs/design/README.md` and root `AGENTS.md` to
link the standard.

Updated existing skills in place (no new redundant skill):
`accessibility-visual-quality` now requires documentation design review,
canonical doc reference, measurable validations, and manual visual review of
subjective documentation quality; `component-development` requires the shared
route-based template/playground and complete contract-driven documentation;
`design-system` references documentation typography/spacing and accessible
light/dark theme requirements; `frontend-architecture` requires route-based
showcase documentation and the shared template. Updated
`SKILL_ACTIVATION.md`/`README.md` activation descriptions. All skills remain
within the 200-line limit and retain required sections/catalog activation.

Extended `scripts/documentation/validate-design-governance.mjs` with the documentation design
document path, required documentation-design headings, reference phrases for the
new document, and required documentation-design references in the updated
skills; updated `scripts/check-design-governance.test.mjs` fixtures and added
negative cases for missing doc sections/references and skill references.

Added `scripts/documentation/validate-documentation-design.mjs` (pure `inspectDocumentationDesign`
plus CLI `runCheck`) that validates 19 repository source files against
measurable documentation-design invariants: route-based routing/selected-only
rendering, persistent sidebar/outline/search and sticky/hidden responsive CSS,
shared typography scale/measure/flat article/spacing tokens, content separation
(playground regions, code blocks, API columns/alignment/complex details),
completeness gates and shared metadata sources, theme-token/raw-color policy,
responsive breakpoints/scroll containment, shared API table alignment/padding/
wrapping, minimalist CSS prohibitions, and manual-review boundary references.
Wired it into `package.json` `design:check`, required the new document in
`scripts/governance/validate-repository-governance.mjs`, updated `docs/engineering/QUALITY_GATES.md`,
and added `scripts/check-documentation-design.test.mjs` with positive current
snapshot and negative mutations for each category plus CLI process tests.

## 17. Affected Files and Modules

- `docs/design/DOCUMENTATION_DESIGN.md` (new)
- `docs/design/README.md`
- `.github/skills/accessibility-visual-quality/SKILL.md`
- `.github/skills/component-development/SKILL.md`
- `.github/skills/design-system/SKILL.md`
- `.github/skills/frontend-architecture/SKILL.md`
- `.github/skills/SKILL_ACTIVATION.md`, `.github/skills/README.md`
- `scripts/documentation/validate-design-governance.mjs`, `scripts/check-design-governance.test.mjs`
- `scripts/documentation/validate-documentation-design.mjs` (new), `scripts/check-documentation-design.test.mjs` (new)
- `scripts/governance/validate-repository-governance.mjs`
- `package.json`, `docs/engineering/QUALITY_GATES.md`
- `docs/implementation-plan/0047-documentation-design-skills-audit.md`, `CHANGELOG.md`

## 18. Public API and Contract Changes

No published package API changes. Governance contracts expand: new canonical
documentation design standard, updated existing skills, new design/documentation
validation gates. No consumer migration required.

## 19. Dependencies

None added/removed; validators reuse existing Node/PostCSS/Vitest tooling.

## 20. Data and State Changes

No runtime data/state changes. Governance validators read repository source/
document files; tests use in-memory snapshots/mutations.

## 21. Security Considerations

Validators read local repository files only; no network, credentials, or
external services. No runtime/UI changes.

## 22. Performance Considerations

Design governance validator adds file reads and small string/PostCSS checks;
documentation design validator reads a bounded set of source/CSS/package files
and runs parse checks. Negligible impact on `pnpm design:check`/`pnpm quality`.

## 23. Accessibility Considerations

Standards preserve/require accessible navigation, table semantics, focus,
keyboard operation, light/dark contrast, reduced motion, and responsive reading.
Validators enforce objective accessibility-adjacent constraints (tokens,
theme-selector prohibitions, shared table alignment, outline/navigation
presence); subjective accessibility/visual quality remains manual review.

## 24. Internationalization Considerations

Documentation design standards/skills remain English repository guidance; no
package locale/consumer copy changes.

## 25. Theme and UI/UX Considerations

No rendered UI/style changes in this task. Governance requires semantic tokens,
light/dark parity, restrained minimalist composition, shared typography/spacing,
responsive behavior, and manual visual review for subjective design quality.

## 26. Error Handling

Validators emit actionable path/category findings and exit nonzero for missing
documents/files, absent required source patterns, wrong CSS declarations,
forbidden decorative/raw-color declarations, or missing quality/coverage script
wiring. Missing optional snapshots handled safely in tests; no swallowed errors.

## 27. Edge Cases

- Skill updates keep physical line count <=200 and all required sections; no new
  skill directory, so catalog activation remains valid.
- Existing design-governance test snapshots extended for new paths/phrases;
  negative mutations for each category ensure validators fail meaningfully.
- CSS checks tolerate formatting via PostCSS/whitespace normalization and avoid
  false positives on legitimate values.
- Future documentation changes can add tests/validations, but must not weaken
  existing validators/gates.
- Governance-only task does not trigger a rendered visual review; future
  documentation UI changes must complete the mandatory manual review and record
  evidence/unverified states.

## 28. Unit Testing Strategy

- `scripts/check-design-governance.test.mjs`: update valid snapshot with new
  documentation design doc/skill paths/phrases; add negative cases for missing
  documentation design doc/section/reference and skill reference omissions.
- `scripts/check-documentation-design.test.mjs`: positive current repository
  snapshot returns no findings; targeted mutations trigger findings for:
  - route-based architecture marker removal,
  - persistent sidebar/outline/search/sticky/breakpoint removal,
  - typography scale/flat article/spacing token removal,
  - content separation markers (playground regions/code/API table columns)
    removal,
  - complete documentation coverage/theme script wiring removal,
  - theme/token policy or forbidden theme selector/raw color/random CSS,
  - responsive breakpoint/scroll containment removal,
  - table alignment/padding config removal,
  - minimalist prohibition violation (box-shadow/gradient/uppercase).
- Run existing documentation tests and full quality gates to ensure no regressions.

## 29. Actual Unit Test Results

Focused validation passed:

- `pnpm design:check` → validated 11 design governance documents, 19 composition
  quality requirements, and 19 documentation design source invariants.
- `pnpm exec vitest run scripts/check-design-governance.test.mjs scripts/check-documentation-design.test.mjs`
  → 27 tests passed (15 governance + 12 documentation design positive/negative
  snapshot and process tests).
- Additional governance test fixture update: `scripts/check-governance.test.mjs`
  passes 15 tests with the new required documentation file.
- Full `pnpm test` → 65 files, 350 tests passed.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source-comment policy, implementation
governance, documentation/skill/design-governance checks (`docs:check`,
`design:check` validating 11 design docs + 19 composition requirements + 19
documentation design source invariants), component documentation coverage and
generated contract freshness, ESLint, TypeScript, Stylelint, theme token
validation, dependency architecture, all unit tests with coverage, Prettier,
build, package verification (57 files, 101008 compressed bytes), and isolated
consumer verification. Coverage summary: 92.61% statements, 85.63% branches,
91.11% functions, 92.79% lines.

Visual gate: NOT APPLICABLE — governance/skill/documentation-standard change;
no rendered interface or application page was modified. The updated standard and
skills mandate recorded manual visual review for future documentation UI
changes, including explicit `Visual gate: NOT VERIFIED — browser inspection
unavailable` reporting with uninspected screens/viewports/themes/states when
browser inspection is unavailable.

## 31. Migration and Compatibility

Existing skills remain at their established paths and sections; new canonical
doc is additive and linked. `design:check` now runs an additional source
validator; `check-governance` also requires the new doc. No runtime/package
migration.

## 32. Rollback Strategy

Revert documentation design doc, skill/catalog updates, validator/scripts/tests,
package script/doc updates, record, and changelog. No runtime/data/API migration.

## 33. Risks and Mitigations

- Risk of brittle source scans: use PostCSS/whitespace normalization and
  targeted structural markers rather than exact formatting; tests mutate
  snapshots to verify actionable failures.
- Risk of skill overlap/contradiction: update existing skills with concise
  role-specific references to one canonical doc; no new redundant skill.
- Risk of line limits/sections/catalog failures: run `pnpm docs:check`/governance
  and revise skills to stay within 200 lines with required sections/catalog
  entries.
- Risk of over-automating subjective design quality: explicitly document manual
  visual review boundary and checklist; automated checks cover objective
  constraints only.
- Risk of false positive on valid existing source: validator runs against current
  repository as positive test before adding negative mutations.
- Risk of prior uncommitted work interacting: run full quality; report exact
  unrelated blockers if any.

## 34. Known Limitations

No rendered UI is modified; this governance task does not add screenshots or
browser tests. Subjective design quality (hierarchy, whitespace balance,
professional/minimalist feel, reading comfort) cannot be fully automated and
remains subject to the mandatory recorded manual visual review in the updated
skills/document. Forward-looking validators check current structural/style
invariants, not arbitrary future architectural freedom.

## 35. Implementation Deviations

Added the measurable source validator as a separate `check-documentation-design.mjs`
script chained after `check-design-governance.mjs` in `design:check` rather than
embedding source checks into the document-governance function, keeping document
and source validation findings separate and independently testable. The
`check-governance.mjs` required-document list and its test fixture were extended
for the new canonical document. No new skill was created, and no rendered UI or
application page was changed.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md`/skills; audited design governance,
  skills, validators, and documentation implementation; created and validated
  record.
- 2026-12-26: Added canonical documentation design standard, updated existing
  skills/catalog/design index/root instructions, extended design governance
  validation and tests, added documentation-design source validator + tests and
  wired into design:check/quality docs.
- 2026-12-26: Focused validator tests, full unit suite, and `pnpm quality`
  passed; record and changelog finalized.

## 37. Related Resources

- [Design governance index](../../docs/design/README.md)
- [Visual identity](../../docs/design/VISUAL_IDENTITY.md)
- [Composition patterns](../../docs/design/COMPOSITION_PATTERNS.md)
- [Design tokens](../../docs/design/DESIGN_TOKENS.md)
- [Design governance validator](../../scripts/documentation/validate-design-governance.mjs)
- [Component documentation coverage script](../../scripts/documentation/validate-component-documentation.mjs)
- [IMP-0042 component documentation template](./0042-standardized-component-documentation-template.md)
- [IMP-0046 API reference tables](./0046-api-reference-tables.md)

## 38. Final Outcome

Completed. Nex UI documentation design expectations are now centralized in
`docs/design/DOCUMENTATION_DESIGN.md` and enforced through updated existing
skills, activation catalog, design governance checks, and a new measurable
documentation-design source validator wired into `pnpm design:check` and
`pnpm quality`. Objective structural/style requirements—routes, persistent
navigation/outline/search, shared typography/spacing, prose/code/preview/control
separation, complete contract-driven documentation, theme-token policy,
responsive breakpoints/overflow containment, API table alignment/padding, and
minimalist prohibitions—have automated positive/negative validation. Subjective
visual quality remains explicitly governed by recorded manual visual review with
clear unverified reporting. All tests and quality gates passed; no rendered
interface or unrelated application page was redesigned.

## 39. Validation Plan

Focused checks during implementation:

- `pnpm design:check` (design governance docs + documentation design source validator)
- `pnpm exec vitest run scripts/check-design-governance.test.mjs scripts/check-documentation-design.test.mjs`
- `pnpm docs:check` (governance, design check, component documentation coverage)

Full quality gates:

- `pnpm lint:styles`
- `pnpm check:theme`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- `docs/design/DOCUMENTATION_DESIGN.md` defines all mandatory standards,
  references all five documentation design references, objective validation map,
  and manual visual review checklist/boundary.
- Updated skills reference the canonical doc, preserve required sections/line
  limits/catalog activation, and avoid new redundant skills.
- Both validators pass for the repository; positive/negative tests prove
  detection for each measurable category.
- `pnpm quality` passes end to end (or remaining blockers are reported exactly).
- Because no rendered UI/application page is modified, rendered visual review is
  not applicable to this governance change; the updated manuals require recorded
  manual visual review for future documentation UI changes with explicit
  visually-unverified reporting when browser inspection is unavailable.
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
