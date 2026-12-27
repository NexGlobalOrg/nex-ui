import {
  useId,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";
import { Spinner } from "@/components/feedback/spinner.component.js";
import type { CheckboxGroupOption } from "@/components/inputs/checkbox.component.js";
import { CheckboxGroup } from "@/components/inputs/checkbox.component.js";
import { Popover } from "@/components/overlays/popover.component.js";
import styles from "@/components/inputs/multi-select.module.css";

/**
 * One value and its caller-localized name in a MultiSelect option group.
 *
 * @typeParam Value - String literal union shared by the supplied values.
 */
export interface MultiSelectOption<Value extends string = string> extends Omit<
  CheckboxGroupOption<Value>,
  "label"
> {
  /** Visible and accessible name used in the option and trigger summary. */
  readonly label: string;
}

/**
 * Controlled or uncontrolled multi-value picker with checkbox form semantics.
 *
 * @typeParam Value - String literal union shared by the supplied options.
 */
export interface MultiSelectProps<Value extends string = string> extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | "aria-label"
  | "aria-labelledby"
  | "children"
  | "defaultValue"
  | "disabled"
  | "form"
  | "name"
  | "onChange"
  | "onClick"
  | "onKeyDown"
  | "type"
  | "value"
> {
  /** Localized accessible name for the trigger and checkbox group. */
  readonly label: string;
  /** Values presented in the intended selection order. */
  readonly options: readonly MultiSelectOption<Value>[];
  /** Current selected values when the parent owns selection state. */
  readonly value?: readonly Value[];
  /** Initial selected values used only when `value` is omitted. */
  readonly defaultValue?: readonly Value[];
  /** Called with the complete next selection after a checkbox changes. */
  readonly onValueChange?: (value: readonly Value[]) => void;
  /** Localized text shown when no values have been selected. */
  readonly placeholder?: string;
  /** Localized status shown when the option collection is empty. */
  readonly emptyMessage?: string;
  /** Shows pending feedback and prevents changes while options are loading. */
  readonly loading?: boolean;
  /** Localized status announced while options are loading. */
  readonly loadingMessage?: string;
  /** Prevents opening the dialog or changing any option. */
  readonly disabled?: boolean;
  /** Associates submitted values with a form outside the component's ancestry. */
  readonly form?: string;
  /** Optional explanatory copy associated with the trigger and dialog. */
  readonly description?: ReactNode;
  /** Localized validation copy associated with the trigger. */
  readonly errorMessage?: string;
  /** Marks the trigger and option group invalid without requiring an error. */
  readonly invalid?: boolean;
  /** Form name shared by the selected native checkbox values. */
  readonly name?: string;
  /** Class applied to the complete control wrapper. */
  readonly className?: string;
}

/**
 * Renders a themed multi-value picker backed by a named checkbox group.
 *
 * @remarks
 * The anchored dialog stays open as values change. CheckboxGroup owns option
 * semantics and repeated form values; this component owns the trigger summary
 * and delegates filtering and option loading to its consumer.
 *
 * @typeParam Value - String literal union shared by the supplied options.
 * @param props - Options, selection state, localized copy, and button attributes.
 * @returns A selection trigger, optional feedback, and an anchored checkbox dialog.
 */
export function MultiSelect<Value extends string = string>({
  "aria-describedby": describedBy,
  className = "",
  defaultValue,
  description,
  disabled = false,
  emptyMessage = "No options available.",
  errorMessage,
  form,
  id,
  invalid = false,
  label,
  loading = false,
  loadingMessage = "Loading options.",
  name,
  onValueChange,
  options,
  placeholder = "Select options",
  value,
  ...buttonAttributes
}: MultiSelectProps<Value>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = `${selectId}-label`;
  const valueId = `${selectId}-value`;
  const descriptionId = `${selectId}-description`;
  const errorId = `${selectId}-error`;
  const dialogId = `${selectId}-dialog`;
  const [uncontrolledValue, setUncontrolledValue] = useState<readonly Value[]>(
    defaultValue ?? [],
  );
  const isControlled = value !== undefined;
  const selectedValues = isControlled ? value : uncontrolledValue;
  const selectedLabels = options
    .filter((option) => selectedValues.includes(option.value))
    .map((option) => option.label);
  const displayedValue =
    selectedLabels.length === 0 ? placeholder : selectedLabels.join(", ");
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isPopoverMounted, setIsPopoverMounted] = useState(false);
  const triggerDescribedBy = [
    describedBy,
    description === undefined ? undefined : descriptionId,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter(Boolean)
    .join(" ");
  const rootClassName = [styles["root"], className].filter(Boolean).join(" ");
  const isInvalid = invalid || errorMessage !== undefined;

  /**
   * Anchors and opens the options dialog on the invoking trigger.
   *
   * @param trigger - Button that owns the dialog's position and return focus.
   * @returns No value; opens the controlled overlay state.
   */
  function openDialog(trigger: HTMLButtonElement) {
    setAnchorElement(trigger);
    setIsPopoverMounted(true);
    setIsOpen(true);
  }

  /**
   * Requests the dialog exit transition and restores trigger focus.
   *
   * @returns No value; the shared Popover owns focus restoration.
   */
  function closeDialog() {
    setIsOpen(false);
  }

  /**
   * Updates local selection when uncontrolled and notifies the consumer.
   *
   * @param nextValue - Complete selected value collection after one change.
   * @returns No value; controlled state remains owned by the caller.
   */
  function handleValueChange(nextValue: readonly Value[]) {
    if (!isControlled) {
      setUncontrolledValue(nextValue);
    }

    onValueChange?.(nextValue);
  }

  return (
    <div className={rootClassName}>
      <span className={styles["srOnly"]} id={labelId}>
        {label}
      </span>
      <Button
        {...buttonAttributes}
        aria-busy={loading || undefined}
        aria-controls={isOpen ? dialogId : undefined}
        aria-describedby={triggerDescribedBy || undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-invalid={isInvalid || undefined}
        aria-labelledby={`${labelId} ${valueId}`}
        className={styles["trigger"] ?? ""}
        contentLayout="custom"
        disabled={disabled}
        id={selectId}
        onClick={(event) => {
          if (isOpen) {
            closeDialog();
          } else {
            openDialog(event.currentTarget);
          }
        }}
        type="button"
        variant="outline"
      >
        <span
          className={
            selectedLabels.length === 0
              ? `${styles["value"]} ${styles["placeholder"]}`
              : styles["value"]
          }
          id={valueId}
        >
          {displayedValue}
        </span>
        {loading ? (
          <Spinner size={16} />
        ) : (
          <Icon
            aria-hidden="true"
            className={styles["chevron"] ?? ""}
            name="chevron-down"
            size={16}
          />
        )}
      </Button>
      {name !== undefined &&
        selectedValues.map((selectedValue, index) => (
          <input
            disabled={disabled}
            form={form}
            key={`${selectedValue}-${index}`}
            name={name}
            type="hidden"
            value={selectedValue}
          />
        ))}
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
      {(isOpen || isPopoverMounted) && anchorElement !== null && (
        <Popover
          anchorElement={anchorElement}
          className={styles["popover"] ?? ""}
          collisionPadding={8}
          {...(description === undefined ? {} : { describedBy: descriptionId })}
          fallbackSides={["top"]}
          id={dialogId}
          labelledBy={labelId}
          matchAnchorWidth
          onClose={closeDialog}
          onExitComplete={() => {
            setIsPopoverMounted(false);
          }}
          open={isOpen}
          side="bottom"
          sideOffset={4}
        >
          <div className={styles["dialogContent"]}>
            {loading && (
              <span className={styles["srOnly"]} role="status">
                {loadingMessage}
              </span>
            )}
            <div aria-busy={loading || undefined}>
              {options.length === 0 ? (
                <span
                  aria-hidden={loading || undefined}
                  className={styles["status"]}
                  role={loading ? undefined : "status"}
                >
                  {loading ? loadingMessage : emptyMessage}
                </span>
              ) : (
                <CheckboxGroup
                  description={description}
                  disabled={disabled || loading}
                  invalid={isInvalid}
                  label={label}
                  onValueChange={handleValueChange}
                  options={options}
                  value={selectedValues}
                />
              )}
            </div>
          </div>
        </Popover>
      )}
    </div>
  );
}
