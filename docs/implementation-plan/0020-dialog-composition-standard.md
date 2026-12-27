---
id: IMP-0020
title: "Dialog composition standard"
repository: nex-ui
area: "overlays"
type: "feature"
status: PLANNED
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0026", "nex-ui:IMP-0014"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0020 — Dialog composition standard

## 1. Executive Summary

Refine the shared `Dialog` component and its documented composition so that
dialogs have a consistent professional structure: a header with title,
description and optional accessible close action; an independently scrollable
body; and a footer with consistently placed actions. Add width variants and
viewport constraints while preserving focus trapping, focus restoration,
overlay layering, motion, reduced-motion behavior and theme support.

## 2. Background and Context

`Dialog` renders a backdrop and a surface with an optional title and
description inside a single `.content` grid that also contains caller
children. `AlertDialog` currently appends its action row inside the children
slot. Consumers compose their own action rows and sometimes their own spacing.
The surface scrolls as a whole, so headers and footers scroll away with long
content. There are no width variants and no built-in close action.

## 3. Problem Statement

Current dialogs lack consistent professional composition, spacing, and action
hierarchy. Headers, bodies and actions share one scrolling surface; action rows
are ad hoc; width is fixed; and there is no consistent accessible close action.

## 4. Motivation

A dialog is one of the most reused surfaces in the product. A shared region
structure and action placement make every dialog predictable, keep actions
reachable with long content, and stop application pages from inventing their
own dialog layouts.

## 5. Objectives

- Provide semantic header, body and footer regions in the shared Dialog.
- Keep title and description typography consistent and token-based.
- Apply predictable internal spacing and restrained elevation.
- Support `sm`, `md` and `lg` width variants while constraining to viewport.
- Keep the dialog centered, with an independently scrollable body.
- Keep footer actions reachable and place primary confirmation trailing.
- Provide an optional accessible close action.
- Preserve focus trapping, focus restoration, overlay layering, motion,
  reduced-motion support and light/dark/system theme behavior.
- Update AlertDialog, docs, design skills, showcase examples and tests.
- Apply the composition to affected NexSignVault dialogs.

## 6. Non-Objectives

- Changing business logic, validation, workflow state or persistence.
- Adding a new overlay dependency or changing focus-management primitives.
- Redesigning unrelated overlays such as Popover, CommandSearch or Toast.
- Browser automation or visual-regression testing.

## 7. Requirements

- Dialog props remain backwards compatible; new props are optional.
- Header renders when title, description or close action is supplied.
- Body owns vertical scrolling and never scrolls the header or footer.
- Footer is a separate region with trailing-aligned, wrapping actions.
- Cancel is visually subordinate and appears before the primary action in DOM
  order, placing the primary action at the trailing edge in left-to-right.
- Width variants use viewport-safe minimum widths and the viewport height cap.
- The close action is a labelled IconButton disabled by an explicit prop.
- Existing focus trap, Escape/backdrop dismissal and exit callbacks stay valid.
- Theme variables and motion scopes continue to mirror into the portal.

## 8. Acceptance Criteria

- Dialogs show consistent header, body and footer hierarchy.
- Form actions follow predictable placement in the footer.
- Dialogs remain usable on small screens and with long body content.
- Accessibility behavior (focus trap, restoration, names, description,
  dismissal) is preserved.
- `AlertDialog` uses the shared footer composition with cancel before confirm.
- Showcase examples demonstrate width variants, footer actions and close action.
- Documentation and design skills describe the composition standard.
- `pnpm quality` passes without suppression.

## 9. Existing Implementation Analysis

Inspected `src/components/overlays/dialog.component.tsx`,
`dialog.module.css`, `dialog.test.tsx`, `alert-dialog.component.tsx`,
`alert-dialog.module.css`, `src/accessibility/use-dialog-focus.ts`,
`src/showcase/stories.tsx`, `docs/architecture/PUBLIC_API.md`,
`docs/design/COMPONENT_INVENTORY.md`, `docs/design/COMPOSITION_PATTERNS.md`, and
the accessibility-visual-quality skill. Dialog content scrolls at the surface
level, actions live in children, no width variant exists, and no close action
is provided.

## 10. Impact Analysis

Affected: Dialog and AlertDialog source, styles and tests; public API and
component docs; composition patterns; design skills; showcase; and NexSignVault
dialog consumers (contact creation, template creation and document deletion
confirmation).

## 11. Architecture and Design

The dialog surface becomes a flex column with a capped viewport height. The
header is a non-scrolling row containing the title/description block and an
optional close action. The body is the flexible scrolling region. An optional
footer is a separate non-scrolling row with trailing-aligned wrapping actions.
Width variants set the surface width while keeping `min(..., 100%)` safety.
`AlertDialog` passes its actions through the `footer` prop.

## 12. Alternatives Considered

Adding separate Header/Body/Footer components was rejected because a small prop
surface (`footer`, `closeLabel`, `size`) covers the shared needs without
forcing composition ceremony. Keeping surface-level scrolling was rejected
because footer actions would scroll away with long content. Per-consumer CSS
was rejected because it recreates independent dialog layouts.

