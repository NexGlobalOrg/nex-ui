import {
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
} from "react";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import { EmptyState } from "@/components/feedback/empty-state.component.js";
import { SkeletonList } from "@/components/feedback/skeleton-composition.component.js";
import { Spinner } from "@/components/feedback/spinner.component.js";
import { TextInput } from "@/components/inputs/text-input.component.js";
import { Popover } from "@/components/overlays/popover.component.js";
import styles from "@/components/inputs/async-select.module.css";

/**
 * Distance in CSS pixels from the bottom that starts loading the next page.
 */
const SCROLL_LOAD_THRESHOLD = 64;

/**
 * One selectable option supplied by an asynchronous page loader.
 *
 * @typeParam Value - String value type shared by the supplied options.
 */
export interface AsyncSelectOption<Value extends string = string> {
  /** Stable value reported to the consumer and form submission. */
  readonly value: Value;
  /** Localized visible and accessible name for this option. */
  readonly label: string;
  /** Optional secondary copy rendered beneath the option label. */
  readonly description?: string;
  /** Prevents pointer and keyboard selection of this option. */
  readonly disabled?: boolean;
}

/**
 * Request passed to the consumer-owned asynchronous option loader.
 *
 * @remarks
 * The consumer owns transport, caching, and API query translation. The signal
 * is aborted when the request is superseded or the popover closes.
 */
export interface AsyncSelectLoadRequest {
  /** Current debounced search term; empty for the unfiltered first page. */
  readonly search: string;
  /** One-based page number requested. */
  readonly page: number;
  /** Requested number of options per page. */
  readonly pageSize: number;
  /** Cancellation signal owned by this component. */
  readonly signal: AbortSignal;
}

/**
 * One validated page of options returned by a consumer loader.
 *
 * @typeParam Value - String value type shared by the supplied options.
 */
export interface AsyncSelectPage<Value extends string = string> {
  /** Options contained in the requested page, in display order. */
  readonly options: readonly AsyncSelectOption<Value>[];
  /** One-based page number actually returned by the loader. */
  readonly page: number;
  /** Total number of pages available for the current search term. */
  readonly totalPages: number;
}

/**
 * Active and selected state supplied to consumer-rendered options.
 */
export interface AsyncSelectOptionRenderState {
  /** Whether keyboard navigation or pointer hover highlights the option. */
  readonly active: boolean;
  /** Whether this option represents the committed selected value. */
  readonly selected: boolean;
}

/**
 * Controlled or uncontrolled asynchronous searchable select properties.
 *
 * @typeParam Value - String value type shared by the supplied options.
 */
export interface AsyncSelectProps<Value extends string = string> extends Omit<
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
  /** Localized accessible name shared by trigger and results listbox. */
  readonly label: string;
  /** Localized accessible name for the integrated search input. */
  readonly searchLabel: string;
  /** Localized placeholder shown in the search input. */
  readonly searchPlaceholder?: string;
  /** Localized accessible name for the search clear action. */
  readonly searchClearLabel?: string;
  /** Loads one page of options for the current search term. */
  readonly loadOptions: (
    request: AsyncSelectLoadRequest,
  ) => Promise<AsyncSelectPage<Value>>;
  /** Current controlled value; use an empty string to clear a selection. */
  readonly value?: Value | "";
  /** Initial value used only when `value` is not supplied. */
  readonly defaultValue?: Value | "";
  /** Called after a user selects an option. */
  readonly onValueChange?: (value: Value | "") => void;
  /**
   * Caller-owned display metadata for a selected value that may not be in the
   * currently loaded page.
   */
  readonly selectedOption?: AsyncSelectOption<Value> | null;
  /** Number of options requested per page; defaults to 25. */
  readonly pageSize?: number;
  /** Delay in milliseconds applied before searching; defaults to 250. */
  readonly debounceMs?: number;
  /** Localized text shown before a value has been selected. */
  readonly placeholder?: string;
  /** Localized empty-state heading when no options are returned. */
  readonly emptyMessage?: string;
  /** Optional localized detail shown beneath the empty-state heading. */
  readonly emptyDescription?: string;
  /** Localized status announced while the first page is loading. */
  readonly loadingMessage?: string;
  /** Localized status announced while another page is loading. */
  readonly loadingMoreMessage?: string;
  /** Localized error copy shown when loading fails. */
  readonly loadErrorMessage?: string;
  /** Localized action label used to retry a failed load. */
  readonly retryLabel?: string;
  /** Prevents opening or changing the selection. */
  readonly disabled?: boolean;
  /** Marks the trigger invalid without requiring an error message. */
  readonly invalid?: boolean;
  /** Localized validation copy associated with the trigger. */
  readonly errorMessage?: string;
  /** Optional form field name; submits the selected value through a hidden input. */
  readonly name?: string;
  /** Caller-owned class applied to the control wrapper. */
  readonly className?: string;
  /** Custom option presentation; the option label remains its accessible name. */
  readonly renderOption?: (
    option: AsyncSelectOption<Value>,
    state: AsyncSelectOptionRenderState,
  ) => ReactNode;
}

