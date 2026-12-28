import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ForwardedRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import styles from "@/components/inputs/checkbox.module.css";

/**
 * Public checkbox contract with browser semantics and design-system visuals.
 *
 * @remarks
 * A label, `aria-label`, or `aria-labelledby` must provide the control's
 * accessible name. Native form attributes remain available for interoperability.
 */
export interface CheckboxProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "checked"
  | "children"
  | "defaultChecked"
  | "onChange"
  | "type"
  | "aria-checked"
> {
  /** Current checked value when the parent owns selection state. */
  readonly checked?: boolean;
  /** Initial checked value used only when `checked` is omitted. */
  readonly defaultChecked?: boolean;
  /** Displays the native checkbox's accessible mixed state. */
  readonly indeterminate?: boolean;
  /** Disables interaction while an asynchronous checkbox action is pending. */
  readonly loading?: boolean;
  /** Marks the control invalid and exposes the associated error message. */
  readonly invalid?: boolean;
  /** Localized validation copy associated with the checkbox. */
  readonly errorMessage?: string;
  /** Visible label rendered within the control's clickable label surface. */
  readonly label?: ReactNode;
  /** Optional explanatory copy associated with the control. */
  readonly description?: ReactNode;
  /** Called with the next checked value after user interaction. */
  readonly onCheckedChange?: (checked: boolean) => void;
  /** Class applied to the complete label and control surface. */
  readonly className?: string;
}

/**
 * One named value available in a CheckboxGroup.
 *
 * @typeParam Value - String literal union shared by the group.
 */
export interface CheckboxGroupOption<Value extends string = string> {
  /** Stable value included in form submission when selected. */
  readonly value: Value;
  /** Visible and accessible name for the choice. */
  readonly label: ReactNode;
  /** Optional explanatory copy associated with the choice. */
  readonly description?: ReactNode;
  /** Prevents selecting this value without disabling sibling options. */
  readonly disabled?: boolean;
}

/**
 * Controlled or uncontrolled collection of related checkbox values.
 *
 * @typeParam Value - String literal union shared by the group's options.
 */
export interface CheckboxGroupProps<Value extends string = string> {
  /** Localized legend naming the set of related values. */
  readonly label: string;
  /** Choices in their intended display order. */
  readonly options: readonly CheckboxGroupOption<Value>[];
  /** Current controlled checked values; omit to use internal state. */
  readonly value?: readonly Value[];
  /** Initial checked values used only when `value` is omitted. */
  readonly defaultValue?: readonly Value[];
  /** Form name shared by the group's checkbox inputs. */
  readonly name?: string;
  /** Prevents changes across the complete group. */
  readonly disabled?: boolean;
  /** Marks the group invalid and exposes associated feedback. */
  readonly invalid?: boolean;
  /** Localized validation copy announced with the group. */
  readonly errorMessage?: string;
  /** Optional explanatory content associated with the group. */
  readonly description?: ReactNode;
  /** Called with the complete next selection after an option changes. */
  readonly onValueChange?: (value: readonly Value[]) => void;
  /** Class applied to the complete fieldset. */
  readonly className?: string;
}

/**
 * Renders a controlled or uncontrolled, theme-aware checkbox.
 *
 * @remarks
 * The native input preserves form and assistive-technology semantics while its
 * visible indicator is styled by Nex UI. The input ref remains available to
 * form libraries and focus management.
 *
 * @param props - Native form attributes, visible copy, and checked-state API.
 *
 * @param forwardedRef - Ref forwarded to the semantic checkbox input.
 *
 * @returns A checkbox with a custom visual indicator and associated feedback.
 */
