import { useState } from "react";

import { Button, ThemeProvider, ThemeScope, ThemeSwitcher } from "@/index.js";
import type { ThemeConfiguration } from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import {
  jsxSnippet,
  readPlaygroundOption,
} from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Caller-branded color overrides used by theme scope documentation examples.
 */
const showcaseBrandTheme: ThemeConfiguration = {
  colors: {
    "primary-foreground": "#ffffff",
    primary: "#635bdb",
    skeleton: "#c5bfe8",
    "surface-overlay": "#f8f6ff",
  },
};

/**
 * Renders a scoped ThemeProvider preview for playground control values.
 *
 * @param props - Current playground control values.
 * @returns A provider that themes a local scope container.
 */
function ThemeProviderPlayground({ values }: PlaygroundRenderProps) {
  const [scope, setScope] = useState<HTMLDivElement | null>(null);
  const mode = readPlaygroundOption(
    values,
    "defaultMode",
    ["light", "dark", "system"] as const,
    "system",
  );
  return (
    <div ref={setScope}>
      {scope === null ? null : (
        <ThemeProvider defaultMode={mode} scope={scope} storage={null}>
          <Button>Provider scoped action</Button>
        </ThemeProvider>
      )}
    </div>
  );
}

/**
 * Renders a ThemeScope preview for playground control values.
 *
 * @param props - Current playground control values.
 * @returns A scoped branded button example.
 */
function ThemeScopePlayground({ values }: PlaygroundRenderProps) {
  const resolvedTheme = readPlaygroundOption(
    values,
    "resolvedTheme",
    ["light", "dark"] as const,
    "light",
  );
  return (
    <ThemeScope
      className="brandScope"
      resolvedTheme={resolvedTheme}
      theme={showcaseBrandTheme}
    >
      <Button>Scoped brand</Button>
    </ThemeScope>
  );
}

/**
 * Renders a scoped dark ThemeProvider example without affecting the gallery.
 *
 * @returns A locally scoped provider preview.
 */
function ThemeProviderExample() {
  const [scope, setScope] = useState<HTMLDivElement | null>(null);
  return (
    <div ref={setScope}>
      {scope === null ? null : (
        <ThemeProvider defaultMode="dark" scope={scope} storage={null}>
          <Button>Dark provider scope</Button>
        </ThemeProvider>
      )}
    </div>
  );
}

/**
 * Renders the persistent theme preference selection control in the gallery.
 *
 * @returns A localized light, dark, and system preference selector.
 */
function ThemeSwitcherExample() {
  return (
    <ThemeSwitcher
      label="Theme mode"
      labels={{ dark: "Dark", light: "Light", system: "System" }}
    />
  );
}

/**
 * Documentation entries for theme providers, scopes, and preference controls.
 */
