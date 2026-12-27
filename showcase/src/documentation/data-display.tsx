import { useState } from "react";

import {
  Badge,
  Button,
  DataTable,
  FilterChip,
  FilterChipGroup,
  FilterCount,
  Pagination,
} from "@/index.js";
import type {
  DataTableColumn,
  DataTableSort,
  PaginationRange,
  SkeletonTableColumn,
} from "@/index.js";
import type {
  ComponentDocumentation,
  PlaygroundRenderProps,
} from "@showcase/documentation/documentation-model.js";
import {
  jsxSnippet,
  readPlaygroundBoolean,
  readPlaygroundNumber,
  readPlaygroundOption,
} from "@showcase/documentation/documentation-model.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

/**
 * Row shape used by DataTable documentation playgrounds.
 */
interface ShowcaseDocumentRow {
  /** Unique record identifier used by DataTable row identity. */
  readonly id: string;
  /** Sortable document title. */
  readonly title: string;
  /** Current status label shown in the table. */
  readonly status: string;
  /** Formatted numeric amount aligned to the right edge. */
  readonly amount: string;
}

/**
 * Controlled rows rendered by the DataTable documentation playground.
 */
const dataTableRows: readonly ShowcaseDocumentRow[] = [
  {
    amount: "12,480.00",
    id: "doc-1",
    status: "In review",
    title: "Annual report",
  },
  {
    amount: "8,150.00",
    id: "doc-2",
    status: "Draft",
    title: "Service agreement",
  },
];

/**
 * Columns rendered by the DataTable documentation playground.
 */
const dataTableColumns: readonly DataTableColumn<ShowcaseDocumentRow>[] = [
  {
    alignment: "left",
    header: "Document",
    id: "title",
    minWidth: "12rem",
    renderCell: (document) => document.title,
    sortKey: "title",
  },
  {
    alignment: "center",
    header: "Status",
    id: "status",
    renderCell: (document) => (
      <Badge variant={document.status === "In review" ? "warning" : "neutral"}>
        {document.status}
      </Badge>
    ),
    sortKey: "status",
  },
  {
    alignment: "right",
    header: "Amount",
    id: "amount",
    renderCell: (document) => document.amount,
    sortKey: "amount",
  },
];

/**
 * Placeholder headings retained while the DataTable playground loads.
 */
const dataTableSkeletonColumns: readonly SkeletonTableColumn[] = [
  { alignment: "left", id: "title", label: "Document", shape: "text" },
  { alignment: "center", id: "status", label: "Status", shape: "badge" },
  { alignment: "right", id: "amount", label: "Amount", shape: "text" },
];

/**
 * Formats one numbered page accessible name.
 *
 * @param pageNumber - One-based page number.
 * @returns Localized page button label.
 */
function formatPageName(pageNumber: number): string {
  return `Page ${pageNumber}`;
}

/**
 * Formats the compact current page summary.
 *
 * @param pageNumber - Current one-based page number.
 * @param pageCount - Total number of pages.
 * @returns Compact current page indicator.
 */
function formatCurrentPage(pageNumber: number, pageCount: number): string {
  return `Page ${pageNumber} of ${pageCount}`;
}

/**
 * Formats the visible result range.
 *
 * @param range - Visible range and total count.
 * @returns Range summary copy.
 */
function formatRange(range: PaginationRange): string {
  return `Showing ${range.from}-${range.to} of ${range.total}`;
}

/**
 * Labels supplied to the Pagination documentation playground.
 */
const paginationLabels = {
  currentPage: formatCurrentPage,
  firstPage: "First page",
  lastPage: "Last page",
  navigation: "Example result pages",
  nextPage: "Next page",
  page: formatPageName,
  pageSize: "Rows per page",
  previousPage: "Previous page",
  range: formatRange,
} as const;

/**
 * Renders the Badge playground preview for selected variant values.
 *
 * @param props - Current playground control values.
 * @returns A live Badge preview.
 */
