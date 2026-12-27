import type { ComponentType, ReactNode } from "react";

/**
 * Stable identifiers for documentation categories.
 *
 * @remarks
 * Category identifiers drive grouping and ordering while labels remain display
 * copy in the documentation page.
 */
export type ShowcaseCategoryId =
  | "getting-started"
  | "foundations"
  | "actions"
  | "inputs"
  | "data-display"
  | "layout"
  | "feedback"
  | "overlays"
  | "motion"
  | "composition-patterns";

/**
 * Display metadata for one documentation category.
 */
export interface ShowcaseCategory {
  /** Stable category identifier used by documentation metadata. */
  readonly id: ShowcaseCategoryId;
  /** Visible category heading in the documentation page. */
  readonly label: string;
  /** Short sentence describing the components in the category. */
  readonly description: string;
}

/**
 * Supported value kinds for one interactive documentation property control.
 */
export type PropertyControlKind = "boolean" | "select" | "number" | "text";

/**
 * One interactive property control rendered beside a component playground.
 */
export interface PropertyControl {
  /** Stable identifier matching a property read by the playground. */
  readonly id: string;
  /** Visible and accessible control label. */
  readonly label: string;
  /** Control interaction kind aligned with the property contract. */
  readonly kind: PropertyControlKind;
  /** Selectable string options for a select control. */
  readonly options?: readonly string[];
  /** Initial value used when the documentation page mounts. */
  readonly defaultValue: PlaygroundValue;
  /** Inclusive minimum accepted by a number control. */
  readonly min?: number;
  /** Inclusive maximum accepted by a number control. */
  readonly max?: number;
  /** Increment applied by a number control. */
  readonly step?: number;
  /** Optional placeholder copy for text and number controls. */
  readonly placeholder?: string;
  /** Other control values required before this control is enabled. */
  readonly enabledWhen?: Readonly<Record<string, PlaygroundValue>>;
  /** Whether a boolean control toggles presence of an optional content prop. */
  readonly presence?: boolean;
  /** Whether the control edits an inherited native or base component prop. */
  readonly inherited?: boolean;
  /** Whether the control drives preview-only derived state rather than one prop. */
  readonly derived?: boolean;
}

/**
 * One playground control value.
 */
export type PlaygroundValue = string | boolean | number;

/**
 * Current playground property values keyed by control identifier.
 */
export type PlaygroundValues = Readonly<Record<string, PlaygroundValue>>;

/**
 * Props supplied to one interactive documentation playground component.
 */
export interface PlaygroundRenderProps {
  /** Current control values selected by the reader. */
  readonly values: PlaygroundValues;
}

/**
 * Interactive property playground metadata and renderer for one component.
 */
export interface ComponentPlayground {
  /** Short explanation of what the controls change. */
  readonly description: string;
  /** Whether the preview exposes responsive viewport width options. */
  readonly viewportPreview?: boolean;
  /** Ordered property controls rendered in the controls region. */
  readonly controls: readonly PropertyControl[];
  /** Builds the copyable source reflecting the current control values. */
  readonly code: (values: PlaygroundValues) => string;
  /** Renders the live public component preview for the selected values. */
  readonly render: ComponentType<PlaygroundRenderProps>;
}

/**
 * One live documentation example with copyable source.
 */
export interface ComponentExample {
  /** Stable example identifier used for React keys and copy labels. */
  readonly id: string;
  /** Visible example heading. */
  readonly title: string;
  /** Concise sentence describing the realistic scenario or state. */
  readonly description: string;
  /** Copyable source matching the rendered example. */
  readonly code: string;
  /** Renders the live public component example. */
  readonly render: () => ReactNode;
}

/**
 * Complete documentation entry for one exported public UI component.
 */
export interface ComponentDocumentation {
  /** Exported public component name. */
  readonly componentName: string;
  /** Stable URL-friendly identifier used for anchors and tests. */
  readonly slug: string;
  /** Documentation category containing the entry. */
  readonly category: ShowcaseCategoryId;
  /** Concise one-line summary shown beneath the component heading. */
  readonly summary: string;
  /** Sentence explaining the component's responsibility and generic boundary. */
  readonly purpose: string;
  /** Recommended usage guidance for the component. */
  readonly usage: readonly string[];
  /** Situations where the component should not be used. */
  readonly avoid: readonly string[];
  /** Copyable public package import statement. */
  readonly importExample: string;
  /** Interactive property playground when the component has meaningful props. */
  readonly playground?: ComponentPlayground;
  /** Live basic and realistic composition examples with copyable source. */
  readonly examples: readonly ComponentExample[];
  /** Supported visual variants, or an empty list when not applicable. */
  readonly variants: readonly string[];
  /** Supported sizes, or an empty list when not applicable. */
  readonly sizes: readonly string[];
  /** Supported loading, disabled, invalid, empty, and error states. */
  readonly states: readonly string[];
  /** Keyboard interaction behavior. */
  readonly keyboard: readonly string[];
  /** Accessibility requirements and built-in semantics. */
  readonly accessibility: readonly string[];
  /** Responsive layout behavior and container constraints. */
  readonly responsive: string;
  /** Theme compatibility and token usage. */
  readonly theme: string;
  /** Motion and reduced-motion behavior. */
  readonly motion: string;
  /** Guidance for composing the component into realistic interfaces. */
  readonly composition: string;
  /** Common implementation mistakes. */
  readonly mistakes: readonly string[];
  /** Recommended usage patterns. */
  readonly recommended: readonly string[];
  /** Discouraged usage patterns. */
  readonly discouraged: readonly string[];
  /** Public exported TypeScript type names that describe this component. */
  readonly propsTypes: readonly string[];
}

