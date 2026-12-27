import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ForwardedRef,
  type ReactNode,
  type TextareaHTMLAttributes,
} from "react";

import styles from "@/components/inputs/text-area.module.css";

/**
 * Public multiline text contract with native form and accessibility semantics.
 *
 * @remarks
 * A visible `label`, `aria-label`, or `aria-labelledby` must provide the
 * control's accessible name. Native form attributes remain available for
 * interoperability; `minRows` replaces the native `rows` attribute as the
 * single initial-height source.
 */
export interface TextAreaProps extends Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "children" | "rows"
> {
  /** Visible label rendered and associated with the textarea. */
  readonly label?: ReactNode;
  /** Optional explanatory copy associated with the textarea. */
  readonly description?: ReactNode;
  /** Localized validation copy associated with the textarea. */
  readonly errorMessage?: string;
  /** Marks the control invalid and exposes the associated error message. */
  readonly invalid?: boolean;
  /** Minimum visible rows; sets the initial height and automatic resize floor. Defaults to three. */
  readonly minRows?: number;
  /** Maximum visible rows; bounds manual vertical resizing and automatic height. */
  readonly maxRows?: number;
  /** Grows the textarea to fit its content between `minRows` and `maxRows`. */
  readonly autoResize?: boolean;
  /** Localized counter formatter; when provided, renders the current character count and optional limit. */
  readonly characterCountLabel?: (
    characterCount: number,
    maxLength?: number,
  ) => string;
  /** Class applied to the complete label, control, and feedback surface. */
  readonly className?: string;
}

/**
 * Normalizes a row or line-count bound to a positive whole number.
 *
 * @param value - Candidate bound supplied by the caller.
 * @param fallback - Value used when the bound is absent or not finite.
 * @returns A positive integer bound.
 */
