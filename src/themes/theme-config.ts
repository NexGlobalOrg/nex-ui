import type { CSSProperties } from "react";

import type {
  ResolvedTheme,
  ThemePreferenceStorage,
} from "@/themes/theme-preference.js";

/**
 * Semantic color roles that applications may safely customize at runtime.
 *
 * @remarks
 * Theme tooling can consume this tuple without parsing the stylesheet.
 */
export const themeColorTokens = [
  "background",
  "foreground",
  "surface",
  "surface-raised",
  "surface-overlay",
  "surface-muted",
  "skeleton",
  "border",
  "border-subtle",
  "border-strong",
  "text-primary",
  "text-secondary",
  "text-muted",
  "text-disabled",
  "primary",
  "primary-foreground",
  "primary-hover",
  "primary-active",
  "secondary",
  "secondary-foreground",
  "accent",
  "accent-foreground",
  "input-background",
  "input-border",
  "input-placeholder",
  "focus-ring",
  "selection",
  "overlay",
  "success",
  "success-background",
  "success-border",
  "warning",
  "warning-background",
  "warning-border",
  "danger",
  "danger-background",
  "danger-border",
  "info",
  "info-background",
  "info-border",
  "shadow",
] as const;

/**
 * Semantic color roles that applications may safely customize.
 */
export type ThemeColorToken = (typeof themeColorTokens)[number];

/**
 * Restricted runtime customization contract merged over complete defaults.
 */
export interface ThemeConfiguration {
  /** Overrides named semantic colors using validated CSS color literals. */
  readonly colors?: Partial<Record<ThemeColorToken, string>>;
  /** Application-provided font families using a restricted CSS grammar. */
  readonly typography?: {
    /** Sans-serif font stack override. */
    readonly sans?: string;
    /** Monospaced font stack override. */
    readonly mono?: string;
  };
  /** Approved border-radius token overrides. */
  readonly radii?: {
    /** Small radius token. */
    readonly sm?: string;
    /** Medium radius token. */
    readonly md?: string;
    /** Large radius token. */
    readonly lg?: string;
    /** Extra-large radius token. */
    readonly xl?: string;
  };
  /** Approved spacing token overrides. */
  readonly spacing?: {
    /** Compact density spacing value. */
    readonly compact?: string;
    /** Comfortable density spacing value. */
    readonly comfortable?: string;
  };
  /** Focus indicator overrides. */
  readonly focus?: {
    /** Focus ring color override. */
    readonly color?: string;
    /** Focus ring width override. */
    readonly width?: string;
  };
  /** Named elevation presets avoid arbitrary CSS injection. */
  readonly elevation?: {
    /** Small shadow preset. */
    readonly sm?: "none" | "subtle";
    /** Medium shadow preset. */
    readonly md?: "none" | "raised";
  };
  /** Density preset applied to the scoped element. */
  readonly density?: "comfortable" | "compact";
}

