import {
  useEffect,
  useState,
  type KeyboardEvent,
  type MouseEventHandler,
  type ReactNode,
  type RefCallback,
} from "react";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import type { IconName } from "@/adapters/icon-adapter.js";
import { SkeletonList } from "@/components/feedback/skeleton-composition.component.js";
import { TextInput } from "@/components/inputs/text-input.component.js";
import { Popover } from "@/components/overlays/popover.component.js";
import styles from "@/components/overlays/command-search.module.css";

/** Search result states presented by the generic command-search surface. */
export type CommandSearchStatus =
  "empty" | "error" | "idle" | "loading" | "results";

/**
 * One caller-owned option rendered by a command-search group.
 *
 * @typeParam TValue - Value returned to the caller when this option is chosen.
 */
export interface CommandSearchItem<TValue> {
  /** Stable identifier unique across all groups in this instance. */
  readonly id: string;
  /** Primary text shown in the option. */
  readonly label: string;
  /** Optional secondary text shown below the label. */
  readonly description?: string;
  /** Optional metadata aligned at the end of the option. */
  readonly metadata?: string;
  /** Optional Nex UI icon for the option. */
  readonly icon?: IconName;
  /** Opaque caller-owned selection value. */
  readonly value: TValue;
}

/**
 * A labelled, ordered set of command-search options.
 *
 * @typeParam TValue - Value carried by every option in the group.
 */
export interface CommandSearchGroup<TValue> {
  /** Stable identifier unique across all groups in this instance. */
  readonly id: string;
  /** Visible and accessible heading for the options. */
  readonly label: string;
  /** Options belonging to this heading. */
  readonly items: readonly CommandSearchItem<TValue>[];
}

/**
 * Native button properties supplied to a caller-rendered search trigger.
 */
export interface CommandSearchTriggerProps {
  /** Ref that connects the trigger to the anchored popover. */
  readonly ref: RefCallback<HTMLButtonElement>;
  /** Popover id when it is open. */
  readonly "aria-controls": string | undefined;
  /** Whether the anchored search surface is open. */
  readonly "aria-expanded": boolean;
  /** Identifies the trigger's dialog popup behavior. */
  readonly "aria-haspopup": "dialog";
  /** Opens or closes the search surface. */
  readonly onClick: MouseEventHandler<HTMLButtonElement>;
  /** Stable trigger id derived from the component id. */
  readonly id: string;
}

/**
 * Public configuration for an accessible, trigger-anchored command search.
 *
 * @typeParam TValue - Caller-owned value associated with each result.
 */
export interface CommandSearchProps<TValue> {
  /** Stable, document-unique id used by the dialog and listbox. */
  readonly id: string;
  /** Visible dialog heading. */
  readonly label: string;
  /** Accessible name of the search input. */
  readonly inputLabel: string;
  /** Input placeholder shown while the value is empty. */
  readonly placeholder: string;
  /** Optional native maximum number of input characters. */
  readonly maxLength?: number;
  /** Current input value controlled by the consumer. */
  readonly value: string;
  /** Updates the consumer-owned input value. */
  readonly onValueChange: (value: string) => void;
  /** Result groups in their desired display order. */
  readonly groups: readonly CommandSearchGroup<TValue>[];
  /** Content state currently being presented. */
  readonly status: CommandSearchStatus;
  /** Localized description for the current idle, loading, empty, or error state. */
  readonly statusMessage: string;
  /** Accessible name of the results list. */
  readonly resultsLabel: string;
  /** Accessible name of the input clear action. */
  readonly clearLabel: string;
  /** Keyboard instructions displayed below the results. */
  readonly instructionsLabel: string;
  /** Optional retry action label; required with `onRetry` for an error state. */
  readonly retryLabel?: string;
  /** Whether an explicit retry is pending; disables its action. */
  readonly retrying?: boolean;
  /** Localized announcement for a pending retry. */
  readonly retryLoadingLabel?: string;
  /** Retries the failed operation when the error state offers recovery. */
  readonly onRetry?: () => void;
  /** Invoked when the user explicitly activates a result. */
  readonly onSelect: (item: CommandSearchItem<TValue>) => void;
  /** Renders the trigger while receiving its accessibility and anchor props. */
  readonly renderTrigger: (props: CommandSearchTriggerProps) => ReactNode;
  /** Optional controlled open state; otherwise the component owns it. */
  readonly open?: boolean;
  /** Notifies the caller when the open state changes. */
  readonly onOpenChange?: (open: boolean) => void;
}

/**
 * Renders grouped options with a caller-provided item value.
 *
 * @typeParam TValue - Caller-owned value type carried by each command-search item.
 * @param props - Group heading, options, active index, and selection handlers.
 * @returns Listbox groups with non-tabbable, pointer-selectable options.
 */
