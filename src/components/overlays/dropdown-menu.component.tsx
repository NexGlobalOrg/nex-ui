import {
  Fragment,
  useEffect,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";

import type { IconName } from "@/adapters/icon-adapter.js";
import { Icon } from "@/components/actions/icon.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import {
  Popover,
  type PopoverAlignment,
  type PopoverPlacementStrategy,
  type PopoverSide,
} from "@/components/overlays/popover.component.js";
import styles from "@/components/overlays/dropdown-menu.module.css";

/**
 * Returns the opposite side used as the single flip fallback for menus.
 *
 * @param menuSide - Requested physical menu side.
 * @returns Opposite physical side for vertical or horizontal flipping.
 */
function getOppositeMenuSide(
  menuSide: "bottom" | "left" | "right" | "top",
): "bottom" | "left" | "right" | "top" {
  if (menuSide === "bottom") return "top";
  if (menuSide === "top") return "bottom";
  if (menuSide === "left") return "right";
  return "left";
}

/**
 * One contextual action offered by a DropdownMenu.
 *
 * @remarks
 * Visible labels must remain concise and free of entity names; callers may
 * supply a contextual accessible label when the trigger context is insufficient.
 */
export interface DropdownMenuItem {
  /** Stable identifier used for React keys and loading announcements. */
  readonly id: string;
  /** Concise visible action label without entity names. */
  readonly label: ReactNode;
  /** Optional contextual accessible name for repeated or ambiguous actions. */
  readonly accessibleLabel?: string;
  /** Optional approved icon shown before the visible label. */
  readonly icon?: IconName;
  /** Destructive items receive separate styling and a visual separator. */
  readonly variant?: "default" | "destructive";
  /** Prevents activation while preserving the item in the menu. */
  readonly disabled?: boolean;
  /** Marks the item busy and disables duplicate activation. */
  readonly loading?: boolean;
  /** Localized status text announced while the item is loading. */
  readonly loadingLabel?: string;
  /** Invoked when the item is activated. */
  readonly onSelect: () => void;
}

/**
 * Public contextual action menu with a compact icon trigger.
 *
 * @remarks
 * The menu composes the shared Popover for placement, clipping escape, stacking,
 * motion and theme scoping. It closes after a selection and restores focus to
 * the trigger.
 */
export interface DropdownMenuProps {
  /** Actions offered in the menu. */
  readonly items: readonly DropdownMenuItem[];
  /** Localized accessible label for the trigger and menu context. */
  readonly triggerLabel: string;
  /** Approved trigger icon; defaults to the three-dot `more-horizontal` icon. */
  readonly triggerIcon?: IconName;
  /** Optional ref forwarded to the native trigger button. */
  readonly triggerRef?: Ref<HTMLButtonElement>;
  /** Optional class applied to the floating menu surface. */
  readonly className?: string;
  /** Trailing alignment of the menu surface; defaults to `end`. */
  readonly align?: PopoverAlignment;
  /** Preferred menu side; defaults to `bottom`. */
  readonly side?: PopoverSide;
  /** Collision strategy selecting an available viewport side; defaults to `flip`. */
  readonly placementStrategy?: PopoverPlacementStrategy;
  /** Prevents opening the menu while true. */
  readonly disabled?: boolean;
  /** Optional controlled open state; omit to use internal state. */
  readonly open?: boolean;
  /** Reports open state requests to controlled callers. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Called after the closing transition removes the floating surface. */
  readonly onExitComplete?: () => void;
}

/**
 * Checks whether a menu item can currently be activated.
 *
 * @param item - Menu item to inspect.
 * @returns Whether the item is neither disabled nor loading.
 */
function isItemAvailable(item: DropdownMenuItem): boolean {
  return item.disabled !== true && item.loading !== true;
}

/**
 * Resolves the visual group used for destructive separator placement.
 *
 * @param item - Menu item to classify.
 * @returns The item's separator group.
 */
function getItemGroup(item: DropdownMenuItem): "default" | "destructive" {
  return item.variant === "destructive" ? "destructive" : "default";
}

/**
 * Determines whether a separator precedes the item at the given index.
 *
 * @param items - Complete menu item list.
 * @param index - Candidate item index.
 * @returns Whether adjacent items belong to different visual groups.
 */
function shouldRenderSeparator(
  items: readonly DropdownMenuItem[],
  index: number,
): boolean {
  if (index === 0) {
    return false;
  }

  const previousItem = items[index - 1];
  const currentItem = items[index];

  if (previousItem === undefined || currentItem === undefined) {
    return false;
  }

  return getItemGroup(previousItem) !== getItemGroup(currentItem);
}

/**
 * Props for the mounted menu content inside the Popover surface.
 */
interface DropdownMenuContentProps {
  /** Stable identifier for the hidden menu label referenced by Popover. */
  readonly labelId: string;
  /** Actions rendered as menu items. */
  readonly items: readonly DropdownMenuItem[];
  /** Dismisses the menu from keyboard navigation. */
  readonly onClose: () => void;
  /** Runs the selected action and closes the menu. */
  readonly onSelect: (item: DropdownMenuItem) => void;
  /** Localized context label used for the menu's accessible name. */
  readonly triggerLabel: string;
}

/**
 * Renders menu items and owns keyboard focus movement inside the menu.
 *
 * @param props - Items, label id, selection and dismissal callbacks.
 * @returns The menu content inside the Popover surface.
 */
