# Responsive component development

Review new and modified components in their actual parent containers as well as
at mobile and desktop viewport widths. Check internal spacing, readable text,
minimum usable control dimensions, touch targets, wrapping, overflow, focus,
light and dark themes, and loading-to-loaded geometry. Exercise nested narrow
containers, long localized labels and supported custom themes where relevant.

Use semantic spacing and dimension tokens. Let flexible content shrink; reserve
fixed dimensions only for shapes or controls that need them. Prefer wrapping,
container-aware layout and local, keyboard-accessible scrolling to global
clipping. Do not silently hide important columns or functionality.

The `Card` surface owns default internal padding (`--nex-space-5`), a product
radius (`--nex-radius-md`), and a border-only neutral surface with no content
shadow. Compose card content within that inset and keep loaded and pending card
geometry matched; override padding only for a deliberate full-bleed media or
table composition. The decorative `Skeleton` primitive does not own padding. `SkeletonTable` and `DataTable` contain wide tables in
named, keyboard-focusable scrolling regions. Use column `width` and `minWidth`
where expected content needs stable proportions across loading and loaded
states; the browser can still expand columns for their contents.

Every `DataTable` column has a default minimum width; use the exported
`dataTableColumnMinWidths` values or a deliberate override for its content.
Configure `alignment` once on the data column using the semantic
`dataTableColumnAlignments` defaults; the header, body cell, sortable control,
composite content group, and loading skeleton all inherit it. Do not configure
header/body alignment separately or override cell alignment padding in page CSS.
Keep header and cell horizontal padding identical and reserve the sort icon
width in flow so state changes do not shift content. Do not hide columns to fit
a viewport: keep horizontal scrolling in the table region and place pagination
outside it. Pagination must reflow in
its available container without truncating labels, with localized copy supplied
by the consumer. The shared Pagination footer owns its balanced top/bottom and
horizontal padding, group and control gaps, minimum height, and 44px navigation
targets; pages must not add local padding or margins around it. Wrap the footer
placeholder in the same padding and height tokens so loading-to-loaded geometry
does not shift. Match pending and loaded column geometry and inspect actual
layouts in both themes.

Dialogs use the [dialog composition](./composition-patterns.md#dialog-composition):
the surface stays within the viewport, the body scrolls independently, and
footer actions wrap without hiding controls.

Density, typography, container choice, dimension stability, theme parity, and
skeleton-to-content structural parity are governed by the canonical
[design quality requirements](./composition-patterns.md#design-quality-requirements).
Apply them when composing and reviewing responsive layouts rather than
restating them here.

Unit tests can verify semantics and state transitions, not rendered geometry.
Record actual manual-browser viewport, container, theme and state observations
separately, and report unverified conditions. Complete the recorded visual
self-review before declaring a responsive change complete. Do not introduce
automated browser, integration, end-to-end or visual regression suites.

## Verification follow-up

Render responsive inspections across the documented desktop, tablet, and mobile viewports, nested container widths, light/dark/system/custom themes, loading/loaded constraints, keyboard navigation, and assistive-technology states. Unresolved responsive verification items are tracked in the active documentation implementation record [IMP-003](../implementation-plan/003-documentation-structure-standardization.md); do not infer visual verification from jsdom or source review.
