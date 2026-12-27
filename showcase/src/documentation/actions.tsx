import { Button, Icon, IconButton } from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import {
  jsxSnippet,
  readPlaygroundBoolean,
  readPlaygroundNumber,
  readPlaygroundOption,
} from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Icon names offered by the Icon documentation playground.
 */
const iconPlaygroundNames = [
  "arrow-right",
  "bell",
  "file-signature",
  "search",
  "shield-check",
] as const;

/**
 * Renders the Button playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A live Button preview.
 */
function ButtonPlayground({ values }: PlaygroundRenderProps) {
  const variant = readPlaygroundOption(
    values,
    "variant",
    ["primary", "secondary", "outline", "ghost", "destructive"] as const,
    "primary",
  );
  const size = readPlaygroundOption(
    values,
    "size",
    ["sm", "md", "lg"] as const,
    "md",
  );
  return (
    <Button
      disabled={readPlaygroundBoolean(values, "disabled")}
      loading={readPlaygroundBoolean(values, "loading")}
      loadingLabel="Saving changes"
      size={size}
      variant={variant}
    >
      Save changes
    </Button>
  );
}

/**
 * Renders the IconButton playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A live IconButton preview.
 */
function IconButtonPlayground({ values }: PlaygroundRenderProps) {
  const icon = readPlaygroundOption(
    values,
    "icon",
    iconPlaygroundNames,
    "search",
  );
  const size = readPlaygroundOption(
    values,
    "size",
    ["sm", "md", "lg"] as const,
    "md",
  );
  return (
    <IconButton
      disabled={readPlaygroundBoolean(values, "disabled")}
      icon={icon}
      label="Example action"
      loading={readPlaygroundBoolean(values, "loading")}
      loadingLabel="Working"
      size={size}
    />
  );
}

/**
 * Renders the Icon playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A live Icon preview.
 */
function IconPlayground({ values }: PlaygroundRenderProps) {
  const name = readPlaygroundOption(
    values,
    "name",
    iconPlaygroundNames,
    "search",
  );
  const size = readPlaygroundNumber(values, "size", 24);
  return <Icon name={name} size={size} />;
}

/**
 * Documentation entries for action components.
 */
