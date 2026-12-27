import type { ReactNode } from "react";

import { Button } from "@/components/actions/button.component.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import { FilterCount } from "@/components/data-display/filter-chip.component.js";
import { Popover } from "@/components/overlays/popover.component.js";
import styles from "@/components/overlays/filter-popover.module.css";

/**
 * Caller-owned filter content, localized actions, and anchored dialog behavior.
 */
export interface FilterPopoverProps {
  /** Element whose position determines where the filter panel opens. */
  readonly anchorElement: HTMLElement;
  /** Stable identifier referenced by the trigger's `aria-controls`. */
  readonly id: string;
  /** Visible heading that names the filter dialog. */
  readonly title: string;
  /** Consumer-rendered filter groups, validation, and descriptions. */
  readonly children: ReactNode;
  /** Whether the caller currently shows the filter panel. */
  readonly open: boolean;
  /** Number of active filter categories using the consumer's counting policy. */
  readonly activeCount: number;
  /** Localized description for the current applied-filter count. */
  readonly activeCountLabel: string;
  /** Localized name for the action that resets draft values. */
  readonly clearLabel: string;
  /** Localized name for the action that discards draft changes. */
  readonly cancelLabel: string;
  /** Localized name for the action that applies draft values. */
  readonly applyLabel: string;
  /** Localized name for the icon-only dialog dismissal action. */
  readonly closeLabel: string;
  /** Resets draft values without changing applied collection state. */
  readonly onClear: () => void;
  /** Commits draft values and lets the caller close the panel. */
  readonly onApply: () => void;
  /** Dismisses the panel and lets the caller discard draft values. */
  readonly onClose: () => void;
  /** Called after the closing transition removes the floating panel. */
  readonly onExitComplete?: () => void;
  /** Optional class applied to the floating dialog surface. */
  readonly className?: string;
}

/**
 * Renders an anchored filter dialog whose child controls remain caller-owned.
 *
 * @remarks
 * The existing Popover manages portal placement, collision handling, Escape
 * and outside dismissal, focus entry and restoration, theme scope, and motion.
 * The content slot can compose CheckboxGroup, RadioGroup, Select, TextInput,
 * or other Nex UI controls without prescribing domain filter semantics.
 *
 * @param props - Anchor, localized actions, filter content, and lifecycle callbacks.
 * @returns A collision-aware filter dialog with draft clear and apply actions.
 */
export function FilterPopover({
  activeCount,
  activeCountLabel,
  anchorElement,
  applyLabel,
  cancelLabel,
  children,
  className = "",
  clearLabel,
  closeLabel,
  id,
  onApply,
  onClear,
  onClose,
  onExitComplete,
  open,
  title,
}: FilterPopoverProps) {
  const resolvedClassName = [styles["surface"] ?? "", className]
    .filter(Boolean)
    .join(" ");
  const titleId = `${id}-title`;

  return (
    <Popover
      anchorElement={anchorElement}
      className={resolvedClassName}
      fallbackSides={["top"]}
      id={id}
      labelledBy={titleId}
      onClose={onClose}
      {...(onExitComplete === undefined ? {} : { onExitComplete })}
      open={open}
      placementStrategy="flip"
      side="bottom"
    >
      <section className={styles["panel"] ?? ""}>
        <header className={styles["header"] ?? ""}>
          <div>
            <h2 className={styles["title"] ?? ""} id={titleId}>
              {title}
            </h2>
            <FilterCount count={activeCount} label={activeCountLabel} />
          </div>
          <IconButton icon="x" label={closeLabel} onClick={onClose} size="sm" />
        </header>
        <div className={styles["content"] ?? ""}>{children}</div>
        <footer className={styles["actions"] ?? ""}>
          <Button onClick={onClear} type="button" variant="ghost">
            {clearLabel}
          </Button>
          <div>
            <Button onClick={onClose} type="button" variant="outline">
              {cancelLabel}
            </Button>
            <Button onClick={onApply} type="button" variant="primary">
              {applyLabel}
            </Button>
          </div>
        </footer>
      </section>
    </Popover>
  );
}
