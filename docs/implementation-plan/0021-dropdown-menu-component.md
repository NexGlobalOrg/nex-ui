---
id: IMP-0021
title: "Dropdown menu component"
repository: nex-ui
area: "overlays"
type: "feature"
status: PLANNED
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0027", "nex-ui:IMP-0020"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0021 — Dropdown menu component

## 1. Executive Summary

Add a public Nex UI `DropdownMenu` component for contextual entity actions. It
composes the existing Popover overlay with an icon-only three-dot trigger, a
role-based menu with keyboard navigation, localized labels, optional per-item
icons, destructive-action separation, collision-aware placement, focus
restoration, and token-based light/dark/system theming.

## 2. Background and Context

Nex UI currently provides `Popover`, `FilterPopover`, `CommandSearch`, `Select`,
and `MultiSelect` but no contextual menu primitive. Consumers compose
independent action rows and would otherwise build custom menus. The Popover
already owns portal placement, collision handling, outside/Escape dismissal,
theme/motion mirroring, modal stacking and anchor focus restoration.

## 3. Problem Statement

Entity listings expose too many individual action buttons inside each row or
card, creating visual clutter and unnecessary vertical space. A shared
contextual menu primitive is missing, so applications cannot standardize three-dot
action menus without creating independent overlays.

## 4. Motivation

A reusable, accessible menu primitive keeps entity secondary actions compact,
preserves consistent icons and labels, moves destructive actions into a
visually separated group, and reuses the verified overlay behavior instead of
duplicating portal, placement, and focus code in application features.

## 5. Objectives

- Provide a public `DropdownMenu` with a compact, localized three-dot trigger.
- Compose the existing Popover for placement, clipping escape, stacking, motion
  and theme behavior.
- Support keyboard navigation, Escape dismissal, focus entry and restoration.
- Support item labels, contextual accessible labels, icons, disabled, loading
  and destructive variants.
- Visually separate destructive items and keep their confirmation consumer-owned.
- Export the component and its types through the public API.
- Add tests, gallery examples, documentation, and native-control authorization.
- Document the canonical action menu pattern in existing skills.

## 6. Non-Objectives

- Changing entity business operations or permissions.
- Implementing nested submenus, checkbox menu items, or typeahead.
- Redesigning listings or unrelated overlay primitives.
- Browser automation or visual-regression testing.

## 7. Requirements

- Use semantic menu roles and native button activation.
- Use only public existing primitives and semantic theme tokens.
- Trigger has an accessible label and expanded/controls state.
- Menu items never include entity names in visible labels; contextual accessible
  labels are optional and localized by consumers.
- Destructive items are visually separated and never bypass consumer confirmation.
- Menu closes after selection and returns focus to the trigger.
- Placement adjusts to available viewport space and escapes clipping ancestors.
- Pending actions remain discoverable and announce their loading status.

## 8. Acceptance Criteria

- `DropdownMenu` and its types are exported from the public package entry.
- Trigger is a compact icon-only three-dot action with a caller-localized label.
- Keyboard navigation supports arrows, Home, End, Tab and Escape; focus returns
  to the trigger on dismissal.
- Destructive items are separated visually and by separator role.
- Opening the menu does not change parent layout dimensions.
- Gallery, inventory, public API and skill documentation describe the pattern.
- `pnpm quality` passes without suppression.

## 9. Existing Implementation Analysis

Inspected `src/components/overlays/popover.component.tsx`, `filter-popover`,
`src/adapters/floating-ui-adapter.tsx`, `src/components/actions/icon-button.component.tsx`,
the icon adapter, the native-control rule, `src/showcase/stories.tsx`,
`docs/architecture/PUBLIC_API.md`, `docs/design/COMPONENT_INVENTORY.md`, and
the existing skills. Popover role accepts dialog, listbox and presentation but
not menu; IconButton does not forward a ref; several action icons are absent.

## 10. Impact Analysis

Affected: new DropdownMenu component, stylesheet, tests and exports; Popover
role type; IconButton ref forwarding; icon adapter catalog; native-control rule
and tests; showcase, docs, skills and package metadata.

## 11. Architecture and Design

`DropdownMenu` renders a root wrapper with an IconButton trigger and a Popover.
The trigger captures the anchor element and controls open state. The portalled
Popover uses role menu, end alignment and flip placement strategy. Menu content
focuses the first enabled item on mount, implements arrow/Home/End/Tab
navigation, closes on item selection, and renders a labelled menu structure
with separators between destructive and default groups. Loading item labels
render as hidden status announcements outside the portalled menu so feedback
survives menu closure.

## 12. Alternatives Considered

Building menus from Popover in each feature was rejected because it duplicates
keyboard, focus, separator and trigger semantics. Extending Select was rejected
because Select is a form value control, not an action menu. Adding a new
positioning dependency was rejected because the approved Floating UI adapter
already handles collisions, portals and stacking.

## 13. Technical Decisions