function normalizeRowCount(
  value: number | undefined,
  fallback: number,
): number {
  if (value === undefined || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.max(1, Math.floor(value));
}

/**
 * Counts characters in a controlled or uncontrolled textarea value.
 *
 * @param value - Native textarea value, defaultValue, or undefined.
 * @returns The current character count used by the optional counter.
 */
function countCharacters(
  value: string | number | readonly string[] | undefined,
): number {
  if (typeof value === "string") {
    return value.length;
  }

  if (typeof value === "number") {
    return String(value).length;
  }

  if (value === undefined) {
    return 0;
  }

  return value.join(",").length;
}

/**
 * Reads the vertical metrics needed to size a textarea to whole rows.
 *
 * @param element - Native textarea element being measured.
 * @returns Line height and vertical padding and border sizes in pixels.
 */
function measureVerticalMetrics(element: HTMLTextAreaElement) {
  const computedStyle = window.getComputedStyle(element);
  const fontSize = Number.parseFloat(computedStyle.fontSize) || 16;
  const lineHeight =
    Number.parseFloat(computedStyle.lineHeight) || fontSize * 1.5;

  return {
    lineHeight,
    paddingTop: Number.parseFloat(computedStyle.paddingTop) || 0,
    paddingBottom: Number.parseFloat(computedStyle.paddingBottom) || 0,
    borderTop: Number.parseFloat(computedStyle.borderTopWidth) || 0,
    borderBottom: Number.parseFloat(computedStyle.borderBottomWidth) || 0,
  };
}

/**
 * Applies the caller row bounds to a textarea's inline height behavior.
 *
 * @remarks
 * Automatic resizing measures the current content height and caps it at the
 * maximum row bound while keeping the scrollbar inside the control. Manual
 * resizing only receives a maximum height bound when `maxRows` is supplied.
 *
 * @param element - Native textarea element to size.
 * @param isAutoResize - Whether the height should follow the content.
 * @param minimumRows - Minimum visible row count.
 * @param maximumRows - Maximum visible row count, when bounded.
 * @returns No value; updates inline height, overflow, and maximum height.
 */
function applyRowBounds(
  element: HTMLTextAreaElement,
  isAutoResize: boolean,
  minimumRows: number,
  maximumRows: number | undefined,
): void {
  const metrics = measureVerticalMetrics(element);
  const verticalChrome =
    metrics.paddingTop +
    metrics.paddingBottom +
    metrics.borderTop +
    metrics.borderBottom;
  const minimumHeight = metrics.lineHeight * minimumRows + verticalChrome;
  const maximumHeight =
    maximumRows === undefined
      ? undefined
      : metrics.lineHeight * maximumRows + verticalChrome;

  if (!isAutoResize) {
    element.style.height = "";
    element.style.overflowY = "";
    element.style.maxHeight =
      maximumHeight === undefined ? "" : `${maximumHeight}px`;
    return;
  }

  element.style.maxHeight = "";
  element.style.height = "auto";

  const contentHeight = Math.max(element.scrollHeight, minimumHeight);
  const boundedHeight =
    maximumHeight === undefined
      ? contentHeight
      : Math.min(contentHeight, maximumHeight);

  element.style.height = `${boundedHeight}px`;
  element.style.overflowY =
    maximumHeight !== undefined && contentHeight > maximumHeight
      ? "auto"
      : "hidden";
}

/**
 * Renders a Nex UI styled textarea with accessible field composition.
 *
 * @remarks
 * The native textarea preserves form, text-editing, and assistive-technology
 * semantics. A supplied ref is forwarded to that native control for form
 * libraries and focus management.
 *
 * @param props - Native textarea attributes plus field, row, and counter API.
 * @param forwardedRef - Ref forwarded to the semantic textarea element.
 * @returns A themed multiline control with associated feedback.
 */
function renderTextArea(
  {
    "aria-describedby": ariaDescribedBy,
    autoResize = false,
    characterCountLabel,
    className = "",
    defaultValue,
    description,
    disabled = false,
    errorMessage,
    id,
    invalid = false,
    label,
    maxLength,
    maxRows,
    minRows = 3,
    onChange,
    readOnly = false,
    value,
    ...textareaAttributes
  }: TextAreaProps,
  forwardedRef: ForwardedRef<HTMLTextAreaElement>,
) {
  const generatedId = useId();
  const textAreaId = id ?? generatedId;
  const descriptionId = `${textAreaId}-description`;
  const errorId = `${textAreaId}-error`;
  const counterId = `${textAreaId}-counter`;
  const internalRef = useRef<HTMLTextAreaElement>(null);
  const isControlled = value !== undefined;
  const [uncontrolledValue, setUncontrolledValue] = useState<
    string | number | readonly string[] | undefined
  >(defaultValue);
  const currentValue = isControlled ? value : uncontrolledValue;
  const isInvalid = invalid || errorMessage !== undefined;
  const minimumRows = normalizeRowCount(minRows, 3);
  const maximumRows =
    maxRows === undefined || !Number.isFinite(maxRows)
      ? undefined
      : Math.max(minimumRows, normalizeRowCount(maxRows, minimumRows));
  const showCounter = characterCountLabel !== undefined;
  const characterCount = countCharacters(currentValue);
  const numericMaxLength =
    typeof maxLength === "number" && Number.isFinite(maxLength)
      ? maxLength
      : undefined;
  const isOverLimit =
    numericMaxLength !== undefined && characterCount > numericMaxLength;
  const describedBy = [
    ariaDescribedBy,
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
    showCounter ? counterId : undefined,
  ]
    .filter(
      (reference): reference is string =>
        reference !== undefined && reference.length > 0,
    )
    .join(" ");

  useImperativeHandle(forwardedRef, () => {
    const textAreaElement = internalRef.current;

    if (textAreaElement === null) {
      throw new Error("TextArea ref is unavailable before mount.");
    }

    return textAreaElement;
  }, [forwardedRef]);

  useEffect(() => {
    const textAreaElement = internalRef.current;

    if (textAreaElement !== null) {
      applyRowBounds(textAreaElement, autoResize, minimumRows, maximumRows);
    }
  }, [autoResize, maximumRows, minimumRows, value, uncontrolledValue]);

  const rootClassName = [styles["root"], className].filter(Boolean).join(" ");
  const textAreaClassName = [
    styles["textarea"],
    autoResize ? styles["autoResize"] : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      className={rootClassName}
      data-auto-resize={autoResize || undefined}
      data-disabled={disabled || undefined}
      data-invalid={isInvalid || undefined}
      data-read-only={readOnly || undefined}
    >
      {label !== undefined && (
        <label className={styles["label"]} htmlFor={textAreaId}>
          {label}
        </label>
      )}
      <textarea
        {...textareaAttributes}
        aria-describedby={describedBy || undefined}
        aria-invalid={isInvalid || textareaAttributes["aria-invalid"]}
        className={textAreaClassName}
        disabled={disabled}
        id={textAreaId}
        maxLength={maxLength}
        onChange={(event) => {
          if (!isControlled) {
            setUncontrolledValue(event.currentTarget.value);
          }

          onChange?.(event);
        }}
        readOnly={readOnly}
        ref={internalRef}
        rows={minimumRows}
        {...(isControlled ? { value } : { defaultValue })}
      />
      {(description !== undefined || showCounter) && (
        <div className={styles["metadata"]}>
          {description !== undefined && (
            <span className={styles["description"]} id={descriptionId}>
              {description}
            </span>
          )}
          {showCounter && characterCountLabel !== undefined && (
            <span
              className={styles["counter"]}
              data-over-limit={isOverLimit || undefined}
              id={counterId}
            >
              {characterCountLabel(characterCount, numericMaxLength)}
            </span>
          )}
        </div>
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
 * Renders a theme-aware multiline textarea with labeled field composition.
 *
 * @remarks
 * Use a controlled `value` when the parent owns the text; otherwise use
 * `defaultValue`. Native form submission, validation attributes, and keyboard
 * behavior remain available to consumers and form libraries.
 */
export const TextArea = forwardRef(renderTextArea);
