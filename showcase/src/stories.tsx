import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  AsyncSelect,
  Badge,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  CircularProgress,
  CommandSearch,
  DataTable,
  Dialog,
  DropdownMenu,
  EmptyState,
  FileInput,
  FilterChip,
  FilterChipGroup,
  FilterPopover,
  FileDropzone,
  FileUpload,
  Icon,
  IconButton,
  LoadingState,
  MultiSelect,
  MotionPresence,
  MotionProvider,
  PageHeader,
  Popover,
  ProgressBar,
  Pagination,
  RadioGroup,
  SearchInput,
  Select,
  SkeletonGrid,
  SkeletonList,
  SkeletonTable,
  SkeletonText,
  SplashScreen,
  Spinner,
  Switch,
  TextArea,
  TextInput,
  ThemeScope,
  Toast,
  type AsyncSelectLoadRequest,
  type AsyncSelectOption,
  type AsyncSelectPage,
  type CommandSearchGroup,
  type DataTableColumn,
  type DropdownMenuItem,
  type DataTableSort,
  type MotionMode,
  type PopoverPlacementStrategy,
  type PaginationRange,
  type SelectItem,
  type SelectOption,
} from "@/index.js";
import type { ShowcaseCategoryId } from "@showcase/documentation/documentation-model.js";

/**
 * Stable records used to demonstrate controlled sorting in the gallery table.
 */
interface ShowcaseDocument {
  /** Unique record identifier used by DataTable for React identity. */
  readonly id: string;
  /** Human-readable document title and sortable value. */
  readonly title: string;
  /** Owner display name shown beside the owner icon. */
  readonly owner: string;
  /** Current status label shown in the table. */
  readonly status: string;
  /** Human-readable updated timestamp. */
  readonly updated: string;
  /** Formatted numeric amount aligned to the right edge. */
  readonly amount: string;
}

/**
 * Demonstrates a caller-branded splash that can be dismissed in the gallery.
 *
 * @returns A preview trigger and an accessible startup surface.
 */
function SplashScreenStory() {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <Button onClick={() => setVisible(true)}>Preview startup</Button>
      <SplashScreen
        appName="Example application"
        logo={<Icon name="file-text" size={32} />}
        visible={visible}
      >
        <div>
          <ProgressBar label="Preparing application" />
          <Button onClick={() => setVisible(false)}>Close preview</Button>
        </div>
      </SplashScreen>
    </>
  );
}

/**
 * Demonstrates caller-owned rows and server-sort event reporting.
 *
 * @returns A small controlled table with accessible sortable headers.
 */
function DataTableStory() {
  const [isLoading, setIsLoading] = useState(false);
  const [sort, setSort] = useState<DataTableSort>({
    key: "title",
    direction: "asc",
  });
  const rows: readonly ShowcaseDocument[] = [
    {
      amount: "12,480.00",
      id: "doc-1",
      owner: "Maya Chen",
      status: "In review",
      title: "Annual report",
      updated: "Dec 24, 2026",
    },
    {
      amount: "8,150.00",
      id: "doc-2",
      owner: "Jordan Lee",
      status: "Draft",
      title: "Service agreement",
      updated: "Dec 22, 2026",
    },
  ];
  const columns: readonly DataTableColumn<ShowcaseDocument>[] = [
    {
      alignment: "left",
      header: "Document",
      id: "title",
      minWidth: "12rem",
      renderCell: (document) => document.title,
      sortKey: "title",
    },
    {
      alignment: "left",
      header: "Owner",
      id: "owner",
      minWidth: "9rem",
      renderCell: (document) => (
        <span className="showcaseRow">
          <Icon name="users" size={16} />
          <span>{document.owner}</span>
        </span>
      ),
    },
    {
      alignment: "center",
      header: "Status",
      id: "status",
      minWidth: "8rem",
      renderCell: (document) => (
        <Badge
          variant={document.status === "In review" ? "warning" : "neutral"}
        >
          {document.status}
        </Badge>
      ),
    },
    {
      alignment: "left",
      header: "Updated",
      id: "updated",
      minWidth: "8rem",
      renderCell: (document) => document.updated,
      sortKey: "updated",
    },
    {
      alignment: "right",
      header: "Amount",
      id: "amount",
      minWidth: "7rem",
      renderCell: (document) => document.amount,
      sortKey: "amount",
    },
    {
      alignment: "center",
      header: <span className="showcaseSrOnly">Actions</span>,
      id: "actions",
      minWidth: "5rem",
      renderCell: (document) => (
        <IconButton
          icon="more-horizontal"
          label={"Actions for " + document.title}
          size="sm"
        />
      ),
    },
  ];

  return (
    <div className="showcaseNarrowTable">
      <Button onClick={() => setIsLoading(!isLoading)} variant="secondary">
        {isLoading ? "Show results" : "Show loading"}
      </Button>
      <DataTable
        animateBodyOnMount
        columns={columns}
        getRowId={(document) => document.id}
        label="Example document collection in a narrow container"
        loading={{
          columns: [
            { alignment: "left", id: "title", label: "Document" },
            {
              alignment: "left",
              id: "owner",
              label: "Owner",
              shape: "avatar-text",
            },
            {
              alignment: "center",
              id: "status",
              label: "Status",
              shape: "badge",
            },
            { alignment: "left", id: "updated", label: "Updated" },
            { alignment: "right", id: "amount", label: "Amount" },
            {
              alignment: "center",
              id: "actions",
              label: "Actions",
              shape: "action",
            },
          ],
          label: "Loading documents",
          rows: 2,
        }}
        onSortChange={(nextSort) => {
          setSort(nextSort);
          setIsLoading(true);
        }}
        rows={isLoading ? [] : rows}
        sort={sort}
      />
    </div>
  );
}

/**
 * Demonstrates controlled result ranges and page-size selection.
 *
 * @returns A localized-style pagination example with several pages.
 */
