<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./showcase/public/branding/nex-ui-logo-dark.svg" />
    <img src="./showcase/public/branding/nex-ui-logo-light.svg" alt="Nex UI" width="188" height="76" />
  </picture>

  <p>Accessible, themeable React components with semantic design tokens and typed contracts for building consistent product interfaces.</p>

  <p>
    <a href="https://github.com/NexGlobalOrg/nex-ui/actions/workflows/quality.yml">
      <img src="https://github.com/NexGlobalOrg/nex-ui/actions/workflows/quality.yml/badge.svg?branch=main" alt="Quality workflow status" />
    </a>
    <a href="https://github.com/NexGlobalOrg/nex-ui/actions/workflows/codeql.yml">
      <img src="https://github.com/NexGlobalOrg/nex-ui/actions/workflows/codeql.yml/badge.svg?branch=main" alt="CodeQL workflow status" />
    </a>
  </p>

  <p>
    <a href="https://nexglobalorg.github.io/nex-ui/"><strong>Explore Components — Live Documentation</strong></a>
  </p>

  <p>
    <a href="#component-showcase">Component showcase</a> ·
    <a href="#capabilities">Capabilities</a> ·
    <a href="#documentation">Documentation</a> ·
    <a href="#installation">Installation</a> ·
    <a href="#component-gallery">Component gallery</a> ·
    <a href="#usage">Usage</a> ·
    <a href="#contributing">Contributing</a>
  </p>
</div>

| Showcase overview · light                                                                                                                                                                                          | Showcase overview · dark                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI component showcase overview in the light desktop theme showing the grouped sidebar, theme switcher, search, and component category cards](./docs/screenshots/readme/showcase-overview-light-desktop.webp) | ![Nex UI component showcase overview in the dark desktop theme showing the grouped sidebar, theme switcher, search, and component category cards](./docs/screenshots/readme/showcase-overview-dark-desktop.webp) |

## Overview

Nex UI is an independent React component library for accessible, themeable
product interfaces. It ships ES modules, TypeScript declarations, semantic
design tokens, and a route-based documentation gallery built from the same
public components. The package is independently maintained and does not depend
on NexSignVault or application-specific workspace packages.

The component set covers actions and layout, inputs and selection, data display,
feedback and motion, overlays and search, and theming. Planned capability gaps
are tracked in the [component inventory](./docs/design/component-inventory.md);
the [public API](./docs/architecture/public-api.md) records the supported
exports and contracts.

## Why Nex UI?

- **Accessible by default.** Components use native semantics, keyboard
  operation, visible focus, and documented accessible naming.
- **Theme-aware design tokens.** Light and dark themes share one semantic token
  contract, and scoped customization is validated rather than injected as raw
  CSS.
- **Typed public contracts.** Exports are intentionally typed and documented
  with TypeScript-derived property references.
- **Application-independent primitives.** Product workflows, business state,
  translations, and domain mappings remain in consuming applications.
- **Documentation from the source.** The live gallery demonstrates public
  components with working examples, interactive property controls, copyable
  source, and generated API tables.
- **Strict quality gates.** Linting, type-checking, unit tests, theme checks,
  visual governance, package verification, and isolated consumer checks run
  without suppressions.

## Component showcase

The standalone gallery renders the real public package components in a
persistent sidebar layout, with a topbar theme switcher, global search, direct
component routes, interactive playgrounds, and contextual page navigation. It
is published at [nexglobalorg.github.io/nex-ui](https://nexglobalorg.github.io/nex-ui/).
The overview screenshots above show the grouped category entry point; the
Button documentation pair below shows the sidebar, component overview, import
code, and live example.

| Component documentation · light                                                                                                                                                                        | Component documentation · dark                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Button documentation in the light desktop theme showing the sidebar, component overview, import code, and live example](./docs/screenshots/readme/component-documentation-light-desktop.webp) | ![Nex UI Button documentation in the dark desktop theme showing the sidebar, component overview, import code, and live example](./docs/screenshots/readme/component-documentation-dark-desktop.webp) |

The Select playground and API reference below show property controls, a live
preview, generated source, and the contract-derived API properties table.

| Playground and API reference · light                                                                                                                                                                         | Playground and API reference · dark                                                                                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Select playground page in the light desktop theme showing property controls, live preview, generated source, and API properties table](./docs/screenshots/readme/playground-api-light-desktop.webp) | ![Nex UI Select playground page in the dark desktop theme showing property controls, live preview, generated source, and API properties table](./docs/screenshots/readme/playground-api-dark-desktop.webp) |

### Component collection

