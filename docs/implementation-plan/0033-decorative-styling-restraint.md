---
id: IMP-0033
title: "Decorative styling restraint in shared components"
repository: nex-ui
area: "design-system"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0029", "nexsignvault/frontend:IMP-0040"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0033 — Decorative styling restraint in shared components

## 1. Executive Summary

Audit shared Nex UI component styles for unnecessary decorative treatments and
refine them toward the restrained Resend-inspired language: remove the switch
thumb shadow, reduce non-overlay radii, use a real border instead of an inset
shadow on SearchInput, keep semantic status backgrounds only where meaningful,
and preserve necessary overlay elevation and accessibility states. Update
Storybook documentation, skills, tests, record/changelog; no functionality or
application layouts change.

## 2. Background and Context

Audit findings across shared components:

- No gradients or backdrop filters exist.
- Overlay components (Dialog/Popover/Toast) intentionally use `shadow-md`;
  switch thumb uses `shadow-sm` as decorative depth; SearchInput uses an inset
  box-shadow to draw its border.
- Radii: Dialog/Popover/Toast use `radius-lg`; FileUpload card uses `radius-lg`;
  Popover also anchors menus/listboxes where `radius-md` is the documented
  product radius; FilterChip count is a full pill.
- Badge/Button/input selected states use semantic backgrounds for real status/
  interaction feedback; these are meaningful and remain.
- Storybook/design docs describe radius roles but do not explicitly call out
  decorative restraint (no thumb shadows, overlay-only elevation, no gradients,
  menu/popover radius, flat content cards).

## 3. Problem Statement

A few shared treatments add decorative depth or rounding without hierarchy or
feedback value: switch thumb shadow, oversized radius on anchored popovers,
toasts and upload containers, pill count chip, and a shadow-based search border.
Docs/skills do not make decorative restraint explicit, allowing regression.

## 4. Motivation

Subtle borders, neutral surfaces, restrained radii and minimal elevation make
the component system feel precise rather than generic/AI-styled while preserving
accessible focus, status semantics and overlay clarity.

## 5. Objectives

- Remove switch thumb decorative shadow and use flat border/surface treatment.
- Use `radius-md` for anchored Popover, Toast, and FileUpload containers; keep
  Dialog `radius-lg` and pill badges/chips/avatars where semantically appropriate.
- Replace SearchInput inset box-shadow border with a real token border and
  invalid-border state.
- Reduce FilterChip count pill to `radius-sm` for compact neutral count styling.
- Keep meaningful semantic backgrounds (status badges, destructive, selected,
  active) and overlay elevation (`shadow-md` only on overlays).
- Document decorative restraint in design docs, composition guide, skills and
  AGENTS; add automated decorative standards test.
- Leave all functionality, API props, layouts and business logic unchanged.

## 6. Non-Objectives

- Removing semantic status/selected/feedback colors or interactive states.
- Modifying Dialog shadow/radius, Badge status color semantics, or motion.
- Changing application layouts or NexSignVault pages (beyond vendor refresh).
- Adding dependencies or browser automation.

## 7. Requirements

- No gradients/backdrop filters; no static content card shadows; only overlays
  may use `--nex-shadow-md`.
- Switch thumb has no box-shadow; SearchInput uses border token (normal/invalid)
  instead of inset shadow; focus-within outline remains.
- `.popover`, `.toast`, `.upload` use `--nex-radius-md`; Dialog keeps
  `--nex-radius-lg`; FilterChip count uses `--nex-radius-sm`; badges/chips keep
  pill radius where semantic.
- Semantic status/destructive/selected backgrounds stay unchanged.
- Docs/guide/skills state decorative restraint rules; tests verify no gradients,
  shadow usage limited to overlays, radius/search/switch refinements.
- No raw spacing/radius/typography values; all gates pass.

## 8. Acceptance Criteria

- Shared components show restrained radii/elevation with meaningful semantics
  intact and no functionality/layout change.
- SearchInput border/state visuals remain accessible in light/dark themes.
- Storybook composition guide and docs/skills describe restraint with clear
  acceptable/unacceptable guidance.
- New decorative standards test and full Nex UI quality gates pass.
- Plan/changelog updated; no application page redesign.

## 9. Existing Implementation Analysis