## 13. Technical Decisions

- `Dialog` gains `size`, `footer`, `closeLabel` and `closeDisabled` props.
- `.header`, `.body` and `.footer` regions replace the flat `.content` grid.
- `.body` owns `overflow-y: auto` and `min-height: 0`; header and footer stay
  fixed inside the surface.
- `.footer` uses `justify-content: flex-end`, wrapping, and token spacing.
- The close action is a ghost `IconButton` with icon `x` and a caller-supplied
  localized label; it calls the existing dismissal path.
- Only the existing surface elevation token is used; no new shadows are added.

## 14. Implementation Strategy

Update Dialog markup, CSS and props first; refactor AlertDialog to the footer;
add unit tests for regions, variants, close behavior and alert actions; update
showcase, docs and skills; update NexSignVault dialog consumers; run focused
tests and quality gates.

## 15. Atomic Commit Plan

One coherent overlay-component commit updating Dialog, AlertDialog, tests,
showcase and documentation; a coordinated consumer integration commit in
NexSignVault.

## 16. Detailed Implementation

Replace this section with verified outcomes as work proceeds.

## 17. Affected Files and Modules

- `src/components/overlays/dialog.component.tsx`, `dialog.module.css`,
  `dialog.test.tsx` — regions, sizes, close action, footer.
- `src/components/overlays/alert-dialog.component.tsx`,
  `alert-dialog.module.css` — shared footer composition.
- `src/showcase/stories.tsx`, `src/showcase/showcase.css` — dialog examples.
- `docs/architecture/PUBLIC_API.md`, `docs/design/COMPONENT_INVENTORY.md`,
  `docs/design/COMPOSITION_PATTERNS.md` — dialog documentation.
- `.github/skills/accessibility-visual-quality/SKILL.md` — composition skill.
- `package.json`, `CHANGELOG.md` — version and traceability.

## 18. Public API and Contract Changes

Additive Dialog props: `size`, `footer`, `closeLabel`, `closeDisabled`.
AlertDialog now omits `footer` because it owns the footer actions. Existing
props and callbacks remain compatible.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

No persistence changes. Dialog internal open state and exit lifecycle remain.

## 21. Security Considerations

The close action uses the existing dismissal callback. Portalled dialogs keep
theme and motion mirroring. No HTML injection or browser validation is added.

## 22. Performance Considerations

No measurable performance impact. Body scrolling stays within the dialog
surface; no JavaScript measurement is introduced.

## 23. Accessibility Considerations

`aria-labelledby`, `aria-describedby`, `aria-modal`, role, focus trapping and
focus restoration remain intact. The close action has a caller-localized
accessible label. Footer action order places cancel before the primary action
in DOM and visual order. Header/description typography uses readable tokens.

## 24. Internationalization Considerations

No component copy is added. Consumers supply title, description, labels and
close labels.

## 25. Theme and UI/UX Considerations

All colors, spacing, radii and typography use existing semantic/primitive
tokens. The layout supports light, dark and system themes via the existing
portal scope mirroring and preserves reduced-motion behavior in MotionPresence.

## 26. Error Handling

Missing titles keep existing accessible-name behavior for consumer-supplied
title ids. Invalid sizes fall back to the default size through the component
default parameter.

## 27. Edge Cases

Dialogs without a header still render a padded body. Dialogs without children
(AlertDialog) omit the empty body. Long content scrolls only inside the body.
Narrow viewports constrain width to 100% and height to the viewport minus
padding. Long action labels wrap in the footer.

## 28. Unit Testing Strategy

Add focused tests for header/body/footer structure, title/description
association, width variant class, close label rendering and callback,
closeDisabled, absence of close button without a label, AlertDialog footer
action order, and preserved focus trap/restoration.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Additive props; existing consumers continue to work. AlertDialog action markup
moves into the shared footer with unchanged labels and callbacks.

## 32. Rollback Strategy

Revert the component and documentation commit; no persisted state is affected.

## 33. Risks and Mitigations

Risk of initial focus moving to a new close button is mitigated by only
rendering it when `closeLabel` is supplied and by preserving initialFocusRef
support for consumer forms. Risk of action regression is covered by existing
and new unit tests.

## 34. Known Limitations

Rendered geometry and visual spacing remain manual-review concerns because
browser automation is prohibited. Feature-specific custom modals in consumers
(side drawers and bespoke workflows) are assessed separately in the consumer
record.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-25: Record created; implementation not started.

## 37. Related Resources

- [Public API](../architecture/PUBLIC_API.md)
- [Component inventory](../design/COMPONENT_INVENTORY.md)
- [Composition patterns](../design/COMPOSITION_PATTERNS.md)
- [Asynchronous feedback](../design/ASYNC_FEEDBACK.md)
- [NexSignVault dialog adoption](../../../NexSignVault/frontend/docs/implementation-plan/0026-dialog-composition-adoption.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