export const foundationsDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not mount multiple root providers against the same document scope in one application; use ThemeScope for local overrides.",
      "Do not store product workflow flags or business state in provider props.",
    ],
    accessibility: [
      "Applies resolved theme attributes to the configured scope so component contrast follows semantic tokens.",
      "Keeps theme preference controls separate from provider state and lets consumers supply localized labels.",
    ],
    category: "foundations",
    componentName: "ThemeProvider",
    composition:
      "Wrap the application root once, choose the initial preference policy, and compose ThemeSwitcher for runtime selection. Use ThemeScope when a subtree needs a fixed resolved theme or brand override.",
    discouraged: [
      "Passing a new storage adapter object on every render and recreating provider subscriptions.",
      "Reading or mutating the provider's DOM theme attributes from application code instead of using the public hook.",
    ],
    examples: [
      {
        code: `const [scope, setScope] = useState<HTMLDivElement | null>(null);

<div ref={setScope}>
  {scope && (
    <ThemeProvider defaultMode="dark" scope={scope} storage={null}>
      <Button>Dark provider scope</Button>
    </ThemeProvider>
  )}
</div>`,
        description:
          "A provider scoped to a local container applies resolved theme variables without changing the document scope.",
        id: "theme-provider-scoped",
        render: () => <ThemeProviderExample />,
        title: "Scoped provider example",
      },
    ],
    importExample:
      'import { ThemeProvider, ThemeSwitcher } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "ThemeProvider owns no keyboard interaction; the public ThemeSwitcher or a consumer control triggers preference changes.",
    ],
    mistakes: [
      "Mounting a second root provider without a local scope and overwriting the document theme.",
      "Ignoring storage errors instead of supplying onStorageError for observability.",
      "Resolving system preference once and never reacting to operating-system changes.",
    ],
    motion:
      "Motion preference remains owned by MotionProvider; ThemeProvider does not change transitions.",
    playground: {
      code: (values) => {
        const mode = readPlaygroundOption(
          values,
          "defaultMode",
          ["light", "dark", "system"] as const,
          "system",
        );
        return jsxSnippet(
          "ThemeProvider",
          { defaultMode: mode },
          "<Button>Provider scoped action</Button>",
        );
      },
      controls: [
        {
          defaultValue: "system",
          id: "defaultMode",
          kind: "select",
          label: "Default mode",
          options: ["light", "dark", "system"],
        },
      ],
      description:
        "Choose the initial preference applied to a locally scoped provider.",
      render: ThemeProviderPlayground,
    },
    propsTypes: [
      "ThemeProviderProps",
      "ThemePreference",
      "ThemePreferenceStorage",
    ],
    purpose:
      "Supplies theme preference state, resolves system light/dark mode, persists the chosen preference through an adapter, and applies semantic theme variables to a target scope.",
    recommended: [
      "Mount one root ThemeProvider in the consuming application and read preferences with useTheme.",
      "Use storage={null} in embedded previews and tests where persistence is not wanted.",
    ],
    responsive:
      "The provider has no layout; applied variables work in any responsive container or viewport.",
    sizes: [],
    slug: "theme-provider",
    states: [
      "Light, dark, and system preferences resolve through controlled mode, initialMode, persisted choice, defaultMode, and system media queries.",
      "Storage read or write failures route to onStorageError instead of throwing during render.",
    ],
    summary:
      "Theme preference state, system resolution, persistence adapter, and theme variable application.",
    theme:
      "Writes light or dark semantic token values and optional validated brand overrides to the document root or a supplied scope element.",
    usage: [
      "Wrap the application root to provide light, dark, and system theme support.",
      "Use controlled mode with onModeChange when preference state belongs to application settings.",
      "Scope a provider to a local element for embedded previews or isolated documentation demos.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use ThemeScope to implement arbitrary CSS injection or product-specific theme rules outside the validated ThemeConfiguration contract.",
      "Do not wrap every component in a scope; scope at a meaningful product region or embedded preview boundary.",
    ],
    accessibility: [
      "Theme overrides keep semantic token roles and let focus rings, borders, and text remain theme-aware.",
      "Portal overlays from covered components mirror the nearest theme scope instead of falling back to the document theme.",
    ],
    category: "foundations",
    componentName: "ThemeScope",
    composition:
      "Use ThemeScope around a preview surface, document card, or embedded experience that needs a fixed resolved theme or brand override while the surrounding application keeps its own preference.",
    discouraged: [
      "Hardcoding dozens of unrelated CSS variables inside a scope instead of validated theme color tokens.",
      "Nesting theme scopes without a clear ownership boundary for overlays and portals.",
    ],
    examples: [
      storyExample(
        "theme-scope",
        "theme-scope-brand",
        "Scoped brand overrides",
        "A local scope resolves a light theme and brand colors for buttons, selection, and skeleton surfaces.",
        `<ThemeScope
  resolvedTheme="light"
  theme={{
    colors: {
      primary: "#635bdb",
      "primary-foreground": "#ffffff",
      skeleton: "#c5bfe8",
      "surface-overlay": "#f8f6ff",
    },
  }}
>
  <Button>Scoped brand</Button>
  <Select label="Scoped selection" options={options} />
  <SkeletonText lines={2} />
</ThemeScope>`,
      ),
    ],
    importExample: 'import { ThemeScope } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "ThemeScope adds no keyboard behavior; focus order follows the wrapped components.",
    ],
    mistakes: [
      "Passing unvalidated color strings in an ad hoc style attribute instead of the typed theme prop.",
      "Forgetting that portalled overlays read the nearest scope at open time.",
    ],
    motion:
      "ThemeScope does not control motion; nested MotionProvider or the document preference applies.",
    playground: {
      code: (values) => {
        const resolvedTheme = readPlaygroundOption(
          values,
          "resolvedTheme",
          ["light", "dark"] as const,
          "light",
        );
        return `<ThemeScope resolvedTheme="${resolvedTheme}" theme={brandTheme}>
  <Button>Scoped brand</Button>
</ThemeScope>`;
      },
      controls: [
        {
          defaultValue: "light",
          id: "resolvedTheme",
          kind: "select",
          label: "Resolved theme",
          options: ["light", "dark"],
        },
      ],
      description:
        "Switch the resolved scope theme while keeping the caller brand palette.",
      render: ThemeScopePlayground,
    },
    propsTypes: ["ThemeScopeProps", "ResolvedTheme", "ThemeConfiguration"],
    purpose:
      "Applies a nested resolved light or dark theme and validated brand color overrides to a subtree without changing the application preference.",
    recommended: [
      "Resolve the scope theme explicitly when the region must not follow the surrounding preference.",
      "Keep brand overrides in one shared ThemeConfiguration object.",
    ],
    responsive:
      "Scope elements inherit the layout of their container; theme variables do not affect sizing or responsiveness.",
    sizes: [],
    slug: "theme-scope",
    states: [
      "Resolved light or dark mode applies immediately to descendant components.",
      "Caller color configuration is validated before variables are applied; omitted tokens inherit from the resolved theme.",
    ],
    summary:
      "Nested resolved theme and validated brand override scope for a subtree or embedded preview.",
    theme:
      "Overrides semantic custom properties only for descendants and mirrors the nearest scope into portalled overlays such as Popover.",
    usage: [
      "Apply a fixed light or dark resolved theme to an embedded region or preview.",
      "Override primary and status color roles for a branded surface without duplicating component CSS.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use ThemeSwitcher when the application needs a custom design for preference selection or a non-theme setting; compose Select and Icon directly.",
      "Do not omit localized labels or variant labels; ThemeSwitcher owns no translation strings.",
    ],
    accessibility: [
      "Renders a labelled Select with native combobox keyboard support and localized accessible names.",
      "The decorative icon is owned by the component; callers supply accessible label text through label and labels.",
    ],
    category: "foundations",
    componentName: "ThemeSwitcher",
    composition:
      "Place ThemeSwitcher in a stable application header or settings region inside the root ThemeProvider. It updates the provider preference and persists the choice through the provider storage adapter.",
    discouraged: [
      "Reimplementing a theme dropdown with raw native selects instead of reusing ThemeSwitcher.",
      "Positioning the switcher inside transient overlays where it can lose focus context.",
    ],
    examples: [
      {
        code: `<ThemeSwitcher
  label="Theme mode"
  labels={{ dark: "Dark", light: "Light", system: "System" }}
/>`,
        description:
          "The switcher reads the current preference and updates the surrounding ThemeProvider.",
        id: "theme-switcher-basic",
        render: () => <ThemeSwitcherExample />,
        title: "Light, dark, and system selection",
      },
    ],
    importExample: 'import { ThemeSwitcher } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Uses the Select combobox contract: Enter, Space, or arrow keys open the list, arrows move the active option, and Escape closes it while focus returns to the trigger.",
    ],
    mistakes: [
      "Hardcoding English labels inside a wrapper instead of passing localized labels from the consumer.",
      "Rendering the switcher outside ThemeProvider, which causes useTheme to throw.",
    ],
    motion:
      "Theme selection uses the shared popover motion tokens and respects reduced motion.",
    propsTypes: [
      "ThemeSwitcherProps",
      "ThemeSwitcherLabels",
      "ThemePreference",
    ],
    purpose:
      "Provides a localized light, dark, and system preference selector composed from public Select and Icon primitives.",
    recommended: [
      "Use it as the default runtime preference control in an application header.",
      "Supply complete labels for all three preference values in the consumer's language.",
    ],
    responsive:
      "The control keeps its compact trigger width; the listbox uses the shared collision-aware overlay placement in narrow viewports.",
    sizes: [],
    slug: "theme-switcher",
    states: [
      "Reflects light, dark, and system preferences from the surrounding provider.",
      "Open, selected, and closed states follow the shared Select combobox behavior.",
    ],
    summary:
      "Localized light, dark, and system preference selection composed from Select and Icon.",
    theme:
      "Uses semantic tokens for trigger, listbox, focus, and selected states in every resolved theme.",
    usage: [
      "Place a persistent theme preference control in the application header or settings panel.",
      "Use it wherever the consumer already uses the public Select and Icon components.",
    ],
    variants: [],
  },
];
