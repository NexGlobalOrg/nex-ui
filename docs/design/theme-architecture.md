# Theme architecture

`ThemePreference` (`light`, `dark`, `system`) is distinct from
`ResolvedTheme` (`light`, `dark`). A controlled `mode` is authoritative;
otherwise `initialMode` takes precedence over a persisted user preference, then
`defaultMode` is used. When the selected preference is `system`, the provider
tracks `prefers-color-scheme`. The default preference is `system`.

`ThemeProvider` applies `data-nex-theme` and validated CSS variables to the
document root or an explicit element. Ordinary components use CSS variables
and do not subscribe to React context. `ThemeScope` provides a nested attribute
scope and inherits the surrounding preference controls.

Primary hover and active states, subtle accent and selected-state colors,
focus rings, and text selection derive from the scoped `primary` token. This
keeps custom branding consistent in both resolved themes without component
specific mode selectors.

Call `applyInitialTheme()` in the browser entry point before rendering to avoid
a preventable initial theme flash. The helper is SSR-safe when called without a
DOM; browser APIs are not accessed at module initialization.

Preference persistence is behind `ThemePreferenceStorage`. The default local
storage adapter reads and writes only when invoked. Storage exceptions are
reported through `onStorageError` and fall back to the configured default.
System listeners are registered in an effect and removed on cleanup.

Popover uses a fixed-position portal to avoid transformed and scrolling
ancestors. It mounts in the nearest `data-nex-theme` scope so nested themes and
validated branding variables continue to inherit; the document-root scope uses
`body` as its portal host. Consumers can supply `portalRoot` when their layout
needs a different host. Nex UI does not retrieve workspace branding;
applications authorize and supply a validated partial theme.