function PaginationStory() {
  const [page, setPage] = useState(2);
  const [pageSize, setPageSize] = useState(10);
  /**
   * Formats a numbered page name for the gallery.
   *
   * @param pageNumber - One-based numbered page.
   * @returns Accessible page name.
   */
  function formatPageName(pageNumber: number): string {
    return `Page ${pageNumber}`;
  }
  /**
   * Formats the compact localized current-page indicator.
   *
   * @param pageNumber - Current one-based page.
   * @param pageCount - Total page count.
   * @returns Compact localized page copy.
   */
  function formatCompactPage(pageNumber: number, pageCount: number): string {
    return `Page ${pageNumber} of ${pageCount}`;
  }
  /**
   * Formats the visible result range for the gallery.
   *
   * @param range - Visible range and total count.
   * @returns Localized-style range copy.
   */
  function formatRange(range: PaginationRange): string {
    return `Showing ${range.from}-${range.to} of ${range.total}`;
  }
  /**
   * Updates the gallery page size and resets the current page.
   *
   * @param nextPageSize - Selected rows-per-page value.
   * @returns No value.
   */
  function changePageSize(nextPageSize: number): void {
    setPageSize(nextPageSize);
    setPage(1);
  }
  const labels = {
    firstPage: "First page",
    lastPage: "Last page",
    navigation: "Example result pages",
    nextPage: "Next page",
    page: formatPageName,
    pageSize: "Rows per page",
    previousPage: "Previous page",
    currentPage: formatCompactPage,
    range: formatRange,
  };
  const paginationProps = {
    labels,
    onPageChange: setPage,
    onPageSizeChange: changePageSize,
    page,
    pageSize,
    pageSizeOptions: [10, 25, 50, 100],
    totalItems: 68,
  } as const;

  return (
    <div className="showcasePaginationDemos">
      <div className="showcasePaginationDemo" data-width="desktop">
        <span>Desktop container</span>
        <Pagination className="showcasePaginationFooter" {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="tablet">
        <span>Tablet container</span>
        <Pagination className="showcasePaginationFooter" {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="mobile">
        <span>Mobile container</span>
        <Pagination className="showcasePaginationFooter" {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="narrow">
        <span>Narrow container</span>
        <Pagination
          className="showcasePaginationFooter"
          {...paginationProps}
          pageSizeOptions={[10, 25]}
        />
      </div>
      <div className="showcasePaginationDemo" data-width="desktop">
        <span>First page boundary</span>
        <Pagination
          className="showcasePaginationFooter"
          {...paginationProps}
          page={1}
        />
      </div>
      <div className="showcasePaginationDemo" data-width="desktop">
        <span>Empty collection</span>
        <Pagination
          className="showcasePaginationFooter"
          {...paginationProps}
          page={1}
          totalItems={0}
        />
      </div>
    </div>
  );
}

/**
 * Demonstrates controlled query text with pending and clear feedback.
 *
 * @returns A runnable search input example.
 */
function SearchInputStory() {
  const [value, setValue] = useState("agreement");
  const [emptyValue, setEmptyValue] = useState("");

  return (
    <div className="showcaseSelect">
      <SearchInput
        clearLabel="Clear empty search"
        isPending={false}
        label="Empty search"
        onValueChange={setEmptyValue}
        pendingLabel="Searching documents"
        placeholder="Search documents"
        value={emptyValue}
      />
      <SearchInput
        clearLabel="Clear search"
        isPending={false}
        label="Search documents"
        onValueChange={setValue}
        pendingLabel="Searching documents"
        placeholder="Search by title or recipient"
        value={value}
      />
      <SearchInput
        clearLabel="Clear pending search"
        isPending
        label="Pending search"
        onValueChange={setValue}
        pendingLabel="Searching documents"
        value={value}
      />
    </div>
  );
}

/**
 * Demonstrates a caller-owned checkbox group in the public filter dialog.
 *
 * @returns A complete anchored filter interaction with draft actions.
 */
function FilterPopoverStory() {
  const statusLabels = {
    completed: "Completed",
    draft: "Draft",
    review: "In review",
  } as const;
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedStatuses, setSelectedStatuses] = useState<
    readonly (keyof typeof statusLabels)[]
  >(["draft"]);
  const [draftStatuses, setDraftStatuses] = useState<
    readonly (keyof typeof statusLabels)[]
  >(["draft"]);
  const activeCount = selectedStatuses.length;

  return (
    <div className="showcaseColumn">
      <Button
        aria-expanded={isOpen}
        onClick={(event) => {
          setAnchorElement(event.currentTarget);
          setDraftStatuses([...selectedStatuses]);
          setIsOpen(!isOpen);
        }}
        variant="outline"
      >
        Filters ({activeCount})
      </Button>
      {anchorElement !== null && (
        <FilterPopover
          activeCount={activeCount}
          activeCountLabel={`${activeCount} statuses selected`}
          anchorElement={anchorElement}
          applyLabel="Apply"
          cancelLabel="Cancel"
          clearLabel="Clear"
          closeLabel="Close filters"
          id="gallery-filter-dialog"
          onApply={() => {
            setSelectedStatuses(draftStatuses);
            setIsOpen(false);
          }}
          onClear={() => {
            setDraftStatuses([]);
          }}
          onClose={() => {
            setIsOpen(false);
          }}
          open={isOpen}
          title="Filter documents"
        >
          <CheckboxGroup
            label="Status"
            onValueChange={setDraftStatuses}
            options={[
              { label: "Draft", value: "draft" },
              { label: "In review", value: "review" },
              { label: "Completed", value: "completed" },
            ]}
            value={draftStatuses}
          />
        </FilterPopover>
      )}
      <FilterChipGroup label="Applied status filters">
        {selectedStatuses.map((status) => (
          <FilterChip
            key={status}
            onRemove={() => {
              setSelectedStatuses((current) =>
                current.filter((value) => value !== status),
              );
            }}
            removeLabel={`Remove ${statusLabels[status]} filter`}
          >
            {statusLabels[status]}
          </FilterChip>
        ))}
      </FilterChipGroup>
    </div>
  );
}

const popoverCorners = [
  "top-left",
  "top-right",
  "bottom-left",
  "bottom-right",
] as const;
const popoverSideOptions: readonly SelectOption<PopoverSide>[] = [
  { label: "Bottom", value: "bottom" },
  { label: "Left", value: "left" },
  { label: "Right", value: "right" },
  { label: "Top", value: "top" },
];
const popoverAlignmentOptions: readonly SelectOption<PopoverAlignment>[] = [
  { label: "Start", value: "start" },
  { label: "Center", value: "center" },
  { label: "End", value: "end" },
];
const placementOptions: readonly SelectOption<PopoverPlacementStrategy>[] = [
  { label: "Prefer side with fallback", value: "flip" },
  { label: "Choose the best available side", value: "auto" },
];
/** Side values available in the anchored popover example. */
type PopoverSide = "bottom" | "left" | "right" | "top";
/** Supported alignment values shown in the popover example. */
type PopoverAlignment = "start" | "center" | "end";
/** Corner positions used to exercise viewport-edge collisions. */
type PopoverCorner = (typeof popoverCorners)[number];

/**
 * One real public component example rendered by the standalone gallery.
 */
export interface ComponentStory {
  /** Stable visible documentation title. */
  readonly title: string;
  /** Stable URL hash slug for direct links to this documentation view. */
  readonly slug: string;
  /** Documentation category containing this component example. */
  readonly category: ShowcaseCategoryId;
  /** Concise documentation summary used in navigation search and the page header. */
  readonly summary: string;
  /** Additional search terms for discoverability in navigation search. */
  readonly keywords: readonly string[];
  /** Whether the component needs the full documentation content width. */
  readonly wide?: boolean;
  /** Renders the public component example. */
  readonly render: () => ReactNode;
}

/**
 * Demonstrates a contextual entity action menu with destructive separation.
 *
 * @returns A three-dot trigger and feedback for the selected action.
 */
function DropdownMenuStory() {
  const [lastAction, setLastAction] = useState("No action selected");
  const items: readonly DropdownMenuItem[] = [
    {
      id: "rename",
      label: "Rename",
      icon: "pencil",
      accessibleLabel: "Rename Agreement",
      onSelect: () => {
        setLastAction("Rename selected");
      },
    },
    {
      id: "duplicate",
      label: "Duplicate",
      icon: "copy",
      accessibleLabel: "Duplicate Agreement",
      onSelect: () => {
        setLastAction("Duplicate selected");
      },
    },
    {
      id: "history",
      label: "View signing history and delivery events",
      icon: "activity",
      accessibleLabel: "View signing history for Agreement",
      onSelect: () => {
        setLastAction("History selected");
      },
    },
    {
      id: "delete",
      label: "Delete",
      icon: "trash",
      accessibleLabel: "Delete Agreement",
      variant: "destructive",
      onSelect: () => {
        setLastAction("Delete selected");
      },
    },
  ];

  return (
    <div className="showcaseRow">
      <DropdownMenu items={items} triggerLabel="Actions for Agreement" />
      <span aria-live="polite">{lastAction}</span>
    </div>
  );
}

/**
 * Demonstrates generic modal, confirmation and transient feedback surfaces.
 *
 * @returns Public gallery controls for Dialog, AlertDialog and Toast.
 */
function OverlayFeedbackStory() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogSize, setDialogSize] = useState<"md" | "lg">("md");
  const [alertOpen, setAlertOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <div className="showcaseRow">
      <Button
        onClick={() => {
          setDialogSize("md");
          setDialogOpen(true);
        }}
      >
        Open dialog
      </Button>
      <Button
        onClick={() => {
          setDialogSize("lg");
          setDialogOpen(true);
        }}
        variant="secondary"
      >
        Open wide dialog
      </Button>
      <Button onClick={() => setAlertOpen(true)} variant="secondary">
        Open alert dialog
      </Button>
      <Button onClick={() => setToastOpen(true)} variant="outline">
        Show toast
      </Button>
      <Dialog
        closeLabel="Close example dialog"
        description="This modal is a generic Nex UI surface."
        footer={
          <>
            <Button onClick={() => setDialogOpen(false)} variant="secondary">
              Cancel
            </Button>
            <Button onClick={() => setDialogOpen(false)} variant="primary">
              Save example
            </Button>
          </>
        }
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        size={dialogSize}
        title="Example dialog"
      >
        <div className="showcaseColumn">
          <label className="showcaseField">
            Example name
            <TextInput defaultValue="Example document" />
          </label>
          <p>
            Long dialog content scrolls inside the body while the header and
            footer remain available.
          </p>
        </div>
      </Dialog>
      <AlertDialog
        cancelLabel="Cancel"
        confirmLabel="Confirm"
        description="The consumer owns the confirmation consequence."
        onCancel={() => setAlertOpen(false)}
        onConfirm={() => setAlertOpen(false)}
        open={alertOpen}
        onOpenChange={setAlertOpen}
        title="Confirm action?"
      />
      <Toast
        actionLabel="Undo"
        closeLabel="Dismiss"
        description="The example change was saved."
        duration={0}
        onAction={() => setToastOpen(false)}
        onClose={() => setToastOpen(false)}
        open={toastOpen}
        onOpenChange={setToastOpen}
        title="Saved"
        variant="success"
      />
    </div>
  );
}

