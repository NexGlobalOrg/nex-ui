import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";
import { Skeleton } from "@/components/feedback/skeleton.component.js";
import { Spinner } from "@/components/feedback/spinner.component.js";
import { Popover } from "@/components/overlays/popover.component.js";
import styles from "@/components/inputs/select.module.css";
import type {
  SelectGroup,
  SelectItem,
  SelectOption,
  SelectOptionRenderState,
  SelectProps,
} from "@/components/inputs/select.types.js";

const loadingPlaceholderWidths = ["62%", "78%", "54%", "70%"] as const;

/**
 * Flattened selection data used for active-descendant keyboard navigation.
 *
 * @typeParam Value - String value type reported when the entry is selected.
 */
interface SelectEntry<Value extends string> {
  /** Value committed when the entry is selected. */
  readonly value: Value | "";
  /** Accessible and typeahead label. */
  readonly label: string;
  /** Original option for consumer-owned rendering, or `null` for clear. */
  readonly option: SelectOption<Value> | null;
  /** Whether the entry can receive active-option navigation. */
  readonly disabled: boolean;
}

/**
 * Distinguishes a labelled option group from a selectable option.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param item - Select item whose shape is inspected.
 * @returns Whether the item owns a nested options collection.
 */
function isSelectGroup<Value extends string>(
  item: SelectItem<Value>,
): item is SelectGroup<Value> {
  return "options" in item;
}

/**
 * Finds the next enabled entry while wrapping at either end of the list.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param entries - Flattened options in display order.
 * @param startIndex - Entry to inspect before moving in the requested direction.
 * @param direction - Positive for forward movement and negative for backward.
 * @returns The next enabled entry index, or `null` when every entry is disabled.
 */
function findEnabledIndex<Value extends string>(
  entries: readonly SelectEntry<Value>[],
  startIndex: number,
  direction: 1 | -1,
): number | null {
  for (let offset = 0; offset < entries.length; offset += 1) {
    const candidate = startIndex + direction * offset;
    const index =
      ((candidate % entries.length) + entries.length) % entries.length;
    const entry = entries[index];

    if (entry !== undefined && !entry.disabled) {
      return index;
    }
  }

  return null;
}

/**
 * Produces a consumer-rendered option or the default label and description.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param option - Option whose content is rendered.
 * @param state - Current highlight and selection state.
 * @param renderOption - Optional consumer renderer.
 * @returns Accessible option content.
 */
function renderOptionContent<Value extends string>(
  option: SelectOption<Value>,
  state: SelectOptionRenderState,
  renderOption: SelectProps<Value>["renderOption"],
): ReactNode {
  if (renderOption !== undefined) {
    return renderOption(option, state);
  }

  return (
    <span className={styles["optionCopy"]}>
      <span>{option.label}</span>
      {option.description !== undefined && (
        <span className={styles["optionDescription"]}>
          {option.description}
        </span>
      )}
    </span>
  );
}

/**
 * Renders a theme-aware select-only combobox with collision-aware options.
 *
 * @remarks
 * Values may be controlled or initialized locally. Keyboard focus remains on
 * the trigger while an active descendant moves through enabled options; the
 * floating list inherits theme and motion scopes from the trigger.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param props - Options, selection state, localized copy, and accessibility attributes.
 * @returns A styled combobox, optional validation message, and hidden form value.
 */