function DropdownMenuContent({
  items,
  labelId,
  onClose,
  onSelect,
  triggerLabel,
}: DropdownMenuContentProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const firstAvailable =
      containerRef.current?.querySelector<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      );
    firstAvailable?.focus();
  }, []);

  /**
   * Moves focus between enabled menu items and closes on Tab.
   *
   * @param event - Keyboard event received from a focused menu item.
   * @returns No value; updates focus or requests dismissal.
   */
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const menuItems = Array.from(
      containerRef.current?.querySelectorAll<HTMLButtonElement>(
        '[role="menuitem"]:not(:disabled)',
      ) ?? [],
    );

    if (menuItems.length === 0) {
      return;
    }

    if (event.key === "Tab") {
      event.preventDefault();
      onClose();
      return;
    }

    const activeElement = document.activeElement;
    const activeIndex =
      activeElement instanceof HTMLButtonElement
        ? menuItems.indexOf(activeElement)
        : -1;
    let nextIndex: number | null = null;

    if (event.key === "ArrowDown") {
      nextIndex = activeIndex < 0 ? 0 : (activeIndex + 1) % menuItems.length;
    } else if (event.key === "ArrowUp") {
      nextIndex = activeIndex <= 0 ? menuItems.length - 1 : activeIndex - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = menuItems.length - 1;
    }

    if (nextIndex === null) {
      return;
    }

    event.preventDefault();
    menuItems[nextIndex]?.focus();
  }

  return (
    <div
      className={styles["menu"]}
      onKeyDown={handleKeyDown}
      ref={containerRef}
    >
      <span className={styles["label"]} id={labelId}>
        {triggerLabel}
      </span>
      {items.map((item, index) => {
        const isDestructive = item.variant === "destructive";

        return (
          <Fragment key={item.id}>
            {shouldRenderSeparator(items, index) ? (
              <div className={styles["separator"]} role="separator" />
            ) : null}
            <button
              aria-busy={item.loading || undefined}
              aria-label={item.accessibleLabel}
              className={[
                styles["item"],
                isDestructive ? styles["destructive"] : "",
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={!isItemAvailable(item)}
              onClick={() => {
                onSelect(item);
              }}
              role="menuitem"
              tabIndex={-1}
              type="button"
            >
              {item.icon === undefined ? null : (
                <Icon aria-hidden="true" name={item.icon} size={16} />
              )}
              <span className={styles["itemLabel"]}>{item.label}</span>
            </button>
          </Fragment>
        );
      })}
    </div>
  );
}

/**
 * Renders a localized three-dot trigger and its contextual action menu.
 *
 * @remarks
 * The menu portals above clipping ancestors, chooses an available side, closes
 * after selection and restores focus to the trigger. Consumers own action
 * behaviour, localized labels and destructive confirmation.
 *
 * @param props - Items, trigger label, placement and open-state behavior.
 * @returns A trigger control and its conditional contextual menu.
 */
export function DropdownMenu({
  align = "end",
  className = "",
  disabled = false,
  items,
  onExitComplete,
  onOpenChange,
  open,
  placementStrategy = "flip",
  side = "bottom",
  triggerIcon = "more-horizontal",
  triggerLabel,
  triggerRef,
}: DropdownMenuProps) {
  const generatedId = useId();
  const menuId = `${generatedId}-menu`;
  const menuLabelId = `${generatedId}-label`;
  const [internalOpen, setInternalOpen] = useState(false);
  const isControlled = open !== undefined;
  const effectiveOpen = isControlled ? open : internalOpen;
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const loadingItems = items.filter(
    (item) => item.loading === true && item.loadingLabel !== undefined,
  );
  const menuClassName = [styles["surface"], className]
    .filter(Boolean)
    .join(" ");

  /**
   * Updates open state for controlled and uncontrolled callers.
   *
   * @param nextOpen - Requested menu visibility.
   * @returns No value; updates state and notifies controlled callers.
   */
  function updateOpen(nextOpen: boolean): void {
    if (!isControlled) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  }

  /**
   * Closes the menu through the shared dismissal path.
   *
   * @returns No value; requests menu closure.
   */
  function handleClose(): void {
    updateOpen(false);
  }

  /**
   * Runs an available item action and closes the menu.
   *
   * @param item - Selected menu item.
   * @returns No value; invokes the caller action after requesting closure.
   */
  function handleSelect(item: DropdownMenuItem): void {
    if (!isItemAvailable(item)) {
      return;
    }
    updateOpen(false);
    item.onSelect();
  }

  return (
    <div className={styles["root"]}>
      <IconButton
        aria-controls={effectiveOpen ? menuId : undefined}
        aria-expanded={effectiveOpen}
        aria-haspopup="menu"
        disabled={disabled}
        icon={triggerIcon}
        label={triggerLabel}
        onClick={(event) => {
          setAnchorElement(event.currentTarget);
          updateOpen(!effectiveOpen);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            setAnchorElement(event.currentTarget);
            updateOpen(true);
          }
        }}
        ref={triggerRef}
      />
      {loadingItems.map((item) => (
        <span
          aria-label={item.loadingLabel}
          className={styles["status"]}
          key={`${item.id}-status`}
          role="status"
        >
          {item.loadingLabel}
        </span>
      ))}
      {anchorElement !== null ? (
        <Popover
          align={align}
          anchorElement={anchorElement}
          className={menuClassName}
          fallbackSides={[getOppositeMenuSide(side)]}
          id={menuId}
          labelledBy={menuLabelId}
          manageFocus={false}
          onClose={handleClose}
          {...(onExitComplete === undefined ? {} : { onExitComplete })}
          open={effectiveOpen}
          placementStrategy={placementStrategy}
          role="menu"
          side={side}
        >
          <DropdownMenuContent
            items={items}
            labelId={menuLabelId}
            onClose={handleClose}
            onSelect={handleSelect}
            triggerLabel={triggerLabel}
          />
        </Popover>
      ) : null}
    </div>
  );
}
