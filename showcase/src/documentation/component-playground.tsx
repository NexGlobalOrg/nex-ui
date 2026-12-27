import { useEffect, useId, useState, type ReactNode } from "react";

import { Button, Select, Switch, TextInput, ThemeScope } from "@/index.js";
import { DocumentationCodeBlock } from "@showcase/documentation/code-block.js";
import type {
  ComponentPlayground as ComponentPlaygroundDefinition,
  PlaygroundValue,
  PlaygroundValues,
  PropertyControl,
} from "@showcase/documentation/documentation-model.js";
import {
  arePlaygroundValuesAtDefaults,
  getPlaygroundInitialValues,
  isPlaygroundControlEnabled,
  readPlaygroundText,
} from "@showcase/documentation/documentation-model.js";

/**
 * Preview theme preferences available in the playground toolbar.
 */
type PlaygroundThemePreference = "dark" | "light" | "system";

/**
 * Preview viewport widths available for responsive playgrounds.
 */
type PlaygroundViewport = "full" | "mobile" | "tablet";

/**
 * Props for the shared interactive component playground.
 */
export interface ComponentPlaygroundProps {
  /** Exported component name used in the generated source copy label. */
  readonly componentName: string;
  /** Playground metadata, controls, renderer, and source generator. */
  readonly playground: ComponentPlaygroundDefinition;
}

/**
 * Resolves the operating-system color scheme with a safe light fallback.
 *
 * @returns The current system color scheme.
 */
