---
id: IMP-0036
title: "Component internal padding and spacing contract"
repository: nex-ui
area: "design-system"
type: "refactor"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  [
    "IMP-0031",
    "IMP-0032",
    "IMP-0033",
    "IMP-0034",
    "nexsignvault/frontend:IMP-0044",
  ]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0036 — Component internal padding and spacing contract

## 1. Executive Summary

Audit and correct insufficient or inconsistent internal padding in Nex UI's
shared component defaults, using https://resend.com/ as the restrained visual
reference. Fix DropdownMenu item vertical padding for wrapped/long labels,
align CommandSearch group headings with option content padding, and give
MultiSelect popover content appropriate internal padding around its checkbox
options. Add objective padding contract tests, update Storybook examples with
long content and different sizes, and require proactive padding/spacing audit
in the accessibility-visual-quality skill. No component APIs, behavior or
unrelated functionality change.

## 2. Background and Context

Nex UI owns shared component defaults and semantic spacing tokens. An audit of
component CSS found:

- `dropdown-menu.module.css` `.item` uses `padding: 0 var(--nex-space-3)` with
  `min-height` and wrapping `itemLabel`, so multi-line labels have no vertical
  padding from the item boundary.
- `command-search.module.css` `.groupHeading` uses inline padding
  `var(--nex-space-2)`, while `.option` uses `var(--nex-space-3)` inside the
  same `.listbox` padding, misaligning group headings by 4px from option text.
- `multi-select.module.css` `.popover` uses `padding: var(--nex-space-1)`
  (4px) while its `CheckboxGroup` options have no own padding, leaving labels
  too close to the popover boundary compared with Select's
  popover-plus-option padding (4px + 12px).
- Other component padding uses documented tokens; raw spacing values are
  already rejected by Stylelint.
- Storybook examples demonstrate some long content but do not consistently
  cover long labels and component sizes for the affected overspray surfaces.

## 3. Problem Statement

Shared component defaults can place text, icons or actions too close to
component boundaries when wrapping or long content is introduced. Defaults
must provide intentional token-based internal padding for every content state,
independent of consumer overrides.

## 4. Motivation

Consistent component padding is the foundation of the restrained Resend-inspired
visual identity: clear separation between content and boundaries, stable
alignment across states and sizes, graceful long-text handling, and no
consumer workarounds.

## 5. Objectives

- Give DropdownMenu items token-based vertical and horizontal padding so
  wrapped labels keep boundary separation.
- Align CommandSearch group headings with command option content padding.
- Give MultiSelect popover checkbox content appropriate internal padding
  matching Select-style popover spacing.
- Ensure affected components retain stable dimensions, focus/hover states and
  both themes with Long text.
- Add source-level padding contract tests to the existing standards test suite.
- Update Storybook stories/docs to demonstrate correct spacing with long
  content and different component sizes.
- Update accessibility-visual-quality skill to require proactive padding and
  spacing defect detection during visual review.
- Preserve existing public APIs, behaviors, accessibility, and unrelated code.

## 6. Non-Objectives

- Changing tokens, themes, component APIs or behaviors.
- Changing NexSignVault application code (tracked in IMP-0044).
- Adding browser/E2E or visual-regression tooling.
- Enforcing subjective aesthetic quality automatically; tests assert objective
  padding declarations/contracts only.

## 7. Requirements

- DropdownMenu `.item` uses `padding: var(--nex-space-2) var(--nex-space-3)`
  (or equivalent token combination) while preserving min-height and focus
  geometry.
- CommandSearch `.groupHeading` uses inline `var(--nex-space-3)` to match
  `.option` content padding inside `.listbox`.
- MultiSelect `.popover` uses token-based internal padding (e.g.,
  `var(--nex-space-3)`) so checkbox labels do not sit 4px from the boundary;
  `.status` padding remains coherent without double horizontal spacing.
- All changes use semantic spacing tokens; no raw spacing values; no component
  API changes.
- New `tests/padding-standards.test.ts` verifies these shared padding contracts
  and fails on regression.
- Storybook examples show long labels and multiple component sizes for the
  affected components (and any other changed Storybook example).
- Skill update requires agents to proactively identify and correct internal
  padding/spacing defects during visual reviews without waiting for user
  reports.

## 8. Acceptance Criteria

- Affected shared components have intentional token-based padding with long
  text and wrapped content; visuals remain stable in light/dark themes.
- Padding contract tests pass; existing component/showcase tests pass;
  Stylelint/theme/docs/quality gates pass.
- Storybook examples visibly demonstrate long content and size variation.
- Skill contains proactive spacing-review instruction and stays within
  200 lines.
- Plan/changelog updated with actual results and any unavailable visual checks
  reported explicitly.

## 9. Existing Implementation Analysis

- `src/components/overlays/dropdown-menu.module.css`: `.item` has
  `min-height: var(--nex-interactive-target-min-size)`,
  `padding: 0 var(--nex-space-3)`, `.itemLabel` has `overflow-wrap: anywhere`.
- `src/components/overlays/command-search.module.css`: `.listbox` padding
  space-2; `.option` padding space-2 space-3; `.groupHeading` padding space-2
  space-2.
- `src/components/inputs/multi-select.module.css`: `.popover` padding space-1;
  `.dialogContent` contains CheckboxGroup without additional padding;
  `.status` padding space-3.