/**
 * Finds the next enabled option index in the requested direction.
 *
 * @typeParam Value - String value type carried by the selectable options.
 * @param options - Options in display order.
 * @param startIndex - Index inspected before moving in the requested direction.
 * @param direction - Positive for forward movement and negative for backward.
 * @returns The next enabled option index, or null when none is enabled.
 */
function findEnabledOptionIndex<Value extends string>(
  options: readonly AsyncSelectOption<Value>[],
  startIndex: number,
  direction: 1 | -1,
): number | null {
  for (let offset = 0; offset < options.length; offset += 1) {
    const candidate = startIndex + direction * offset;
    const index =
      ((candidate % options.length) + options.length) % options.length;
    const option = options[index];

    if (option !== undefined && !option.disabled) {
      return index;
    }
  }

  return null;
}

/**
 * Appends newly loaded options while removing duplicate values.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param current - Options already displayed.
 * @param incoming - Options returned by the next page.
 * @returns A deduplicated option list preserving first-seen order.
 */
function mergeOptions<Value extends string>(
  current: readonly AsyncSelectOption<Value>[],
  incoming: readonly AsyncSelectOption<Value>[],
): readonly AsyncSelectOption<Value>[] {
  const seenValues = new Set(current.map((option) => option.value));
  const additions = incoming.filter((option) => !seenValues.has(option.value));
  return additions.length === 0 ? current : [...current, ...additions];
}

/**
 * Renders consumer-supplied or default content for one option.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param option - Option whose content is rendered.
 * @param state - Current active and selected state.
 * @param renderOption - Optional caller renderer.
 * @returns Accessible option content.
 */
function renderOptionContent<Value extends string>(
  option: AsyncSelectOption<Value>,
  state: AsyncSelectOptionRenderState,
  renderOption: AsyncSelectProps<Value>["renderOption"],
): ReactNode {
  if (renderOption !== undefined) {
    return renderOption(option, state);
  }

  return (
    <span className={styles["optionCopy"]}>
      <span className={styles["optionLabel"]}>{option.label}</span>
      {option.description === undefined ? null : (
        <span className={styles["optionDescription"]}>
          {option.description}
        </span>
      )}
    </span>
  );
}

/**
 * Renders a searchable select backed by a consumer-owned asynchronous loader.
 *
 * @remarks
 * The component owns debounce timing, request ordering, pagination state,
 * keyboard interaction, and presentation; the consumer owns loading data and
 * translations. Requests are aborted when superseded and stale responses are
 * ignored. A selected value remains displayed when it is absent from the
 * currently loaded page through `selectedOption` or cached option metadata.
 *
 * @typeParam Value - String value type shared by the supplied options.
 * @param props - Loader, selection state, localized copy, and button attributes.
 * @returns A searchable select trigger with an anchored results popover.
 */