const colorValuePattern =
  /^(?:#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})|(?:rgb|hsl)a?\([\d\s.,%+-]+\)|[a-z]+)$/i;
const fontValuePattern = /^[\w\s"',-]+$/;
const lengthValuePattern = /^(?:0|(?:\d+|\d*\.\d+)(?:px|rem|em))$/;
const configurationKeys = [
  "colors",
  "typography",
  "radii",
  "spacing",
  "focus",
  "elevation",
  "density",
];

/**
 * Converts validated application tokens to scoped CSS custom properties.
 *
 * @param value - Application-provided theme configuration.
 * @returns CSS variables safe to apply to an element.
 * @throws {TypeError} When a value or property is unsupported.
 */
export function themeConfigurationToVariables(
  value: ThemeConfiguration,
): Readonly<Record<string, string>> {
  const configuration = parseThemeConfiguration(value);
  const variables: Record<string, string> = {};

  for (const [token, color] of Object.entries(configuration.colors ?? {})) {
    variables[`--nex-color-${token}`] = color;
  }

  const fontFamilies = configuration.typography;

  if (fontFamilies?.sans !== undefined) {
    variables["--nex-font-family-sans"] = fontFamilies.sans;
  }

  if (fontFamilies?.mono !== undefined) {
    variables["--nex-font-family-mono"] = fontFamilies.mono;
  }

  for (const [size, radius] of Object.entries(configuration.radii ?? {})) {
    variables[`--nex-radius-${size}`] = radius;
  }

  const densitySpacing = configuration.spacing;

  if (densitySpacing?.compact !== undefined) {
    variables["--nex-spacing-compact"] = densitySpacing.compact;
  }

  if (densitySpacing?.comfortable !== undefined) {
    variables["--nex-spacing-comfortable"] = densitySpacing.comfortable;
  }

  if (configuration.focus?.color !== undefined) {
    variables["--nex-color-focus-ring"] = configuration.focus.color;
  }

  if (configuration.focus?.width !== undefined) {
    variables["--nex-focus-width"] = configuration.focus.width;
  }

  if (configuration.elevation?.sm !== undefined) {
    variables["--nex-shadow-sm"] =
      configuration.elevation.sm === "none"
        ? "none"
        : "var(--nex-elevation-sm)";
  }

  if (configuration.elevation?.md !== undefined) {
    variables["--nex-shadow-md"] =
      configuration.elevation.md === "none"
        ? "none"
        : "var(--nex-elevation-md)";
  }

  if (configuration.density === "compact") {
    variables["--nex-density-scale"] = "var(--nex-density-scale-compact)";
  }

  return variables;
}

/**
 * Applies validated theme variables and the resolved mode to one scope.
 *
 * @param element - DOM element that owns theme inheritance.
 * @param resolvedTheme - Light or dark mode applied to the scope.
 * @param configuration - Optional application branding overrides.
 * @returns No value; updates the element's theme attributes and variables.
 */
export function applyThemeToElement(
  element: HTMLElement,
  resolvedTheme: ResolvedTheme,
  configuration: ThemeConfiguration = {},
): void {
  const variables = themeConfigurationToVariables(configuration);
  element.setAttribute("data-nex-theme", resolvedTheme);

  if (configuration.density === undefined) {
    element.removeAttribute("data-nex-density");
  } else {
    element.setAttribute("data-nex-density", configuration.density);
  }

  for (const [name, value] of Object.entries(variables)) {
    element.style.setProperty(name, value);
  }
}

/**
 * Resolves a theme preference using deterministic user/default/system order.
 *
 * @param preference - Persisted or explicitly selected preference.
 * @param defaultMode - Application-configured fallback preference.
 * @param systemTheme - Current operating-system theme.
 * @returns The resolved light or dark theme.
 */
export function resolveTheme(
  preference: string | null,
  defaultMode: "light" | "dark" | "system",
  systemTheme: ResolvedTheme,
): ResolvedTheme {
  const selectedPreference =
    preference === "light" || preference === "dark" || preference === "system"
      ? preference
      : defaultMode;

  return selectedPreference === "system" ? systemTheme : selectedPreference;
}

/**
 * Parses a caller-provided theme as a strict allowlisted configuration.
 *
 * @param value - Untrusted runtime input.
 * @returns A validated Nex UI theme configuration.
 * @throws {TypeError} When a property or value is invalid.
 */
export function parseThemeConfiguration(value: unknown): ThemeConfiguration {
  const isPlainObject =
    typeof value === "object" && value !== null && !Array.isArray(value);

  if (!isPlainObject) {
    throw new TypeError("Theme configuration must be a plain object.");
  }

  const configuration = value as Record<string, unknown>;
  const unsupportedKeys = Object.keys(configuration).filter(
    (key) => !configurationKeys.includes(key),
  );

  if (unsupportedKeys.length > 0) {
    throw new TypeError(
      `Unsupported theme configuration key: ${unsupportedKeys.join(", ")}.`,
    );
  }

  const parsedConfiguration: {
    /** Parsed semantic color overrides. */
    colors?: Partial<Record<ThemeColorToken, string>>;
    /** Parsed sans-serif and monospaced font stacks. */
    typography?: {
      /** Parsed sans-serif font stack. */
      sans?: string;
      /** Parsed monospaced font stack. */
      mono?: string;
    };
    /** Parsed border-radius token values. */
    radii?: {
      /** Parsed small radius. */
      sm?: string;
      /** Parsed medium radius. */
      md?: string;
      /** Parsed large radius. */
      lg?: string;
      /** Parsed extra-large radius. */
      xl?: string;
    };
    /** Parsed compact and comfortable spacing values. */
    spacing?: {
      /** Parsed compact spacing. */
      compact?: string;
      /** Parsed comfortable spacing. */
      comfortable?: string;
    };
    /** Parsed focus ring color and width. */
    focus?: {
      /** Parsed focus ring color. */
      color?: string;
      /** Parsed focus ring width. */
      width?: string;
    };
    /** Parsed named shadow presets. */
    elevation?: {
      /** Parsed small shadow preset. */
      sm?: "none" | "subtle";
      /** Parsed medium shadow preset. */
      md?: "none" | "raised";
    };
    /** Parsed scoped density preset. */
    density?: "comfortable" | "compact";
  } = {};

  if (configuration["colors"] !== undefined) {
    parsedConfiguration.colors = parseColorOverrides(configuration["colors"]);
  }

  if (configuration["typography"] !== undefined) {
    parsedConfiguration.typography = parseTypography(
      configuration["typography"],
    );
  }

  if (configuration["radii"] !== undefined) {
    parsedConfiguration.radii = parseLengthMap(
      configuration["radii"],
      ["sm", "md", "lg", "xl"],
      "radii",
    );
  }

  if (configuration["spacing"] !== undefined) {
    parsedConfiguration.spacing = parseLengthMap(
      configuration["spacing"],
      ["compact", "comfortable"],
      "spacing",
    );
  }

  if (configuration["focus"] !== undefined) {
    parsedConfiguration.focus = parseFocus(configuration["focus"]);
  }

  if (configuration["elevation"] !== undefined) {
    parsedConfiguration.elevation = parseElevation(configuration["elevation"]);
  }

  if (configuration["density"] !== undefined) {
    const density = configuration["density"];
    const isValidDensity = density === "compact" || density === "comfortable";

    if (!isValidDensity) {
      throw new TypeError("Theme density must be compact or comfortable.");
    }

    parsedConfiguration.density = density;
  }

  return parsedConfiguration;
}

/**
 * Validates color keys and values against the supported semantic palette.
 *
 * @param value - Untrusted color override object.
 *
 * @throws {TypeError} When a color key is unsupported or its value is invalid.
 *
 * @returns Validated semantic color overrides.
 */
function parseColorOverrides(
  value: unknown,
): Partial<Record<ThemeColorToken, string>> {
  const entries = requireObjectEntries(value, "colors");
  const parsedColors: Partial<Record<ThemeColorToken, string>> = {};

  for (const [key, color] of entries) {
    const isSupportedToken = themeColorTokens.includes(key as ThemeColorToken);
    const isValidColor =
      typeof color === "string" && colorValuePattern.test(color);

    if (!isSupportedToken || !isValidColor) {
      throw new TypeError(`Invalid theme color override: ${key}.`);
    }

    parsedColors[key as ThemeColorToken] = color;
  }

  return parsedColors;
}

/**
 * Validates application-provided sans-serif and monospaced font stacks.
 *
 * @param value - Untrusted typography override object.
 *
 * @throws {TypeError} When a typography key is unsupported or its value is invalid.
 *
 * @returns Validated font stack overrides.
 */
function parseTypography(value: unknown): {
  /** Validated sans-serif font stack. */
  sans?: string;
  /** Validated monospaced font stack. */
  mono?: string;
} {
  const entries = requireObjectEntries(value, "typography");
  const parsedFonts: {
    /** Parsed sans-serif font stack. */
    sans?: string;
    /** Parsed monospaced font stack. */
    mono?: string;
  } = {};

  for (const [key, fontFamily] of entries) {
    const isSupportedFamily = key === "sans" || key === "mono";
    const isValidFont =
      typeof fontFamily === "string" && fontValuePattern.test(fontFamily);

    if (!isSupportedFamily || !isValidFont) {
      throw new TypeError(`Invalid theme font family: ${key}.`);
    }

    parsedFonts[key] = fontFamily;
  }

  return parsedFonts;
}

/**
 * Validates a named map of supported CSS length values.
 *
 * @typeParam K - Union of permitted property names.
 * @param value - Untrusted length map.
 * @param supportedKeys - Keys accepted in this map.
 * @param propertyName - Configuration section used in validation errors.
 *
 * @throws {TypeError} When a length key is unsupported or its value is invalid.
 *
 * @returns Validated named lengths.
 */
function parseLengthMap<K extends string>(
  value: unknown,
  supportedKeys: readonly K[],
  propertyName: string,
): Partial<Record<K, string>> {
  const entries = requireObjectEntries(value, propertyName);
  const parsedValues: Partial<Record<K, string>> = {};

  for (const [key, length] of entries) {
    const isSupportedKey = supportedKeys.includes(key as K);
    const isValidLength =
      typeof length === "string" && lengthValuePattern.test(length);

    if (!isSupportedKey || !isValidLength) {
      throw new TypeError(`Invalid theme ${propertyName} value: ${key}.`);
    }

    parsedValues[key as K] = length;
  }

  return parsedValues;
}

/**
 * Validates the focus ring color and width overrides.
 *
 * @param value - Untrusted focus configuration.
 *
 * @throws {TypeError} When the focus section contains an unsupported key or invalid value.
 *
 * @returns Validated focus ring overrides.
 */
function parseFocus(value: unknown): {
  /** Validated focus ring color. */
  color?: string;
  /** Validated focus ring width. */
  width?: string;
} {
  const entries = requireObjectEntries(value, "focus");
  const parsedFocus: {
    /** Parsed focus ring color. */
    color?: string;
    /** Parsed focus ring width. */
    width?: string;
  } = {};

  for (const [key, focusValue] of entries) {
    const isValidColor =
      key === "color" &&
      typeof focusValue === "string" &&
      colorValuePattern.test(focusValue);
    const isValidWidth =
      key === "width" &&
      typeof focusValue === "string" &&
      lengthValuePattern.test(focusValue);

    if (!isValidColor && !isValidWidth) {
      throw new TypeError(`Invalid theme focus value: ${key}.`);
    }

    if (isValidColor) {
      parsedFocus.color = focusValue as string;
    }

    if (isValidWidth) {
      parsedFocus.width = focusValue as string;
    }
  }

  return parsedFocus;
}

/**
 * Validates the supported small and medium elevation presets.
 *
 * @param value - Untrusted elevation configuration.
 *
 * @throws {TypeError} When the elevation section contains an unsupported key or preset.
 *
 * @returns Validated named elevation presets.
 */
function parseElevation(value: unknown): {
  /** Small shadow preset. */
  sm?: "none" | "subtle";
  /** Medium shadow preset. */
  md?: "none" | "raised";
} {
  const entries = requireObjectEntries(value, "elevation");
  const parsedElevation: {
    /** Parsed small shadow preset. */
    sm?: "none" | "subtle";
    /** Parsed medium shadow preset. */
    md?: "none" | "raised";
  } = {};

  for (const [key, preset] of entries) {
    const isValidSmall =
      key === "sm" && (preset === "none" || preset === "subtle");
    const isValidMedium =
      key === "md" && (preset === "none" || preset === "raised");

    if (!isValidSmall && !isValidMedium) {
      throw new TypeError(`Invalid theme elevation preset: ${key}.`);
    }

    if (isValidSmall) {
      parsedElevation.sm = preset;
    }

    if (isValidMedium) {
      parsedElevation.md = preset;
    }
  }

  return parsedElevation;
}

/**
 * Rejects non-object configuration sections and returns their entries.
 *
 * @param value - Untrusted section value.
 * @param propertyName - Section name used in the validation error.
 *
 * @throws {TypeError} When the section value is not a plain object.
 *
 * @returns String keys paired with their untrusted values.
 */
function requireObjectEntries(
  value: unknown,
  propertyName: string,
): Array<[string, unknown]> {
  const isPlainObject =
    typeof value === "object" && value !== null && !Array.isArray(value);

  if (!isPlainObject) {
    throw new TypeError(`Theme ${propertyName} must be an object.`);
  }

  return Object.entries(value as Record<string, unknown>);
}

/**
 * Returns supported custom-property overrides as a React CSS style object.
 *
 * @param configuration - Theme values validated by the runtime boundary.
 * @returns A React style object containing only Nex UI variables.
 */
export function themeConfigurationStyle(
  configuration: ThemeConfiguration,
): CSSProperties {
  return themeConfigurationToVariables(configuration) as CSSProperties;
}

/**
 * Resolves initial theme preference while handling unavailable browser storage.
 *
 * @param storage - Optional preference storage adapter.
 * @param defaultMode - Application fallback preference.
 * @param onStorageError - Callback for storage access failures.
 * @returns A valid saved preference or the application default.
 */
export function readInitialPreference(
  storage: ThemePreferenceStorage | null,
  defaultMode: "light" | "dark" | "system",
  onStorageError: (error: unknown) => void,
): "light" | "dark" | "system" {
  if (storage === null) {
    return defaultMode;
  }

  try {
    const storedPreference = storage.get();
    const isValidPreference =
      storedPreference === "light" ||
      storedPreference === "dark" ||
      storedPreference === "system";

    return isValidPreference ? storedPreference : defaultMode;
  } catch (error) {
    onStorageError(error);
    return defaultMode;
  }
}
