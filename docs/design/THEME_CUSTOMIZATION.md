# Theme customization

Applications may override allowlisted semantic colors, font families, radii,
spacing preferences, focus width, named elevation presets, and density through
`ThemeConfiguration`. The semantic color allowlist covers surface, text,
primary/secondary/accent, input, focus/selection, overlay/shadow, and status
roles. `themeColorTokens` exposes the same allowlist at runtime for tooling.
Overrides merge with complete built-in defaults; omitted properties remain
unchanged.

Color values accept constrained color literals only. Font strings reject
structural CSS characters. Length values require a supported CSS unit.
Elevation accepts named presets rather than arbitrary shadow strings. Unknown
keys, invalid values, and arbitrary CSS/JavaScript are rejected at runtime.

Primary-derived hover, active, accent, focus, and selection values follow a
customized primary color unless explicitly overridden. User preference and
application/workspace branding are independent. Consumers must authorize
branding before passing it. Nex UI only validates and applies the supplied
configuration and has no tenant, workspace, or API dependency.