/**
 * Renders controlled popover behavior for the public Popover component.
 *
 * @returns Placement controls and a trigger for the anchored popover.
 */
function PopoverStory() {
  const [isOpen, setIsOpen] = useState(false);
  const [anchorElement, setAnchorElement] = useState<HTMLElement | null>(null);
  const [side, setSide] = useState<PopoverSide>("bottom");
  const [align, setAlign] = useState<PopoverAlignment>("start");
  const [placementStrategy, setPlacementStrategy] =
    useState<PopoverPlacementStrategy>("flip");

  return (
    <div className="showcasePopover">
      <div className="showcaseField">
        <span>Side</span>
        <Select<PopoverSide>
          label="Side"
          onValueChange={(nextSide) => {
            if (nextSide !== "") {
              setSide(nextSide);
            }
          }}
          options={popoverSideOptions}
          value={side}
        />
      </div>
      <div className="showcaseField">
        <span>Alignment</span>
        <Select<PopoverAlignment>
          label="Alignment"
          onValueChange={(nextAlignment) => {
            if (nextAlignment !== "") {
              setAlign(nextAlignment);
            }
          }}
          options={popoverAlignmentOptions}
          value={align}
        />
      </div>
      <div className="showcaseField">
        <span>Collision strategy</span>
        <Select<PopoverPlacementStrategy>
          label="Collision strategy"
          onValueChange={(nextStrategy) => {
            if (nextStrategy !== "") {
              setPlacementStrategy(nextStrategy);
            }
          }}
          options={placementOptions}
          value={placementStrategy}
        />
      </div>
      <div className="showcasePopoverStage">
        {popoverCorners.map((corner: PopoverCorner) => (
          <Button
            aria-controls="gallery-dialog"
            aria-expanded={
              isOpen && anchorElement?.getAttribute("data-corner") === corner
            }
            aria-haspopup="dialog"
            className="showcasePopoverCorner"
            contentLayout="custom"
            data-corner={corner}
            key={corner}
            onClick={(event) => {
              const isSameAnchor = anchorElement === event.currentTarget;
              setAnchorElement(event.currentTarget);
              setIsOpen(isSameAnchor ? !isOpen : true);
            }}
            variant="outline"
          >
            {corner.replace("-", " ")}
          </Button>
        ))}
      </div>
      {isOpen && anchorElement ? (
        <Popover
          align={align}
          anchorElement={anchorElement}
          id="gallery-dialog"
          labelledBy="gallery-dialog-title"
          onClose={() => setIsOpen(false)}
          placementStrategy={placementStrategy}
          side={side}
        >
          <div className="galleryDialog">
            <h3 id="gallery-dialog-title">Collision-aware popover</h3>
            <p>
              It follows the active corner, stays within available space, and
              returns focus when dismissed.
            </p>
            <ul>
              <li>Nested page scrolling updates the anchor position.</li>
              <li>Long content scrolls inside the available surface.</li>
              <li>Placement changes also change its entrance direction.</li>
            </ul>
            <Button onClick={() => setIsOpen(false)} variant="secondary">
              Close
            </Button>
          </div>
        </Popover>
      ) : null}
    </div>
  );
}