function BadgePlayground({ values }: PlaygroundRenderProps) {
  return (
    <Badge
      variant={readPlaygroundOption(
        values,
        "variant",
        ["neutral", "success", "warning", "danger", "info"] as const,
        "neutral",
      )}
    >
      Review
    </Badge>
  );
}

/**
 * Renders the DataTable playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A controlled table preview.
 */
function DataTablePlayground({ values }: PlaygroundRenderProps) {
  const [sort, setSort] = useState<DataTableSort>({
    direction: "asc",
    key: "title",
  });
  const loading = readPlaygroundBoolean(values, "loading");
  return (
    <DataTable<ShowcaseDocumentRow>
      {...(loading
        ? {
            loading: {
              columns: dataTableSkeletonColumns,
              label: "Loading documents",
            },
          }
        : {})}
      columns={dataTableColumns}
      getRowId={(row) => row.id}
      isFetching={readPlaygroundBoolean(values, "isFetching")}
      label="Documents"
      onSortChange={setSort}
      rows={dataTableRows}
      sort={sort}
    />
  );
}

/**
 * Renders the Pagination playground preview for selected property values.
 *
 * @param props - Current playground control values.
 * @returns A controlled pagination preview.
 */
function PaginationPlayground({ values }: PlaygroundRenderProps) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const totalItems = readPlaygroundNumber(values, "totalItems", 68);
  const pageCount = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, pageCount);
  return (
    <Pagination
      labels={paginationLabels}
      onPageChange={setPage}
      onPageSizeChange={(nextPageSize) => {
        setPageSize(nextPageSize);
        setPage(1);
      }}
      page={safePage}
      pageSize={pageSize}
      pageSizeOptions={[10, 25, 50, 100]}
      totalItems={totalItems}
    />
  );
}

/**
 * Renders the FilterCount playground preview for the selected count.
 *
 * @param props - Current playground control values.
 * @returns A live filter count preview.
 */
function FilterCountPlayground({ values }: PlaygroundRenderProps) {
  const count = readPlaygroundNumber(values, "count", 3);
  return <FilterCount count={count} label="active filters" />;
}

/**
 * Renders removable filter chips with a live filter count.
 *
 * @returns An interactive filter chip group example.
 */
function FilterChipsExample() {
  const [filters, setFilters] = useState<readonly string[]>([
    "Status: Draft",
    "Owner: Me",
  ]);
  return (
    <div className="showcaseColumn">
      <FilterChipGroup label="Applied filters">
        {filters.map((filter) => (
          <FilterChip
            key={filter}
            onRemove={() => {
              setFilters((current) =>
                current.filter((value) => value !== filter),
              );
            }}
            removeLabel={"Remove " + filter + " filter"}
          >
            {filter}
          </FilterChip>
        ))}
      </FilterChipGroup>
      <FilterCount count={filters.length} label="active filters" />
      {filters.length === 0 ? (
        <div className="showcaseRow">
          <p className="showcaseSelection">All filters removed.</p>
          <Button
            onClick={() => {
              setFilters(["Status: Draft", "Owner: Me"]);
            }}
            size="sm"
            variant="outline"
          >
            Restore filters
          </Button>
        </div>
      ) : null}
    </div>
  );
}

/**
 * Documentation entries for data display components.
 */
