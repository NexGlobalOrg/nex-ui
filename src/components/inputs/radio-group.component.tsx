import { useId, useState, type ReactNode } from "react";

import styles from "@/components/inputs/radio-group.module.css";

/**
 * One labelled choice presented by the RadioGroup.
 *
 * @typeParam Value - String literal union used by the group's selection.
 */
export interface RadioGroupOption<Value extends string = string> {
  /** Stable value reported to the consumer and submitted with the form. */
  readonly value: Value;
  /** Visible and accessible name for this choice. */
  readonly label: ReactNode;
  /** Optional explanatory copy associated with the choice. */
  readonly description?: ReactNode;
  /** Prevents selecting this choice without disabling its siblings. */
  readonly disabled?: boolean;
}

/**
 * Accessible controlled or uncontrolled radio selection contract.
 *
 * @typeParam Value - String literal union shared by the supplied options.
 */
export interface RadioGroupProps<Value extends string = string> {
  /** Localized legend naming the set of related choices. */
  readonly label: string;
  /** Choices in the intended visual and keyboard order. */
  readonly options: readonly RadioGroupOption<Value>[];
  /** Current controlled choice; omit to use internal state. */
  readonly value?: Value;
  /** Initial choice used only when `value` is omitted. */
  readonly defaultValue?: Value;
  /** Form field name shared by the native radio inputs. */
  readonly name?: string;
  /** Prevents changes across the complete group. */
  readonly disabled?: boolean;
  /** Requires one enabled option to be selected before native form submission. */
  readonly required?: boolean;
  /** Marks the group invalid and exposes associated feedback. */
  readonly invalid?: boolean;
  /** Localized validation copy announced with the group. */
  readonly errorMessage?: string;
  /** Optional explanatory content associated with the group. */
  readonly description?: ReactNode;
  /** Called with the next option after user selection. */
  readonly onValueChange?: (value: Value) => void;
  /** Class applied to the complete fieldset. */
  readonly className?: string;
}

/**
 * Renders labelled radio choices with native group keyboard and form behavior.
 *
 * @remarks
 * The semantic fieldset and radio inputs preserve browser and assistive
 * technology behavior; CSS owns the visible radio appearance.
 *
 * @typeParam Value - String literal union shared by the supplied options.
 *
 * @param props - Choice values, localized labels, and selection state.
 *
 * @returns A fieldset containing a labelled native radio group.
 */
export function RadioGroup<Value extends string>({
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
  required = false,
  value,
}: RadioGroupProps<Value>) {
  const generatedId = useId();
  const groupName = name ?? `${generatedId}-radio`;
  const descriptionId = `${generatedId}-description`;
  const errorId = `${generatedId}-error`;
  const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : uncontrolledValue;
  const isInvalid = invalid || errorMessage !== undefined;
  const groupDescriptionIds = [
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter((reference) => reference !== undefined)
    .join(" ");
  const groupClassName = [styles["root"], className].filter(Boolean).join(" ");

  return (
    <fieldset
      aria-describedby={groupDescriptionIds || undefined}
      aria-invalid={isInvalid || undefined}
      className={groupClassName}
      disabled={disabled}
    >
      <legend className={styles["legend"]}>{label}</legend>
      {description !== undefined && (
        <p className={styles["description"]} id={descriptionId}>
          {description}
        </p>
      )}
      <div className={styles["options"]}>
        {options.map((option, index) => {
          const optionId = `${generatedId}-option-${index}`;
          const optionDescriptionId = `${optionId}-description`;

          return (
            <label
              className={styles["option"]}
              data-disabled={disabled || option.disabled || undefined}
              key={option.value}
            >
              <input
                aria-describedby={
                  [
                    groupDescriptionIds || undefined,
                    option.description === undefined
                      ? undefined
                      : optionDescriptionId,
                  ]
                    .filter((reference) => reference !== undefined)
                    .join(" ") || undefined
                }
                aria-invalid={isInvalid || undefined}
                className={styles["input"]}
                disabled={disabled || option.disabled}
                name={groupName}
                onChange={() => {
                  if (!isControlled) {
                    setUncontrolledValue(option.value);
                  }

                  onValueChange?.(option.value);
                }}
                required={required}
                type="radio"
                value={option.value}
                checked={currentValue === option.value}
                id={optionId}
              />
              <span aria-hidden="true" className={styles["indicator"]} />
              <span className={styles["copy"]}>
                <span className={styles["optionLabel"]}>{option.label}</span>
                {option.description !== undefined && (
                  <span
                    className={styles["description"]}
                    id={optionDescriptionId}
                  >
                    {option.description}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
      {errorMessage !== undefined && (
        <p className={styles["error"]} id={errorId} role="alert">
          {errorMessage}
        </p>
      )}
    </fieldset>
  );
}