- Trigger is `IconButton` with default `more-horizontal` icon and forwarded ref.
- Popover role union gains `menu`; DropdownMenu sets `manageFocus={false}` and
  owns first-item focus plus keyboard navigation, while Popover retains
  dismissal and anchor focus restoration.
- Items are native buttons rendered only inside the canonical DropdownMenu
  component, authorized by extending the native-control rule.
- Destructive separation is computed by comparing adjacent item variants.
- New icons are added through the existing icon adapter: edit, copy, archive,
  archive-restore and trash.

## 14. Implementation Strategy

Extend IconButton ref forwarding and icons first. Implement DropdownMenu, styles
and tests. Update Popover role union, native-control rule and its tests. Export
the API, update showcase and documentation/skills. Run focused tests and
quality gates, bump the version, and pack the consumer artifact.

## 15. Atomic Commit Plan

One component commit for the dropdown primitive, icon and rule updates, tests,
showcase and docs; the consumer integration is tracked separately.

## 16. Detailed Implementation

Replace this section with verified outcomes as work proceeds.

## 17. Affected Files and Modules

- `src/components/overlays/dropdown-menu.component.tsx`,
  `dropdown-menu.module.css`, `dropdown-menu.test.tsx`.
- `src/components/overlays/popover.component.tsx`,
  `src/adapters/floating-ui-adapter.tsx` — menu role support.
- `src/components/actions/icon-button.component.tsx` — ref forwarding.
- `src/adapters/icon-adapter.tsx`, `src/components/actions/icon.test.tsx` — icons.
- `packages/eslint-plugin-nex-ui/...` — native button ownership.
- `src/index.ts`, `src/showcase/stories.tsx`, `showcase.test.tsx`.
- `docs/architecture/PUBLIC_API.md`, `docs/design/COMPONENT_INVENTORY.md`,
  `docs/design/COMPOSITION_PATTERNS.md`, skills.

## 18. Public API and Contract Changes

Adds `DropdownMenu`, `DropdownMenuProps`, `DropdownMenuItem`, and menu icon
names. Popover accepts role `menu`. IconButton forwards a button ref.

## 19. Dependencies

No new dependencies; Lucide icons are added through the existing adapter.

## 20. Data and State Changes

No persistence or shared state changes.

## 21. Security Considerations

Actions are caller-owned callbacks. Menu content renders caller labels as text.
No HTML injection or browser validation is introduced.

## 22. Performance Considerations

Menu content mounts only while open. Focus and keyboard queries operate on a
small item list and only during menu interaction.

## 23. Accessibility Considerations

Trigger exposes a localized accessible name, menu popup state and controls id.
Menu uses role menu; items use role menuitem; separators expose role separator.
Keyboard supports arrows, Home, End, Tab and Escape; selection closes the menu
and focus returns to the trigger. Loading labels remain announced as status.

## 24. Internationalization Considerations

All labels, accessible labels and loading labels are consumer-supplied and
localized. The component ships no user-facing copy.

## 25. Theme and UI/UX Considerations

Uses the shared Popover surface, motion presence, reduced-motion behavior and
theme scoping. Item styles consume semantic tokens; destructive items use the
danger tokens and a shared separator. The menu is portalled so it does not
resize parent containers.

## 26. Error Handling

Disabled and loading items ignore activation. An empty or all-disabled menu
leaves focus on the menu surface. Invalid clicks outside the menu dismiss it
through the existing Popover contract.

## 27. Edge Cases

Destructive items separated from either neighboring group. Wrapping the last
item with ArrowDown returns to the first; ArrowUp from the first wraps last.
Tab closes the menu and restores trigger focus. Controlled open callers must
update `open` in response to `onOpenChange`.

## 28. Unit Testing Strategy

Cover trigger accessibility and open toggle, menu role and labels, item
selection closing the menu and restoring focus, keyboard navigation, Home/End,
Tab dismissal, Escape dismissal via Popover, destructive separators, disabled
items, loading status announcements, and icon rendering.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Additive component and icon exports. Popover role and IconButton ref support are
backwards compatible.

## 32. Rollback Strategy

Revert the component commit; no persisted state is affected.

## 33. Risks and Mitigations

Risk of focus regressions is mitigated by reusing Popover dismissal/return
focus and testing open, keyboard and close flows. Risk of layout shift is
mitigated by portalling the menu and keeping the trigger fixed. Risk of native
control policy erosion is mitigated by exact ownership authorization and
negative RuleTester cases.

## 34. Known Limitations

No submenu, checkbox item or typeahead support is provided. Rendered geometry
and visual density remain manual-review concerns because browser automation is
disabled.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-25: Record created; implementation not started.

## 37. Related Resources

- [Dialog composition standard](./0020-dialog-composition-standard.md)
- [Public API](../architecture/PUBLIC_API.md)
- [Component inventory](../design/COMPONENT_INVENTORY.md)
- [Responsive component development](../design/RESPONSIVE_COMPONENTS.md)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [NexSignVault listing action menus](../../../NexSignVault/frontend/docs/implementation-plan/0027-entity-listing-action-menus.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
