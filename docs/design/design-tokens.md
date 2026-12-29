# Design tokens

The authoritative visual character and approved/unacceptable visual examples
are defined in the [visual identity](./visual-identity.md); this document owns
the exact token values and measurable token roles that implement that identity.

The token hierarchy is primitive typography, spacing, dimensions, radii,
motion, elevation, focus, and z-index values, followed by semantic colors and
small component-level uses where required. Tokens live only in `src/tokens/`
and use the `--nex-` namespace.

Overlay layers distinguish page popovers, modal surfaces, and popovers anchored
inside their owning modal. The modal-specific popover token keeps nested
controls above the dialog without raising unrelated page-level popovers.

Component CSS consumes semantic values such as
`--nex-color-surface`, `--nex-color-text-primary`,
`--nex-color-border`, and `--nex-color-focus-ring`. Component styles do not
contain literal colors or mode-specific selectors. The token check parses CSS
and verifies required light/dark parity, defined references, cycles,
primary-derived hover/active/accent/focus/selection roles, and component color
usage.

## Token architecture

Primitive tokens are the single source of truth; semantic roles and component
dimensions build on them and never duplicate raw values:

- **Spacing and density:** `--nex-space-1`..`--nex-space-12` define the 4px
  scale. `--nex-density-scale-comfortable` (`1`) and
  `--nex-density-scale-compact` (`0.875`) drive `--nex-density-scale`;
  `--nex-spacing-compact` and `--nex-spacing-comfortable` multiply the 8px/12px
  steps by the density scale. `ThemeConfiguration.spacing` overrides the
  compact/comfortable tokens, and `data-nex-density="compact"` resolves the
  compact scale. Component compact/comfortable gaps consume these role tokens.
- **Component dimensions:** `--nex-dialog-width-sm/md/lg`,
  `--nex-popover-max-height`, `--nex-listbox-max-height`,
  `--nex-menu-min-width`, `--nex-command-search-width/max-width/empty-min-height`,
  `--nex-filter-popover-width/max-height`, `--nex-theme-control-width`,
  `--nex-pagination-page-size-width`, `--nex-splash-content-width/logo-size`,
  `--nex-empty-state-max-width`, `--nex-badge-min-height`,
  `--nex-control-indicator-size`, `--nex-control-mark-size/height/offset-y`,
  `--nex-control-stroke-width`, `--nex-control-spinner-size`, and
  `--nex-switch-track-width/height`, `--nex-switch-thumb-size/travel` centralize
  recurring component geometry. Internal decorative details use these tokens
  instead of arbitrary literals.
- **Typography:** `--nex-letter-spacing-wide` adds the 0.04em metadata/eyebrow
  tracking used by PageHeader; `--nex-line-height-none` covers single-line
  counters/pills; existing sizes, weights, and line-heights remain unchanged.
- **Elevation:** `--nex-elevation-sm` and `--nex-elevation-md` own the shadow
  values; `--nex-shadow-sm/md` alias them. Runtime elevation presets emit
  `var(--nex-elevation-*)` or `none`, avoiding duplicated shadow literals.
- **Motion:** enter/exit durations alias `--nex-motion-normal`; short delay
  aliases `--nex-motion-stagger`; reduced-motion overrides use
  `--nex-motion-instant` (0ms).
- **Layering:** `--nex-z-local` covers local stacking inside a component, while
  `--nex-z-popover`, `--nex-z-dialog`, and `--nex-z-popover-in-dialog` own
  overlay layers.
- **Compatibility:** `--nex-radius-xl` remains a valid customization/legacy
  token but product content should use `sm`/`md`/`lg`/`full` as defined in the
  visual identity.

## Typography roles

Typography uses the existing size, weight, line-height, and letter-spacing
tokens. No role adds new token values.

| Role                      | Size                                       | Weight   | Line height / spacing | Notes                                                                     |
| ------------------------- | ------------------------------------------ | -------- | --------------------- | ------------------------------------------------------------------------- |
| Page title                | `--nex-font-size-2xl` max (24px)           | semibold | tight / tight         | One per page; do not use `3xl` on product pages.                          |
| Overlay/modal title       | `--nex-font-size-xl` (20px)                | semibold | tight / tight         | Dialog/overlay heading only.                                              |
| Section/list heading      | `--nex-font-size-md` (16px) or `lg` (18px) | semibold | tight or normal       | Panel, card, filter/command popover, empty-state title.                   |
| Description/body          | `--nex-font-size-sm` (14px) or `md` (16px) | normal   | normal or relaxed     | Support callouts may use relaxed leading.                                 |
| Table header              | `--nex-font-size-xs` (12px)                | medium   | normal / normal       | Muted text, sentence case, no uppercase transform.                        |
| Table value               | `--nex-font-size-sm` (14px)                | normal   | normal                | Tabular numerals where numeric.                                           |
| Form label / group legend | `--nex-font-size-sm` (14px)                | medium   | normal                | Label/legend announces the control group.                                 |
| Helper/secondary metadata | `--nex-font-size-xs` (12px)                | normal   | normal                | Secondary/muted color; do not bold all metadata.                          |
| Eyebrow/tag label         | `--nex-font-size-xs` (12px)                | medium   | normal / normal       | Sentence-case context only; avoid decorative `text-transform: uppercase`. |
| Selected indicator/count  | `--nex-font-size-xs` (12px)                | medium   | none or normal        | Selected nav/tab/page uses medium weight, not semibold.                   |

