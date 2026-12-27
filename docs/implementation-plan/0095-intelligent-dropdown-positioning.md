---
id: IMP-0095
title: "Intelligent dropdown positioning and viewport collision prevention"
repository: nex-ui
area: "overlay-positioning"
type: "fix"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0095 — Intelligent dropdown positioning and viewport collision prevention

## 1. Executive Summary

Correct shared dropdown positioning so Select, MultiSelect, AsyncSelect, CommandSearch, FilterPopover, DropdownMenu, and other anchored overlays compute available viewport space, flip appropriately, constrain width and height to the available area, keep content scrollable with focus rings visible, update on scroll/resize/visual-viewport changes, and preserve existing themes, motion, portal layering, and accessibility.

## 2. Background and Context

All anchored overlays use the shared `FloatingLayer` adapter built on Floating UI with offset, flip/autoPlacement, shift, size, portal, focus, and theme/motion mirroring. Select, MultiSelect, AsyncSelect, CommandSearch, FilterPopover, and DropdownMenu compose the public `Popover` wrapper. Recent behavior opens upward correctly, but inner option regions can exceed the dynamic height because `size` runs after `shift`, several surfaces use static max-height tokens, and visual viewport changes are not observed.

## 3. Problem Statement

Dropdowns may clip options or actions, allow long labels or content to expand beyond the trigger/viewport, and not recalculate height when the viewport shrinks (including mobile virtual keyboards). Scrollable regions and focus rings are inconsistent across equivalent dropdown surfaces.

## 4. Motivation

Options and actions must remain reachable and visible at every viewport and overlay context without product-specific workarounds, while preserving reusable components, design tokens, keyboard behavior, and quality gates.

## 5. Objectives

Use the existing Floating UI adapter as the single positioning implementation; compute available space above/below; prefer bottom when sufficient and flip upward when more appropriate; constrain height/width with consistent collision padding and trigger offset; keep search visible and options independently scrollable; preserve padding, truncation/wrapping, focus rings, and themes; recalculate on scroll, resize, content/loading changes, and visual viewport changes; apply consistently to equivalent dropdown components; update positioning/responsive skills and tests.

## 6. Non-Objectives

Do not add a new positioning library or duplicate middleware, do not change public component props or package exports, do not introduce E2E/browser automation, do not weaken quality gates, and do not add NexSignVault-specific workarounds.

## 7. Requirements

Reuse offset, flip, shift, size, and automatic update middleware from the Floating UI adapter. Constrain width to trigger width by default and to available viewport when needed; truncate or wrap long labels without expanding the dropdown. Maintain consistent internal padding and focus-ring room. Keep search/loading/empty states in the same bounded layout and scroll options independently with overscroll containment. Preserve keyboard, active-descendant, accessibility, portal layering, theme, motion, and stable trigger dimensions. Add unit tests for downward/upward/both-insufficient placement, viewport boundaries, dynamic max height, long labels, scrollable lists, resize behavior, and positioning configuration. Update positioning/responsive skills.

## 8. Acceptance Criteria

Shared adapter computes side-based available height with flip before size and shift after size, sets dynamic max dimensions and available-space CSS variables, and updates on scroll/resize/content/visual viewport changes. Dropdown components restrict flip fallbacks to vertical sides while retaining shift for horizontal overflow, use bounded flex/scroll layouts, preserve padding and focus rings, and truncate/wrap long labels. All focused positioning tests and canonical `pnpm quality` pass.

## 9. Existing Implementation Analysis

`src/adapters/floating-ui-adapter.tsx` uses `useFloating` with offset, flip/autoPlacement, shift, size, and autoUpdate animationFrame. `shift` currently precedes `size`, causing size to see maximum clipping height rather than side space. `Popover` defaults collisionPadding 8 and sideOffset 8; Select/MultiSelect/AsyncSelect set sideOffset 4 and matchAnchorWidth; CommandSearch sets width token and sideOffset 8; FilterPopover uses static max-height tokens. Select relies on outer popover overflow auto; MultiSelect and AsyncSelect have inner scroll regions with static max heights; CommandSearch has flex results; DropdownMenu scrolls the popover surface.