function renderGroups<TValue>({
  groups,
  activeIndex,
  optionId,
  onActivate,
  onSelect,
}: {
  /** Ordered result groups rendered in the listbox. */
  readonly groups: readonly CommandSearchGroup<TValue>[];
  /** Flat index of the keyboard-active option, if any. */
  readonly activeIndex: number | null;
  /** Creates a stable option id for its flat index. */
  readonly optionId: (index: number) => string;
  /** Updates the keyboard-active option on pointer movement. */
  readonly onActivate: (index: number) => void;
  /** Reports the option selected by the user. */
  readonly onSelect: (item: CommandSearchItem<TValue>) => void;
}) {
  let flatIndex = 0;

  return groups.map((group) => {
    const groupHeadingId = `${group.id}-heading`;
    const groupOptions = group.items.map((item) => {
      const currentIndex = flatIndex;
      flatIndex += 1;
      const isActive = currentIndex === activeIndex;

      return (
        <div
          aria-selected={isActive}
          className={isActive ? styles.optionActive : styles.option}
          id={optionId(currentIndex)}
          key={item.id}
          onClick={() => {
            onSelect(item);
          }}
          onMouseMove={() => {
            onActivate(currentIndex);
          }}
          role="option"
        >
          {item.icon === undefined ? null : (
            <Icon
              aria-hidden="true"
              className={styles.optionIcon}
              name={item.icon}
              size={17}
            />
          )}
          <span className={styles.optionCopy}>
            <span className={styles.optionLabel}>{item.label}</span>
            {item.description === undefined ? null : (
              <span className={styles.optionDescription}>
                {item.description}
              </span>
            )}
          </span>
          {item.metadata === undefined ? null : (
            <span className={styles.optionMetadata}>{item.metadata}</span>
          )}
        </div>
      );
    });

    return (
      <div
        aria-labelledby={groupHeadingId}
        className={styles.group}
        key={group.id}
        role="group"
      >
        <h3 className={styles.groupHeading} id={groupHeadingId}>
          {group.label}
        </h3>
        {groupOptions}
      </div>
    );
  });
}

/**
 * Renders a collision-aware search dialog with grouped, keyboard-navigable results.
 *
 * @typeParam TValue - Caller-owned value type carried by each selectable item.
 * @param props - Accessible copy, controlled search state, groups, and actions.
 * @returns A caller-rendered trigger and an anchored command-search surface.
 */
