# Design tokens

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

Responsive page and control dimensions share the `--nex-layout-*` and
`--nex-button-*` tokens. Page containers use the common maximum width and
responsive inline padding; page sections share a consistent separation.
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