export function AsyncSelect<Value extends string = string>({
  "aria-describedby": describedBy,
  className = "",
  debounceMs = 250,
  defaultValue,
  disabled = false,
  emptyDescription,
  emptyMessage = "No options found.",
  errorMessage,
  id,
  invalid = false,
  label,
  loadErrorMessage = "Unable to load options.",
  loadingMessage = "Loading options.",
  loadingMoreMessage = "Loading more options.",
  loadOptions,
  name,
  onValueChange,
  pageSize = 25,
  placeholder = "Select an option",
  renderOption,
  retryLabel = "Retry",
  searchClearLabel = "Clear search",
  searchLabel,
  searchPlaceholder = "Search…",
  selectedOption,
  value,
  ...buttonAttributes
}: AsyncSelectProps<Value>) {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  const labelId = `${selectId}-label`;
  const valueId = `${selectId}-value`;
  const errorId = `${selectId}-error`;
  const popoverId = `${selectId}-popover`;
  const searchInputId = `${selectId}-search`;
  const listboxId = `${selectId}-listbox`;
  const [uncontrolledValue, setUncontrolledValue] = useState<Value | "">(
    defaultValue ?? "",
  );
  const [selectedSnapshot, setSelectedSnapshot] =
    useState<AsyncSelectOption<Value> | null>(null);
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [isPopoverMounted, setIsPopoverMounted] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [options, setOptions] = useState<readonly AsyncSelectOption<Value>[]>(
    [],
  );
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [status, setStatus] = useState<
    "error" | "idle" | "loading" | "loadingMore" | "loadMoreError" | "success"
  >("idle");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const loadOptionsRef = useRef(loadOptions);
  const requestRef = useRef<AbortController | null>(null);
  const requestGenerationRef = useRef(0);
  const isLoadingMoreRef = useRef(false);
  loadOptionsRef.current = loadOptions;
  const isControlled = value !== undefined;
  const selectedValue = isControlled ? value : uncontrolledValue;
  const matchingSelectedOption =
    selectedOption !== undefined &&
    selectedOption !== null &&
    selectedOption.value === selectedValue
      ? selectedOption
      : null;
  const matchingLoadedOption =
    options.find((option) => option.value === selectedValue) ?? null;
  const matchingCachedOption =
    selectedSnapshot !== null && selectedSnapshot.value === selectedValue
      ? selectedSnapshot
      : null;
  const displayedOption =
    matchingSelectedOption ?? matchingLoadedOption ?? matchingCachedOption;
  const displayedValue =
    selectedValue === ""
      ? placeholder
      : (displayedOption?.label ?? String(selectedValue));
  const hasSelection = selectedValue !== "";
  const isInitialLoading = status === "loading";
  const isLoadingMore = status === "loadingMore";
  const isInitialError = status === "error";
  const isLoadMoreError = status === "loadMoreError";
  const isEmpty =
    status === "success" && options.length === 0 && !isInitialLoading;
  const canShowOptions = options.length > 0;
  const rootClassName = [styles["root"], className].filter(Boolean).join(" ");
  const triggerDescribedBy = [
    describedBy,
    errorMessage === undefined ? undefined : errorId,
  ]
    .filter(Boolean)
    .join(" ");
  const activeOptionId =
    activeIndex === null || activeIndex >= options.length
      ? undefined
      : `${selectId}-option-${activeIndex}`;

  useEffect(() => {
    if (selectedValue === "") {
      return;
    }

    const selectedInOptions = options.find(
      (option) => option.value === selectedValue,
    );

    if (selectedInOptions !== undefined) {
      setSelectedSnapshot(selectedInOptions);
    }
  }, [options, selectedValue]);

  useEffect(() => {
    if (isOpen) {
      return;
    }

    requestRef.current?.abort();
    requestRef.current = null;
    requestGenerationRef.current += 1;
    isLoadingMoreRef.current = false;
    setSearchInput("");
    setDebouncedSearch("");
    setOptions([]);
    setPage(1);
    setTotalPages(0);
    setStatus("idle");
    setActiveIndex(null);
  }, [isOpen]);

  useEffect(() => {
    if (disabled) {
      setIsOpen(false);
    }
  }, [disabled]);

  useEffect(() => {
    if (!isOpen || searchInput === debouncedSearch) {
      return;
    }

    if (debounceMs <= 0) {
      setDebouncedSearch(searchInput);
      return;
    }

    const timeout = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, debounceMs);

    return () => {
      clearTimeout(timeout);
    };
  }, [debounceMs, debouncedSearch, isOpen, searchInput]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    requestRef.current?.abort();
    const controller = new AbortController();
    const generation = requestGenerationRef.current + 1;
    requestGenerationRef.current = generation;
    requestRef.current = controller;
    isLoadingMoreRef.current = false;
    setStatus("loading");
    setOptions([]);
    setPage(1);
    setTotalPages(0);
    setActiveIndex(null);

    /**
     * Loads the first page for the current debounced search.
     *
     * @returns No value; state updates only for the current request generation.
     */
    async function loadFirstPage(): Promise<void> {
      try {
        const result = await loadOptionsRef.current({
          page: 1,
          pageSize,
          search: debouncedSearch,
          signal: controller.signal,
        });
        const isCurrent =
          generation === requestGenerationRef.current &&
          !controller.signal.aborted;

        if (!isCurrent) {
          return;
        }

        setOptions(result.options);
        setPage(result.page);
        setTotalPages(result.totalPages);
        setStatus("success");
      } catch {
        const isCurrent =
          generation === requestGenerationRef.current &&
          !controller.signal.aborted;

        if (!isCurrent) {
          return;
        }

        setStatus("error");
      } finally {
        const isCurrentController = requestRef.current === controller;

        if (isCurrentController) {
          requestRef.current = null;
        }
      }
    }

    void loadFirstPage();

    return () => {
      controller.abort();
    };
  }, [debouncedSearch, isOpen, pageSize, reloadKey]);

  useEffect(() => {
    if (!isOpen || activeOptionId === undefined) {
      return;
    }

    document
      .getElementById(activeOptionId)
      ?.scrollIntoView?.({ block: "nearest" });
  }, [activeOptionId, isOpen]);

  /**
   * Opens the popover and anchors it to the invoking trigger.
   *
   * @param trigger - Button that owns the popover anchor and return focus.
   * @returns No value; updates controlled overlay state.
   */
  function openPopover(trigger: HTMLButtonElement): void {
    setAnchorElement(trigger);
    setIsPopoverMounted(true);
    setIsOpen(true);
  }

  /**
   * Requests popover dismissal while preserving the Popover exit transition.
   *
   * @returns No value; updates controlled overlay state.
   */
  function closePopover(): void {
    setIsOpen(false);
  }

  /**
   * Loads the next page and appends deduplicated options.
   *
   * @param isRetry - Whether this call retries a failed pagination request.
   * @returns No value; state updates only for the current request generation.
   */
  function loadNextPage(isRetry = false): void {
    const hasSuccessfulPage = status === "success";
    const isRetryingLoadMore = isRetry && status === "loadMoreError";
    const canLoadNextPage =
      isOpen &&
      (hasSuccessfulPage || isRetryingLoadMore) &&
      options.length > 0 &&
      page < totalPages &&
      !isLoadingMoreRef.current;

    if (!canLoadNextPage) {
      return;
    }

    isLoadingMoreRef.current = true;
    const controller = new AbortController();
    const generation = requestGenerationRef.current + 1;
    const nextPage = page + 1;
    requestGenerationRef.current = generation;
    requestRef.current?.abort();
    requestRef.current = controller;
    setStatus("loadingMore");

    /**
     * Resolves one appended page for the current search.
     *
     * @returns No value; state updates only for the current request generation.
     */
    async function loadMorePage(): Promise<void> {
      try {
        const result = await loadOptionsRef.current({
          page: nextPage,
          pageSize,
          search: debouncedSearch,
          signal: controller.signal,
        });
        const isCurrent =
          generation === requestGenerationRef.current &&
          !controller.signal.aborted;

        if (!isCurrent) {
          return;
        }

        setOptions((current) => mergeOptions(current, result.options));
        setPage(result.page);
        setTotalPages(result.page <= page ? page : result.totalPages);
        setStatus("success");
      } catch {
        const isCurrent =
          generation === requestGenerationRef.current &&
          !controller.signal.aborted;

        if (!isCurrent) {
          return;
        }

        setStatus("loadMoreError");
      } finally {
        if (generation === requestGenerationRef.current) {
          isLoadingMoreRef.current = false;
        }

        if (requestRef.current === controller) {
          requestRef.current = null;
        }
      }
    }

    void loadMorePage();
  }

  /**
   * Loads more results when the results region nears its bottom edge.
   *
   * @param event - Scroll event from the bounded results region.
   * @returns No value; may start the next page request.
   */
  function handleResultsScroll(event: UIEvent<HTMLDivElement>): void {
    const target = event.currentTarget;
    const remaining =
      target.scrollHeight - target.scrollTop - target.clientHeight;

    if (remaining <= SCROLL_LOAD_THRESHOLD) {
      loadNextPage();
    }
  }

  /**
   * Selects an enabled option and notifies the consumer.
   *
   * @param option - Option chosen by pointer or keyboard.
   * @returns No value; updates selection and closes the popover.
   */
  function selectOption(option: AsyncSelectOption<Value> | undefined): void {
    if (option === undefined || option.disabled) {
      return;
    }

    if (!isControlled) {
      setUncontrolledValue(option.value);
    }

    setSelectedSnapshot(option);
    onValueChange?.(option.value);
    closePopover();
  }

  /**
   * Handles search input keyboard navigation and dismissal.
   *
   * @param event - Keyboard event from the focused search input.
   * @returns No value; prevents default behavior for handled keys.
   */
  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>): void {
    if (event.key === "Escape") {
      event.preventDefault();
      closePopover();
      return;
    }

    const hasOptions = options.length > 0;

    if (!hasOptions) {
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const direction = event.key === "ArrowDown" ? 1 : -1;
      const fallbackIndex = direction === 1 ? 0 : options.length - 1;
      const nextIndex = findEnabledOptionIndex(
        options,
        activeIndex === null ? fallbackIndex : activeIndex + direction,
        direction,
      );
      setActiveIndex(nextIndex);
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      const startIndex = event.key === "Home" ? 0 : options.length - 1;
      setActiveIndex(
        findEnabledOptionIndex(
          options,
          startIndex,
          event.key === "Home" ? 1 : -1,
        ),
      );
      return;
    }

    if (event.key === "Enter" && activeIndex !== null) {
      event.preventDefault();
      selectOption(options[activeIndex]);
    }
  }

  /**
   * Handles trigger keyboard opening while retaining native button activation.
   *
   * @param event - Keyboard event from the trigger button.
   * @returns No value; opens the popover for arrow keys.
   */
  function handleTriggerKeyDown(event: KeyboardEvent<HTMLButtonElement>): void {
    if (event.key === "Escape" && isOpen) {
      event.preventDefault();
      closePopover();
      return;
    }

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!isOpen) {
        openPopover(event.currentTarget);
      }
    }
  }

  /**
   * Retries the initial page load after an error.
   *
   * @returns No value; triggers a fresh first-page request.
   */
  function retryInitialLoad(): void {
    setReloadKey((current) => current + 1);
  }

  return (
    <div className={rootClassName}>
      <span className={styles["srOnly"]} id={labelId}>
        {label}
      </span>
      <Button
        {...buttonAttributes}
        aria-busy={isInitialLoading || undefined}
        aria-controls={isOpen ? popoverId : undefined}
        aria-describedby={triggerDescribedBy || undefined}
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        aria-invalid={invalid || errorMessage !== undefined || undefined}
        aria-labelledby={`${labelId} ${valueId}`}
        className={styles["trigger"] ?? ""}
        contentLayout="custom"
        disabled={disabled}
        id={selectId}
        onClick={(event) => {
          if (isOpen) {
            closePopover();
          } else {
            openPopover(event.currentTarget);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
        type="button"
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
        {isInitialLoading ? (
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
      {(isOpen || isPopoverMounted) && anchorElement !== null ? (
        <Popover
          anchorElement={anchorElement}
          className={styles["popover"] ?? ""}
          collisionPadding={8}
          fallbackSides={["top"]}
          id={popoverId}
          labelledBy={labelId}
          matchAnchorWidth
          onClose={closePopover}
          onExitComplete={() => {
            setIsPopoverMounted(false);
          }}
          open={isOpen}
          side="bottom"
          sideOffset={4}
        >
          <div className={styles["surface"]}>
            <div className={styles["searchHeader"]}>
              <div className={styles["searchField"]}>
                <Icon
                  aria-hidden="true"
                  className={styles["searchIcon"] ?? ""}
                  name="search"
                  size={16}
                />
                <TextInput
                  aria-activedescendant={activeOptionId}
                  aria-autocomplete="list"
                  aria-controls={listboxId}
                  aria-expanded={isOpen}
                  aria-label={searchLabel}
                  autoComplete="off"
                  autoFocus
                  className={styles["searchInput"] ?? ""}
                  id={searchInputId}
                  onChange={(event) => {
                    setSearchInput(event.currentTarget.value);
                  }}
                  onKeyDown={handleSearchKeyDown}
                  placeholder={searchPlaceholder}
                  role="combobox"
                  value={searchInput}
                />
                {searchInput.length > 0 ? (
                  <IconButton
                    className={styles["clearButton"] ?? ""}
                    icon="x"
                    label={searchClearLabel}
                    onClick={() => {
                      setSearchInput("");
                      document.getElementById(searchInputId)?.focus();
                    }}
                    size="sm"
                  />
                ) : null}
              </div>
            </div>
            <div className={styles["results"]} onScroll={handleResultsScroll}>
              <div
                aria-busy={isInitialLoading || isLoadingMore || undefined}
                aria-label={label}
                className={styles["listbox"]}
                id={listboxId}
                role="listbox"
              >
                {options.map((option, index) => {
                  const isActive = activeIndex === index;
                  const isSelected = option.value === selectedValue;
                  const optionState: AsyncSelectOptionRenderState = {
                    active: isActive,
                    selected: isSelected,
                  };

                  return (
                    <div
                      aria-disabled={option.disabled || undefined}
                      aria-label={option.label}
                      aria-selected={isSelected}
                      className={styles["option"]}
                      data-active={isActive || undefined}
                      id={`${selectId}-option-${index}`}
                      key={option.value}
                      onClick={() => {
                        selectOption(option);
                      }}
                      onMouseMove={() => {
                        if (!option.disabled) {
                          setActiveIndex(index);
                        }
                      }}
                      role="option"
                    >
                      {renderOptionContent(option, optionState, renderOption)}
                      <span className={styles["indicator"]}>
                        {isSelected ? (
                          <Icon aria-hidden="true" name="check" size={16} />
                        ) : null}
                      </span>
                    </div>
                  );
                })}
              </div>
              {isInitialLoading ? (
                <SkeletonList
                  label={loadingMessage}
                  lines={2}
                  rows={4}
                  trailing
                />
              ) : null}
              {isEmpty ? (
                <div className={styles["stateRegion"]} role="status">
                  <EmptyState
                    className={styles["emptyState"] ?? ""}
                    {...(emptyDescription === undefined
                      ? {}
                      : { detail: emptyDescription })}
                    icon="search"
                    title={emptyMessage}
                  />
                </div>
              ) : null}
              {isInitialError ? (
                <div
                  aria-live="assertive"
                  className={styles["errorState"]}
                  role="alert"
                >
                  <Icon aria-hidden="true" name="alert-circle" size={18} />
                  <span>{loadErrorMessage}</span>
                  <Button
                    onClick={retryInitialLoad}
                    size="sm"
                    variant="outline"
                  >
                    {retryLabel}
                  </Button>
                </div>
              ) : null}
              {isLoadingMore ? (
                <SkeletonList label={loadingMoreMessage} lines={1} rows={2} />
              ) : null}
              {isLoadMoreError ? (
                <div
                  aria-live="assertive"
                  className={styles["loadMoreError"]}
                  role="alert"
                >
                  <span>{loadErrorMessage}</span>
                  <Button
                    onClick={() => {
                      loadNextPage(true);
                    }}
                    size="sm"
                    variant="outline"
                  >
                    {retryLabel}
                  </Button>
                </div>
              ) : null}
              {!isInitialLoading &&
              !isInitialError &&
              !isEmpty &&
              !canShowOptions &&
              !isLoadingMore ? (
                <span className={styles["srOnly"]} role="status">
                  {loadingMessage}
                </span>
              ) : null}
            </div>
          </div>
        </Popover>
      ) : null}
    </div>
  );
}