/**
 * Async option fixture used by the searchable select story and playground.
 */
const asyncSelectOptions: readonly AsyncSelectOption<string>[] = [
  {
    description: "Crisp orchard fruit for everyday agreements.",
    label: "Apple",
    value: "apple",
  },
  {
    description: "A longer description that wraps without crowding the row.",
    label: "Banana",
    value: "banana",
  },
  { label: "Cherry", value: "cherry" },
  {
    description: "Deep red fruit available in small batches.",
    label: "Dragon fruit",
    value: "dragon-fruit",
  },
  {
    description: "A deliberately long option label to verify truncation.",
    label:
      "Elderberry and blackcurrant preserve selection for long seasonal requests",
    value: "elderberry",
  },
  { label: "Fig", value: "fig" },
  { label: "Grape", value: "grape" },
  { label: "Kiwi", value: "kiwi" },
];

/**
 * Loads a filtered page for the asynchronous searchable select gallery story.
 *
 * @param request - Debounced search, page request, and cancellation signal.
 * @returns One matching page of options.
 */
async function loadAsyncSelectPage(
  request: AsyncSelectLoadRequest,
): Promise<AsyncSelectPage<string>> {
  await new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
  const normalizedSearch = request.search.trim().toLocaleLowerCase();
  const matchingOptions = asyncSelectOptions.filter((option) =>
    `${option.label} ${option.description ?? ""}`
      .toLocaleLowerCase()
      .includes(normalizedSearch),
  );
  const totalPages = Math.ceil(matchingOptions.length / request.pageSize);
  const startIndex = (request.page - 1) * request.pageSize;
  return {
    options: matchingOptions.slice(startIndex, startIndex + request.pageSize),
    page: request.page,
    totalPages,
  };
}

/**
 * Demonstrates asynchronous searchable selection with pagination and long content.
 *
 * @returns Public gallery examples for AsyncSelect.
 */
function AsyncSelectStory() {
  const [value, setValue] = useState("");
  const [customValue, setCustomValue] = useState("");

  return (
    <div className="showcaseColumn">
      <AsyncSelect
        label="Workspace fruit"
        loadOptions={loadAsyncSelectPage}
        onValueChange={setValue}
        pageSize={3}
        searchLabel="Search fruit"
        searchPlaceholder="Search fruit by name"
        value={value}
      />
      <AsyncSelect
        label="Fruit with custom option rendering"
        loadOptions={loadAsyncSelectPage}
        onValueChange={setCustomValue}
        pageSize={3}
        renderOption={(option, state) => (
          <span>
            <strong>{option.label}</strong>
            {state.selected ? " (selected)" : ""}
          </span>
        )}
        searchLabel="Search custom fruit"
        selectedOption={{ label: "Dragon fruit", value: "dragon-fruit" }}
        value={customValue}
      />
    </div>
  );
}

/**
 * Demonstrates selection, grouping, validation, disabled, and loading states.
 *
 * @returns Public Select examples using localized caller-owned copy.
 */
function SelectStory() {
  const [selectedValue, setSelectedValue] = useState("dark");
  const options: readonly SelectItem<string>[] = [
    {
      label: "Appearance",
      options: [
        { label: "Light", value: "light" },
        { label: "Dark", value: "dark" },
        { label: "System", value: "system" },
        {
          label:
            "A very long appearance preference that should remain within the field",
          value: "long",
        },
      ],
    },
    {
      label: "Unavailable",
      options: [{ disabled: true, label: "Coming soon", value: "future" }],
    },
  ];

  return (
    <div className="showcaseSelect">
      <Select
        clearLabel="Clear appearance"
        clearable
        label="Appearance"
        onValueChange={setSelectedValue}
        options={options}
        value={selectedValue}
      />
      <div className="showcaseNarrowField">
        <Select
          defaultValue="long"
          label="Narrow appearance"
          options={options}
        />
      </div>
      <Select
        disabled
        label="Disabled selection"
        options={popoverSideOptions}
        placeholder="Unavailable"
      />
      <Select
        label="Loading selection"
        loading
        loadingMessage="Loading available options."
        options={[]}
      />
      <Select
        errorMessage="Choose one of the available preferences."
        label="Invalid selection"
        options={popoverSideOptions}
      />
    </div>
  );
}

