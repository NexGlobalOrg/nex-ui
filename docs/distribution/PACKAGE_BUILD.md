# Package build

`pnpm build` first clears only its generated `dist/` output, then emits ESM at
`dist/index.js`, public type declarations under `dist/types/`, and
component/token CSS at `dist/styles.css`. The Vite build preserves the
declarations generated immediately before it; a build-time AST rewrite
converts source-only aliases in declaration module specifiers to portable
package-relative paths and omits the source CSS side-effect declaration.
React and
React DOM remain external peer dependencies; Lucide is a declared runtime
dependency and is tree-shaken through the approved icon adapter.

The package export map exposes the root API, theme tokens, and stylesheet. The
package manifest explicitly allows `dist/`, `README.md`, and `LICENSE`; npm
also requires `package.json`. `LICENSE` records the existing `UNLICENSED`
status without granting an open-source license.

`pnpm package:verify` packs the package, inspects every tarball entry, and
accepts only `package.json`, `README.md`, `LICENSE`, direct compiled JavaScript
and CSS under `dist/`, and TypeScript declarations under `dist/types/`. It
requires `dist/index.js`, `dist/styles.css`, `dist/theme-tokens.js`, root and
theme-token declarations, and packed README/LICENSE content. Source maps,
tests, source files, credentials, environment files, implementation plans,
development configurations, and unrecognized files fail verification. The
packed manifest is also checked for required identity, repository, author,
license, registry, exports, peer dependencies, runtime dependencies, files, and
side-effect metadata.

`pnpm verify:consumer` installs the packed tarball in a temporary standalone
React/TypeScript/Vite consumer. It compiles public root and `./theme-tokens`
imports, applies a typed custom theme with `ThemeProvider`, imports the public
stylesheet, builds the consumer, verifies emitted CSS contains public theme
tokens, and checks the installed package runtime exports. Distribution metadata
is also checked by governance for verified GitHub Packages identity, repository
access metadata, and public publish access.

Build output is not treated as source for comment or duplication validation.
It is checked for package contents, unresolved imports, exports, size, and
consumer installation.