export function Select<Value extends string = string>({
  "aria-describedby": describedBy,
  className = "",
  clearLabel = "Clear selection",
  clearable = false,
  defaultValue,
  disabled = false,
  emptyMessage = "No options available.",
  errorMessage,
  id,
  invalid = false,
  label,
  loading = false,
  loadingMessage = "Loading options.",
  name,
  onValueChange,
  options,
  placeholder = "Select an option",
  renderOption,
  value,
  ...buttonAttributes
}: SelectProps<Value>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = `${selectId}-label`;
  const valueId = `${selectId}-value`;
  const errorId = `${selectId}-error`;
  const listboxId = `${selectId}-listbox`;
  const [uncontrolledValue, setUncontrolledValue] = useState<Value | "">(
    defaultValue ?? "",
  );
  const selectedValue = value ?? uncontrolledValue;
  const isControlled = value !== undefined;
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isPopoverMounted, setIsPopoverMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const typeahead = useRef("");
  const typeaheadTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flatOptions = useMemo(
    () =>
      options.flatMap((item) =>
        isSelectGroup(item) ? [...item.options] : [item],
      ),
    [options],
  );
  const entries = useMemo(() => {
    const nextEntries: SelectEntry<Value>[] = clearable
      ? [
          {
            disabled: false,
            label: clearLabel,
            option: null,
            value: "",
          },
        ]
      : [];

    for (const option of flatOptions) {
      nextEntries.push({
        disabled: option.disabled ?? false,
        label: option.label,
        option,
        value: option.value,
      });
    }

    return nextEntries;
  }, [clearLabel, clearable, flatOptions]);
  const entryIndexByOption = new Map<SelectOption<Value>, number>();

  entries.forEach((entry, index) => {
    if (entry.option !== null) {
      entryIndexByOption.set(entry.option, index);
    }
  });

  const selectedOption = flatOptions.find(
    (option) => option.value === selectedValue,
  );
  const displayedValue =
    selectedValue === "" ? placeholder : (selectedOption?.label ?? placeholder);
  const hasSelection = selectedValue !== "" && selectedOption !== undefined;
  const rootClassName = [styles["root"], className].filter(Boolean).join(" ");
  const triggerDescribedBy = [
    describedBy,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter(Boolean)
    .join(" ");
  /**
   * Prefers the current enabled value or the first enabled option.
   *
   * @returns The selected option index, the first enabled index, or `null`.
   */
  function initialActiveIndex(): number | null {
    const selectedIndex = entries.findIndex(
      (entry) => entry.value === selectedValue && !entry.disabled,
    );

    return selectedIndex >= 0 ? selectedIndex : findEnabledIndex(entries, 0, 1);
  }

  useEffect(
    () => () => {
      if (typeaheadTimeout.current !== null) {
        clearTimeout(typeaheadTimeout.current);
      }
    },
    [],
  );

  useEffect(() => {
    if (isOpen && activeIndex !== null) {
      document
        .getElementById(`${selectId}-option-${activeIndex}`)
        ?.scrollIntoView?.({ block: "nearest" });
    }
  }, [activeIndex, isOpen, selectId]);

  /**
   * Opens the list and anchors its portal to the invoking button.
   *
   * @param trigger - Button that owns the combobox focus.
   * @param index - Optional active option selected by keyboard navigation.
   * @returns No value; updates the controlled overlay state.
   */
  function openListbox(trigger: HTMLButtonElement, index?: number | null) {
    setAnchorElement(trigger);
    setActiveIndex(index === undefined ? initialActiveIndex() : index);
    setIsPopoverMounted(true);
    setIsOpen(true);
  }

  /**
   * Requests the floating list's exit transition.
   *
   * @returns No value; the Popover restores focus to its anchor.
   */
  function closeListbox() {
    setIsOpen(false);
  }

  /**
   * Commits one enabled entry and closes the list.
   *
   * @param entry - Entry chosen by pointer or keyboard.
   * @returns No value; updates local or caller-owned selection state.
   */
  function selectEntry(entry: SelectEntry<Value> | undefined) {
    if (loading || entry === undefined || entry.disabled) {
      return;
    }

    if (!isControlled) {
      setUncontrolledValue(entry.value);
    }

    onValueChange?.(entry.value);
    closeListbox();
  }

  /**
   * Moves the active descendant to the next prefix match.
   *
   * @param key - Printable character typed while the trigger is focused.
   * @param trigger - Focused trigger used if typeahead opens the list.
   * @returns No value; updates active navigation state.
   */
  function handleTypeahead(key: string, trigger: HTMLButtonElement) {
    typeahead.current += key.toLocaleLowerCase();

    if (typeaheadTimeout.current !== null) {
      clearTimeout(typeaheadTimeout.current);
    }

    typeaheadTimeout.current = setTimeout(() => {
      typeahead.current = "";
      typeaheadTimeout.current = null;
    }, 500);

    const matchIndex = entries.findIndex(
      (entry) =>
        !entry.disabled &&
        entry.label.toLocaleLowerCase().startsWith(typeahead.current),
    );

    if (matchIndex >= 0) {
      setActiveIndex(matchIndex);
      if (!isOpen) {
        openListbox(trigger, matchIndex);
      }
    }
  }

  /**
   * Implements select-only combobox navigation without moving DOM focus.
   *
   * @param event - Keyboard event from the focused combobox trigger.
   * @returns No value; prevents browser scrolling and selection behavior as needed.
   */
  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closeListbox();
      return;
    }

    if (loading) {
      return;
    }

    const direction = event.key === "ArrowDown" ? 1 : -1;
    const isArrowKey = event.key === "ArrowDown" || event.key === "ArrowUp";

    if (isArrowKey) {
      event.preventDefault();
      if (!isOpen) {
        openListbox(event.currentTarget, initialActiveIndex());
        return;
      }

      const currentIndex =
        activeIndex ?? (direction === 1 ? -1 : entries.length);
      const nextIndex = findEnabledIndex(
        entries,
        currentIndex + direction,
        direction,
      );
      setActiveIndex(nextIndex);
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const nextIndex =
        event.key === "Home"
          ? findEnabledIndex(entries, 0, 1)
          : findEnabledIndex(entries, entries.length - 1, -1);

      if (isOpen) {
        setActiveIndex(nextIndex);
      } else {
        openListbox(event.currentTarget, nextIndex);
      }

      return;
    }

    if (
      (event.key === "Enter" || event.key === " ") &&
      isOpen &&
      activeIndex !== null
    ) {
      event.preventDefault();
      selectEntry(entries[activeIndex]);
      return;
    }

    if (
      event.key.length === 1 &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      handleTypeahead(event.key, event.currentTarget);
    }
  }

  /**
   * Renders one listbox option with stable active-descendant semantics.
   *
   * @param option - Option data to render.
   * @returns The option element, or `null` if it is not in the flattened list.
   */
  function renderSelectOption(option: SelectOption<Value>): ReactNode {
    const entryIndex = entryIndexByOption.get(option);
    if (entryIndex === undefined) {
      return null;
    }

    const isActive = activeIndex === entryIndex;
    const isSelected = selectedValue === option.value;
    const optionId = `${selectId}-option-${entryIndex}`;

    return (
      <div
        aria-disabled={option.disabled || undefined}
        aria-label={option.label}
        aria-selected={isSelected}
        className={styles["option"]}
        data-active={isActive || undefined}
        id={optionId}
        key={option.value}
        onClick={() => {
          selectEntry(entries[entryIndex]);
        }}
        onMouseMove={() => {
          if (!option.disabled) {
            setActiveIndex(entryIndex);
          }
        }}
        role="option"
      >
        {renderOptionContent(
          option,
          { active: isActive, selected: isSelected },
          renderOption,
        )}
        <span className={styles["indicator"]}>
          {isSelected && <Icon aria-hidden="true" name="check" size={16} />}
        </span>
      </div>
    );
  }

  /**
   * Renders an option or its semantic labelled group.
   *
   * @param item - Option or group to render.
   * @param itemIndex - Stable position used to identify a group's heading.
   * @returns The corresponding option or group element.
   */
  function renderItem(item: SelectItem<Value>, itemIndex: number): ReactNode {
    if (isSelectGroup(item)) {
      const groupLabelId = `${selectId}-group-${itemIndex}`;

      return (
        <div
          aria-labelledby={groupLabelId}
          className={styles["group"]}
          key={`${item.label}-${itemIndex}`}
          role="group"
        >
          <div className={styles["groupLabel"]} id={groupLabelId}>
            {item.label}
          </div>
          {item.options.map((option) => renderSelectOption(option))}
        </div>
      );
    }

    return renderSelectOption(item);
  }

  /**
   * Renders the pending, empty, clear, and selectable listbox entries.
   *
   * @returns A listbox status or the configured options in display order.
   */
  function renderListboxContent(): ReactNode {
    if (loading) {
      return (
        <div aria-hidden="true" className={styles["loadingSkeletons"]}>
          {loadingPlaceholderWidths.map((width, index) => (
            <Skeleton height="1rem" key={index} shape="text" width={width} />
          ))}
        </div>
      );
    }

    if (flatOptions.length === 0 && !clearable) {
      return (
        <div
          aria-disabled="true"
          aria-selected="false"
          className={styles["status"]}
          role="option"
        >
          {emptyMessage}
        </div>
      );
    }

    return (
      <>
        {clearable && (
          <div
            aria-selected={selectedValue === ""}
            className={styles["option"]}
            data-active={activeIndex === 0 || undefined}
            id={`${selectId}-option-0`}
            onClick={() => {
              selectEntry(entries[0]);
            }}
            onMouseMove={() => {
              setActiveIndex(0);
            }}
            role="option"
          >
            {clearLabel}
          </div>
        )}
        {options.map(renderItem)}
      </>
    );
  }

  return (
    <div className={rootClassName}>
      <span className={styles["srOnly"]} id={labelId}>
        {label}
      </span>
      <Button
        {...buttonAttributes}
        aria-activedescendant={
          isOpen && !loading && activeIndex !== null
            ? `${selectId}-option-${activeIndex}`
            : undefined
        }
        aria-busy={loading || undefined}
        aria-controls={isOpen ? listboxId : undefined}
        aria-describedby={triggerDescribedBy || undefined}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-invalid={invalid || errorMessage !== undefined || undefined}
        aria-labelledby={`${labelId} ${valueId}`}
        className={styles["trigger"] ?? ""}
        contentLayout="custom"
        disabled={disabled}
        id={selectId}
        onClick={(event) => {
          if (isOpen) {
            closeListbox();
          } else {
            openListbox(event.currentTarget);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        role="combobox"
        variant="outline"
      >
        <span
          className={
            hasSelection
              ? styles["value"]
              : `${styles["value"]} ${styles["placeholder"]}`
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
      {name !== undefined && (
        <input
          disabled={disabled}
          {...(buttonAttributes.form === undefined
            ? {}
            : { form: buttonAttributes.form })}
          name={name}
          type="hidden"
          value={selectedValue}
        />
      )}
      {errorMessage !== undefined && (
        <span className={styles["error"]} id={errorId} role="alert">
          {errorMessage}
        </span>
      )}
      {(isOpen || isPopoverMounted) && anchorElement !== null && (
        <Popover
          anchorElement={anchorElement}
          className={styles["listboxPopover"] ?? ""}
          collisionPadding={8}
          fallbackSides={["top"]}
          id={`${listboxId}-popover`}
          labelledBy={labelId}
          matchAnchorWidth
          manageFocus={false}
          onClose={closeListbox}
          onExitComplete={() => {
            setIsPopoverMounted(false);
          }}
          open={isOpen}
          role="presentation"
          side="bottom"
          sideOffset={4}
        >
          <div
            aria-busy={loading || undefined}
            aria-label={label}
            className={styles["listbox"]}
            id={listboxId}
            role="listbox"
          >
            {renderListboxContent()}
          </div>
          {loading && (
            <span className={styles["srOnly"]} role="status">
              {loadingMessage}
            </span>
          )}
        </Popover>
      )}
    </div>
  );
}