export function CommandSearch<TValue>({
  clearLabel,
  groups,
  id,
  inputLabel,
  instructionsLabel,
  label,
  onOpenChange,
  onRetry,
  onSelect,
  onValueChange,
  open,
  placeholder,
  maxLength,
  renderTrigger,
  resultsLabel,
  retryLabel,
  retryLoadingLabel,
  retrying = false,
  status,
  statusMessage,
  value,
}: CommandSearchProps<TValue>) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [isPopoverMounted, setIsPopoverMounted] = useState(false);
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const isControlled = open !== undefined;
  const isOpen = open ?? uncontrolledOpen;
  const options = groups.flatMap((group) => group.items);
  const optionSignature = options.map((item) => item.id).join("\u0000");
  const dialogTitleId = `${id}-title`;
  const listboxId = `${id}-listbox`;
  const inputId = `${id}-input`;
  const isError = status === "error";
  const activeOptionId =
    activeIndex === null || activeIndex >= options.length
      ? undefined
      : `${id}-option-${activeIndex}`;

  useEffect(() => {
    setActiveIndex(null);
  }, [optionSignature, value]);

  useEffect(() => {
    if (isOpen) {
      setIsPopoverMounted(true);
    }
  }, [isOpen]);

  /**
   * Requests an open-state transition and updates local state when uncontrolled.
   *
   * @param nextOpen - Requested visibility of the search surface.
   * @returns The owner is notified and local state is updated if needed.
   */
  function changeOpen(nextOpen: boolean): void {
    if (!isControlled) {
      setUncontrolledOpen(nextOpen);
    }

    onOpenChange?.(nextOpen);
  }

  /**
   * Selects an option after the caller has explicitly activated it.
   *
   * @param item - Chosen option and its caller-owned value.
   * @returns The caller receives the option and the surface closes.
   */
  function selectItem(item: CommandSearchItem<TValue>): void {
    onSelect(item);
    changeOpen(false);
  }

  /**
   * Moves the active descendant in response to combobox navigation keys.
   *
   * @param event - Native keyboard event from the search input.
   * @returns The active option changes only for supported keys.
   */
  function handleInputKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    const hasOptionsToNavigate = options.length > 0;

    if (event.key === "ArrowDown" && hasOptionsToNavigate) {
      event.preventDefault();
      setActiveIndex((currentIndex) =>
        currentIndex === null ? 0 : (currentIndex + 1) % options.length,
      );
      return;
    }

    if (event.key === "ArrowUp" && hasOptionsToNavigate) {
      event.preventDefault();
      setActiveIndex((currentIndex) =>
        currentIndex === null
          ? options.length - 1
          : (currentIndex - 1 + options.length) % options.length,
      );
      return;
    }

    if (event.key === "Home" && activeIndex !== null && hasOptionsToNavigate) {
      event.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (event.key === "End" && activeIndex !== null && hasOptionsToNavigate) {
      event.preventDefault();
      setActiveIndex(options.length - 1);
      return;
    }

    const hasActiveOption = activeIndex !== null;
    const isActiveOptionValid =
      hasActiveOption && options[activeIndex] !== undefined;

    if (event.key === "Enter" && isActiveOptionValid) {
      event.preventDefault();
      const activeOption = options[activeIndex];

      if (activeOption !== undefined) {
        selectItem(activeOption);
      }
    }
  }

  const triggerProps: CommandSearchTriggerProps = {
    ref: setAnchorElement,
    "aria-controls": isOpen ? id : undefined,
    "aria-expanded": isOpen,
    "aria-haspopup": "dialog",
    id: `${id}-trigger`,
    onClick: () => {
      changeOpen(!isOpen);
    },
  };

  return (
    <>
      {renderTrigger(triggerProps)}
      {(isOpen || isPopoverMounted) && anchorElement !== null ? (
        <Popover
          align="end"
          anchorElement={anchorElement}
          className={styles.popover}
          collisionPadding={8}
          fallbackSides={["top"]}
          id={id}
          labelledBy={dialogTitleId}
          onExitComplete={() => setIsPopoverMounted(false)}
          onClose={() => {
            changeOpen(false);
          }}
          open={isOpen}
          side="bottom"
          sideOffset={8}
        >
          <div className={styles.surface}>
            <div className={styles.header}>
              <h2 className={styles.title} id={dialogTitleId}>
                {label}
              </h2>
              <div className={styles.searchField}>
                <Icon
                  aria-hidden="true"
                  className={styles.searchIcon}
                  name="search"
                  size={18}
                />
                <TextInput
                  aria-activedescendant={activeOptionId}
                  aria-autocomplete="list"
                  aria-controls={listboxId}
                  aria-expanded={isOpen}
                  aria-label={inputLabel}
                  autoComplete="off"
                  autoFocus
                  className={styles.searchInput}
                  id={inputId}
                  maxLength={maxLength}
                  onChange={(event) => {
                    onValueChange(event.currentTarget.value);
                  }}
                  onKeyDown={handleInputKeyDown}
                  placeholder={placeholder}
                  role="combobox"
                  value={value}
                />
                {value.length > 0 ? (
                  <IconButton
                    className={styles.clearButton}
                    icon="x"
                    label={clearLabel}
                    onClick={() => {
                      onValueChange("");
                      document.getElementById(inputId)?.focus();
                    }}
                    size="sm"
                  />
                ) : null}
              </div>
            </div>
            <div className={styles.results}>
              <div
                aria-label={resultsLabel}
                className={styles.listbox}
                id={listboxId}
                role="listbox"
              >
                {renderGroups({
                  activeIndex,
                  groups,
                  onActivate: setActiveIndex,
                  onSelect: selectItem,
                  optionId: (index) => `${id}-option-${index}`,
                })}
              </div>
              {status === "loading" ? (
                <SkeletonList
                  label={statusMessage}
                  lines={2}
                  rows={3}
                  trailing
                />
              ) : null}
              {status !== "results" && status !== "loading" ? (
                <div
                  aria-live={isError ? "assertive" : "polite"}
                  className={styles.status}
                  role={isError ? "alert" : "status"}
                >
                  <span>{statusMessage}</span>
                  {isError &&
                  onRetry !== undefined &&
                  retryLabel !== undefined ? (
                    <Button
                      className={styles.retryButton}
                      loading={retrying}
                      {...(retryLoadingLabel === undefined
                        ? {}
                        : { loadingLabel: retryLoadingLabel })}
                      onClick={() => {
                        document.getElementById(inputId)?.focus();
                        onRetry();
                      }}
                      size="sm"
                      variant="outline"
                    >
                      {retryLabel}
                    </Button>
                  ) : null}
                </div>
              ) : null}
              {status === "results" && statusMessage.length > 0 ? (
                <div aria-live="polite" className={styles.status} role="status">
                  {statusMessage}
                </div>
              ) : null}
            </div>
            <div className={styles.footer}>
              <span>{instructionsLabel}</span>
            </div>
          </div>
        </Popover>
      ) : null}
    </>
  );
}