/**
 * Demonstrates multi-value selection, form semantics, and pending feedback.
 *
 * @returns Public MultiSelect examples with caller-localized option names.
 */
function MultiSelectStory() {
  const [selectedStatuses, setSelectedStatuses] = useState<readonly string[]>([
    "draft",
    "review",
    "sent",
    "pending",
  ]);
  const statusOptions = [
    { label: "Draft", value: "draft" },
    { description: "Requires approval.", label: "In review", value: "review" },
    { label: "Sent", value: "sent" },
    {
      label: "Awaiting a very long external approval process",
      value: "pending",
    },
    { disabled: true, label: "Archived", value: "archived" },
  ];

  return (
    <div className="showcaseSelect">
      <MultiSelect
        description="Choose every status included in the results."
        label="Envelope status"
        name="gallery-status"
        onValueChange={setSelectedStatuses}
        options={statusOptions}
        value={selectedStatuses}
      />
      <MultiSelect
        disabled
        label="Disabled status"
        options={statusOptions}
        placeholder="Unavailable"
      />
      <MultiSelect
        label="Loading status"
        loading
        loadingMessage="Loading statuses."
        options={statusOptions}
      />
      <MultiSelect
        errorMessage="Choose at least one status."
        label="Invalid status"
        options={statusOptions}
      />
      <div className="showcaseNarrowField">
        <MultiSelect
          label="Narrow status selection"
          options={statusOptions}
          value={selectedStatuses}
          onValueChange={setSelectedStatuses}
        />
      </div>
    </div>
  );
}

/**
 * Demonstrates shared control sizes in a wrapping form row.
 *
 * @returns Public inputs and an action aligned at their interactive edges.
 */
function AlignedFieldsStory() {
  const [query, setQuery] = useState("");

  return (
    <div className="showcaseFormRow">
      <label className="showcaseFormField">
        Workspace
        <TextInput placeholder="Workspace name" />
      </label>
      <div className="showcaseFormField">
        <label htmlFor="gallery-aligned-search">Search</label>
        <SearchInput
          clearLabel="Clear aligned search"
          id="gallery-aligned-search"
          isPending={false}
          label="Search"
          onValueChange={setQuery}
          pendingLabel="Searching"
          placeholder="Search documents"
          value={query}
        />
      </div>
      <Button>Apply</Button>
    </div>
  );
}

/**
 * Renders grouped search results and explicit selection in the public component.
 *
 * @returns A runnable command-search example with filtered groups.
 */