| Inputs collection · light                                                                                                                                                                                         | Inputs collection · dark                                                                                                                                                                                        |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Inputs collection documentation in the light desktop theme showing the grouped sidebar, category overview, and input component cards](./docs/screenshots/readme/component-collection-light-desktop.webp) | ![Nex UI Inputs collection documentation in the dark desktop theme showing the grouped sidebar, category overview, and input component cards](./docs/screenshots/readme/component-collection-dark-desktop.webp) |

### Data tables and pagination

| Data table documentation · light                                                                                                                                                                    | Data table documentation · dark                                                                                                                                                                   |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI DataTable documentation in the light desktop theme showing the rendered table example with column alignment and content controls](./docs/screenshots/readme/data-table-light-desktop.webp) | ![Nex UI DataTable documentation in the dark desktop theme showing the rendered table example with column alignment and content controls](./docs/screenshots/readme/data-table-dark-desktop.webp) |

### Overlays and menus

| Dropdown menu documentation · light                                                                                                                                                                     | Dropdown menu documentation · dark                                                                                                                                                                    |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI DropdownMenu documentation in the light desktop theme showing the persistent sidebar, overview guidance, import, and live example](./docs/screenshots/readme/dropdown-menu-light-desktop.webp) | ![Nex UI DropdownMenu documentation in the dark desktop theme showing the persistent sidebar, overview guidance, import, and live example](./docs/screenshots/readme/dropdown-menu-dark-desktop.webp) |

### Skeleton loading

| Skeleton documentation · light                                                                                                                                                            | Skeleton documentation · dark                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Skeleton documentation in the light desktop theme showing loading placeholder examples with the documentation navigation](./docs/screenshots/readme/skeleton-light-desktop.webp) | ![Nex UI Skeleton documentation in the dark desktop theme showing loading placeholder examples with the documentation navigation](./docs/screenshots/readme/skeleton-dark-desktop.webp) |

### Design tokens

| Design tokens guide · light                                                                                                                                                                   | Design tokens guide · dark                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Design tokens guide in the light desktop theme showing token hierarchy, spacing, typography, and customization guidance](./docs/screenshots/readme/design-tokens-light-desktop.webp) | ![Nex UI Design tokens guide in the dark desktop theme showing token hierarchy, spacing, typography, and customization guidance](./docs/screenshots/readme/design-tokens-dark-desktop.webp) |

### Responsive components

| Responsive Select docs · light                                                                                                                                                                 | Responsive Select docs · dark                                                                                                                                                                |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ![Nex UI Select documentation in the light mobile theme showing the responsive topbar, search, and component overview at mobile width](./docs/screenshots/readme/responsive-light-mobile.webp) | ![Nex UI Select documentation in the dark mobile theme showing the responsive topbar, search, and component overview at mobile width](./docs/screenshots/readme/responsive-dark-mobile.webp) |

## Component categories

| Category                 | Focus                                                                                   |
| ------------------------ | --------------------------------------------------------------------------------------- |
| **Actions and layout**   | Buttons, icon controls, page headers, and card surfaces.                                |
| **Inputs and selection** | Text, search, select, checkbox, radio, switch, and file selection controls.             |
| **Data display**         | Tables, pagination, badges, and filter feedback.                                        |
| **Feedback and motion**  | Progress, loading, skeletons, empty states, splash screens, toasts, and motion helpers. |
| **Overlays and search**  | Dialogs, alert dialogs, popovers, dropdown menus, filters, and command search.          |
| **Theming**              | Theme providers, scoped themes, theme switching, token helpers, and preference hooks.   |

## Capabilities

