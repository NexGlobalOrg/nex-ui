import { useState, type ReactNode } from "react";

import {
  AlertDialog,
  Badge,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  CircularProgress,
  CommandSearch,
  DataTable,
  Dialog,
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
  Spinner,
  Switch,
  TextInput,
  ThemeScope,
  Toast,
  type CommandSearchGroup,
  type DataTableColumn,
  type DataTableSort,
  type MotionMode,
  type PopoverPlacementStrategy,
  type PaginationRange,
  type SelectItem,
  type SelectOption,
} from "@/index.js";

/**
 * Stable records used to demonstrate controlled sorting in the gallery table.
 */
interface ShowcaseDocument {
  /** Unique record identifier used by DataTable for React identity. */
  readonly id: string;
  /** Human-readable document title and sortable value. */
  readonly title: string;
  /** Current status label shown in the table. */
  readonly status: string;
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
    { id: "doc-1", status: "In review", title: "Annual report" },
    { id: "doc-2", status: "Draft", title: "Service agreement" },
  ];
  const columns: readonly DataTableColumn<ShowcaseDocument>[] = [
    {
      header: "Document",
      id: "title",
      minWidth: "12rem",
      renderCell: (document) => document.title,
      sortKey: "title",
    },
    {
      header: "Status",
      id: "status",
      minWidth: "8rem",
      renderCell: (document) => document.status,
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
            { id: "title", label: "Document" },
            { id: "status", label: "Status", shape: "badge" },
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
        <Pagination {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="tablet">
        <span>Tablet container</span>
        <Pagination {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="mobile">
        <span>Mobile container</span>
        <Pagination {...paginationProps} />
      </div>
      <div className="showcasePaginationDemo" data-width="narrow">
        <span>Narrow container</span>
        <Pagination {...paginationProps} pageSizeOptions={[10, 25]} />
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
  /** Stable visible story title. */
  readonly title: string;
  /** Whether the component needs both desktop gallery columns. */
  readonly wide?: boolean;
  /** Renders the public component example. */
  readonly render: () => ReactNode;
}

/**
 * Demonstrates generic modal, confirmation and transient feedback surfaces.
 *
 * @returns Public gallery controls for Dialog, AlertDialog and Toast.
 */
function OverlayFeedbackStory() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);

  return (
    <div className="showcaseRow">
      <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
      <Button onClick={() => setAlertOpen(true)} variant="secondary">
        Open alert dialog
      </Button>
      <Button onClick={() => setToastOpen(true)} variant="outline">
        Show toast
      </Button>
      <Dialog
        description="This modal is a generic Nex UI surface."
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Example dialog"
      >
        <Button onClick={() => setDialogOpen(false)} variant="secondary">
          Close
        </Button>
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
      label: "Pages",
      items: [
        {
          id: "gallery-templates",
          label: "Templates",
          description: "Browse reusable templates",
          value: "Templates",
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
            <Card className="showcaseSkeletonCard" key={cardIndex}>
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
 * Renders reusable public component examples without private implementation.
 *
 * @returns The component story catalog.
 */
export const componentStories: readonly ComponentStory[] = [
  {
    title: "Button",
    render: () => (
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
    ),
  },
  {
    title: "Responsive page header",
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
                    <a href="#workspace">Workspace</a>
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
    render: () => (
      <label className="showcaseField">
        Workspace name
        <TextInput defaultValue="Acme Studio" />
      </label>
    ),
  },
  {
    title: "FileInput",
    render: () => (
      <div className="showcaseColumn">
        <FileInput accept="application/pdf" label="Choose a PDF" />
        <FileInput disabled label="File selection unavailable" />
      </div>
    ),
  },
  {
    title: "FileDropzone",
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
    render: () => (
      <div className="showcaseColumn">
        <FileUpload
          file={
            new File(["example"], "quarterly-report.pdf", {
              type: "application/pdf",
            })
          }
          progress={65}
          progressLabel="Uploading quarterly report"
          removeLabel="Remove quarterly report"
          sizeLabel="1 KB"
          status="uploading"
          statusLabel="Uploading"
        />
        <FileUpload
          errorMessage="Upload failed"
          file={
            new File(["example"], "service-agreement.pdf", {
              type: "application/pdf",
            })
          }
          onRetry={() => undefined}
          removeLabel="Remove service agreement"
          retryLabel="Retry"
          status="error"
        />
      </div>
    ),
  },
  {
    title: "Checkbox",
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
    render: () => <Card className="galleryCard">Neutral surface</Card>,
  },
  {
    title: "EmptyState",
    render: () => (
      <EmptyState
        detail="Adjust the search or create a new item."
        icon="filter"
        title="No results"
      />
    ),
  },
  {
    title: "Select",
    render: () => <SelectStory />,
  },
  {
    title: "MultiSelect",
    render: () => <MultiSelectStory />,
  },
  {
    title: "SearchInput",
    render: () => <SearchInputStory />,
  },
  {
    title: "Aligned form controls",
    wide: true,
    render: () => <AlignedFieldsStory />,
  },
  {
    title: "DataTable",
    wide: true,
    render: () => <DataTableStory />,
  },
  {
    title: "Pagination",
    wide: true,
    render: () => <PaginationStory />,
  },
  {
    title: "FilterPopover and chips",
    wide: true,
    render: () => <FilterPopoverStory />,
  },
  {
    title: "Popover",
    render: () => <PopoverStory />,
  },
  {
    title: "Dialog, AlertDialog and Toast",
    wide: true,
    render: () => <OverlayFeedbackStory />,
  },
  {
    title: "CommandSearch",
    render: () => <CommandSearchStory />,
  },
  {
    title: "Motion presence",
    render: () => <MotionPresenceStory />,
  },
  {
    title: "Spinner",
    render: () => <Spinner label="Loading components" size={24} />,
  },
  {
    title: "LoadingState",
    render: () => (
      <LoadingState detail="This can take a moment." label="Loading records" />
    ),
  },
  {
    title: "Skeleton",
    render: () => <SkeletonStory />,
  },
  {
    title: "Progress",
    render: () => (
      <div className="showcaseProgress">
        <ProgressBar label="Example measured progress" value={70} />
        <CircularProgress label="Example measured progress" value={70} />
      </div>
    ),
  },
  {
    title: "Icon",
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