function renderCheckbox(
  {
    checked,
    className = "",
    defaultChecked,
    description,
    disabled = false,
    errorMessage,
    id,
    indeterminate = false,
    invalid = false,
    label,
    loading = false,
    onCheckedChange,
    ...inputAttributes
  }: CheckboxProps,
  forwardedRef: ForwardedRef<HTMLInputElement>,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const internalRef = useRef<HTMLInputElement>(null);
  const [uncontrolledChecked, setUncontrolledChecked] = useState(
    defaultChecked ?? false,
  );
  const isControlled = checked !== undefined;
  const currentChecked = isControlled ? checked : uncontrolledChecked;
  const isInvalid = invalid || errorMessage !== undefined;
  const describedBy = [
    inputAttributes["aria-describedby"],
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter((descriptionReference) => descriptionReference !== undefined)
    .join(" ");

  useImperativeHandle(forwardedRef, () => {
    const inputElement = internalRef.current;

    if (inputElement === null) {
      throw new Error("Checkbox input ref is unavailable before mount.");
    }

    return inputElement;
  }, [forwardedRef]);

  useEffect(() => {
    if (internalRef.current !== null) {
      internalRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  const isDisabled = disabled || loading;
  const checkboxClassName = [styles["root"], className]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={checkboxClassName}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      data-loading={loading || undefined}
    >
      <label className={styles["control"]} htmlFor={inputId}>
        <input
          {...inputAttributes}
          aria-busy={loading || inputAttributes["aria-busy"]}
          aria-checked={indeterminate ? "mixed" : currentChecked}
          aria-describedby={describedBy || undefined}
          aria-invalid={isInvalid || inputAttributes["aria-invalid"]}
          checked={currentChecked}
          className={styles["input"]}
          disabled={isDisabled}
          id={inputId}
          onChange={(event) => {
            if (!isControlled) {
              setUncontrolledChecked(event.currentTarget.checked);
            }

            onCheckedChange?.(event.currentTarget.checked);
          }}
          ref={internalRef}
          type="checkbox"
        />
        <span aria-hidden="true" className={styles["indicator"]} />
        {label !== undefined && (
          <span className={styles["labelText"]}>{label}</span>
        )}
      </label>
      {description !== undefined && (
        <span className={styles["description"]} id={descriptionId}>
          {description}
        </span>
      )}
      {errorMessage !== undefined && (
        <span className={styles["error"]} id={errorId} role="alert">
          {errorMessage}
        </span>
      )}
    </div>
  );
}

/**
 * Exposes a native checkbox input with a Nex UI-owned visual treatment.
 *
 * @remarks
 * Use a controlled `checked` value when selection is owned by a parent; use
 * `defaultChecked` for an uncontrolled form field.
 */
export const Checkbox = forwardRef(renderCheckbox);

/**
 * Renders related checkbox choices with shared validation and form semantics.
 *
 * @remarks
 * Each option composes the public Checkbox implementation; checked values share
 * a form name and submit as repeated values.
 *
 * @typeParam Value - String literal union shared by the group's options.
 *
 * @param props - Group label, choices, validation state, and selection values.
 *
 * @returns A fieldset composed from canonical Nex UI Checkbox controls.
 */
export function CheckboxGroup<Value extends string>({
  className = "",
  defaultValue,
  description,
  disabled = false,
  errorMessage,
  invalid = false,
  label,
  name,
  onValueChange,
  options,
  value,
}: CheckboxGroupProps<Value>) {
  const generatedId = useId();
  const descriptionId = `${generatedId}-description`;
  const errorId = `${generatedId}-error`;
  const [uncontrolledValue, setUncontrolledValue] = useState<readonly Value[]>(
    defaultValue ?? [],
  );
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolledValue;
  const isInvalid = invalid || errorMessage !== undefined;
  const groupDescriptionIds = [
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter((reference) => reference !== undefined)
    .join(" ");
  const groupClassName = [styles["group"], className].filter(Boolean).join(" ");

  return (
    <fieldset
      aria-describedby={groupDescriptionIds || undefined}
      aria-invalid={isInvalid || undefined}
      className={groupClassName}
      disabled={disabled}
    >
      <legend className={styles["groupLegend"]}>{label}</legend>
      {description !== undefined && (
        <p className={styles["groupDescription"]} id={descriptionId}>
          {description}
        </p>
      )}
      <div className={styles["groupOptions"]}>
        {options.map((option) => (
          <Checkbox
            checked={currentValue.includes(option.value)}
            description={option.description}
            disabled={disabled || option.disabled}
            invalid={isInvalid}
            key={option.value}
            label={option.label}
            name={name}
            onCheckedChange={(isChecked) => {
              const nextValue = isChecked
                ? [...currentValue, option.value]
                : currentValue.filter(
                    (selectedValue) => selectedValue !== option.value,
                  );

              if (!isControlled) {
                setUncontrolledValue(nextValue);
              }

              onValueChange?.(nextValue);
            }}
            value={option.value}
            aria-describedby={groupDescriptionIds || undefined}
          />
        ))}
      </div>
      {errorMessage !== undefined && (
        <span className={styles["groupError"]} id={errorId} role="alert">
          {errorMessage}
        </span>
      )}
    </fieldset>
  );
}