- **Actions and layout:** `Button`, `IconButton`, `Icon`, `PageHeader`, `Card`
- **Inputs and selection:** `TextInput`, `TextArea`, `Select`, `AsyncSelect`, `MultiSelect`, `Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `SearchInput`, `FileInput`, `FileDropzone`, `FileUpload`
- **Data display:** `DataTable`, `Pagination`, `Badge`, `FilterChip`, `FilterChipGroup`, `FilterCount`
- **Feedback and motion:** `Spinner`, `LoadingState`, `ProgressBar`, `CircularProgress`, `Skeleton`, `SkeletonText`, `SkeletonRegion`, `SkeletonList`, `SkeletonGrid`, `SkeletonTable`, `EmptyState`, `SplashScreen`, `Toast`, `MotionProvider`, `MotionPresence`
- **Overlays and search:** `Dialog`, `AlertDialog`, `Popover`, `DropdownMenu`, `FilterPopover`, `CommandSearch`
- **Theming:** `ThemeProvider`, `ThemeScope`, `ThemeSwitcher`, theme configuration helpers, and `useTheme`

## Documentation

- [Component inventory](./docs/design/component-inventory.md): implemented components, responsibilities, and capability gaps
- [Public API](./docs/architecture/public-api.md): exports, component contracts, and package boundary
- [Theme customization](./docs/design/theme-customization.md) and [theme architecture](./docs/design/theme-architecture.md): semantic tokens, configuration, and scoped themes
- [Package architecture](./docs/architecture/package-architecture.md): build outputs, dependency direction, and rendering model
- [Live showcase](https://nexglobalorg.github.io/nex-ui/): published component documentation and API reference
- [Package build](./docs/distribution/package-build.md), [release process](./docs/distribution/release-process.md), [showcase deployment](./docs/distribution/showcase-deployment.md), and [local development](./docs/distribution/local-development.md): distribution, Pages publishing, authentication, and verification
- [Design governance](./docs/design/README.md), [documentation standards](./docs/engineering/documentation-standards.md), and [screenshot generation](./docs/engineering/screenshot-generation.md)
- [Quality gates](./docs/engineering/quality-gates.md) and [changelog](./CHANGELOG.md)

Brand assets live in [`showcase/public/branding`](./showcase/public/branding/)
for the gallery and documentation only; they are not included in the reusable
runtime package. See [brand identity and logo usage](./docs/design/brand-identity.md).

## Installation

Nex UI is distributed through GitHub Packages under the
`@nexglobalorg` scope. GitHub Packages is the exclusive configured npm
registry; no npmjs.com publication configuration is present. The canonical
release version is declared together in `package.json` and
`.release-please-manifest.json`; Release Please updates both files in a
release pull request, and published versions are immutable. Replace `X.Y.Z`
in the install commands below with the exact published release version you
intend to consume.

GitHub Packages requires authentication for npm and pnpm installs, including
public packages. Create a classic GitHub personal access token with only the
`read:packages` permission and add the scoped registry and token to your
user-level `.npmrc`, never the project configuration:

```ini
@nexglobalorg:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_PACKAGES_READ_TOKEN}
```

Export `GH_PACKAGES_READ_TOKEN` in your shell, then install the package with
pnpm:

```sh
pnpm add @nexglobalorg/nex-ui@X.Y.Z
```

Or with npm:

```sh
npm install @nexglobalorg/nex-ui@X.Y.Z
```

Cross-repository CI consumers such as `NexSignVault` require a manual package
access grant under GitHub Packages **Manage Actions access** settings, with
`packages: read` in their workflow. Do not commit tokens, place credentials in
a project `.npmrc`, redirect unrelated dependencies to GitHub Packages, or use
a token with unnecessary repository permissions. See the
[local development guide](./docs/distribution/local-development.md) and
[release process](./docs/distribution/release-process.md) for authentication,
permissions, package access, and retry behavior.

## Quick start

Import components from the package root and load the stylesheet once:

```tsx
import { Button, ThemeProvider, ThemeSwitcher } from "@nexglobalorg/nex-ui";
import "@nexglobalorg/nex-ui/styles.css";

const themeLabels = {
  dark: "Dark",
  light: "Light",
  system: "System",
};

export function App() {
  return (
    <ThemeProvider defaultMode="system">
      <ThemeSwitcher label="Theme mode" labels={themeLabels} />
      <Button>Continue</Button>
    </ThemeProvider>
  );
}
```

## Component gallery

The standalone gallery renders the actual public package components and their
route-based documentation. From a clean checkout:

```sh
pnpm install --frozen-lockfile
pnpm storybook
```

The documentation application lives under `showcase/`. `pnpm showcase` is the
compatible explicit command, and `pnpm build:showcase` builds the production
site into `showcase/dist/` under the `/nex-ui/` GitHub Pages base path
(`pnpm showcase:build` remains an alias). Generated output is ignored by Git;
see [showcase deployment](./docs/distribution/showcase-deployment.md) for the
production base, fallback routing, and workflow.

Routes are directly addressable, including `/components/actions/button` and
`/components/inputs/select`, so examples and API references can be opened,
refreshed, and shared. The live site serves these routes under
`https://nexglobalorg.github.io/nex-ui/` with a `404.html` client-routing
fallback for direct visits and reloads.

## Usage

Import public components and types from the package root, import
`@nexglobalorg/nex-ui/styles.css` once in the application entry point,
and wrap application content in `ThemeProvider` so the theme and scoped tokens
resolve consistently. Do not import private source paths or component files.
Use the component inventory and generated API tables to confirm supported
properties and defaults before composing an interface.

## Light and dark themes

