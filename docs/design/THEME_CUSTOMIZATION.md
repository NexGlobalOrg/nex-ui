# Theme customization

Applications may override allowlisted semantic colors, font families, radii,
spacing preferences, focus width, named elevation presets, and density through
`ThemeConfiguration`. The semantic color allowlist covers surface, text,
primary/secondary/accent, input, focus/selection, overlay/shadow, and status
roles. `themeColorTokens` exposes the same allowlist at runtime for tooling.
Overrides merge with complete built-in defaults; omitted properties remain
unchanged.

Spacing overrides map to the defined `--nex-spacing-compact` and
`--nex-spacing-comfortable` tokens. Density `compact` resolves through
`--nex-density-scale-compact`; elevation presets emit
`var(--nex-elevation-sm)` / `var(--nex-elevation-md)` or `none`. All override
names emitted by `themeConfigurationToVariables` are defined in the primitive
token layer and validated by the token/theme checks.

Color values accept constrained color literals only. Font strings reject
structural CSS characters. Length values require a supported CSS unit.
Elevation accepts named presets rather than arbitrary shadow strings. Unknown
keys, invalid values, and arbitrary CSS/JavaScript are rejected at runtime.

Primary-derived hover, active, accent, focus, and selection values follow a
customized primary color unless explicitly overridden. User preference and
application/workspace branding are independent. Consumers must authorize
branding before passing it. Nex UI only validates and applies the supplied
configuration and has no tenant, workspace, or API dependency.