- `file-upload.module.css`: border `--nex-color-border`, radius `--nex-radius-lg`.
- `popover.module.css`: radius `--nex-radius-lg`, shadow-md; used by Popover,
  Select, MultiSelect, DropdownMenu, FilterPopover, CommandSearch.
- `toast.module.css`: radius-lg, shadow-md, semantic border colors.
- `dialog.module.css`: radius-lg, shadow-md (retain).
- `switch.module.css`: thumb box-shadow `--nex-shadow-sm`.
- `search-input.module.css`: root border via inset box-shadow + invalid shadow.
- `filter-chip.module.css`: `.count` radius-full.
- `badge.module.css`: radius-full with semantic status backgrounds (meaningful).
- `composition-guide.tsx/showcase.css` and design docs lack explicit decorative
  restraint section.

## 10. Impact Analysis

Affected files: FileUpload/Popover/Toast/Switch/SearchInput/FilterChip CSS,
showcase composition guide CSS/TSX, design docs, skills/AGENTS, tests,
record/changelog. No props, tokens values, layouts, or app business logic.

## 11. Architecture and Design

- Enforce role radii: content card/controls/menus/anchored popovers/toasts use
  md (8px); dialogs use lg (12px); semantic pills/avatars use full; small count
  boxes use sm. Keep existing radius tokens.
- Elevation: `shadow-md` only on overlays (Dialog/Popover/Toast); content
  surfaces border-only; remove switch thumb shadow; remove inset shadow by using
  real border on SearchInput.
- Keep semantic color roles for real status/interaction; no decorative colored
  surfaces/gradients.
- Document and test these constraints.

## 12. Alternatives Considered

- Removing all shadows including overlays was rejected; overlay elevation is
  functional depth against page content.
- Flattening all pills to small radius was rejected; badge/chip/avatar pills
  express compact label/status semantics.
- Keeping SearchInput inset shadow was rejected; it obscures border ownership and
  is harder to theme consistently.
- Changing app custom panel styles was rejected; they are already border-only
  with overlay shadows.

## 13. Technical Decisions

- FileUpload: border `--nex-color-border-subtle`, radius md.
- Popover/Toast: radius md; Dialog remains lg.
- Switch thumb: remove box-shadow; keep dimensions/transition.
- SearchInput: `border: var(--nex-border-width) solid var(--nex-color-input-border)`;
  invalid uses `border-color: var(--nex-color-danger)`; remove inset box-shadow.
- FilterChip `.count`: radius sm.
- Add decorative restraint guidance and `tests/decorative-standards.test.ts`.

## 14. Implementation Strategy

1. Create record and planned changelog entry; coordinate IMP-0040 vendor refresh.
2. Apply CSS refinements to shared components.
3. Update composition guide, design docs, skills/AGENTS and tests.
4. Run focused tests, stylelint/theme checks, `pnpm quality`; refresh vendor for
   NexSignVault validation; update record/changelog.

## 15. Atomic Commit Plan

One Nex UI decorative-restraint commit covering component CSS, docs/skills,
showcase guide, tests, record/changelog. Runtime Git mutation is prohibited;
leave unstaged and report boundary.

## 16. Detailed Implementation

Removed the decorative `--nex-shadow-sm` from the Switch thumb. Replaced the
SearchInput inset box-shadow border with a real `--nex-color-input-border`
token border and used `border-color: var(--nex-color-danger)` for invalid state
(focus-within outline preserved). Reduced Popover, Toast and FileUpload
containers to `--nex-radius-md` (FileUpload also uses `--nex-color-border-subtle`);
kept Dialog at `--nex-radius-lg`; changed FilterChip count chip to
`--nex-radius-sm`. Kept semantic status/selected/invalid backgrounds and
overlay-only `--nex-shadow-md`. Added a Decorative restraint section to the
composition guide, refined radius/elevation guidance in DESIGN_TOKENS and
VISUAL_IDENTITY, updated accessibility/component skills and AGENTS, and added
`tests/decorative-standards.test.ts`. No functionality, layout, tokens values or
application pages changed.

## 17. Affected Files and Modules

