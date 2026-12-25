import { forwardRef, type ForwardedRef, type InputHTMLAttributes } from "react";

import styles from "@/components/inputs/file-input.module.css";

/**
 * Native file selection attributes and localized action copy.
 *
 * @remarks
 * Consumers own validation, selected-file feedback, and any upload behavior.
 */
export interface FileInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "type" | "aria-label" | "children"
> {
  /** Localized visible action and accessible name for the file picker. */
  readonly label: string;
}

/**
 * Renders an accessible native file input with a theme-aware selection action.
 *
 * @param props - Native file input attributes and caller-provided label.
 * @param ref - Optional ref to the native input for focus or form management.
 * @returns A labelled file picker that preserves native selection semantics.
 */
function renderFileInput(
  { className, disabled, label, ...inputAttributes }: FileInputProps,
  ref: ForwardedRef<HTMLInputElement>,
) {
  return (
    <label className={className}>
      <input
        {...inputAttributes}
        aria-label={label}
        className={styles["input"]}
        disabled={disabled}
        ref={ref}
        type="file"
      />
      <span aria-hidden="true" className={styles["action"]}>
        {label}
      </span>
    </label>
  );
}

/**
 * File-selection control; callers handle selected files and validation.
 */
export const FileInput = forwardRef(renderFileInput);