`ThemeProvider` supports light, dark, and system preferences. `ThemeSwitcher`
lets users choose a preference, and system mode resolves through the operating
system preference only when the selected preference is `system`. Documentation
and gallery surfaces use the same semantic token hierarchy in both themes;
only the resolved token values change. The gallery's playground preview also
has an independent preview theme selector so examples can be inspected in
either theme without changing the documentation shell.

## Design tokens and customization

`ThemeProvider` accepts a validated `ThemeConfiguration` for semantic color,
typography, radius, spacing, focus, elevation, and density overrides. The
exported `parseThemeConfiguration` and `themeConfigurationToVariables` helpers
validate settings and inspect generated CSS variables; the
`@nexglobalorg/nex-ui/theme-tokens` entry exposes the supported semantic
color token list.

```tsx
import { Button, ThemeProvider, ThemeSwitcher } from "@nexglobalorg/nex-ui";
import "@nexglobalorg/nex-ui/styles.css";

const customTheme = {
  colors: {
    background: "#ffffff",
    primary: "#1d4ed8",
  },
  density: "compact" as const,
};

export function App() {
  return (
    <ThemeProvider defaultMode="system" storage={null} theme={customTheme}>
      <ThemeSwitcher
        label="Theme mode"
        labels={{ dark: "Dark", light: "Light", system: "System" }}
      />
      <Button>Continue</Button>
    </ThemeProvider>
  );
}
```

See [theme customization](./docs/design/theme-customization.md) and
[theme architecture](./docs/design/theme-architecture.md) for the allowlisted
configuration, scoped themes, and preference behavior.

## Accessibility

Components preserve native semantics and keyboard behavior, expose accessible
names through caller-supplied labels, and maintain visible focus and logical
focus order. Dialogs and anchored overlays use the shared focus and dismissal
contracts; tables and form controls keep their semantic relationships. Theme
contrast, reduced-motion behavior, and responsive reflow are part of the
documentation and verification standards.

## Responsive behavior

Components and shared compositions reflow within their available container
rather than relying only on viewport breakpoints. Wide tables and code regions
own their horizontal scrolling, while action groups and dialogs adapt without
clipping primary content. The gallery renders a persistent sidebar and outline
on desktop and adapts navigation for narrower viewports.

## Motion and transitions

Motion uses shared duration and easing tokens with reduced-motion and no-motion
alternatives. Interactive states, overlays, loading indicators, and content
reveals preserve stable dimensions; components do not fabricate completion or
delay application readiness. `MotionProvider` and `MotionPresence` expose the
shared motion contract.

## Quality standards

The canonical quality command runs the validation sequence: source-comment and
zero-suppression checks, strict ESLint and TypeScript validation, Stylelint,
theme-token validation, dependency-cruiser boundaries, unit tests and coverage,
documentation and design governance, formatting, showcase production build
(`pnpm build:showcase`), package build, package artifact verification, and
isolated consumer verification.
Validation findings are corrected at their source; gates are not suppressed or
weakened. See [quality gates](./docs/engineering/quality-gates.md) for the
execution graph and ownership.

## Development setup

Use Node.js `>=24.18.0` and pnpm `12.18.0`. From a clean checkout:

```sh
pnpm install --frozen-lockfile
pnpm storybook
pnpm quality
```

Canonical validation commands are `pnpm lint`, `pnpm lint:affected`, `pnpm test`,
`pnpm test:affected`, `pnpm typecheck`, `pnpm quality`, and
`pnpm quality:affected`; affected variants use graph-backed affected validation
and fall back to comprehensive validation when changes touch configuration,
shared tooling, or public contracts. Comprehensive `pnpm quality` remains
mandatory before closure and merge.

Focused commands are also available for component tests, documentation checks,
design checks, and package verification. See
[local development](./docs/distribution/local-development.md) and
[documentation standards](./docs/engineering/documentation-standards.md) before
changing components, gallery pages, or screenshots.

## Contributing

Contributions must preserve the package boundary, accessibility behavior,
semantic theme tokens, and zero-suppression quality policy. Read
[CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request and report
vulnerabilities through [SECURITY.md](./SECURITY.md) rather than public issues.
Follow [documentation standards](./docs/engineering/documentation-standards.md)
and [screenshot generation](./docs/engineering/screenshot-generation.md) when
changing documentation or visual examples. Release publication runs only from
the ordered `main` pipeline described in the
[release process](./docs/distribution/release-process.md).

## License

No license has been assigned to this project; the package manifest records
`UNLICENSED` until the owner chooses a license. The packed `LICENSE` file
records the same unlicensed status without granting an open-source license.
