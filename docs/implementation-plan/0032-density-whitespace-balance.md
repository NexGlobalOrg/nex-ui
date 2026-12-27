---
id: IMP-0032
title: "Balanced density and whitespace in shared defaults and showcase"
repository: nex-ui
area: "design-system"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations:
  ["IMP-0029", "IMP-0030", "nexsignvault/frontend:IMP-0039"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0032 — Balanced density and whitespace in shared defaults and showcase

## 1. Executive Summary

Audit Nex UI shared component defaults and the Storybook/showcase shell against
the approved Resend-inspired compact density. Reduce unnecessary empty space in
the shared FileDropzone and EmptyState defaults, tighten documentation-shell
rhythm, document density/whitespace standards with concrete measures, and update
the composition guide, skills, and validation. No application pages or business
logic are changed.

## 2. Background and Context

Nex UI owns spacing tokens and shared defaults. Prior records introduced compact
typography and token architecture; the shared FileDropzone remains 6.5rem minimum
with 16px padding, EmptyState uses 32px padding, and the showcase shell uses
40px separation between major documentation regions, 24px gaps and 20px card
padding, producing avoidable empty vertical space in documentation. Application
density is coordinated separately in NexSignVault IMP-0039.

## 3. Problem Statement

Shared defaults and the Storybook shell leave excessive empty areas in compact
contexts: FileDropzone uses more vertical padding/height than its content needs;
EmptyState is over-padded; showcase sections/cards have larger gaps/margins than
the approved dense documentation rhythm requires. Density standards are described
qualitatively rather than as measurable ranges.

## 4. Motivation

A compact, balanced interface uses space to show relationships, not to fill
screens. Smaller shared defaults and clear measurable density rules prevent
oversized empty containers and inconsistent vertical rhythm across consumers and
documentation.

## 5. Objectives

- Reduce FileDropzone default minimum height/padding while preserving label,
  description and 44px target semantics.
- Reduce EmptyState default padding while keeping readable vertical rhythm.
- Tighten showcase header/category/docs/card/section/example gaps using existing
  spacing tokens.
- Document measurable density/whitespace standards (section gaps, toolbar/dense
  rows, card padding, empty-state padding, intentional whitespace constraints)
  in design docs and the composition guide.
- Update relevant skills/AGENTS and tests; no component APIs/tokens values or
  application pages change.

## 6. Non-Objectives

- Modifying NexSignVault pages or business functionality (coordinated in IMP-0039).
- Changing spacing scale token values, component APIs, colors, or typography.
- Redesigning component structures or adding new components.
- Introducing browser automation or screenshots in this headless session.

## 7. Requirements

- FileDropzone default uses `min-height: 5.5rem`, `padding: var(--nex-space-3)`,
  `gap: var(--nex-space-1)`; retains accessible label/focus/drag behavior.
- EmptyState default padding uses `var(--nex-space-6)` (24px) instead of 32px.
- Showcase header margin-bottom/category margin-top use `--nex-space-6` (24px),
  docs gap `--nex-space-4` (16px), doc padding `--nex-space-4`, doc section
  margin-top/gap use `--nex-space-4`/`--nex-space-3` as appropriate; tokens only.
- Density guidance adds measurable: section/page grid gaps 16–24px; dense
  toolbar padding-block 8px; table rows 44–52px; card/panel padding 16–20px;
  empty state padding 24px; no arbitrary vertical spacing or oversized
  dropzones/empty regions; positive whitespace must signal grouping/relationships.
- Composition guide includes density/whitespace guidance; skills/AGENTS reference
  measurable density limits.
- No raw spacing/radius values; Stylelint/token checks pass.

## 8. Acceptance Criteria

- Shared FileDropzone/EmptyState defaults are compact and preserve semantics.
- Showcase documentation section/card spacing is visibly tighter using tokens
  with a clear hierarchy.
- Design docs/composition guide/skills contain measurable density/whitespace
  rules; tests validate component defaults/structure and docs checks.
- `pnpm quality` passes; no app/business changes; limitations recorded.

## 9. Existing Implementation Analysis

- `src/components/inputs/file-dropzone.module.css`: min-height 6.5rem, padding
  `--nex-space-4`, gap `--nex-space-1`, radius md.
- `src/components/feedback/empty-state.module.css`: padding `--nex-space-8`,
  gap `--nex-space-3`, max-width 34rem.
- `src/showcase/showcase.css`: header margin-bottom `--nex-space-10`, category
  margin-top `--nex-space-10`, docs gap `--nex-space-6`, doc padding
  `--nex-space-5`, section margin-top `--nex-space-5`, examples gap
  `--nex-space-5`, preview padding `--nex-space-4`, composition padding
  `--nex-space-5`.
- `docs/design/DESIGN_TOKENS.md`, `VISUAL_IDENTITY.md`,
  `COMPOSITION_PATTERNS.md` describe spacing scale but density ranges are not
  explicit.
- Existing token/theme/Stylelint gates enforce token values and no raw spacing.

## 10. Impact Analysis

Affected files: FileDropzone/EmptyState CSS, `src/showcase/showcase.css`,
`src/showcase/documentation/composition-guide.tsx`, design docs, skills/AGENTS,
tests, record/changelog. No application pages or component APIs.

## 11. Architecture and Design

- Shared defaults use existing compact spacing tokens rather than new tokens.
- Showcase uses smaller token-based margins/gaps to reduce empty space while
  preserving heading hierarchy.
- Density standards are documented as measurable ranges in DESIGN_TOKENS and
  VISUAL_IDENTITY/COMPOSITION_PATTERNS and demonstrated in composition guide.
- Component behavior/tests remain unchanged; only CSS geometry improves.

## 12. Alternatives Considered

- Adding new density tokens was rejected; existing spacing scale covers the
  compact values.
- Reducing all component spacing globally was rejected; density is role-specific
  (compact upload/empty state/docs shell, not dialogs/touch targets).
- Leaving defaults to consumer overrides was rejected because shared component
  defaults should be balanced; consumer overrides caused duplicated padding.

## 13. Technical Decisions

- FileDropzone: min-height 5.5rem, padding space-3, gap space-1.
- EmptyState: padding space-6.
- Showcase hierarchy: header bottom/category top 24px; docs gap 16px; doc card
  padding 16px; inner section spacing 16px; examples gap 16px; preview padding
  12px; composition gap 12/16px as appropriate.
- Density standards: page/collection gap 16–24px; toolbar block padding 8px;
  dense table/list rows 44–52px; card/panel padding 16–20px; modal padding
  20px; empty-state padding 20–24px; upload dropzone compact 88–104px.

## 14. Implementation Strategy

1. Create record and planned changelog entry; coordinate IMP-0039.
2. Update FileDropzone/EmptyState defaults and showcase CSS/guide.
3. Document density ranges in design docs and skills/AGENTS.
4. Add/adjust focused tests; run `lint:styles`, `check:theme`, `pnpm quality`.
5. Update record/changelog with actual results.

## 15. Atomic Commit Plan

One Nex UI density commit covering defaults, showcase, docs/skills, tests,
record/changelog. Runtime Git mutation is prohibited; leave unstaged and report.

## 16. Detailed Implementation

Reduced shared FileDropzone to 5.5rem minimum height and space-3 padding while
keeping its 44px label target and drag/focus semantics. Reduced shared
EmptyState padding to space-6 (24px). Tightened showcase documentation rhythm:
24px header/category separation, 16px docs gap, 16px doc card padding, 16px
section/example spacing, 12px preview padding, and compact composition
container spacing—all token-based. Added density/whitespace guidance to
DESIGN_TOKENS, VISUAL_IDENTITY, COMPOSITION_PATTERNS, the showcase composition
guide, accessibility/component skills and AGENTS. Added
`tests/density-standards.test.ts`. No component APIs or application pages were
changed.

## 17. Affected Files and Modules

- `src/components/inputs/file-dropzone.module.css`
- `src/components/feedback/empty-state.module.css`
- `src/showcase/showcase.css`,
  `src/showcase/documentation/composition-guide.tsx`
- `docs/design/DESIGN_TOKENS.md`, `VISUAL_IDENTITY.md`,
  `COMPOSITION_PATTERNS.md`
- `.github/skills/accessibility-visual-quality/SKILL.md`,
  `component-development/SKILL.md`, `AGENTS.md`
- tests, record/changelog

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

No runtime complexity change; CSS geometry and docs only.

## 23. Accessibility Considerations

Preserves 44px interactive targets, focus, labels, drag/drop semantics, and
contrast. Compact empty state keeps readable hierarchy; reduced spacing does not
shrink control targets.

## 24. Internationalization Considerations

No copy change; long localized text wraps within existing min-width-safe
containers. Showcase density guidance remains English documentation copy.

## 25. Theme and UI/UX Considerations

Spacing uses tokens in light/dark/system themes. Reduced gaps increase useful
density while preserving section grouping, whitespace relationships, and clear
hierarchy.

## 26. Error Handling

No error paths changed.

## 27. Edge Cases

- FileDropzone content (44px label + description + padding) must fit the compact
  minimum height without clipping.
- EmptyState with long copy still wraps and centers with reduced padding.
- Showcase narrow layout keeps responsive width and spacing without overflow.
- No raw spacing/radius values; token checker/stylelint remain clean.
- Existing component behavior tests continue to pass.

## 28. Unit Testing Strategy

Add/adjust focused tests/source assertions for compact FileDropzone/EmptyState
tokens and showcase density tokens (or verify via existing component tests and
Stylelint/token checks). Run full Nex UI unit suite and quality gates.

## 29. Actual Unit Test Results

`pnpm exec vitest run tests/density-standards.test.ts` passed 2 tests. Full Nex UI
unit suite passed during `pnpm quality` with coverage thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end: governance/design/component docs, ESLint,
TypeScript, Stylelint (token-only spacing/radius/typography), theme tokens,
dependency-cruiser, coverage, Prettier, build, package verification (56 files,
95,524 compressed bytes), and isolated consumer verification.

## 31. Migration and Compatibility

No API changes; shared defaults become slightly more compact for all consumers.
Consumers needing larger surfaces can override spacing with tokens; NexSignVault
coordinated in IMP-0039.

## 32. Rollback Strategy

Revert CSS/docs/skills/tests/record/changelog; no data/API rollback.

## 33. Risks and Mitigations

- Risk of crowded FileDropzone/empty state: preserve internal gaps, target sizes,
  and validate copy fit; compact only padding/min-height.
- Risk of showcase hierarchy weakening: keep 24px between major sections and 16px
  inside cards/toolbar groups.
- Risk of stylelint/token violations: use existing tokens only.

## 34. Known Limitations

No browser screenshots in this headless session; rendered density requires manual
review. Unit/jsdom cannot prove whitespace aesthetics; report honestly.

## 35. Implementation Deviations

No application pages, component APIs, spacing token values, colors, or business
logic changed. Shared FileDropzone/EmptyState defaults became compact for all
consumers; application density is coordinated in IMP-0039. No browser screenshots
were produced in this headless session.

## 36. Implementation Progress

- 2026-12-26: Density audit completed; record created.
- 2026-12-26: Compacted shared defaults, showcase spacing, density docs/skills
  and added density standards test.
- 2026-12-26: `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [NexSignVault density record](../../../NexSignVault/frontend/docs/implementation-plan/0039-density-whitespace-balance.md)
- [Visual identity](./0029-authoritative-visual-identity.md)
- [Typography record](./0031-typography-hierarchy-alignment.md)

## 38. Final Outcome

Completed. Shared FileDropzone/EmptyState defaults and the showcase shell use
compact, token-based spacing with documented measurable density ranges and
clear parent/child whitespace relationships. All Nex UI quality gates passed;
no application pages or business behavior changed.

## 39. Validation Plan

Run focused component/showcase tests and `tests/theme-token-validation.test.ts`,
`pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`, `pnpm typecheck`, and
`pnpm quality`. Confirm FileDropzone/EmptyState/showcase use compact token values
and no raw spacing/radius values remain. Manually review showcase density and
component spacing if browser inspection is available; otherwise record the
limitation. Update sections 29/30 and changelog with actual results.
