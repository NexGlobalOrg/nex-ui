import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * One selectable value and the text or description shown in the options list.
 *
 * @typeParam Value - String value type reported to consumers and form submission.
 */
export interface SelectOption<Value extends string = string> {
  /** Stable value reported to the consumer and form submission. */
  readonly value: Value;
  /** Localized visible and accessible name for this option. */
  readonly label: string;
  /** Prevents pointer, keyboard, and typeahead selection of this value. */
  readonly disabled?: boolean;
  /** Optional secondary copy rendered beneath the option label. */
  readonly description?: string;
}

/**
 * A labelled collection of related selectable values.
 *
 * @typeParam Value - String value type shared by the grouped options.
 */
export interface SelectGroup<Value extends string = string> {
  /** Localized heading that explains the shared meaning of this group. */
  readonly label: string;
  /** Options presented under this heading. */
  readonly options: readonly SelectOption<Value>[];
}

/**
 * An individual option or a labelled group in the Select menu.
 *
 * @typeParam Value - String value type shared by the option or group.
 */
export type SelectItem<Value extends string = string> =
  SelectOption<Value> | SelectGroup<Value>;

/**
 * Active and selected state supplied to consumer-rendered options.
 */
export interface SelectOptionRenderState {
  /** Whether keyboard navigation currently highlights the option. */
  readonly active: boolean;
  /** Whether this option represents the committed select value. */
  readonly selected: boolean;
}

/**
 * Controlled or uncontrolled select-only combobox and its accessible states.
 *
 * @typeParam Value - String value type shared by controlled and option values.
 */
export interface SelectProps<Value extends string = string> extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | "children"
  | "defaultValue"
  | "disabled"
  | "name"
  | "onChange"
  | "onClick"
  | "onKeyDown"
  | "type"
  | "value"
> {
  /** Localized accessible name shared by the trigger and options list. */
  readonly label: string;
  /** Selectable values or labelled groups, in their intended display order. */
  readonly options: readonly SelectItem<Value>[];
  /** Current controlled value; use an empty string to clear a selection. */
  readonly value?: Value | "";
  /** Initial value used only when `value` is not supplied. */
  readonly defaultValue?: Value | "";
  /** Called after a user selects an option or clears the current value. */
  readonly onValueChange?: (value: Value | "") => void;
  /** Localized text shown before a value has been selected. */
  readonly placeholder?: string;
  /** Allows the user to select an explicit empty value from the list. */
  readonly clearable?: boolean;
  /** Localized accessible name for the clear-selection option. */
  readonly clearLabel?: string;
  /** Prevents opening or changing the selection. */
  readonly disabled?: boolean;
  /** Shows a pending status in the list without blocking it from opening. */
  readonly loading?: boolean;
  /** Localized status shown while options are being loaded. */
  readonly loadingMessage?: string;
  /** Localized status shown when no selectable options are available. */
  readonly emptyMessage?: string;
  /** Localized validation copy associated with the trigger. */
  readonly errorMessage?: string;
  /** Marks the trigger invalid without requiring an error message. */
  readonly invalid?: boolean;
  /** Optional form field name; submits through a hidden value input. */
  readonly name?: string;
  /** Caller-owned class applied to the control wrapper. */
  readonly className?: string;
  /** Custom option presentation; the option's label remains its accessible name. */
  readonly renderOption?: (
    option: SelectOption<Value>,
    state: SelectOptionRenderState,
  ) => ReactNode;
}