- `src/components/data-display/select.module.css`: `.listboxPopover` padding
  space-1; `.option` padding space-2 space-3.
- Existing standard tests cover density, decorative, typography and file
  upload source contracts. `pnpm quality` runs Stylelint, theme checks,
  governance, coverage, build and consumer verification.

## 10. Impact Analysis

Affected: dropdown/command-search/multi-select CSS modules, Storybook stories
and affected documentation entries, new tests/padding-standards.test.ts,
accessibility-visual-quality skill, record and changelog. No package export or
behavior changes.

## 11. Architecture and Design

- Keep padding ownership inside shared CSS modules using existing spacing
  tokens.
- Use consistent content padding: selectable item rows use vertical space-2 and
  horizontal space-3; grouped headings align to item text inset; popovers with
  unpadded option groups own their content padding.
- Verify long labels wrap/truncate without altering minimum heights or state
  geometry.

## 12. Alternatives Considered

- Consumer-level padding overrides were rejected; defaults must be correct.
- New density/spacing tokens were rejected; existing tokens cover the values.
- Browser visual regression tests were rejected by unit-only policy; source
  contract tests and Storybook examples provide objective coverage.

## 13. Technical Decisions

- DropdownMenu item padding becomes `var(--nex-space-2) var(--nex-space-3)`.
- CommandSearch group heading inline padding becomes `var(--nex-space-3)`.
- MultiSelect popover padding becomes `var(--nex-space-3)`; status keeps
  vertical padding token with no double horizontal addition if needed.
- Add `tests/padding-standards.test.ts` assertions for the above contracts.

## 14. Implementation Strategy

1. Create and validate this record and planned changelog entry; coordinate NSV
   IMP-0044; validate records.
2. Apply shared CSS padding corrections.
3. Update Storybook stories/docs for long content and sizes.
4. Add padding contract tests; update skill proactive spacing-review rules.
5. Run focused tests, Stylelint, theme/docs checks, Prettier, `pnpm quality`;
   update record/changelog with actual results and visual limitations.

## 15. Atomic Commit Plan

One Nex UI commit covering component CSS, Storybook examples/docs, tests, skill,
record and changelog. Runtime Git mutation is prohibited; leave changes
unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/components/overlays/dropdown-menu.module.css`
- `src/components/overlays/command-search.module.css`
- `src/components/inputs/multi-select.module.css`
- `src/showcase/stories.tsx`, affected showcase documentation entries
- `tests/padding-standards.test.ts`
- `.github/skills/accessibility-visual-quality/SKILL.md`
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

None.

## 23. Accessibility Considerations

Preserves native controls, focus outlines, accessible labels, target heights
and keyboard behavior; improves separation between content and boundaries.

## 24. Internationalization Considerations

Long localized labels are the primary reason for wrapping; padding changes
support longer copy without overflow.

## 25. Theme and UI/UX Considerations

Token spacing preserves light/dark theme parity and compact density; hover,
focus, selected and disabled states keep stable dimensions.

## 26. Error Handling

No error paths changed.

## 27. Edge Cases

- Wrapped dropdown labels keep vertical padding and min-height.
- Long command group headings remain aligned with option text.
- MultiSelect empty/status/loading states retain internal padding.
- Narrow containers and long localized strings do not collapse padding.
- Component sizes show consistent padding in Storybook.

## 28. Unit Testing Strategy

Add `tests/padding-standards.test.ts` source-level assertions for the shared
padding contract; run existing component tests (dropdown, command search,
multi-select, showcase) and quality gates.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No API migration; shared defaults gain more intentional padding for long
content. Consumers inherit automatically after vendor refresh (IMP-0044).

## 32. Rollback Strategy

Revert CSS, stories/docs, tests, skill, record and changelog; no data/API
migration.

## 33. Risks and Mitigations

- Risk of changing height/overflow: preserve min-height/line-height tokens and
  verify existing component tests; use token padding only.
- Risk of double padding in MultiSelect: adjust status padding to avoid
  excessive inset; inspect stories and source tests.
- Risk of Storybook example mismatch: update docs/test fixtures together.

## 34. Known Limitations

No browser screenshots in this headless session; rendered spacing across
themes/sizes requires visual inspection. Source tests verify declarations, not
rendered geometry.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Padding audit completed; record created; implementation not
  started.

## 37. Related Resources

- [NexSignVault padding record](../../../NexSignVault/frontend/docs/implementation-plan/0044-component-padding-consistency.md)
- [Visual identity](../design/VISUAL_IDENTITY.md)
- [Composition patterns](../design/COMPOSITION_PATTERNS.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run focused tests:
`pnpm exec vitest run tests/padding-standards.test.ts src/components/overlays src/components/inputs/multi-select.test.tsx src/showcase/showcase.test.tsx`.
Run `pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`, touched-file
Prettier, and `pnpm quality`. Confirm padding declarations use tokens and
Storybook examples include long content and multiple sizes. Manually inspect
the affected Storybook stories in light/dark themes and narrow widths if
browser inspection is available; otherwise record
`Visual gate: NOT VERIFIED — browser inspection unavailable` and list
uninspected states. Update sections 29/30 and changelog with actual results.