export const dataDisplayDocs: readonly ComponentDocumentation[] = [
  {
    avoid: [
      "Do not use Badge for interactive actions; use Button or FilterChip.",
      "Do not map domain statuses inside the component; map application status to a semantic variant in the consumer.",
    ],
    accessibility: [
      "Renders a span with semantic text content; status meaning should not rely on color alone.",
      "Consumers can pair the badge with adjacent text or an accessible label in the surrounding row.",
    ],
    category: "data-display",
    componentName: "Badge",
    composition:
      "Use beside a document title, table cell, or list row to communicate a short status. Keep variant selection in consumer code so domain labels stay out of the library.",
    discouraged: [
      "Using a badge as a button or filter control.",
      "Showing meaningful status with only a color change and no text.",
    ],
    examples: [
      storyExample(
        "badge",
        "badge-variants",
        "Semantic status variants",
        "Neutral, success, warning, danger, and info labels demonstrate the token-backed variants.",
        `<Badge>Draft</Badge>
<Badge variant="success">Complete</Badge>
<Badge variant="warning">Review</Badge>
<Badge variant="danger">Expired</Badge>
<Badge variant="info">Sent</Badge>`,
      ),
    ],
    importExample: 'import { Badge } from "@nexglobalorg/nex-ui";',
    keyboard: ["Badges are non-interactive and expose no keyboard behavior."],
    mistakes: [
      "Encoding domain-specific status strings inside a wrapper rather than mapping to the generic variants.",
      "Using a danger badge for a neutral label and diluting status meaning.",
    ],
    motion: "Badge states are static; no transition is applied.",
    playground: {
      code: (values) =>
        jsxSnippet(
          "Badge",
          {
            variant: readPlaygroundOption(
              values,
              "variant",
              ["neutral", "success", "warning", "danger", "info"] as const,
              "neutral",
            ),
          },
          "Review",
        ),
      controls: [
        {
          defaultValue: "neutral",
          id: "variant",
          kind: "select",
          label: "Variant",
          options: ["neutral", "success", "warning", "danger", "info"],
        },
      ],
      description: "Change the semantic status variant.",
      render: BadgePlayground,
    },
    propsTypes: ["BadgeProps", "BadgeVariant"],
    purpose:
      "Renders a compact neutral or semantic status label using token-backed variants.",
    recommended: [
      "Map application status to one of the five generic variants in consumer code.",
      "Keep badge copy short and pair it with the entity it describes.",
    ],
    responsive:
      "Badges size to their text and wrap in rows; long labels may wrap in narrow containers.",
    sizes: [],
    slug: "badge",
    states: [
      "Neutral, success, warning, danger, and info variants use semantic status tokens.",
      "Hover and focus states do not apply because badges are not interactive.",
    ],
    summary:
      "Compact status label with neutral, success, warning, danger, and info variants.",
    theme:
      "Uses semantic status backgrounds, borders, and foreground tokens in light and dark themes.",
    usage: [
      "Communicate a short status or category in tables, cards, and lists.",
      "Pair with semantic status colors when the label reflects real application state.",
    ],
    variants: ["neutral", "success", "warning", "danger", "info"],
  },
  {
    avoid: [
      "Do not use DataTable for fetching, filtering, or pagination; the consumer owns data state and passes controlled rows and sort callbacks.",
      "Do not hide columns or change alignment between loading and loaded states.",
      "Do not use a table for non-tabular layout composition.",
    ],
    accessibility: [
      "Renders semantic table headings and rows with keyboard-focusable sortable headers when sorting is enabled.",
      "The label supplies the accessible table or region name.",
      "Loading skeletons retain the real headings while placeholder rows remain decorative.",
      "The table scrolls inside its own region; consumer pagination stays outside the scroll area.",
    ],
    category: "data-display",
    componentName: "DataTable",
    composition:
      "Pair DataTable with Pagination outside the scroll region, EmptyState for zero results, and a loading object with matching SkeletonTableColumn geometry. Configure each column alignment once (text and dates left, numeric right, status and actions center) and let the header, body, sortable control, composite cell group, and loading placeholders inherit it. Keep sorting in consumer state through onSortChange and sortKey columns.",
    discouraged: [
      "Rendering placeholder rows as interactive table rows while loading.",
      "Putting pagination inside the horizontal scroll region.",
      "Using generic div grids instead of semantic table markup for record data.",
    ],
    examples: [
      storyExample(
        "data-table",
        "data-table-states",
        "Sortable data, loading, and narrow container states",
        "A controlled table with sortable headers, loading placeholder rows, refresh state, empty content, and a constrained scroll region.",
        `<DataTable<ShowcaseDocument>
  label="Documents"
  columns={[
    { id: "title", header: "Document", alignment: "left", sortKey: "title", renderCell: (row) => row.title },
    { id: "status", header: "Status", alignment: "center", renderCell: (row) => <Badge>{row.status}</Badge> },
    { id: "updated", header: "Updated", alignment: "left", sortKey: "updated", renderCell: (row) => row.updated },
    { id: "amount", header: "Amount", alignment: "right", sortKey: "amount", renderCell: (row) => row.amount },
    { id: "actions", header: "Actions", alignment: "center", renderCell: (row) => <IconButton icon="more-horizontal" label={"Actions for " + row.title} /> },
  ]}
  rows={rows}
  getRowId={(row) => row.id}
  sort={sort}
  onSortChange={setSort}
  loading={isLoading ? { label: "Loading documents", columns: skeletonColumns } : undefined}
  isFetching={isRefreshing}
  emptyState={<EmptyState title="No documents" detail="Adjust the filters or create a document." />}
/>`,
      ),
    ],
    importExample: 'import { DataTable } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Sortable column headers are focusable buttons activated with Enter or Space.",
      "The table scroll region is focusable and scrolls with arrow keys when it overflows.",
    ],
    mistakes: [
      "Configuring header and body alignment separately or overriding cell alignment in page CSS.",
      "Changing column width or alignment between loaded and loading states.",
      "Adding indentation, width stretching, or extra padding inside composite cell renderers.",
      "Omitting getRowId and using array index identity for rows.",
      "Ignoring isFetching and replacing existing rows during a background refresh.",
    ],
    motion:
      "Loading placeholder rows and optional row reveal respect the shared motion preference; loaded data is never delayed by animation.",
    playground: {
      code: (values) => {
        const loading = readPlaygroundBoolean(values, "loading");
        const fetching = readPlaygroundBoolean(values, "isFetching");
        return `<DataTable<${"ShowcaseDocument"}>
  label="Documents"
  columns={columns}
  rows={rows}
  getRowId={(row) => row.id}
  sort={sort}
  onSortChange={setSort}${loading ? '\n  loading={{ label: "Loading documents", columns: skeletonColumns }}' : ""}${fetching ? "\n  isFetching" : ""}
/>`;
      },
      controls: [
        {
          defaultValue: false,
          id: "loading",
          kind: "boolean",
          label: "Loading",
          presence: true,
        },
        {
          defaultValue: false,
          id: "isFetching",
          kind: "boolean",
          label: "Refreshing",
        },
      ],
      description:
        "Toggle initial loading placeholders and background refresh state on the table.",
      render: DataTablePlayground,
      viewportPreview: true,
    },
    propsTypes: [
      "DataTableProps",
      "DataTableColumn",
      "DataTableAlignment",
      "DataTableSort",
      "DataTableLoading",
    ],
    purpose:
      "Renders controlled typed rows and columns with semantic table structure, sort callbacks, empty content, and structured loading placeholders.",
    recommended: [
      "Provide stable getRowId values and typed columns with renderCell.",
      "Set one alignment per column using the semantic defaults: text and dates left, numeric values right, status and actions center.",
      "Keep composite cell content in a single group so the cell wrapper aligns it with the header.",
      "Use sortKey and onSortChange for consumer-owned sorting.",
      "Use loading with matching skeleton column widths and alignment for initial loads and isFetching to keep existing rows visible during refresh.",
    ],
    responsive:
      "Table content scrolls horizontally inside its own region with effective minimum column widths; pagination stays outside the scroll region and adapts to narrow containers.",
    sizes: [],
    slug: "data-table",
    states: [
      "Loading substitutes decorative skeleton rows under retained real headings.",
      "isFetching marks supplied rows as refreshing without replacing them.",
      "emptyState renders when there are no rows.",
      "Sort state announces the active column and direction.",
    ],
    summary:
      "Controlled semantic data table with sorting, loading placeholders, refresh state, and empty content.",
    theme:
      "Uses semantic surface, border, header, text, skeleton, and focus tokens in both themes.",
    usage: [
      "Display typed records in operational tables with sorting and pagination.",
      "Show predictable loading skeletons that match loaded column geometry.",
      "Keep cached rows visible during background refresh with isFetching.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use Pagination for fetching or page state; it is controlled through page, pageSize, and callbacks.",
      "Do not hide page-size controls or truncate labels on mobile.",
    ],
    accessibility: [
      "Provides a named navigation landmark with localized labels for every control.",
      "Labels supply accessible names for first, previous, next, last, page buttons, page size, and the range summary.",
      "Controls remain keyboard reachable and are sized for touch targets.",
    ],
    category: "data-display",
    componentName: "Pagination",
    composition:
      "Place Pagination below a DataTable outside its scroll region. The shared footer owns balanced token-based padding (16px vertical, table-cell horizontal padding), group gaps (16px) and navigation-control gaps (8px), so pages do not add margins or padding around it. Keep page and page size in consumer state, pass pageSizeOptions, and format the range with consumer locale rules.",
    discouraged: [
      "Hiding pagination on narrow screens instead of adapting controls.",
      "Placing pagination inside the table scroll region.",
      "Hardcoding English range and page labels instead of supplying localized labels.",
    ],
    examples: [
      storyExample(
        "pagination",
        "pagination-responsive",
        "Responsive containers and page-size controls",
        "Pagination demos at desktop, tablet, mobile, and narrow widths with localized labels and range formatting.",
        `<Pagination
  page={page}
  pageSize={pageSize}
  totalItems={68}
  pageSizeOptions={[10, 25, 50, 100]}
  onPageChange={setPage}
  onPageSizeChange={changePageSize}
  labels={{
    navigation: "Example result pages",
    firstPage: "First page",
    previousPage: "Previous page",
    nextPage: "Next page",
    lastPage: "Last page",
    pageSize: "Rows per page",
    page: (pageNumber) => "Page " + pageNumber,
    currentPage: (pageNumber, pageCount) => "Page " + pageNumber + " of " + pageCount,
    range: (range) => "Showing " + range.from + "-" + range.to + " of " + range.total,
  }}
/>`,
      ),
    ],
    importExample: 'import { Pagination } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "Page navigation controls are native buttons with predictable Tab order; the page-size selector uses Select combobox keyboard behavior.",
    ],
    mistakes: [
      "Changing page size without resetting the current page.",
      "Computing page count or range in English inside labels rather than using locale-aware callbacks.",
      "Adding page-specific padding or margins to compensate for footer spacing instead of inheriting the shared component.",
    ],
    motion:
      "No page transition animation; the page-size listbox uses shared Popover motion and reduced-motion behavior.",
    playground: {
      code: (values) => {
        const totalItems = readPlaygroundNumber(values, "totalItems", 68);
        return `<Pagination
  page={page}
  pageSize={pageSize}
  totalItems={${totalItems}}
  pageSizeOptions={[10, 25, 50, 100]}
  onPageChange={setPage}
  onPageSizeChange={changePageSize}
  labels={labels}
/>`;
      },
      controls: [
        {
          defaultValue: 68,
          id: "totalItems",
          kind: "number",
          label: "Total items",
          max: 200,
          min: 10,
          step: 1,
        },
      ],
      description:
        "Change the total item count to inspect page counts, range copy, and disabled boundaries.",
      render: PaginationPlayground,
      viewportPreview: true,
    },
    propsTypes: ["PaginationProps", "PaginationLabels", "PaginationRange"],
    purpose:
      "Provides controlled page and page-size navigation with localized labels and range formatting across responsive containers.",
    recommended: [
      "Keep page and page size in consumer state and reset page when the page size changes.",
      "Supply localized labels for every control and format the range using consumer locale rules.",
      "Keep pagination outside the table scroll region and let the shared footer own its padding and spacing.",
      "Rely on the footer padding to separate controls from an adjacent table separator instead of adding page margins.",
    ],
    responsive:
      "Footer padding remains balanced across desktop, tablet, mobile, and narrow containers. Control groups stack without overlapping or clipping, navigation labels are never hidden, and the page-size listbox flips within the viewport.",
    sizes: [],
    slug: "pagination",
    states: [
      "Boundary pages disable first and previous or next and last controls without changing footer dimensions.",
      "Page-size selector opens a listbox with collision-aware placement.",
      "Range and current-page text update from controlled page values.",
      "Interactive states keep consistent 44px navigation targets and stable padded footer geometry.",
      "Empty collections retain consistent footer padding and height with disabled navigation.",
    ],
    summary:
      "Controlled page navigation, page-size selection, and localized range formatting.",
    theme:
      "Uses semantic surface, border, primary, text, and focus tokens in both themes.",
    usage: [
      "Paginate controlled table results below the table.",
      "Let users change page size while keeping controls accessible on narrow screens.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FilterChip for a single boolean toggle; use Checkbox or Switch.",
      "Do not replace the removable chip's accessible remove label with an unlabeled icon.",
    ],
    accessibility: [
      "The chip exposes its filter description as content and uses removeLabel for the accessible remove action name.",
      "Consumers announce count changes through FilterCount rather than relying on chip removal alone.",
    ],
    category: "data-display",
    componentName: "FilterChip",
    composition:
      "Render inside FilterChipGroup for the active filters summary above a table or list. Keep selection state in consumer code and remove values through onRemove.",
    discouraged: [
      "Building a custom chip with a native button and an unlabeled icon.",
      "Using generic remove labels that do not identify the removed filter.",
    ],
    examples: [
      {
        code: `<FilterChipGroup label="Applied filters">
  {filters.map((filter) => (
    <FilterChip
      key={filter}
      removeLabel={"Remove " + filter + " filter"}
      onRemove={() => setFilters((current) => current.filter((value) => value !== filter))}
    >
      {filter}
    </FilterChip>
  ))}
</FilterChipGroup>`,
        description:
          "Active filters render as removable chips in a labelled group with a live count.",
        id: "filter-chip-removal",
        render: () => <FilterChipsExample />,
        title: "Removable active filter",
      },
    ],
    importExample: 'import { FilterChip } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "The remove action is a native button reachable by Tab and activated with Enter or Space.",
    ],
    mistakes: [
      "Using the filter label alone as the remove action accessible name.",
      "Forgetting to update the filter list in onRemove when the chip is controlled by consumer state.",
    ],
    motion: "Chip removal is immediate; no spatial exit animation is required.",
    propsTypes: ["FilterChipProps"],
    purpose:
      "Displays one applied filter value with a localized remove action and accessible description.",
    recommended: [
      "Use a specific removeLabel such as Remove Draft filter.",
      "Render active filters consistently in a FilterChipGroup with FilterCount.",
    ],
    responsive:
      "Chips wrap within their group at narrow widths without clipping the filter text or remove target.",
    sizes: [],
    slug: "filter-chip",
    states: [
      "Present shows the filter description and remove action.",
      "Removed state is owned by the consumer by omitting the chip from the rendered list.",
    ],
    summary:
      "Applied filter chip with a localized remove action and accessible label.",
    theme:
      "Uses semantic surface, border, primary, text, and focus tokens in both themes.",
    usage: [
      "Show removable active filters above tables, lists, or search results.",
      "Describe one applied filter value in a compact summary row.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FilterChipGroup as a generic toolbar; it is the semantic wrapper for applied filter chips.",
      "Do not omit the group label or provide a label without describing what the chips represent.",
    ],
    accessibility: [
      "Renders a labelled group wrapper that names the set of applied filters for assistive technology.",
      "Children keep their own remove actions and accessible names.",
    ],
    category: "data-display",
    componentName: "FilterChipGroup",
    composition:
      "Wrap the mapped FilterChip list and keep the group visible only when at least one filter is active or provide an explicit empty summary.",
    discouraged: [
      "Using a div with a visual heading instead of the labelled group.",
      "Mixing filter chips with unrelated actions in the same group.",
    ],
    examples: [
      {
        code: `<FilterChipGroup label="Applied filters">
  <FilterChip removeLabel="Remove Draft filter" onRemove={clearDraft}>
    Status: Draft
  </FilterChip>
  <FilterChip removeLabel="Remove Owner filter" onRemove={clearOwner}>
    Owner: Me
  </FilterChip>
</FilterChipGroup>`,
        description:
          "A labelled group of applied filter chips that updates a live filter count.",
        id: "filter-chip-group",
        render: () => <FilterChipsExample />,
        title: "Applied filters group",
      },
    ],
    importExample: 'import { FilterChipGroup } from "@nexglobalorg/nex-ui";',
    keyboard: [
      "The group adds no keyboard handling; Tab reaches each chip remove action in order.",
    ],
    mistakes: [
      "Omitting the label and leaving the group unnamed for assistive technology.",
      "Rendering an empty group with no clear meaning when no filters are active.",
    ],
    motion: "The group is static and adds no motion behavior.",
    propsTypes: ["FilterChipGroupProps"],
    purpose:
      "Wraps applied FilterChip controls in a labelled group that describes the active filter set.",
    recommended: [
      "Use a label such as Applied filters or Applied status filters.",
      "Keep the group state driven by the same filter list as the chips.",
    ],
    responsive:
      "Chips wrap across lines inside the labelled group without horizontal scrolling.",
    sizes: [],
    slug: "filter-chip-group",
    states: [
      "Populated shows the applied filter chips.",
      "Empty may be replaced by consumer empty copy when no filters are active.",
    ],
    summary: "Labelled group for applied filter chips.",
    theme:
      "Inherits semantic surface, border, and text tokens from the chips and parent layout.",
    usage: [
      "Group the active filter chips shown above a filtered table or list.",
      "Pair with FilterCount to communicate the number of active filters.",
    ],
    variants: [],
  },
  {
    avoid: [
      "Do not use FilterCount for arbitrary status totals; it specifically communicates active filter counts.",
      "Do not duplicate the count in both FilterCount and a separate unsynchronized label.",
    ],
    accessibility: [
      "Renders the localized label together with the numeric count and announces changes through its accessible text.",
      "The consumer supplies a meaningful label such as active filters.",
    ],
    category: "data-display",
    componentName: "FilterCount",
    composition:
      "Place near FilterChipGroup or a filter trigger to show how many filters are active. Keep the count derived from the consumer's active filter state.",
    discouraged: [
      "Passing a hardcoded count that does not match the rendered chips.",
      "Using an English label inside a wrapper instead of the localized label prop.",
    ],
    examples: [
      {
        code: `<FilterCount count={filters.length} label="active filters" />`,
        description:
          "The count derives from the same active filter state as the removable chips.",
        id: "filter-count-live",
        render: () => <FilterChipsExample />,
        title: "Live active filter count",
      },
    ],
    importExample: 'import { FilterCount } from "@nexglobalorg/nex-ui";',
    keyboard: ["FilterCount is static text and adds no keyboard interaction."],
    mistakes: [
      "Showing a count while hiding the chips that explain it.",
      "Forgetting pluralization rules; the component follows the supplied label text.",
    ],
    motion: "Count updates are immediate and do not animate.",
    playground: {
      code: (values) =>
        jsxSnippet("FilterCount", {
          count: readPlaygroundNumber(values, "count", 3),
          label: "active filters",
        }),
      controls: [
        {
          defaultValue: 3,
          id: "count",
          kind: "number",
          label: "Count",
          max: 99,
          min: 1,
          step: 1,
        },
      ],
      description:
        "Change the active filter count and observe the label output.",
      render: FilterCountPlayground,
    },
    propsTypes: ["FilterCountProps"],
    purpose:
      "Displays the current number of active filters with a caller-localized label.",
    recommended: [
      "Derive the count from active filter state.",
      "Place beside filter controls or the applied filter group.",
    ],
    responsive:
      "The count is compact inline text that wraps with its surrounding toolbar.",
    sizes: [],
    slug: "filter-count",
    states: [
      "Renders the current count and label; changes announce the updated text.",
    ],
    summary: "Compact active filter count with a localized label.",
    theme: "Uses semantic text and surface tokens in both themes.",
    usage: [
      "Show how many filters are currently applied to a table or search result.",
      "Pair with FilterChipGroup or a filter trigger.",
    ],
    variants: [],
  },
];