Semibold is reserved for actual titles/headings; medium carries labels, headers
and selected-control emphasis; normal carries values, body copy and secondary
metadata. Do not bold whole interfaces, use oversized headings, or uppercase
labels for decoration. Typography declarations must use tokens (only `clamp()`
responsive sizing may combine tokens with relative units); Stylelint rejects
raw font sizes, weights, line heights, letter spacing, and uppercase transforms.

## Measurable visual standards

These defaults are authoritative for components and consumers; use the existing
token names instead of adding page-local values.

| Area                 | Standard                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Spacing scale        | `--nex-space-1` 4px, `-2` 8px, `-3` 12px, `-4` 16px, `-5` 20px, `-6` 24px, `-8` 32px, `-10` 40px, `-12` 48px. Section rhythm uses `--nex-layout-section-gap`; grid/content gap uses `--nex-layout-grid-gap`; page inline gutters use `--nex-layout-page-padding-inline-*`. Density ranges: page/collection gaps 16–24px; dense toolbar block padding 8px; table/list rows 44–52px; cards/panels 16–20px padding; modal 20px; empty states 20–24px; compact FileDropzone 88–104px. Major-section whitespace must exceed internal element spacing. |
| Component padding    | Controls use their size tokens (buttons `--nex-button-padding-inline-*`, inputs/cells use `--nex-space-3` inline and `--nex-space-2`/`-3` vertical). Cards/panels use `--nex-space-5`. Overlays use `--nex-space-4` to `--nex-space-5`. Do not create one-off padding values.                                                                                                                                                                                                                                                                    |
| Gaps                 | Icon-to-text and compact control groups use `--nex-space-2` (8px); dense inner stacks use `--nex-space-1` (4px); major groups use `--nex-space-4` (16px).                                                                                                                                                                                                                                                                                                                                                                                        |
| Typography           | Body/control text uses `--nex-font-size-sm` or `-md`; metadata uses `-xs`; product page headings cap at `--nex-font-size-2xl` (24px); use semibold (600) for headings and medium (500) for controls, not bold everywhere.                                                                                                                                                                                                                                                                                                                        |
| Line height          | Tight (1.25) for single-line headings, normal (1.5) for controls/body, relaxed (1.65) for supporting copy.                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Control heights      | `--nex-control-height-sm` 32px, `-md` 38px, `-lg` 44px with `--nex-interactive-target-min-size` 44px minimum targets. Reserve action slots so states do not change dimensions.                                                                                                                                                                                                                                                                                                                                                                   |
| Radius               | `--nex-radius-sm` 6px for small inner elements/badges and compact count chips; `--nex-radius-md` 8px for controls, inputs, cards, panels, menus, anchored popovers, toasts and upload containers; `--nex-radius-lg` 12px for dialogs; `--nex-radius-full` for pills/avatars. Avoid `--nex-radius-xl` for ordinary product content.                                                                                                                                                                                                               |
| Borders and surfaces | Use 1px borders with `--nex-color-border` / `-border-subtle`; neutral `--nex-color-surface`, `-surface-muted`, `-surface-overlay`; reserve accents for primary actions/selected states.                                                                                                                                                                                                                                                                                                                                                          |
| Elevation            | Keep content surfaces border-only; reserve `--nex-shadow-md` for overlays (dialogs/toasts/popovers). No decorative shadows on static cards/panels, switch thumbs, or inset-shadow borders.                                                                                                                                                                                                                                                                                                                                                       |
| Icons                | 16px inline/default, 18–20px standalone, 24px+ only for deliberate empty-state/illustration use; align icons with the text baseline/center using `--nex-space-2` gap.                                                                                                                                                                                                                                                                                                                                                                            |
| Motion               | Fast 120ms for hover/color, normal 180ms for small transitions, moderate 240ms for presence; standard easing `--nex-motion-ease-standard`; respect reduced/none motion.                                                                                                                                                                                                                                                                                                                                                                          |
| Focus                | 2px ring using `--nex-color-focus-ring` with `--nex-focus-offset`; never remove visible focus.                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

Responsive page and control dimensions share the `--nex-layout-*` and
`--nex-button-*` tokens. Page containers use the common maximum width and
responsive inline padding; page sections share a consistent separation.
Documentation sticky chrome uses `--nex-documentation-topbar-height`,
`--nex-documentation-layout-gap`, and `--nex-documentation-sticky-offset` so
sidebar top/height and heading anchor offsets share one token-derived
calculation; measurement may update the topbar height for responsive wrapping.
`--nex-interactive-target-min-size` sets the minimum target dimension used by
Button size variants, while each variant retains its own typography and
horizontal padding. Icon dimensions remain owned by the caller's Icon size
property so Button does not silently override explicitly composed content.

The visual identity is restrained and monochromatic by default. Success,
warning, danger, and information colors are reserved for semantic status
communication and have theme-specific foreground, background, and border
tokens. `primary` is the action and brand color; ordinary content uses neutral
text and surfaces. The adaptive `accent`/`accent-foreground` pair is also the
selected-state background/foreground pair, avoiding a duplicate selected
palette.

The `skeleton` color role keeps decorative loading shapes distinguishable
from their surrounding surface in the default light and dark themes. Consumers
overriding it or the surrounding surface should verify the resulting
distinction in their own theme.

Consumers customize approved semantic values through the typed
`ThemeConfiguration`. Runtime inputs are allowlisted and validated; arbitrary
CSS strings, unsupported keys, and executable values are rejected. Hover,
active, accent, focus, and selection colors derive from the customized
`primary` unless a consumer explicitly overrides one of those approved roles.