- `src/components/inputs/{file-upload,switch,search-input}.module.css`
- `src/components/overlays/popover.module.css`
- `src/components/feedback/toast.module.css`
- `src/components/data-display/filter-chip.module.css`
- `src/showcase/documentation/composition-guide.tsx`, `showcase.css` if needed
- `docs/design/{VISUAL_IDENTITY,DESIGN_TOKENS,COMPOSITION_PATTERNS}.md`
- skills/AGENTS, tests, record/changelog

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

No runtime complexity change; removes one shadow and one inset shadow.

## 23. Accessibility Considerations

Preserves focus ring/outline, invalid borders, status backgrounds, target sizes,
reduced motion and contrast. SearchInput focus-within outline and aria-invalid
styling remain visible in both themes.

## 24. Internationalization Considerations

No copy changes; showcase guidance remains English docs copy.

## 25. Theme and UI/UX Considerations

All refined treatments use semantic tokens in light/dark/system themes. Overlay
depth remains for functional layering; content surfaces are neutral/border-only;
radii match the visual identity roles.

## 26. Error Handling

No error paths changed.

## 27. Edge Cases

- Popover menus/listboxes inherit md radius; content layout/padding unchanged.
- Toast shadow remains functional; border semantic variants unchanged.
- SearchInput border inside box-sizing layer preserves 44px minimum height.
- Switch thumb flat treatment retains focus ring/checked translation.
- FileUpload border/radius change does not alter file row actions/states.
- No functional/ARIA changes.

## 28. Unit Testing Strategy

Add source-level decorative standards test verifying no gradients/backdrop,
shadow use restricted to overlays, switch thumb no shadow, SearchInput border
instead of inset shadow, and documented radius roles. Run component tests,
stylelint/theme checks and full quality gates.

## 29. Actual Unit Test Results

`pnpm exec vitest run tests/decorative-standards.test.ts` passed 2 tests. Full
Nex UI unit suite passed during `pnpm quality` with coverage thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end: governance/design/component docs, ESLint,
TypeScript, Stylelint (token-only spacing/radius/typography), theme tokens,
dependency-cruiser, coverage, Prettier, build, package verification (56 files,
95,502 compressed bytes) and isolated consumer verification.

## 31. Migration and Compatibility

No API/behavior change; visual radii/borders/shadow refinements are compatible
and inherited by consumers after vendor refresh (IMP-0040).

## 32. Rollback Strategy

Revert component CSS/docs/skills/tests/record/changelog and restore previous
vendor artifact if needed.

## 33. Risks and Mitigations

- Risk of making overlays visually flat: keep overlay shadow-md; only remove
  non-overlay/decorative shadow.
- Risk of SearchInput border changing layout: box-sizing border-box keeps outer
  geometry; verify tests/visual if available.
- Risk of reducing radius harmony: keep role-based radii documented and tested.

## 34. Known Limitations

No browser screenshots in this headless session; rendered border/radius/shadow
treatment requires manual visual review. jsdom cannot verify geometry.

## 35. Implementation Deviations

No component APIs, tokens values, layouts, or application pages changed. Overlay
elevation and semantic status colors were intentionally preserved. No browser
screenshots were produced in this headless session.

## 36. Implementation Progress

- 2026-12-26: Decorative styling audit completed; record created.
- 2026-12-26: Refined Switch/SearchInput/Popover/Toast/FileUpload/FilterChip
  styling, updated docs/guide/skills and added decorative-standards test.
- 2026-12-26: `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [NexSignVault vendor/decorative record](../../../NexSignVault/frontend/docs/implementation-plan/0040-vendor-decorative-adoption.md)
- [Visual identity](./0029-authoritative-visual-identity.md)
- [Token architecture](./0030-design-token-architecture.md)

## 38. Final Outcome

Completed. Shared components now use restrained radii, real token borders and
overlay-only elevation while retaining semantic status colors and accessible
focus/invalid states. Overlay elevation and functionality are unchanged; all Nex
UI quality gates passed.

## 39. Validation Plan

Run focused component tests and new decorative-standards test, `pnpm lint:styles`,
`pnpm check:theme`, `pnpm docs:check`, `pnpm typecheck`, and `pnpm quality`.
Grep component CSS for gradients/backdrop/shadow usage and verify overlay-only
shadows, SearchInput border, switch flat thumb, and radius roles. Manually review
showcase light/dark if browser inspection is available; else record limitation.
Update sections 29/30 and changelog with actual results.