## 10. Impact Analysis

Affected: shared Floating UI adapter, Popover configuration (no API change), Select, MultiSelect, AsyncSelect, CommandSearch, FilterPopover, DropdownMenu CSS behavior, positioning/responsive tests and docs/skills. No public API or package export changes; generated component reference remains valid.

## 11. Architecture and Design

Keep one adapter. Middleware order: offset, placement strategy (flip/autoPlacement), size, shift. Size applies dynamic max-height/max-width from side available space and exposes `--nex-floating-available-height`/`--nex-floating-available-width`. AutoUpdate combines Floating UI updates with visualViewport resize/scroll listeners. Each dropdown uses a flex-column outer surface constrained by adapter max-height with a min-height:0 scroll region; long labels truncate or wrap; padding preserves focus rings. Dropdown components pass vertical fallback sides so horizontal constraints shift instead of flipping sideways.

## 12. Alternatives Considered

Duplicated positioning per component or product-level CSS multipliers was rejected. Hash/mobile modal fallback was rejected because overlays already portal and position fixed. Relying solely on static max-height tokens was rejected because it does not adapt to available viewport space or visual viewport changes.

## 13. Technical Decisions

Use Floating UI middleware options as source of truth. Keep collisionPadding 8 and existing trigger offsets. Prefer min(available px, design caps) for max height/width. Use flex shrink for inner scroll surfaces instead of hardcoded JS pixel overrides. Add visualViewport listeners where supported. Keep DropdownMenu generic fallback API semantics unless component side configuration restricts it.

## 14. Implementation Strategy

Create/validate record and changelog; update adapter middleware order, styles, and viewport updates; update component fallback sides and CSS scroll/flex/truncation; add focused unit tests covering required cases; update skills/docs; run focused lint/tests/typecheck/build and full `pnpm quality`; record evidence.

## 15. Atomic Commit Plan

1. Shared adapter positioning/size/visual viewport correction with tests. 2) Dropdown component scroll/focus/label CSS and fallback configuration with tests. 3) Skills/docs/plan/changelog updates. Runtime prohibits Git mutation; provide manual commands.

## 16. Detailed Implementation

Adapter: move shift after size; set maxHeight/maxWidth and available CSS vars; add visualViewport listeners. Components: add fallbackSides vertical; flex/overflow layout; focus padding; long-label wrap/truncation; retain tokens and themes. Tests: popover/select/multi/async/command/positioning coverage. Docs: skills and responsive/positioning guidance.

## 17. Affected Files and Modules

`src/adapters/floating-ui-adapter.tsx`; `src/components/inputs/select.component.tsx`, `.module.css`; `src/components/inputs/multi-select.component.tsx`, `.module.css`; `src/components/inputs/async-select.component.tsx`, `.module.css`; `src/components/inputs/checkbox.module.css`; `src/components/overlays/command-search.component.tsx`, `.module.css`; `src/components/overlays/filter-popover.component.tsx`, `.module.css`; `src/components/overlays/popover.module.css`; relevant tests; skills/docs; plan/changelog.

## 18. Public API and Contract Changes

No public props, exports, or generated component reference changes. Behavioral positioning/CSS contract only.

## 19. Dependencies

Existing `@floating-ui/react`/`dom` only; no new dependency or version change.

## 20. Data and State Changes

None.

## 21. Security Considerations

No new external input surfaces or credentials; portal and focus behavior unchanged.

## 22. Performance Considerations

Resize/scroll updates use existing autoUpdate; added listeners are passive event callbacks cleaned up on unmount. No layout loops beyond Floating UI's existing ResizeObserver handling.

## 23. Accessibility Considerations