/**
 * Canonical documentation category order and descriptions.
 */
export const showcaseCategories: readonly ShowcaseCategory[] = [
  {
    id: "getting-started",
    label: "Getting Started",
    description: "Install, import, and theme the package.",
  },
  {
    id: "foundations",
    label: "Foundations",
    description: "Theme providers, scopes, and preference controls.",
  },
  {
    id: "actions",
    label: "Actions",
    description: "Buttons, icon buttons, and icons.",
  },
  {
    id: "inputs",
    label: "Inputs",
    description: "Text, selection, file, and choice controls.",
  },
  {
    id: "data-display",
    label: "Data Display",
    description: "Tables, badges, pagination, and filter indicators.",
  },
  {
    id: "layout",
    label: "Layout",
    description: "Page structure and reusable surfaces.",
  },
  {
    id: "feedback",
    label: "Feedback",
    description: "Loading, progress, empty, and notification states.",
  },
  {
    id: "overlays",
    label: "Overlays",
    description: "Dialogs, popovers, menus, and search surfaces.",
  },
  {
    id: "motion",
    label: "Motion",
    description: "Motion preference and presence behavior.",
  },
  {
    id: "composition-patterns",
    label: "Composition Patterns",
    description: "Application-independent compositions.",
  },
];

/**
 * Builds initial playground values from control defaults.
 *
 * @param controls - Playground controls in render order.
 * @returns Initial values keyed by control identifier.
 */
export function getPlaygroundInitialValues(
  controls: readonly PropertyControl[],
): PlaygroundValues {
  const values: Record<string, PlaygroundValue> = {};
  for (const control of controls) {
    values[control.id] = control.defaultValue;
  }
  return values;
}

/**
 * Reads a boolean playground control value.
 *
 * @param values - Current playground values.
 * @param id - Control identifier to read.
 * @returns Whether the control is enabled.
 */
export function readPlaygroundBoolean(
  values: PlaygroundValues,
  id: string,
): boolean {
  return values[id] === true;
}

/**
 * Reads a string playground control value constrained to known options.
 *
 * @typeParam T - Allowed string option value union.
 * @param values - Current playground values.
 * @param id - Control identifier to read.
 * @param options - Allowed string options.
 * @param fallback - Value returned when the control is missing or unknown.
 * @returns One of the supplied options.
 */
export function readPlaygroundOption<T extends string>(
  values: PlaygroundValues,
  id: string,
  options: readonly T[],
  fallback: T,
): T {
  const value = values[id];
  if (typeof value !== "string") return fallback;
  const matched = options.find((option) => option === value);
  return matched ?? fallback;
}

/**
 * Reads a numeric playground control value with a safe fallback.
 *
 * @param values - Current playground values.
 * @param id - Control identifier to read.
 * @param fallback - Value returned when the control is missing or not finite.
 * @returns Finite numeric control value.
 */
export function readPlaygroundNumber(
  values: PlaygroundValues,
  id: string,
  fallback: number,
): number {
  const value = values[id];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
}

/**
 * Reads a text playground control value with a safe fallback.
 *
 * @param values - Current playground values.
 * @param id - Control identifier to read.
 * @param fallback - Value returned when the control is missing or not a string.
 * @returns Current string value or fallback.
 */
export function readPlaygroundText(
  values: PlaygroundValues,
  id: string,
  fallback: string,
): string {
  const value = values[id];
  return typeof value === "string" ? value : fallback;
}

/**
 * Checks whether one control's dependencies are currently satisfied.
 *
 * @param control - Control definition with optional enabledWhen dependencies.
 * @param values - Current playground values.
 * @returns Whether the control may be edited.
 */
export function isPlaygroundControlEnabled(
  control: PropertyControl,
  values: PlaygroundValues,
): boolean {
  if (control.enabledWhen === undefined) return true;
  return Object.entries(control.enabledWhen).every(
    ([id, expectedValue]) => values[id] === expectedValue,
  );
}

/**
 * Checks whether current playground values equal all control defaults.
 *
 * @param values - Current playground values.
 * @param controls - Playground control definitions.
 * @returns Whether every control has its initial default value.
 */
export function arePlaygroundValuesAtDefaults(
  values: PlaygroundValues,
  controls: readonly PropertyControl[],
): boolean {
  return controls.every(
    (control) => values[control.id] === control.defaultValue,
  );
}

/**
 * Formats one JSX attribute value for a copyable source snippet.
 *
 * @param name - JSX attribute identifier written before the equals sign.
 * @param value - Attribute value; false and undefined are omitted.
 * @returns The formatted attribute text, or an empty string when omitted.
 */
function formatSnippetAttribute(
  name: string,
  value: string | number | boolean | undefined,
): string {
  if (value === undefined || value === false) return "";
  if (value === true) return ` ${name}`;
  if (typeof value === "number") return ` ${name}={${value}}`;
  return ` ${name}=${JSON.stringify(value)}`;
}

/**
 * Builds a single-line JSX snippet for copyable playground source.
 *
 * @param componentName - Exported component name.
 * @param attributes - Attribute values; false and undefined attributes are omitted.
 * @param children - Optional raw JSX children text.
 * @returns Formatted JSX element source.
 */
export function jsxSnippet(
  componentName: string,
  attributes: Readonly<Record<string, string | number | boolean | undefined>>,
  children?: string,
): string {
  const attributeText = Object.entries(attributes)
    .map(([name, value]) => formatSnippetAttribute(name, value))
    .join("");
  const openTag = `<${componentName}${attributeText}`;
  if (children === undefined) return `${openTag} />`;
  return `${openTag}>${children}</${componentName}>`;
}
