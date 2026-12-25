---
name: accessibility-visual-quality
description: Implement and verify accessible, responsive, theme-aware Nex UI interactions and visuals.
---

# Accessibility and visual quality

## Activation

Use when changing layout, styles, keyboard behavior, semantics, focus, motion,
responsive behavior, or theme presentation.

## Implementation

1. Read the component inventory and its ownership instructions. Inspect
   existing source, stories, and theme tokens; do not invoke browser tests.
2. Use native semantics first. Give interactive controls a localized accessible
   name; preserve keyboard operation, logical focus order, visible focus,
   selection/disabled state, and error relationships.
3. For dialogs and anchored overlays, verify focus entry, modal-appropriate
   containment, Escape behavior, outside dismissal, and focus restoration.
   Non-modal popovers allow focus to leave. Popovers portal to `body` by
   default and mirror the nearest theme scope; verify clipping escape and
   scoped token preservation.
4. Respect reduced motion, zoom, reflow, and narrow containers. Reusable
   compositions should respond to their available container width rather than
   relying only on viewport breakpoints; stack content instead of squeezing
   titles or primary actions. Keep interactive targets at least 44 CSS pixels
   where practical while retaining their intended visual variants. Maintain
   contrast in light, dark, system, and custom-brand themes. Loading skeletons
   need a localized busy status, must not create fake selectable controls, and
   must preserve known headings and cached content.
   Require a contextual skeleton for new asynchronous content unless another
   representation is explicitly justified; inspect it against loaded geometry.
   Follow the [responsive policy](../../../docs/design/RESPONSIVE_COMPONENTS.md)
   when recording actual viewport and nested-container evidence.
5. Add focused unit tests for observable semantics and state transitions.
   Review the source-level positioning and responsive constraints; report
   runtime geometry and visual behavior as unverified when they require
   browser validation.
   Inspect control dimensions across states, chevron alignment, overlay
   anchor widths, opaque surfaces, and skeleton visibility in the manual
   preview. Record measurements rather than inferring geometry from jsdom.

## Validation

Run focused component unit tests and the applicable lint, theme, and type
checks. Manually inspect the gallery at representative narrow and wide
container widths when layout changes; do not add or invoke automated
browser/E2E suites. State clearly which visual, viewport, or
assistive-technology claims unit tests cannot verify.

## Remediation

Fix semantic or interaction defects demonstrated by unit tests or source
review. Do not add positive ARIA roles to conceal incorrect native semantics,
disable an axe rule, or weaken contrast and responsive constraints.

## Definition of done

Unit evidence covers the observable interaction contract, and unverified
runtime visuals or viewport behavior are reported rather than asserted.