function CommandSearchStory() {
  const [query, setQuery] = useState("");
  const [selectedValue, setSelectedValue] = useState("");
  const groups: readonly CommandSearchGroup<string>[] = [
    {
      id: "gallery-documents",
      label: "Documents",
      items: [
        {
          id: "gallery-proposal",
          label: "Project proposal",
          description: "Updated today",
          metadata: "Draft",
          value: "Project proposal",
        },
        {
          id: "gallery-agreement",
          label: "Service agreement",
          description: "Updated yesterday",
          metadata: "Complete",
          value: "Service agreement",
        },
      ],
    },
    {
      id: "gallery-pages",
      label: "Workspace pages and settings",
      items: [
        {
          id: "gallery-templates",
          label: "Templates",
          description: "Browse reusable templates",
          value: "Templates",
        },
        {
          id: "gallery-long",
          label:
            "Quarterly compliance and service agreement review report for the external team",
          description:
            "A long description that wraps within the option padding without crowding its boundary",
          metadata: "Long",
          value: "Quarterly compliance report",
        },
      ],
    },
  ];
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const matchingGroups = groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        `${item.label} ${item.description ?? ""}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      ),
    }))
    .filter((group) => group.items.length > 0);
  const hasQuery = normalizedQuery.length > 0;
  const hasResults = matchingGroups.some((group) => group.items.length > 0);
  let status: "empty" | "idle" | "results" = "idle";
  let statusMessage = "Start typing to search.";

  if (hasQuery) {
    status = hasResults ? "results" : "empty";
    statusMessage = hasResults ? "" : "No matching results.";
  }

  return (
    <div className="showcaseCommandSearch">
      <CommandSearch
        clearLabel="Clear search"
        groups={matchingGroups}
        id="gallery-command-search"
        inputLabel="Search documents and pages"
        instructionsLabel="Use the arrow keys to navigate, Enter to open, and Escape to close."
        label="Search everything"
        onSelect={(item) => {
          setSelectedValue(item.value);
        }}
        onValueChange={setQuery}
        placeholder="Search documents, recipients, and pages"
        renderTrigger={(triggerProps) => (
          <Button
            {...triggerProps}
            aria-keyshortcuts="Control+K Meta+K"
            className="showcasePopoverTrigger"
            contentLayout="custom"
            variant="outline"
          >
            Open command search
          </Button>
        )}
        resultsLabel="Search results"
        status={status}
        statusMessage={statusMessage}
        value={query}
      />
      {selectedValue.length > 0 ? (
        <p className="showcaseSelection" role="status">
          Selected: {selectedValue}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Renders reversible presence transitions under each motion preference.
 *
 * @returns A toggleable surface and motion preference control.
 */
function MotionPresenceStory() {
  const [isVisible, setIsVisible] = useState(true);
  const [motionMode, setMotionMode] = useState<MotionMode>("system");

  return (
    <MotionProvider mode={motionMode}>
      <div className="showcaseMotion">
        <div className="showcaseRow showcaseMotionControls">
          <Button
            onClick={() => setIsVisible((currentValue) => !currentValue)}
            variant="secondary"
          >
            {isVisible ? "Close surface" : "Open surface"}
          </Button>
          <div className="showcaseField">
            <Select<MotionMode>
              label="Motion preference"
              onValueChange={(nextMode) => {
                if (nextMode !== "") {
                  setMotionMode(nextMode);
                }
              }}
              options={[
                { label: "System", value: "system" },
                { label: "Reduced", value: "reduced" },
                { label: "Disabled", value: "none" },
              ]}
              value={motionMode}
            />
          </div>
        </div>
        <MotionPresence
          className="showcaseMotionSurface"
          preset="fade-up"
          visible={isVisible}
        >
          <p>Motion follows the latest state and remains reversible.</p>
        </MotionPresence>
      </div>
    </MotionProvider>
  );
}

/**
 * Renders reusable loading compositions with an adjustable motion preference.
 *
 * @returns Skeleton layouts and a control for checking reduced-motion behavior.
 */
function SkeletonStory() {
  const [motionMode, setMotionMode] = useState<MotionMode>("system");

  return (
    <MotionProvider mode={motionMode}>
      <div className="showcaseColumn">
        <div className="showcaseField">
          <span>Motion preference</span>
          <Select<MotionMode>
            label="Skeleton motion preference"
            onValueChange={(nextMode) => {
              if (nextMode !== "") {
                setMotionMode(nextMode);
              }
            }}
            options={[
              { label: "System", value: "system" },
              { label: "Reduced", value: "reduced" },
              { label: "Disabled", value: "none" },
            ]}
            value={motionMode}
          />
        </div>
        <SkeletonGrid label="Loading summary cards">
          {[0, 1, 2].map((cardIndex) => (
            <Card key={cardIndex}>
              <SkeletonText lines={2} />
            </Card>
          ))}
        </SkeletonGrid>
        <SkeletonList
          label="Loading recent results"
          leading
          lines={2}
          rows={3}
          trailing
        />
        <SkeletonTable
          columns={[
            { id: "document", label: "Document", shape: "avatar-text" },
            { id: "recipient", label: "Recipient" },
            { id: "status", label: "Status", shape: "badge" },
            { id: "action", label: "Actions", shape: "action" },
          ]}
          label="Loading table records"
        />
      </div>
    </MotionProvider>
  );
}

/**
 * Demonstrates labelled multiline controls with counters and state variants.
 *
 * @returns Interactive TextArea examples for the component gallery.
 */
function TextAreaStory() {
  const [description, setDescription] = useState("");

  return (
    <div className="showcaseColumn">
      <TextArea
        characterCountLabel={(count, maxLength) =>
          `${count} / ${maxLength ?? 120} characters`
        }
        description="Write, paste, or expand text up to 120 characters."
        label="Description"
        maxLength={120}
        maxRows={6}
        minRows={3}
        onChange={(event) => {
          setDescription(event.currentTarget.value);
        }}
        value={description}
      />
      <TextArea
        autoResize
        description="The height follows the content within its row bounds."
        label="Auto-resizing notes"
        maxRows={5}
        minRows={2}
      />
      <TextArea
        description="The description field requires a value."
        errorMessage="Enter a description."
        invalid
        label="Invalid description"
        required
      />
      <TextArea
        defaultValue="Stored description"
        disabled
        label="Disabled description"
      />
      <TextArea
        defaultValue="Locked description"
        label="Read-only description"
        readOnly
      />
    </div>
  );
}

/**
 * Renders reusable public component examples without private implementation.
 *
 * @returns The component story catalog.
 */
export const componentStories: readonly ComponentStory[] = [
  {
    title: "Button",
    slug: "button",
    category: "actions",
    summary:
      "Primary, secondary, outline, and ghost actions with loading and icon layouts.",
    keywords: ["cta", "loading", "icon"],
    render: () => (
      <div className="showcaseColumn">
        <div className="showcaseRow">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button loading loadingLabel="Saving changes">
            Save
          </Button>
          <Button loading variant="outline">
            <Icon name="check" size={16} />
            Save with icons
            <Icon name="arrow-right" size={16} />
          </Button>
          <Button contentLayout="custom" dir="rtl" loading>
            Saving in RTL
          </Button>
        </div>
        <div className="showcaseRow">
          <Button size="sm">Small</Button>
          <Button size="md" variant="secondary">
            Medium
          </Button>
          <Button size="lg" variant="outline">
            Large
          </Button>
          <Button size="sm" variant="ghost">
            <Icon name="file-text" size={16} />A longer small action label
          </Button>
          <Button variant="secondary">
            A long secondary action label that keeps token padding
          </Button>
        </div>
      </div>
    ),
  },
  {
    title: "Responsive page header",
    slug: "page-header",
    category: "layout",
    summary:
      "Responsive heading with actions, breadcrumbs, context, and eyebrow slots.",
    keywords: ["header", "heading", "breadcrumbs", "actions"],
    wide: true,
    render: () => (
      <div className="showcasePageHeaderStory">
        <PageHeader
          actions={
            <>
              <Button variant="outline">Export</Button>
              <Button>New document</Button>
            </>
          }
          description="Review activity and continue managing the documents in this workspace."
          eyebrow="WORKSPACE OVERVIEW"
          title="A wide page heading keeps related actions beside its content"
        />
        <div className="showcasePageHeaderConstrained">
          <PageHeader
            actions={
              <>
                <Button variant="outline">Export</Button>
                <Button>New document</Button>
              </>
            }
            breadcrumbs={
              <nav aria-label="Breadcrumb">
                <ol className="showcaseBreadcrumbs">
                  <li>
                    <a href="#/docs/page-header">Workspace</a>
                  </li>
                  <li aria-current="page">Documents</li>
                </ol>
              </nav>
            }
            context={<span>Updated just now</span>}
            description="Supporting copy and actions remain readable when the available width is constrained."
            eyebrow="CURRENT WORKSPACE"
            title="A narrow page heading stacks its actions below the title"
          />
        </div>
      </div>
    ),
  },
  {
    title: "IconButton",
    slug: "icon-button",
    category: "actions",
    summary: "Icon-only action with an accessible label and loading state.",
    keywords: ["icon", "button", "loading"],
    render: () => (
      <IconButton
        icon="search"
        label="Search"
        loading
        loadingLabel="Searching"
      />
    ),
  },
  {
    title: "TextInput",
    slug: "text-input",
    category: "inputs",
    summary: "Single-line text entry styled with native input semantics.",
    keywords: ["input", "field", "text"],
    render: () => (
      <label className="showcaseField">
        Workspace name
        <TextInput defaultValue="Acme Studio" />
      </label>
    ),
  },
  {
    title: "TextArea",
    slug: "text-area",
    category: "inputs",
    summary:
      "Multiline text entry with a character counter and read-only state.",
    keywords: ["multiline", "counter", "textarea"],
    wide: true,
    render: () => <TextAreaStory />,
  },
  {
    title: "FileInput",
    slug: "file-input",
    category: "inputs",
    summary: "Native file selection presented as a Nex UI field.",
    keywords: ["file", "upload", "input"],
    render: () => (
      <div className="showcaseColumn">
        <FileInput accept="application/pdf" label="Choose a PDF" />
        <FileInput disabled label="File selection unavailable" />
      </div>
    ),
  },
  {
    title: "FileDropzone",
    slug: "file-dropzone",
    category: "inputs",
    summary: "Drag-and-drop file selection with validation feedback.",
    keywords: ["drag", "drop", "upload", "file"],
    render: () => (
      <div className="showcaseColumn">
        <FileDropzone
          accept="application/pdf,image/*"
          description="PDF or image files"
          draggingLabel="Release to add files"
          label="Choose or drop files"
          multiple
          onValidate={(files) => ({
            accepted: files.filter((file) => file.size <= 10_000_000),
            rejected: files.filter((file) => file.size > 10_000_000),
          })}
        />
        <FileDropzone
          disabled
          description="Uploads are currently unavailable"
          label="File selection unavailable"
        />
      </div>
    ),
  },
  {
    title: "FileUpload",
    slug: "file-upload",
    category: "inputs",
    summary: "Upload progress, error, retry, and removal states.",
    keywords: ["upload", "progress", "file"],
    render: () => (
      <div className="showcaseColumn">
        <FileUpload
          file={
            new File(["example"], "workspace-handbook.pdf", {
              type: "application/pdf",
            })
          }
          onRemove={() => undefined}
          removeLabel="Remove workspace handbook"
          sizeLabel="824 KB"
          status="idle"
        />
        <FileUpload
          file={
            new File(["example"], "quarterly-report.pdf", {
              type: "application/pdf",
            })
          }
          onRemove={() => undefined}
          progress={65}
          progressLabel="Uploading quarterly report"
          removeLabel="Remove quarterly report"
          sizeLabel="1 KB"
          status="uploading"
          statusLabel="Uploading"
        />
        <FileUpload
          file={
            new File(["example"], "signed-policy.pdf", {
              type: "application/pdf",
            })
          }
          onRemove={() => undefined}
          removeLabel="Remove signed policy"
          sizeLabel="2.4 MB"
          status="success"
          statusLabel="Uploaded"
        />
        <FileUpload
          errorMessage="Upload failed"
          file={
            new File(["example"], "service-agreement.pdf", {
              type: "application/pdf",
            })
          }
          onRemove={() => undefined}
          onRetry={() => undefined}
          removeLabel="Remove service agreement"
          retryLabel="Retry"
          sizeLabel="3 KB"
          status="error"
        />
      </div>
    ),
  },
  {
    title: "Checkbox",
    slug: "checkbox",
    category: "inputs",
    summary: "Single and grouped checkbox choices with mixed states.",
    keywords: ["check", "choice", "group"],
    render: () => (
      <div className="showcaseColumn">
        <Checkbox label="Subscribe to updates" />
        <Checkbox defaultChecked label="Keep me signed in" />
        <Checkbox aria-label="Select every document" indeterminate />
        <Checkbox disabled label="Unavailable choice" />
        <Checkbox loading label="Saving preference" />
        <Checkbox
          errorMessage="This preference needs your confirmation."
          label="Require additional review"
        />
        <CheckboxGroup
          defaultValue={["email"]}
          label="Notifications"
          name="showcase-notifications"
          options={[
            { label: "Email", value: "email" },
            { label: "Product updates", value: "product" },
            {
              disabled: true,
              label: "SMS (unavailable)",
              value: "sms",
            },
          ]}
        />
      </div>
    ),
  },
  {
    title: "Switch",
    slug: "switch",
    category: "inputs",
    summary:
      "On and off preference toggle with description, error, and loading states.",
    keywords: ["toggle", "preference"],
    render: () => (
      <div className="showcaseColumn">
        <Switch defaultChecked label="Enable notifications" />
        <Switch
          description="Makes this preference available to the workspace."
          label="Share with workspace"
        />
        <Switch disabled label="Unavailable preference" />
        <Switch
          errorMessage="Choose whether to allow public access."
          label="Public access"
        />
        <Switch label="Saving preference" loading />
      </div>
    ),
  },
  {
    title: "RadioGroup",
    slug: "radio-group",
    category: "inputs",
    summary: "Single-choice options with descriptions and validation.",
    keywords: ["radio", "choice"],
    render: () => (
      <div className="showcaseColumn">
        <RadioGroup
          defaultValue="balanced"
          description="Choose how this workspace prioritizes notifications."
          label="Notification priority"
          name="showcase-priority"
          options={[
            { label: "All activity", value: "all" },
            {
              description: "Only important document events.",
              label: "Balanced",
              value: "balanced",
            },
            { disabled: true, label: "Mentions only", value: "mentions" },
          ]}
        />
        <RadioGroup
          errorMessage="Select a delivery preference."
          label="Delivery preference"
          options={[
            { label: "Email", value: "email" },
            { label: "Link", value: "link" },
          ]}
        />
      </div>
    ),
  },
  {
    title: "Badge",
    slug: "badge",
    category: "data-display",
    summary: "Compact status labels across semantic variants.",
    keywords: ["status", "label", "tag"],
    render: () => (
      <div className="showcaseRow">
        <Badge>Draft</Badge>
        <Badge variant="success">Complete</Badge>
        <Badge variant="warning">Review</Badge>
        <Badge variant="danger">Expired</Badge>
        <Badge variant="info">Sent</Badge>
      </div>
    ),
  },
  {
    title: "Card",
    slug: "card",
    category: "layout",
    summary: "Neutral bordered surface for grouping related content.",
    keywords: ["surface", "container"],
    render: () => <Card>Neutral surface</Card>,
  },
  {
    title: "EmptyState",
    slug: "empty-state",
    category: "feedback",
    summary: "Empty and no-results feedback with an optional action.",
    keywords: ["empty", "no results", "placeholder"],
    render: () => (
      <EmptyState
        detail="Adjust the search or create a new item."
        icon="filter"
        title="No results"
      />
    ),
  },
  {
    title: "AsyncSelect",
    slug: "async-select",
    category: "inputs",
    summary:
      "Searchable select with consumer-owned asynchronous pagination and states.",
    keywords: ["async", "select", "search", "pagination", "combobox"],
    render: () => <AsyncSelectStory />,
  },
  {
    title: "Select",
    slug: "select",
    category: "inputs",
    summary: "Select-only control with option groups and validation states.",
    keywords: ["combobox", "dropdown", "select"],
    render: () => <SelectStory />,
  },
  {
    title: "MultiSelect",
    slug: "multi-select",
    category: "inputs",
    summary: "Multiple value selection with removable choices.",
    keywords: ["combobox", "multi", "select", "chips"],
    render: () => <MultiSelectStory />,
  },
  {
    title: "SearchInput",
    slug: "search-input",
    category: "inputs",
    summary: "Controlled search field with clear and pending actions.",
    keywords: ["search", "filter", "clear"],
    render: () => <SearchInputStory />,
  },
  {
    title: "Aligned form controls",
    slug: "form-control-alignment",
    category: "composition-patterns",
    summary:
      "Form rows that keep labels, fields, and trailing controls aligned.",
    keywords: ["form", "alignment", "layout"],
    wide: true,
    render: () => <AlignedFieldsStory />,
  },
  {
    title: "DataTable",
    slug: "data-table",
    category: "data-display",
    summary:
      "Controlled table with sortable headers, alignment, and loading states.",
    keywords: ["table", "grid", "sort", "rows"],
    wide: true,
    render: () => <DataTableStory />,
  },
  {
    title: "Pagination",
    slug: "pagination",
    category: "data-display",
    summary: "Page and page-size navigation across responsive containers.",
    keywords: ["pages", "navigation", "table"],
    wide: true,
    render: () => <PaginationStory />,
  },
  {
    title: "FilterPopover and chips",
    slug: "filter-popover",
    category: "data-display",
    summary: "Filter popover selection with removable filter chips.",
    keywords: ["filter", "popover", "chips", "selection"],
    wide: true,
    render: () => <FilterPopoverStory />,
  },
  {
    title: "Popover",
    slug: "popover",
    category: "overlays",
    summary:
      "Anchored positioning with flip, auto placement, and corner collision handling.",
    keywords: ["anchor", "floating", "placement"],
    render: () => <PopoverStory />,
  },
  {
    title: "Dialog, AlertDialog and Toast",
    slug: "dialog-alert-dialog-toast",
    category: "overlays",
    summary: "Modal dialog, confirmation alert, and transient toast surfaces.",
    keywords: ["modal", "alert", "toast", "confirmation"],
    wide: true,
    render: () => <OverlayFeedbackStory />,
  },
  {
    title: "DropdownMenu",
    slug: "dropdown-menu",
    category: "overlays",
    summary: "Contextual action menu with destructive item separation.",
    keywords: ["menu", "actions", "context"],
    render: () => <DropdownMenuStory />,
  },
  {
    title: "CommandSearch",
    slug: "command-search",
    category: "overlays",
    summary: "Searchable command palette with grouped results.",
    keywords: ["command", "search", "palette", "keyboard"],
    render: () => <CommandSearchStory />,
  },
  {
    title: "Motion presence",
    slug: "motion-presence",
    category: "motion",
    summary: "Enter and exit transitions controlled by the motion preference.",
    keywords: ["animation", "transition", "reduced motion"],
    render: () => <MotionPresenceStory />,
  },
  {
    title: "Spinner",
    slug: "spinner",
    category: "feedback",
    summary: "Indeterminate loading indicator with an accessible label.",
    keywords: ["loading", "indeterminate"],
    render: () => <Spinner label="Loading components" size={24} />,
  },
  {
    title: "SplashScreen",
    slug: "splash-screen",
    category: "feedback",
    summary:
      "Full-surface startup state shown while the application initializes.",
    keywords: ["startup", "loading", "splash"],
    render: () => <SplashScreenStory />,
  },
  {
    title: "LoadingState",
    slug: "loading-state",
    category: "feedback",
    summary: "Structured pending state with a label and detail copy.",
    keywords: ["loading", "pending"],
    render: () => (
      <LoadingState detail="This can take a moment." label="Loading records" />
    ),
  },
  {
    title: "Skeleton",
    slug: "skeleton",
    category: "feedback",
    summary: "Skeleton text, list, grid, and table placeholders.",
    keywords: ["loading", "placeholder", "composition"],
    render: () => <SkeletonStory />,
  },
  {
    title: "Progress",
    slug: "progress",
    category: "feedback",
    summary: "Linear and circular measured progress indicators.",
    keywords: ["bar", "circular", "meter"],
    render: () => (
      <div className="showcaseProgress">
        <ProgressBar label="Example measured progress" value={70} />
        <CircularProgress label="Example measured progress" value={70} />
      </div>
    ),
  },
  {
    title: "Icon",
    slug: "icon",
    category: "actions",
    summary: "Named icons exposed through the approved icon adapter.",
    keywords: ["icons", "glyph", "symbol"],
    render: () => (
      <div className="showcaseRow">
        <Icon name="arrow-right" size={18} />
        <Icon name="file-signature" size={18} />
        <Icon name="shield-check" size={18} />
      </div>
    ),
  },
  {
    title: "Custom theme scope",
    slug: "theme-scope",
    category: "foundations",
    summary: "Scoped brand overrides applied through ThemeScope.",
    keywords: ["theme", "brand", "customization", "tokens"],
    render: () => (
      <ThemeScope
        className="brandScope"
        resolvedTheme="light"
        theme={{
          colors: {
            primary: "#635bdb",
            "primary-foreground": "#ffffff",
            skeleton: "#c5bfe8",
            "surface-overlay": "#f8f6ff",
          },
        }}
      >
        <div className="showcaseColumn">
          <div className="showcaseRow">
            <Button>Scoped brand</Button>
            <IconButton
              aria-pressed
              icon="bell"
              label="Selected notification"
            />
          </div>
          <Select
            defaultValue="bottom"
            label="Scoped selection"
            options={popoverSideOptions}
          />
          <SkeletonText lines={2} />
        </div>
      </ThemeScope>
    ),
  },
];
