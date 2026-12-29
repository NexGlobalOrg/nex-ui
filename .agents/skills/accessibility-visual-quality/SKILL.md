---
name: accessibility-visual-quality
description: Implement and verify accessible, responsive, theme-aware Nex UI interactions and visuals.
---

# Accessibility and visual quality

## Activation

Mandatory for any visible UI/style change: new or edited components, pages,
forms, dialogs, tables, pagination, spacing/radius/color/theme tokens, CSS
modules, showcase examples, or layout/copy that affects what users see. Read
and apply steps 1–3 and record the chosen composition before editing; do not
begin UI implementation while treating this skill as optional.

## Scope and ownership

Owns accessibility semantics, responsive composition, theme-aware visual behavior, and the rendered visual review for visible UI changes. Does not own product state, API contracts, or package release policy.

## Prerequisites

Read `docs/design/README.md`, `docs/design/composition-patterns.md`, `docs/design/visual-identity.md`, `docs/design/design-tokens.md`, `docs/design/documentation-design.md`, `docs/design/responsive-components.md`, and `docs/design/async-feedback.md`; inspect existing public components and the showcase composition guide.

## Implementation

1. Read [design governance](../../../docs/design/README.md), the
   [shared composition patterns](../../../docs/design/composition-patterns.md)
   including the canonical
   [design quality requirements](../../../docs/design/composition-patterns.md#design-quality-requirements),
   measurable visual standards, AI-generated UI anti-patterns, and concrete
   composition examples, the [visual identity](../../../docs/design/visual-identity.md),
   the [token standards](../../../docs/design/design-tokens.md),
   [documentation design standards](../../../docs/design/documentation-design.md),
   component inventory, and ownership instructions. Inspect existing public
   components, stories, the showcase composition guide, patterns, and theme
   tokens before composing a new surface; reuse public package exports rather
   than reimplementing generic primitives, and do not invoke browser tests.
2. Use native semantics first. Give interactive controls a localized accessible
   name; preserve keyboard operation, logical focus order, visible focus,
   selection/disabled state, and error relationships.
3. For dialogs and anchored overlays, verify focus entry, modal-appropriate
   containment, Escape behavior, outside dismissal, and focus restoration.
   Contextual entity actions use the shared DropdownMenu three-dot trigger and
   menu rather than inline action groups: verify menu naming, keyboard
   navigation, destructive separation, focus restoration and clipping-safe
   placement. Standard dialogs use the shared header, independently scrolling body, and
   footer composition: title/description typography from Dialog, cancel before
   the trailing primary action in the footer, a labelled close action only when
   dismissal is appropriate, and a viewport-safe width variant instead of local
   widths or extra padding. Non-modal popovers allow focus to leave. Popovers
   portal to `body` by default and mirror the nearest theme scope; verify
   clipping escape and scoped token preservation.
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
   Follow the [responsive policy](../../../docs/design/responsive-components.md)
   when recording actual viewport and nested-container evidence. For tables,
   use one authoritative column alignment inherited by the header, body cell,
   sortable control, composite content group, and skeleton; keep header and
   cell padding equal, reserve sort icon width, and verify interactive states
   do not shift content. Pagination footers own their balanced vertical and
   horizontal padding, group/navigation gaps, minimum height and control
   targets; do not add page-level footer padding or accept controls touching a
   table separator. For sticky documentation chrome, derive sidebar top,
   available height, and heading anchor `scroll-margin-top` from the shared
   header-height and spacing tokens; verify desktop/tablet/mobile and light/dark/
   system themes that the panel stays clear of the header, scrolls independently,
   and anchors land below the header without z-index or overflow-clipping
   workarounds.
5. Keep typography role-consistent: semibold only for page/modal/section/state
   titles; medium for form labels, table headers, group legends, selected
   controls/counts; normal for values, body and secondary metadata. Use the
   compact title scale (24px max), table header `xs`/medium and value `sm`/normal,
   no decorative uppercase transforms or all-bold walls, and token-only
   typography declarations (Stylelint enforced). Keep density compact and
   intentional: page/collection gaps 16–24px, dense toolbar padding 8px,
   table/list rows 44–52px, card/panel padding 16–20px, modal 20px, empty state
   20–24px, shared dropzone 88–104px; whitespace separates groups, never fills
   screens or shrinks 44px targets.
   Keep decoration restrained: no gradients or backdrop filters, overlay-only
   shadows (no static-card/thumb shadows or inset-shadow borders), md radius for
   menus/anchored popovers/toasts/upload cards, lg only for dialogs, semantic
   pills kept for real status/selection.
6. Add focused unit tests for observable semantics and state transitions.
   Review the source-level positioning and responsive constraints; report
   runtime geometry and visual behavior as unverified when they require
   browser validation.
   Inspect control dimensions across states, chevron alignment, overlay
   anchor widths, opaque surfaces, and skeleton visibility in the manual
   preview. Record measurements rather than inferring geometry from jsdom.
7. During consumer review, verify that page-specific layout follows the
   application's archetype and action hierarchy. Nex UI owns the reusable
   primitive; it does not certify the consumer page's product UX.
8. For documentation changes, apply [documentation design standards](../../../docs/design/documentation-design.md):
   route-based component pages with one shared template; persistent navigation
   and contextual table of contents; shared typography and spacing; clear
   separation between prose, code, previews, and property controls; complete
   component documentation from generated contracts; accessible light and dark
   themes; responsive layouts; consistent padding and alignment; and minimalist,
   professional composition. For README or repository Markdown/screenshot
   changes, apply [documentation standards](../../../docs/engineering/documentation-standards.md):
   one centered theme-aware identity block, meaningful badges/navigation,
   `surface-theme-viewport.webp` screenshot assets, concise professional writing,
   and README updates with affected behavior or visual examples. Update
   documentation tests and validators with behavior changes, and run
   `pnpm test:docs`, `pnpm design:check`, and `pnpm docs:check`.

During visual review, proactively inspect every content-bearing component for
internal padding and spacing defects without waiting for the user to report
them: verify text, icons, avatars and actions stay clear of component
boundaries and neighbours; long content truncates or wraps without overlapping
actions or collapsing padding; spacing uses semantic tokens; and padding,
dimensions and alignment hold across sizes, hover/focus/selected/disabled/
loading states, desktop/mobile widths and light/dark themes. When the defect
originates in a shared default, fix it in the shared component instead of
adding a consumer workaround.

## Visual quality gate

The rendered visual quality gate is mandatory before declaring any UI-related
implementation complete. Passing lint, TypeScript compilation, or unit tests
alone is never sufficient evidence of visual quality. Complete this visual
self-review / binary gate and record the result in the implementation
record/changelog. Run the executable checks and then inspect the rendered
interface when browser inspection is available:

- [ ] Spacing/radius tokens only; Stylelint spacing/radius rules pass; no raw
      values or suppressed findings.
- [ ] Approved patterns follow the measurable visual standards; no card walls,
      nested padded containers, over-rounding, decorative gradients/glows, static
      card shadows, redundant labels, badge noise, generic empty/loading filler, or
      competing primary actions.
- [ ] Shared public components are used; tables/pagination/forms/dialogs inherit
      shared defaults without page CSS geometry overrides.
- [ ] Rendered interface inspected against the approved Resend-inspired visual
      identity for typography, spacing, alignment, component proportions, visual
      hierarchy, color usage, responsiveness, interactive states, loading
      states, and light and dark themes, including long content, wide/narrow
      containers, and accessibility semantics.
- [ ] When browser inspection capabilities are available, before-and-after
      screenshots were captured and recorded, and rendered components were
      compared against approved Nex UI Storybook examples.
- [ ] Proactive internal padding/spacing review completed: every content-bearing
      component keeps token-based padding, boundary and action separation, and
      graceful long-text truncation/wrapping across sizes, states, themes and
      viewports; shared-default defects were fixed at their source.
- [ ] Documentation changes receive manual visual review for subjective quality:
      reading hierarchy, whitespace balance, minimalist professional composition,
      prose/code/preview/control separation, navigation/outline clarity, and
      responsive reading comfort. Automated validators cover measurable rules
      only; record screen, viewport, theme, states, and evidence.
- [ ] Record screen, viewport, theme, states, and evidence or screenshot
      references. If visual inspection cannot be performed or browser inspection
      is unavailable, explicitly report the implementation as visually
      unverified using `Visual gate: NOT VERIFIED — browser inspection
unavailable` and list the uninspected states; never claim PASS.

## Prohibited patterns

Do not add positive ARIA roles over incorrect semantics, hide focus, remove reduced-motion handling, use raw spacing/radius/colors, add decorative shadows or gradients to neutral surfaces, fabricate loading progress, invoke browser automation, or claim visual verification without recorded inspection evidence.

## Related skills

`component-development`, `design-system`, `motion-system`, `component-testing`, `source-code-documentation`.

## Validation

Run applicable lint, theme, type, governance checks, focused unit tests, and
for documentation changes `pnpm test:docs`, `pnpm format:check`, and
`pnpm docs:check`. Complete the visual gate above; when browser inspection is
available, capture before-and-after screenshots and compare against approved
Nex UI Storybook examples. Never invoke automated browser/E2E suites; if
inspection cannot be performed, report visually unverified claims explicitly.

Validation scripts: `scripts/documentation/validate-design-governance.mjs`.
Configuration files: `eslint.config.mjs`, `stylelint.config.mjs`.
Regression tests: `scripts/documentation/validate-design-governance.test.mjs`, `tests/padding-standards.test.ts`.

## Remediation

Fix semantic or interaction defects demonstrated by unit tests or source
review. Do not add positive ARIA roles to conceal incorrect native semantics,
disable an axe rule, or weaken contrast and responsive constraints.

## Definition of done

Unit evidence covers the interaction contract and the visual quality gate checklist above is recorded with inspected screen, viewport, theme, states, and evidence or an explicit visual-unverified limitation; lint, TypeScript, build, or unit tests alone are not visual acceptance.

## Evidence

Record inspected screen, viewport widths, themes, states, keyboard/focus behavior, existing component reuse, test output, and visual evidence or the explicit `Visual gate: NOT VERIFIED` limitation.