function getSystemColorScheme(): "dark" | "light" {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return "light";
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

/**
 * Checks whether a value is a playground theme preference.
 *
 * @param value - Candidate option value.
 * @returns Whether the value is a supported preview theme preference.
 */
function isPlaygroundThemePreference(
  value: string,
): value is PlaygroundThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

/**
 * Checks whether a value is a supported preview viewport.
 *
 * @param value - Candidate option value.
 * @returns Whether the value is a supported preview viewport.
 */
function isPlaygroundViewport(value: string): value is PlaygroundViewport {
  return value === "full" || value === "tablet" || value === "mobile";
}

/**
 * Clamps a numeric value to optional inclusive control bounds.
 *
 * @param value - Parsed numeric value.
 * @param min - Optional minimum bound.
 * @param max - Optional maximum bound.
 * @returns Clamped numeric value.
 */
function clampNumber(
  value: number,
  min: number | undefined,
  max: number | undefined,
): number {
  const withMin = min === undefined ? value : Math.max(min, value);
  return max === undefined ? withMin : Math.min(max, withMin);
}

/**
 * Renders a visible labelled text input for a playground text control.
 *
 * @param props - Control metadata, current value, disabled state, and callback.
 * @returns A labelled text input field.
 */
function PlaygroundTextControl({
  control,
  disabled,
  onChange,
  value,
}: {
  /** Control metadata for the text property. */
  readonly control: PropertyControl;
  /** Whether the control is disabled by a dependency. */
  readonly disabled: boolean;
  /** Callback receiving the updated string value. */
  readonly onChange: (value: string) => void;
  /** Current control value. */
  readonly value: PlaygroundValue;
}): ReactNode {
  const inputId = useId();
  return (
    <div className="showcasePlaygroundField">
      <label className="showcasePlaygroundFieldLabel" htmlFor={inputId}>
        {control.label}
      </label>
      <TextInput
        disabled={disabled}
        id={inputId}
        onChange={(event) => {
          onChange(event.currentTarget.value);
        }}
        placeholder={control.placeholder}
        value={readPlaygroundText({ value }, "value", String(value))}
      />
    </div>
  );
}

/**
 * Renders a visible labelled numeric input for a playground number control.
 *
 * @param props - Control metadata, current value, disabled state, and callback.
 * @returns A labelled numeric input field.
 */
function PlaygroundNumberControl({
  control,
  disabled,
  onChange,
  value,
}: {
  /** Control metadata for the numeric property. */
  readonly control: PropertyControl;
  /** Whether the control is disabled by a dependency. */
  readonly disabled: boolean;
  /** Callback receiving the parsed and bounded number. */
  readonly onChange: (value: number) => void;
  /** Current control value. */
  readonly value: PlaygroundValue;
}): ReactNode {
  const inputId = useId();
  const [inputValue, setInputValue] = useState(String(value));

  useEffect(() => {
    setInputValue(String(value));
  }, [value]);

  return (
    <div className="showcasePlaygroundField">
      <label className="showcasePlaygroundFieldLabel" htmlFor={inputId}>
        {control.label}
      </label>
      <TextInput
        disabled={disabled}
        id={inputId}
        inputMode="decimal"
        max={control.max}
        min={control.min}
        onChange={(event) => {
          const nextValue = event.currentTarget.value;
          setInputValue(nextValue);
          if (nextValue.trim().length === 0) return;
          const parsed = Number(nextValue);
          if (!Number.isFinite(parsed)) return;
          onChange(clampNumber(parsed, control.min, control.max));
        }}
        placeholder={control.placeholder}
        step={control.step}
        value={inputValue}
      />
    </div>
  );
}

/**
 * Renders one playground control using its contract-appropriate control type.
 *
 * @param props - Control metadata, current value, disabled state, and callback.
 * @returns The labelled control field.
 */
function PlaygroundControl({
  control,
  disabled,
  onChange,
  value,
}: {
  /** Control definition being rendered. */
  readonly control: PropertyControl;
  /** Whether a dependency currently disables the control. */
  readonly disabled: boolean;
  /** Callback receiving the next typed value. */
  readonly onChange: (value: PlaygroundValue) => void;
  /** Current control value. */
  readonly value: PlaygroundValue;
}): ReactNode {
  if (control.kind === "boolean") {
    return (
      <div className="showcasePlaygroundField">
        <Switch
          checked={value === true}
          disabled={disabled}
          label={control.label}
          onCheckedChange={(checked) => {
            onChange(checked);
          }}
        />
      </div>
    );
  }
  if (control.kind === "number") {
    return (
      <PlaygroundNumberControl
        control={control}
        disabled={disabled}
        onChange={onChange}
        value={value}
      />
    );
  }
  if (control.kind === "text") {
    return (
      <PlaygroundTextControl
        control={control}
        disabled={disabled}
        onChange={onChange}
        value={value}
      />
    );
  }
  const options = (control.options ?? []).map((option) => ({
    label: option,
    value: option,
  }));
  return (
    <div className="showcasePlaygroundField">
      <Select
        disabled={disabled}
        label={control.label}
        onValueChange={(nextValue) => {
          onChange(nextValue);
        }}
        options={options}
        value={typeof value === "string" ? value : String(value)}
      />
    </div>
  );
}

/**
 * Renders the shared interactive component playground with separate controls,
 * preview, and generated source regions.
 *
 * @param props - Component name and playground metadata.
 * @returns The complete interactive playground.
 */
export function ComponentPlayground({
  componentName,
  playground,
}: ComponentPlaygroundProps): ReactNode {
  const [values, setValues] = useState<PlaygroundValues>(() =>
    getPlaygroundInitialValues(playground.controls),
  );
  const [previewTheme, setPreviewTheme] =
    useState<PlaygroundThemePreference>("system");
  const [viewport, setViewport] = useState<PlaygroundViewport>("full");
  const [systemTheme, setSystemTheme] = useState<"dark" | "light">(
    getSystemColorScheme,
  );
  const baseId = useId();
  const controlsLabelId = `${baseId}-controls-label`;
  const previewLabelId = `${baseId}-preview-label`;
  const sourceLabelId = `${baseId}-source-label`;
  const PreviewComponent = playground.render;
  const source = playground.code(values);
  const isAtDefaults = arePlaygroundValuesAtDefaults(
    values,
    playground.controls,
  );
  const resolvedPreviewTheme: "dark" | "light" =
    previewTheme === "system" ? systemTheme : previewTheme;

  useEffect(() => {
    if (
      typeof window === "undefined" ||
      typeof window.matchMedia !== "function"
    ) {
      return;
    }
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    /**
     * Updates the local system color scheme for the system preview option.
     *
     * @param event - Updated media query event.
     * @returns No value.
     */
    const handleSystemThemeChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "dark" : "light");
    };
    setSystemTheme(mediaQuery.matches ? "dark" : "light");
    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  /**
   * Updates one playground control value.
   *
   * @param id - Control identifier to update.
   * @param value - Next typed control value.
   * @returns No value.
   */
  function updateValue(id: string, value: PlaygroundValue): void {
    setValues((current) => ({ ...current, [id]: value }));
  }

  /**
   * Restores every playground control to its initial default value.
   *
   * @returns No value.
   */
  function resetToDefaults(): void {
    setValues(getPlaygroundInitialValues(playground.controls));
  }

  return (
    <div className="showcasePlayground">
      <p className="showcaseDocText">{playground.description}</p>
      <div className="showcasePlaygroundToolbar">
        <Select
          label="Preview theme"
          onValueChange={(nextValue) => {
            if (isPlaygroundThemePreference(nextValue)) {
              setPreviewTheme(nextValue);
            }
          }}
          options={[
            { label: "Light", value: "light" },
            { label: "Dark", value: "dark" },
            { label: "System", value: "system" },
          ]}
          value={previewTheme}
        />
        {playground.viewportPreview === true ? (
          <Select
            label="Preview viewport"
            onValueChange={(nextValue) => {
              if (isPlaygroundViewport(nextValue)) {
                setViewport(nextValue);
              }
            }}
            options={[
              { label: "Full width", value: "full" },
              { label: "Tablet", value: "tablet" },
              { label: "Mobile", value: "mobile" },
            ]}
            value={viewport}
          />
        ) : null}
        <Button
          className="showcasePlaygroundReset"
          disabled={isAtDefaults}
          onClick={resetToDefaults}
          size="sm"
          variant="outline"
        >
          Reset to defaults
        </Button>
      </div>
      <div className="showcasePlaygroundLayout">
        <section
          aria-labelledby={controlsLabelId}
          className="showcasePlaygroundRegion"
        >
          <p className="showcasePlaygroundRegionLabel" id={controlsLabelId}>
            Controls
          </p>
          <div className="showcasePlaygroundControls">
            {playground.controls.map((control) => (
              <PlaygroundControl
                control={control}
                disabled={!isPlaygroundControlEnabled(control, values)}
                key={control.id}
                onChange={(nextValue) => {
                  updateValue(control.id, nextValue);
                }}
                value={values[control.id] ?? control.defaultValue}
              />
            ))}
          </div>
        </section>
        <div className="showcasePlaygroundOutput">
          <section
            aria-labelledby={previewLabelId}
            className="showcasePlaygroundRegion"
          >
            <p className="showcasePlaygroundRegionLabel" id={previewLabelId}>
              Preview
            </p>
            <div
              className="showcasePlaygroundViewport"
              data-viewport={viewport}
            >
              <ThemeScope
                className="showcasePlaygroundTheme"
                resolvedTheme={resolvedPreviewTheme}
              >
                <div
                  className="showcasePlaygroundCanvas"
                  data-preview-theme={previewTheme}
                  data-resolved-theme={resolvedPreviewTheme}
                >
                  <PreviewComponent values={values} />
                </div>
              </ThemeScope>
            </div>
          </section>
          <section
            aria-labelledby={sourceLabelId}
            className="showcasePlaygroundRegion"
          >
            <p className="showcasePlaygroundRegionLabel" id={sourceLabelId}>
              Generated source
            </p>
            <DocumentationCodeBlock
              code={source}
              label={`${componentName} playground source`}
              language="tsx"
            />
          </section>
        </div>
      </div>
    </div>
  );
}