Keyboard/active-descendant/focus restoration and semantic roles remain; focus rings are not clipped; search remains visible; scroll regions remain reachable by keyboard and screen readers.

## 24. Internationalization Considerations

No copy changes; existing localized labels remain.

## 25. Theme and UI/UX Considerations

Preserve semantic tokens, light/dark themes, stable trigger dimensions, consistent padding, and existing direction-aware enter/exit animations.

## 26. Error Handling

Missing ResizeObserver/visualViewport fall back safely; zero available space clamps to 0; failed positioning updates leave the surface hidden until positioned.

## 27. Edge Cases

Both directions insufficient, viewport edges/corners, horizontal overflow with long labels, option/loading content size changes, scrollable ancestor changes, dialogs/drawers/fixed/sticky containers, mobile visual viewport keyboard resize, and zero-size anchors.

## 28. Unit Testing Strategy

Unit-only jsdom tests for Popover/FloatingLayer placement, side-based dynamic max height/width, shift at edges, both-sides insufficient, resize updates, visualViewport listener update/cleanup, and Select/MultiSelect/AsyncSelect/CommandSearch configuration, bounded scroll CSS, and long-label behavior. No E2E or browser suites.

## 29. Actual Unit Test Results

Pending implementation; record exact commands and results after execution.

## 30. Quality Gate Results

Pending implementation; record focused lint, typecheck, tests, showcase build, production build, manual mobile/desktop visual checks, and full `pnpm quality`.

## 31. Migration and Compatibility

Existing component APIs and routes are unchanged; public Popover behavior remains compatible. No consumer migration required.

## 32. Rollback Strategy

Revert shared adapter and component CSS/configuration together; no data migration. Existing tests/documentation remain compatible.

## 33. Risks and Mitigations

Risk: middleware reorder changes autoPlacement choice — covered by existing tests and new side-based tests. Risk: CSS flex scroll changes cause clipping — covered by focus padding and scroll-region tests plus manual viewport checks. Risk: visualViewport absent — guarded safely.

## 34. Known Limitations

Static unit tests cannot prove rendered scrollbar geometry; manual desktop/mobile verification is required. Browser automation remains prohibited by repository policy.

## 35. Implementation Deviations

None yet; record deviations during implementation.

## 36. Implementation Progress

2026-12-27: Audited FloatingLayer, Popover, and all dropdown surfaces; created plan and changelog entry before edits.

## 37. Related Resources

`src/adapters/floating-ui-adapter.tsx`, `src/components/overlays/popover.component.tsx`, `docs/design/RESPONSIVE_COMPONENTS.md`, `.github/skills/accessibility-visual-quality/SKILL.md`, `.github/skills/component-development/SKILL.md`, `docs/engineering/QUALITY_GATES.md`.

## 38. Final Outcome

In progress. Do not mark complete until tests, manual desktop/mobile visual verification, and full `pnpm quality` pass.

## 39. Validation Plan

Before implementation validate record/changelog with `pnpm implementation:validate`. After implementation run focused tests for positioning and dropdown components, `pnpm lint`, `pnpm typecheck`, `pnpm build:showcase`, `pnpm build`, and full `pnpm quality`; perform manual visual checks at representative desktop and mobile viewports in light and dark themes, including upward/downward placement, long labels, scrollable lists, dialogs/drawers/scroll containers, focus rings, and viewport resize. Record actual commands/outcomes in sections 29-30 and update changelog; no gate weakening.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [ ] 3. Implement the changes.
- [ ] 4. Add or update relevant unit tests.
- [ ] 5. Execute applicable skills.
- [ ] 6. Execute relevant standard and custom lint validations.
- [ ] 7. Execute affected unit tests.
- [ ] 8. Execute applicable type checking.
- [ ] 9. Execute applicable build and architecture validations.
- [ ] 10. Correct all introduced or affected violations.
- [ ] 11. Record actual validation results.
- [ ] 12. Create atomic Conventional Commits.
