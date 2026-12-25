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

The `Card` surface intentionally has no default padding: consumers own its
content layout and may deliberately compose edge-to-edge content. Apply matching
padding to loaded and pending card content. The decorative `Skeleton` primitive
does not own padding. `SkeletonTable` and `DataTable` contain wide tables in
named, keyboard-focusable scrolling regions. Use column `width` and `minWidth`
where expected content needs stable proportions across loading and loaded
states; the browser can still expand columns for their contents.

Unit tests can verify semantics and state transitions, not rendered geometry.
Record actual manual-browser viewport, container, theme and state observations
separately, and report unverified conditions. Do not introduce automated
browser, integration, end-to-end or visual regression suites.
