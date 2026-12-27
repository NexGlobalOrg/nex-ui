import {
  forwardRef,
  useId,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import styles from "@/components/inputs/switch.module.css";

/**
 * Public switch contract with native checkbox form behavior and switch semantics.
 *
 * @remarks
 * A visible label, `aria-label`, or `aria-labelledby` must name the control.
 * The native input preserves form submission and keyboard interoperability;
 * Nex UI owns the track, thumb, focus, validation, and loading presentation.
 */
export interface SwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  | "checked"
  | "children"
  | "defaultChecked"
  | "onChange"
  | "role"
  | "type"
  | "aria-checked"
> {
  /** Current checked value when selection is controlled by a parent. */
  readonly checked?: boolean;
  /** Initial checked value used only when `checked` is omitted. */
  readonly defaultChecked?: boolean;
  /** Disables interaction while an asynchronous preference update is pending. */
  readonly loading?: boolean;
  /** Marks the switch invalid and exposes its associated error message. */
  readonly invalid?: boolean;
  /** Localized validation copy associated with the switch. */
  readonly errorMessage?: string;
  /** Visible label rendered beside the switch track. */
  readonly label?: ReactNode;
  /** Optional explanatory copy associated with the switch. */
  readonly description?: ReactNode;
  /** Called with the next checked value after user interaction. */
  readonly onCheckedChange?: (checked: boolean) => void;
  /** Class applied to the complete switch and label surface. */
  readonly className?: string;
}

/**
 * Renders a controlled or uncontrolled, theme-aware switch preference.
 *
 * @remarks
 * The input remains a native checkbox for reliable form submission while
 * exposing the ARIA switch role. Loading temporarily disables changes and
 * replaces the thumb with a single progress indicator.
 *
 * @param props - Native form attributes, visible copy, and checked-state API.
 * @returns A labelled switch with custom visuals and associated feedback.
 */
export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    checked,
    className = "",
    defaultChecked,
    description,
    disabled = false,
    errorMessage,
    id,
    invalid = false,
    label,
    loading = false,
    onCheckedChange,
    ...inputAttributes
  },
  forwardedRef,
) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const descriptionId = `${inputId}-description`;
  const errorId = `${inputId}-error`;
  const [uncontrolledChecked, setUncontrolledChecked] = useState(
    defaultChecked ?? false,
  );
  const isControlled = checked !== undefined;
  const currentChecked = isControlled ? checked : uncontrolledChecked;
  const isInvalid = invalid || errorMessage !== undefined;
  const isDisabled = disabled || loading;
  const describedBy = [
    inputAttributes["aria-describedby"],
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter((descriptionReference) => descriptionReference !== undefined)
    .join(" ");
  const rootClassName = [styles.root, className].filter(Boolean).join(" ");

  return (
    <div
      className={rootClassName}
      data-checked={currentChecked || undefined}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
      data-loading={loading || undefined}
    >
      <label className={styles.control} htmlFor={inputId}>
        <input
          {...inputAttributes}
          aria-busy={loading || inputAttributes["aria-busy"]}
          aria-checked={currentChecked}
          aria-describedby={describedBy || undefined}
          aria-invalid={isInvalid || inputAttributes["aria-invalid"]}
          checked={currentChecked}
          className={styles.input}
          disabled={isDisabled}
          id={inputId}
          onChange={(event) => {
            const nextChecked = event.currentTarget.checked;

            if (!isControlled) {
              setUncontrolledChecked(nextChecked);
            }

            onCheckedChange?.(nextChecked);
          }}
          ref={forwardedRef}
          role="switch"
          type="checkbox"
        />
        <span aria-hidden="true" className={styles.track}>
          <span className={styles.thumb} />
          {loading ? <span className={styles.loadingIndicator} /> : null}
        </span>
        {label !== undefined ? (
          <span className={styles.labelText}>{label}</span>
        ) : null}
      </label>
      {description !== undefined ? (
        <span className={styles.description} id={descriptionId}>
          {description}
        </span>
      ) : null}
      {errorMessage !== undefined ? (
        <span className={styles.error} id={errorId} role="alert">
          {errorMessage}
        </span>
      ) : null}
    </div>
  );
});
