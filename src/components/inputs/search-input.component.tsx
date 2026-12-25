import { useRef } from "react";

import { Icon } from "@/components/actions/icon.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import { Spinner } from "@/components/feedback/spinner.component.js";
import { TextInput } from "@/components/inputs/text-input.component.js";
import type { TextInputProps } from "@/components/inputs/text-input.component.js";
import styles from "@/components/inputs/search-input.module.css";

/**
 * Controlled search text and localized actions for a search input.
 */
export interface SearchInputProps extends Omit<
  TextInputProps,
  "aria-label" | "defaultValue" | "onChange" | "type" | "value"
> {
  /** Accessible name for the search field. */
  readonly label: string;
  /** Accessible name for the clear action shown with nonempty text. */
  readonly clearLabel: string;
  /** Accessible status text shown while the consumer's search is pending. */
  readonly pendingLabel: string;
  /** Current search value owned by the consuming application. */
  readonly value: string;
  /** Whether the current search is waiting for its result. */
  readonly isPending: boolean;
  /** Reports each edited or cleared value without submitting a query itself. */
  readonly onValueChange: (value: string) => void;
}

/**
 * Renders a controlled, accessible search field with optional progress feedback.
 *
 * @remarks
 * SearchInput does not debounce, filter rows, or issue requests. The consumer
 * owns the query lifecycle and localized labels.
 *
 * @param props - Native text-input attributes, localized actions, and value state.
 * @returns A themed search field with clear and pending controls.
 */
export function SearchInput({
  className = "",
  clearLabel,
  id,
  isPending,
  label,
  onValueChange,
  pendingLabel,
  value,
  ...inputProps
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const resolvedClassName = [styles["root"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={resolvedClassName}>
      <Icon aria-hidden="true" name="search" size={16} />
      <TextInput
        {...inputProps}
        aria-label={label}
        id={id}
        onChange={(event) => {
          onValueChange(event.currentTarget.value);
        }}
        ref={inputRef}
        type="search"
        value={value}
      />
      <span className={styles["pendingSlot"]}>
        {isPending && <Spinner label={pendingLabel} size={14} />}
      </span>
      <span className={styles["actionSlot"]}>
        {value.length > 0 && !inputProps.disabled && !inputProps.readOnly && (
          <IconButton
            className={styles["clearButton"] ?? ""}
            icon="x"
            label={clearLabel}
            onClick={() => {
              onValueChange("");
              inputRef.current?.focus();
            }}
            size="sm"
          />
        )}
      </span>
    </div>
  );
}
