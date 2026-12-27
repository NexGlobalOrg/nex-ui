---
id: IMP-0031
title: "Typography hierarchy alignment and Storybook typography standards"
repository: nex-ui
area: "design-system"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations:
  ["IMP-0029", "IMP-0030", "nexsignvault/frontend:IMP-0038"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0031 — Typography hierarchy alignment and Storybook typography standards

## 1. Executive Summary

Audit and align Nex UI component and showcase typography with the approved
Resend-inspired visual identity: compact title scale, consistent weights
(headings semibold, labels/table headers/controls medium, body normal),
explicit table header/value typography, normal-case labels instead of
decorative uppercase, token-only typography declarations, and clear information
hierarchy. Update showcase typography and document role standards; no
application pages or business behavior change.

## 2. Background and Context

Nex UI already defines typography tokens (`--nex-font-size-*`,
`--nex-font-weight-*`, `--nex-line-height-*`, `--nex-letter-spacing-*`,
`--nex-line-height-none`) and PageHeader uses a compact 20–24px title. Audit
findings:

- Component CSS uses semibold (600) on many labels/table headers/selected
  indicators rather than reserving semibold for headings.
- `DataTable` body cells do not declare a shared font size/line height; header
  cells use semibold.
- `SkeletonTable` headers use semibold.
- `command-search` group labels apply uppercase text-transform and wide tracking.
- `filter-chip` counts, pagination indicators/current pages, and file/group
  labels use heavier weight than their hierarchy warrants.
- Showcase hero heading uses raw `clamp(2rem, 5vw, 3rem)` (up to 48px) and raw
  line-height `1.6`, plus uppercase document category labels.
- Storybook does not yet demonstrate typography roles/hierarchy in the
  composition guide.

## 3. Problem Statement

Inconsistent weights, missing table value typography, decorative uppercase
labels, raw showcase sizes/line-heights, and limited role documentation make
hierarchy drift toward generic bold/oversized AI dashboard aesthetics.

## 4. Motivation

Clear typographic hierarchy (page title, section heading, description, table
header/value, form label, secondary metadata) is the primary carrier of
professional visual identity. Token-only, role-consistent typography improves
scanability, density, and light/dark consistency.

## 5. Objectives

- Define typography roles using existing tokens in design docs and showcase.
- Reserve semibold for page/dialog/section/state titles; use medium for form
  labels, table headers, group labels, selected controls, counts/indicators.
- Give DataTable and SkeletonTable explicit shared header/value size,
  weight, and line-height tokens.
- Remove decorative uppercase from command-search group labels and showcase
  categories; use normal case with muted color.
- Replace raw showcase heading size/line-height and uppercase labels with
  tokens, compact heading scale, and clear hierarchy.
- Add typography role example and typography standards to the showcase
  composition guide; update relevant skills and tests.
- Enforce token-only typography declarations via Stylelint where feasible.

## 6. Non-Objectives

- Changing semantic color values, spacing, radii, component APIs, or tokens.
- Redesigning NexSignVault/application pages or business logic.
- Adding new fonts, font families, or external assets.
- Introducing browser automation; rendered visual review remains manual.

## 7. Requirements

- Page title: `--nex-font-size-2xl` max (24px), semibold, tight line-height,
  tight letter spacing. Section heading: `md`/`lg` semibold. Dialog/modal/
  overlay title: `xl` semibold tight. Descriptions/body: `sm`/`md` normal,
  normal/relaxed line-height.
- Table headers: `xs` medium, muted, normal letter spacing, normal line-height;
  table values: `sm` normal, normal line-height. SkeletonTable headers match.
- Form labels/group legends: `sm` medium. Secondary metadata: `xs` normal,
  muted/secondary color. Counts/indicators/selected controls: medium, not
  semibold.
- No CSS `text-transform: uppercase` for decorative labels; no raw typography
  sizes/weights/line-heights/letter-spacing outside token definitions.
- Showcase: compact 24px page title, 20px category heading, 18px component
  heading, tokenized body line-heights and normal-case category labels.
- Composition guide demonstrates typography roles and table/form hierarchy.
- Skills/AGENTS reference the typography roles and prohibit oversized headings,
  unnecessary bold text, and redundant uppercase labels.

## 8. Acceptance Criteria

- Component typography uses consistent role weights and token sizes; table
  headers/values and form labels follow the role mapping.
- No raw typography declarations or decorative uppercase remain in changed CSS.
- Showcase demonstrates compact hierarchy with tokenized line heights.
- Stylelint typography rule passes (token-only values) and tests pass.
- Docs/skills updated; `pnpm quality` passes; no app/business files changed.

## 9. Existing Implementation Analysis

- Typography tokens in `src/tokens/primitives.css`; PageHeader compact clamp
  uses font-size tokens plus one responsive `cqi` value.
- Component CSS weights: 18 semibold usages across dialogs, overlay titles,
  labels/legends, table headers, selected options/pages, counts, empty/toast/
  splash titles; 6 medium; 1 normal; 1 bold.
- DataTable table/td only sets color/padding; no `font-size`/`line-height` on
  `td`; th semibold xs.
- CommandSearch `.groupLabel` uppercase; showcase `.showcaseDocCategory`
  uppercase; showcase h1 raw clamp 2–3rem; line-height raw `1.6`.
- `tests/theme-token-validation.test.ts` verifies token architecture; no
  typography-role tests.

## 10. Impact Analysis

Affected files: Nex UI component CSS modules (typography declarations only),
showcase CSS and composition guide, design docs/skills/AGENTS, Stylelint
config, tests, implementation record/changelog. No props, tokens (new value
changes), application pages, or business logic.

## 11. Architecture and Design

- Keep existing typography tokens; define role mapping in DESIGN_TOKENS and
  VISUAL_IDENTITY/COMPOSITION_PATTERNS, and demonstrate in showcase guide.
- Normalize weights in component CSS: headings semibold; labels/table headers/
  selected/indicators medium; plain content normal.
- Add explicit table body/value typography and align SkeletonTable header.
- Remove uppercase transforms and replace raw showcase tuning with tokens.
- Add Stylelint typography value-disallowed rule (token-only) and fix literals.

## 12. Alternatives Considered

- Adding new typography tokens for each role was rejected; existing scale plus
  documented role mapping is sufficient and avoids unnecessary tokens.
- Keeping uppercase group/category labels was rejected as decorative and
  contrary to the identity.
- Changing all labels to normal weight was rejected; medium provides accessible
  hierarchy without bold walls.

## 13. Technical Decisions

- Weights: semibold 600 only for page/dialog/section/state titles; medium 500
  for form labels, table headers, group legends, selected/current indicators,
  counts/helper emphasis; normal 400 for values/body/descriptions/secondary.
- Table: th xs/medium/muted/normal line-height; td sm/normal/normal.
- Showcase: h1 2xl, category h2 xl, doc h3 lg, h4 md, h5 sm; body line-height
  relaxed token; category labels normal case.
- Stylelint: disallow raw numeric typography values for font-size, font-weight,
  line-height, letter-spacing (allow token vars, `clamp(`, keywords).

## 14. Implementation Strategy

1. Create record and planned changelog entry; coordinate IMP-0038.
2. Apply component typography weight/size/line-height/uppercase corrections.
3. Update showcase CSS/composition guide typography demonstration.
4. Add typography role docs and skill/AGENTS updates; add Stylelint rule and
   typography tests.
5. Run focused tests, `lint:styles`, `check:theme`, `pnpm quality`; update
   record/changelog.

## 15. Atomic Commit Plan

One Nex UI typography commit covering component/showcase CSS, composition guide,
docs/skills, stylelint/tests, record/changelog. Runtime Git mutation is
prohibited; leave unstaged and report boundary.

## 16. Detailed Implementation

Normalized component typography to role hierarchy: table/SkeletonTable headers
use xs medium muted sentence case with normal line-height; DataTable values use
sm normal; form labels/group legends (Checkbox, RadioGroup, TextArea, Select)
use medium; selected options/pages, counts, mobile/current page indicators use
medium; CommandSearch group labels drop uppercase transform; PageHeader eyebrow
uses medium/normal tracking. Showcase typography now uses compact token sizes
(24px h1, 20px category, 18px doc title), relaxed/normal token line-heights,
sentence-case category labels, and a typography role example/table in the
composition guide. Added typography role tables to DESIGN_TOKENS,
VISUAL_IDENTITY, and COMPOSITION_PATTERNS; updated accessibility/component
skills and AGENTS; added Stylelint token-only typography + no-uppercase rule
(tokens directory ignored); added `tests/typography-standards.test.ts`. No
application pages or business logic changed.

## 17. Affected Files and Modules

- Component CSS modules with typography declarations
- `src/showcase/showcase.css`, `src/showcase/documentation/composition-guide.tsx`
- `docs/design/DESIGN_TOKENS.md`, `VISUAL_IDENTITY.md`,
  `COMPOSITION_PATTERNS.md`
- `.github/skills/accessibility-visual-quality/SKILL.md`, `component-development`
- `stylelint.config.mjs`, typography/token tests
- record/changelog

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security-sensitive changes.

## 22. Performance Considerations

No runtime complexity change.

## 23. Accessibility Considerations

Preserved contrast, focus, labels, reduced motion and semantics. Avoiding
decorative uppercase improves readability for long/localized text; normal-case
text preserves accessible names and localization.

## 24. Internationalization Considerations

No new copy; component labels remain caller-provided. Removed visual uppercase
transforms so localized sentence-case text renders as authored. Showcase text
remains English development reference copy.

## 25. Theme and UI/UX Considerations

Typography uses semantic font/weight/line-height tokens in light, dark and
system themes; hierarchy is identical across themes. Compact title scale avoids
oversized dashboard hero text.

## 26. Error Handling

No new error paths.

## 27. Edge Cases

- Long localized labels wrap or truncate within existing bounded containers;
  removing uppercase transform can slightly change width, covered by existing
  wrapping/truncation.
- `clamp` font-size responsive value remains allowed by Stylelint rule; all
  other typography values use tokens.
- Existing button/pagination/input components retain accessible names.
- Table header/value styles apply to loaded and loading tables consistently.

## 28. Unit Testing Strategy

Update/add token/typography contract test verifying typography tokens and
stylelint rule behavior; update showcase rendering test for typography role
demonstration if added; run existing component tests for affected component
markup/semantics. CSS-only typography not geometry-testable in jsdom; record
manual review limitation honestly.

## 29. Actual Unit Test Results

`pnpm exec vitest run tests/typography-standards.test.ts` passed 2 tests. Full
Nex UI unit suite passed during `pnpm quality` with coverage thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source comments, governance/design/component
documentation checks, ESLint, TypeScript, Stylelint (token-only spacing, radius,
typography and no uppercase transforms), theme tokens, dependency-cruiser,
coverage, Prettier, build, package verification (56 files, 95,525 compressed
bytes), and isolated consumer verification.

## 31. Migration and Compatibility

No API changes; visual typography improvements are compatible. Consumers keep
public components and token names; app typography work is coordinated in
IMP-0038.

## 32. Rollback Strategy

Revert component/showcase CSS, docs/skills, stylelint/tests, record/changelog;
no data or API rollback.

## 33. Risks and Mitigations

- Risk of overly light hierarchy: keep semibold for real headings/titles and
  medium for labels/headers; test visually in showcase.
- Risk of Stylelint false positives: allow token vars, keywords and clamp
  expressions; fix all raw literals.
- Risk of showcase readability regression: keep compact but accessible sizes
  (24/20/18px) and relaxed body line-height.

## 34. Known Limitations

No browser screenshots in this headless session; rendered typography hierarchy
and long localized strings require manual visual review. Stylelint/unit checks
cannot prove aesthetic hierarchy.

## 35. Implementation Deviations

No tokens, component APIs, application pages or business logic changed. Stylelint
now enforces token-only typography declarations and rejects uppercase transforms;
the responsive `clamp()` PageHeader font-size remains allowed because it starts
with `clamp(` and combines typography tokens. Showcase category labels display
the category identifier in sentence case (no uppercase transform). Manual browser
inspection was not performed in this headless session.

## 36. Implementation Progress

- 2026-12-26: Typography audit completed; record created.
- 2026-12-26: Normalized component/showcase typography, added typography roles
  to docs/skills/guide, added Stylelint enforcement and unit test.
- 2026-12-26: `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [NexSignVault typography record](../../../NexSignVault/frontend/docs/implementation-plan/0038-typography-hierarchy.md)
- [Visual identity](./0029-authoritative-visual-identity.md)
- [Design tokens](./0030-design-token-architecture.md)

## 38. Final Outcome

Completed for Nex UI typography. Component and showcase typography now follows
the compact Resend-inspired hierarchy with token-backed sizes/weights/line
heights, sentence-case table/labels, no decorative uppercase, and enforced
token-only typography rules. All Nex UI quality gates passed and no application
pages or business behavior changed.

## 39. Validation Plan

Run focused token/theme and showcase tests,
`pnpm exec vitest run tests/theme-token-validation.test.ts src/showcase`,
`pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`, `pnpm typecheck`, and
`pnpm quality`. Grep component/showcase CSS for raw typography declarations and
`text-transform: uppercase`; confirm Stylelint rejects raw values. Manually
review showcase typography/roles if browser inspection is available, otherwise
record limitation. Update sections 29/30 and changelog with actual results.
