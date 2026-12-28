import type { ReactNode } from "react";

import { IconButton } from "@/components/actions/icon-button.component.js";
import styles from "@/components/data-display/filter-chip.module.css";

/**
 * Accessible active-filter count displayed beside a consumer-owned trigger.
 */
export interface FilterCountProps {
  /** Number of active filter categories using the consumer's counting policy. */
  readonly count: number;
  /** Localized description announced with the displayed count. */
  readonly label: string;
}

/**
 * Renders a compact active-filter count without defining filter semantics.
 *
 * @param props - Consumer-counted active categories and accessible copy.
 * @returns A live count badge, or null when no categories are active.
 */
export function FilterCount({ count, label }: FilterCountProps) {
  if (count === 0) {
    return null;
  }

  return (
    <span
      aria-atomic="true"
      aria-label={label}
      aria-live="polite"
      className={styles["count"] ?? ""}
    >
      {count}
    </span>
  );
}

/**
 * One removable active filter with caller-owned localized content.
 */
export interface FilterChipProps {
  /** Visible filter description, such as a selected option label. */
  readonly children: ReactNode;
  /** Accessible name explaining which filter the remove action clears. */
  readonly removeLabel: string;
  /** Removes this filter from the consuming application's applied state. */
  readonly onRemove: () => void;
  /** Optional class applied to the chip surface. */
  readonly className?: string;
}

/**
 * Renders a neutral active-filter label with an explicitly named remove action.
 *
 * @param props - Visible filter copy, accessible removal label, and callback.
 * @returns A removable filter chip.
 */
export function FilterChip({
  children,
  className = "",
  onRemove,
  removeLabel,
}: FilterChipProps) {
  const resolvedClassName = [styles["chip"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <span className={resolvedClassName}>
      <span className={styles["chipLabel"] ?? ""}>{children}</span>
      <IconButton
        className={styles["removeButton"] ?? ""}
        icon="x"
        label={removeLabel}
        onClick={onRemove}
        size="sm"
      />
    </span>
  );
}

/**
 * Named collection of removable filter chips.
 */
export interface FilterChipGroupProps {
  /** Accessible name identifying the active-filter collection. */
  readonly label: string;
  /** Active filter chips in their intended display order. */
  readonly children: ReactNode;
  /** Optional class applied to the wrapping region. */
  readonly className?: string;
}

/**
 * Groups active filter chips so their removal actions are easy to find.
 *
 * @param props - Localized group name, chips, and consumer styling.
 * @returns A wrapping labelled group of active filters.
 */
export function FilterChipGroup({
  children,
  className = "",
  label,
}: FilterChipGroupProps) {
  const resolvedClassName = [styles["group"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <div aria-label={label} className={resolvedClassName} role="group">
      {children}
    </div>
  );
}
