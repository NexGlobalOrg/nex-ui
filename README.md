# Nex UI

<picture>
  <source
    media="(prefers-color-scheme: dark)"
    srcset="./storybook/public/branding/nex-ui-logo-horizontal-dark.svg"
  />
  <img
    src="./storybook/public/branding/nex-ui-logo-horizontal-light.svg"
    alt="Nex UI"
    width="106"
    height="32"
  />
</picture>

[![Quality](https://github.com/GabrielAlmeidaFlores/nex-ui/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/GabrielAlmeidaFlores/nex-ui/actions/workflows/quality.yml)

Nex UI is an independently buildable React component library for reusable
visual primitives, accessible interaction behavior, semantic design tokens,
and light/dark/system themes. It does not depend on NexSignVault.

## Component gallery

The gallery runs independently and displays the actual public package
components. These screenshots are from the gallery with its theme selector.

| Light · desktop                                                                                     | Dark · desktop                                                                                    |
| --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| ![Nex UI component gallery in the light desktop theme](./docs/screenshots/nex-ui-light-desktop.png) | ![Nex UI component gallery in the dark desktop theme](./docs/screenshots/nex-ui-dark-desktop.png) |

| Light · mobile                                                                                    | Dark · mobile                                                                                   |
| ------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| ![Nex UI component gallery in the light mobile theme](./docs/screenshots/nex-ui-light-mobile.png) | ![Nex UI component gallery in the dark mobile theme](./docs/screenshots/nex-ui-dark-mobile.png) |

## Public components

Implemented: `Button`, `IconButton`, `Icon`, `TextInput`, `Select`, `MultiSelect`,
`Checkbox`, `CheckboxGroup`, `RadioGroup`, `Switch`, `Badge`, `Card`,
`EmptyState`, `Spinner`, `Skeleton`, `SkeletonRegion`, `SkeletonText`,
`SkeletonGrid`, `SkeletonList`, `SkeletonTable`, `LoadingState`, `ProgressBar`,
`CircularProgress`, `Popover`, `CommandSearch`, `ThemeProvider`, `ThemeScope`,
and `ThemeSwitcher`.

The skeleton compositions provide caller-labelled busy regions for predictable
text, grid, list, and table content. Placeholder rows remain decorative and
non-interactive; applications retain ownership of loading state and localized
copy.

`Select` provides a controlled or uncontrolled select-only combobox with
grouped options, typeahead, a collision-aware themed listbox, and localized
loading, empty, and validation copy. `ThemeSwitcher` composes this canonical
control rather than rendering a native select.

`MultiSelect` composes a named trigger and focus-managed dialog with the public
CheckboxGroup. It supports repeated native form values, including association
with an external form, while leaving search and option fetching to consumers.

`Checkbox` and `RadioGroup` preserve native input semantics and form
interoperability while owning checked, mixed, focus, disabled, loading, and
invalid visuals. `CheckboxGroup` composes the public Checkbox and serializes
selected values as repeated form entries. `Switch` exposes a boolean preference
with native form behavior and a styled ARIA switch visual.

`FileInput` provides a localized file-selection action with native file and
form semantics. Consumers handle selected-file feedback, validation and upload.

`FileDropzone` provides native selection and drag-and-drop feedback with
caller-owned validation callbacks. `FileUpload` presents caller-supplied file
progress, status, removal and retry contracts without reading files or
performing upload transport.

`CommandSearch` composes a caller-rendered trigger with a responsive,
keyboard-navigable popover. The consumer provides translated copy, grouped
results, loading/error/empty states, and explicit selection behavior.

Generic `Combobox`, `DatePicker`/`Calendar`, `DataTable`,
`Toast`/`Alert`, `Tabs`, and layout primitives are planned, not implemented.
See the [component inventory](./docs/design/COMPONENT_INVENTORY.md) for current
status.

## Development

Requirements: Node.js `>=24.18.0` and pnpm `12.18.0`.

```sh
pnpm install --frozen-lockfile
pnpm quality
pnpm storybook
```

The package emits ESM, TypeScript declarations, and `dist/styles.css`.
Consumers use the public package entry point:

```tsx
import { Button, ThemeProvider } from "@gabrielalmeidaflores/nex-ui";
import "@gabrielalmeidaflores/nex-ui/styles.css";

function App() {
  return (
    <ThemeProvider defaultMode="system">
      <Button>Continue</Button>
    </ThemeProvider>
  );
}
```

The working package identity is `@gabrielalmeidaflores/nex-ui` version
`0.8.1`; this version is an unpublished local integration build. The registry
install example below remains pinned to the published `0.1.0` release.
GitHub Packages requires authentication for npm installs, including public
packages. Configure the scope and a user-level classic token with only the
`read:packages` permission:

```ini
@gabrielalmeidaflores:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_PACKAGES_READ_TOKEN}
```

Set `GH_PACKAGES_READ_TOKEN` in your local shell, then install a specific
version:

```sh
npm install @gabrielalmeidaflores/nex-ui@0.1.0
```

Do not put the token in a project `.npmrc`, commit it, or use a token with
unnecessary repository permissions. For release and independent consumer
validation, see [release process](./docs/distribution/RELEASE_PROCESS.md) and
[local development](./docs/distribution/LOCAL_DEVELOPMENT.md).
For validated theme customization, see the
[theme architecture](./docs/design/THEME_ARCHITECTURE.md).

## Design and architecture

- [Brand identity and logo usage](./docs/design/BRAND_IDENTITY.md)
- [Design tokens](./docs/design/DESIGN_TOKENS.md)
- [Package architecture](./docs/architecture/PACKAGE_ARCHITECTURE.md)
- [Quality gates](./docs/engineering/QUALITY_GATES.md)
- [Agent instruction governance](./docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md)

The brand assets live only in the standalone gallery and documentation. They
are not included in the reusable runtime package. No license has been assigned
to this project.