export const actionsDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not use Button for navigation to another URL; render an anchor styled by the consumer or a link component.",
      "Do not use destructive buttons for non-destructive secondary actions or place them before the primary action.",
    ],
    accessibility: [
      "Preserves native button semantics, type, disabled behavior, and keyboard activation.",
      "Loading state sets aria-busy and exposes the localized loadingLabel as status; disabled state uses the native attribute.",
      "Visible focus follows semantic focus-ring tokens in every theme.",
    ],
    category: "actions",
    componentName: "Button",
    composition:
      "Compose page headers, forms, and dialogs with one primary action and secondary outline or ghost actions. Put destructive entity actions in DropdownMenu or a confirmation AlertDialog.",
    discouraged: [
      "Using an icon-only Button with no accessible label instead of IconButton.",
      "Disabling a submit button without explaining why or showing validation feedback.",
    ],
    examples: [
      storyExample(
        "button",
        "button-variants",
        "Variants, loading, and icon layouts",
        "All semantic variants, loading states, compound icon layouts, and RTL content arrangement render with shared dimensions.",
        `<Button>Primary</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button loading loadingLabel="Saving changes">Save</Button>
<Button loading variant="outline">
  <Icon name="check" size={16} />
  Save with icons
  <Icon name="arrow-right" size={16} />
</Button>
<Button contentLayout="custom" dir="rtl" loading>Saving in RTL</Button>`,
      ),
    ],
    importExample: 'import { Button } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter and Space activate the button through native button behavior.",
      "Loading disables repeated activation while keeping the reserved content layout stable.",
    ],
    mistakes: [
      "Passing a non-button element as a child of Button instead of composing text and approved icons.",
      "Using the loading prop without a localized loadingLabel.",
      "Changing button width between idle and loading states instead of using contentLayout where custom composition is required.",
    ],
    motion:
      "Loading indicators respect reduced and disabled motion through shared motion primitives.",
    playground: {
      code: (values) =>
        jsxSnippet(
          "Button",
          {
            disabled: readPlaygroundBoolean(values, "disabled"),
            loading: readPlaygroundBoolean(values, "loading"),
            loadingLabel: readPlaygroundBoolean(values, "loading")
              ? "Saving changes"
              : undefined,
            size: readPlaygroundOption(
              values,
              "size",
              ["sm", "md", "lg"] as const,
              "md",
            ),
            variant: readPlaygroundOption(
              values,
              "variant",
              [
                "primary",
                "secondary",
                "outline",
                "ghost",
                "destructive",
              ] as const,
              "primary",
            ),
          },
          "Save changes",
        ),
      controls: [
        {
          defaultValue: "primary",
          id: "variant",
          kind: "select",
          label: "Variant",
          options: ["primary", "secondary", "outline", "ghost", "destructive"],
        },
        {
          defaultValue: "md",
          id: "size",
          kind: "select",
          label: "Size",
          options: ["sm", "md", "lg"],
        },
        {
          defaultValue: false,
          id: "disabled",
          inherited: true,
          kind: "boolean",
          label: "Disabled",
        },
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
        },
      ],
      description:
        "Change variant, size, disabled, and loading props on the live button.",
      render: ButtonPlayground,
    },
    propsTypes: [
      "ButtonProps",
      "ButtonVariant",
      "ButtonSize",
      "ButtonContentLayout",
    ],
    purpose:
      "Triggers an application action with semantic variants, sizes, loading state, and caller-composed content through native button semantics.",
    recommended: [
      "Use primary for the single most important action and outline or ghost for secondary actions.",
      "Use loading with a localized loadingLabel for actions that wait on a request.",
      'Use contentLayout="custom" only when leading and trailing icons or RTL content need explicit placement.',
    ],
    responsive:
      "Buttons keep their intrinsic size and can wrap in responsive action rows; page-level composition owns stacking at narrow widths.",
    sizes: ["sm", "md", "lg", "icon"],
    slug: "button",
    states: [
      "Loading shows a decorative spinner, reserves layout, sets aria-busy, and exposes loadingLabel as status.",
      "Disabled uses native disabled semantics and prevents activation.",
      "Hover, active, and focus-visible states use primary-derived semantic tokens.",
    ],
    summary:
      "Primary, secondary, outline, ghost, and destructive actions with sizes, loading, and icon layouts.",
    theme:
      "Uses semantic variant tokens derived from the scoped brand primary plus neutral surfaces and borders in light and dark themes.",
    usage: [
      "Trigger form submission, confirmation, and other direct actions.",
      "Compose action rows with one primary action and secondary variants.",
      "Represent pending actions with the built-in loading state instead of disabling without feedback.",
    ],
    variants: ["primary", "secondary", "outline", "ghost", "destructive"],
  },
  {
    avoid: [
      "Do not use IconButton for actions whose meaning is not obvious from a standard icon; use a labeled Button.",
      "Do not omit the required label prop or use an icon as decoration inside a text button.",
    ],
    accessibility: [
      "Requires a localized label for the accessible name; the rendered icon is decorative.",
      "Preserves native button keyboard behavior, focus-visible, disabled, and loading announcements.",
    ],
    category: "actions",
    componentName: "IconButton",
    composition:
      "Use IconButton for compact contextual controls such as dialog close actions, search clear actions, toolbars, and overlay triggers. Keep the accessible label specific to the action and entity.",
    discouraged: [
      "Using IconButton as the only way to discover a primary workflow action.",
      "Reworking dimensions with product-specific sizing overrides instead of the public size prop.",
    ],
    examples: [
      storyExample(
        "icon-button",
        "icon-button-loading",
        "Icon action with loading state",
        "A labelled icon-only action reserves its slot while pending.",
        `<IconButton
  icon="search"
  label="Search"
  loading
  loadingLabel="Searching"
/>`,
      ),
    ],
    importExample: 'import { IconButton } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Enter and Space activate the native button; focus order matches surrounding toolbar or form order.",
    ],
    mistakes: [
      "Reusing a generic label such as Close for every row action instead of entity-specific accessible names.",
      "Replacing the label with a tooltip and leaving the button unnamed.",
    ],
    motion: "The loading spinner follows the shared reduced-motion behavior.",
    playground: {
      code: (values) => {
        const icon = readPlaygroundOption(
          values,
          "icon",
          iconPlaygroundNames,
          "search",
        );
        const loading = readPlaygroundBoolean(values, "loading");
        return jsxSnippet("IconButton", {
          disabled: readPlaygroundBoolean(values, "disabled"),
          icon,
          label: "Example action",
          loading,
          loadingLabel: loading ? "Working" : undefined,
          size: readPlaygroundOption(
            values,
            "size",
            ["sm", "md", "lg"] as const,
            "md",
          ),
        });
      },
      controls: [
        {
          defaultValue: "search",
          id: "icon",
          kind: "select",
          label: "Icon",
          options: [...iconPlaygroundNames],
        },
        {
          defaultValue: "md",
          id: "size",
          inherited: true,
          kind: "select",
          label: "Size",
          options: ["sm", "md", "lg"],
        },
        {
          defaultValue: false,
          id: "disabled",
          inherited: true,
          kind: "boolean",
          label: "Disabled",
        },
        {
          defaultValue: false,
          id: "loading",
          inherited: true,
          kind: "boolean",
          label: "Loading",
        },
      ],
      description:
        "Change the approved icon, size, disabled, and loading states.",
      render: IconButtonPlayground,
    },
    propsTypes: ["IconButtonProps", "ButtonSize", "IconName"],
    purpose:
      "Renders an accessible icon-only action with native button behavior, shared sizes, and a reserved loading state.",
    recommended: [
      "Use for compact contextual actions where an approved icon communicates the intent.",
      "Describe the action and target in label, for example Close example dialog or Actions for Agreement.",
    ],
    responsive:
      "Keeps a stable square target per size and remains usable in constrained toolbars, dialog headers, and input action slots.",
    sizes: ["sm", "md", "lg"],
    slug: "icon-button",
    states: [
      "Loading shows a spinner in the icon slot, preserves width, and announces loadingLabel.",
      "Disabled and focus-visible states use native button semantics and semantic tokens.",
    ],
    summary:
      "Icon-only action with a required accessible label, shared sizes, and loading state.",
    theme:
      "Follows the enclosing Button colors from the scoped brand primary and neutral surfaces.",
    usage: [
      "Open or close overlays, clear inputs, and trigger row or toolbar actions.",
      "Use in constrained spaces where a labeled button would crowd the layout.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Icon as a text substitute for a label or as an alternative to semantic illustrative assets.",
      "Do not import Lucide icons directly in consumer components; use the approved IconName set.",
    ],
    accessibility: [
      "Decorative by default with aria-hidden; labelled use should supply an accessible name through supported attributes.",
      "Icons are not focusable and never substitute for text labels in controls.",
    ],
    category: "actions",
    componentName: "Icon",
    composition:
      "Compose Icon inside Button, IconButton, EmptyState, Badge-adjacent status rows, or custom layout while keeping the icon adapter as the only vendor import boundary.",
    discouraged: [
      "Adding arbitrary SVG markup for an icon already available in the approved icon map.",
      "Relying on color alone for icon meaning without accompanying text or accessible context.",
    ],
    examples: [
      storyExample(
        "icon",
        "icon-approved-set",
        "Approved icon identifiers",
        "A small sample of the stable icon contract used across actions, status, and feedback components.",
        `<Icon name="arrow-right" size={18} />
<Icon name="file-signature" size={18} />
<Icon name="shield-check" size={18} />`,
      ),
    ],
    importExample: 'import { Icon } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Icons are non-interactive and expose no keyboard behavior on their own.",
    ],
    mistakes: [
      "Passing an unsupported icon name and expecting a fallback glyph.",
      "Marking a meaningful icon as decorative without providing adjacent text.",
    ],
    motion:
      "Icon rendering is static unless a surrounding component applies motion.",
    playground: {
      code: (values) =>
        jsxSnippet("Icon", {
          name: readPlaygroundOption(
            values,
            "name",
            iconPlaygroundNames,
            "search",
          ),
          size: readPlaygroundNumber(values, "size", 24),
        }),
      controls: [
        {
          defaultValue: "search",
          id: "name",
          kind: "select",
          label: "Icon name",
          options: [...iconPlaygroundNames],
        },
        {
          defaultValue: 24,
          id: "size",
          kind: "number",
          label: "Size",
          max: 32,
          min: 16,
          step: 4,
        },
      ],
      description: "Change the approved icon identifier and rendered size.",
      render: IconPlayground,
    },
    propsTypes: ["IconProps", "IconName"],
    purpose:
      "Renders a vendor-independent icon from the approved icon map with stable names and theme-aware color inheritance.",
    recommended: [
      "Use approved IconName values and let surrounding Button or IconButton label the action.",
      "Size icons consistently with adjacent text and control heights.",
    ],
    responsive:
      "Icons inherit current color and stay square at the requested size; surrounding layout owns reflow.",
    sizes: ["16", "20", "24", "32"],
    slug: "icon",
    states: [
      "Icons inherit current color and semantic tokens; state is supplied by the surrounding component.",
      "Decorative icons are hidden from assistive technology.",
    ],
    summary:
      "Stable, vendor-independent icon identifiers rendered through the approved icon adapter.",
    theme:
      "Uses currentColor so surrounding semantic text, status, or button tokens remain correct in both themes.",
    usage: [
      "Add a consistent symbol to buttons, feedback states, or status labels.",
      "Reference approved icon identifiers instead of importing vendor icon libraries directly.",
    ],
    variants: [],
  },
];
