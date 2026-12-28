import { useState, type ReactNode } from "react";

import {
  Badge,
  Button,
  DataTable,
  PageHeader,
  Pagination,
  SearchInput,
} from "@/index.js";
import type { DataTableColumn, PaginationRange } from "@/index.js";
import { dataTableColumnAlignments } from "@/index.js";

/**
 * Row model used by the realistic product composition guide.
 */
interface CompositionDocument {
  /** Unique document row identity. */
  readonly id: string;
  /** Document display name. */
  readonly name: string;
  /** Current lifecycle status. */
  readonly status: string;
  /** Formatted file size aligned right. */
  readonly size: string;
  /** Last-updated date aligned left. */
  readonly updated: string;
}

/**
 * Sample records for the product composition guide.
 */
const compositionRows: readonly CompositionDocument[] = [
  {
    id: "doc-1",
    name: "Service agreement.pdf",
    size: "1.2 MB",
    status: "In review",
    updated: "Dec 24, 2026",
  },
  {
    id: "doc-2",
    name: "Annual report.pdf",
    size: "2.8 MB",
    status: "Signed",
    updated: "Dec 20, 2026",
  },
];

/**
 * Columns configured once with shared alignment defaults.
 */
const compositionColumns: readonly DataTableColumn<CompositionDocument>[] = [
  {
    alignment: dataTableColumnAlignments.default,
    header: "Name",
    id: "name",
    minWidth: "14rem",
    renderCell: (row) => row.name,
  },
  {
    alignment: dataTableColumnAlignments.status,
    header: "Status",
    id: "status",
    minWidth: "9rem",
    renderCell: (row) => (
      <Badge variant={row.status === "Signed" ? "success" : "warning"}>
        {row.status}
      </Badge>
    ),
  },
  {
    alignment: dataTableColumnAlignments.date,
    header: "Updated",
    id: "updated",
    minWidth: "10rem",
    renderCell: (row) => row.updated,
  },
  {
    alignment: dataTableColumnAlignments.number,
    header: "Size",
    id: "size",
    minWidth: "6rem",
    renderCell: (row) => row.size,
  },
];

/**
 * Resolves a compact range label for the composition guide.
 *
 * @param range - Visible range and total result count.
 * @returns Localized-style range copy.
 */
function formatCompositionRange(range: PaginationRange): string {
  return `Showing ${range.from}-${range.to} of ${range.total}`;
}

/**
 * Renders a realistic resource-management composition using public components.
 *
 * @returns A page header, compact toolbar, data table, and token-padded footer.
 */
function ProductCompositionExample(): ReactNode {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  return (
    <div className="showcaseComposition">
      <PageHeader
        actions={<Button>Upload document</Button>}
        description="Upload, review, and organize workspace PDF documents."
        title="Documents"
      />
      <div className="showcaseCompositionToolbar">
        <SearchInput
          clearLabel="Clear search"
          isPending={false}
          label="Search documents"
          onValueChange={setQuery}
          pendingLabel="Searching"
          placeholder="Search documents"
          value={query}
        />
        <Button variant="outline">Filter</Button>
      </div>
      <DataTable
        columns={compositionColumns}
        getRowId={(row) => row.id}
        label="Document composition example"
        rows={compositionRows}
      />
      <Pagination
        className="showcasePaginationFooter"
        labels={{
          firstPage: "First page",
          lastPage: "Last page",
          navigation: "Composition document pages",
          nextPage: "Next page",
          page: (pageNumber) => `Page ${pageNumber}`,
          pageSize: "Rows per page",
          previousPage: "Previous page",
          range: formatCompositionRange,
        }}
        onPageChange={setPage}
        onPageSizeChange={() => undefined}
        page={page}
        pageSize={10}
        pageSizeOptions={[10, 25, 50]}
        totalItems={24}
      />
    </div>
  );
}

/**
 * Renders measurable visual standards and AI anti-pattern guidance.
 *
 * @returns Composition guidance for developers and coding agents.
 */
export function CompositionGuide(): ReactNode {
  return (
    <article className="showcaseDoc">
      <header className="showcaseDocHeader">
        <p className="showcaseDocCategory">composition-patterns</p>
        <h2>Measurable visual identity</h2>
        <p className="showcaseDocSummary">
          Approved product composition and the AI-generated visual patterns to
          avoid. Resend is used as a principle reference for restraint and
          hierarchy, not as copied branding or layout.
        </p>
      </header>
      <section className="showcaseDocSection">
        <h3>Product composition</h3>
        <p className="showcaseDocText">
          One neutral page surface, concise header, one primary action, compact
          toolbar, dense table with one alignment per column, and a shared
          token-padded pagination footer. Cards are not used for every section.
        </p>
        <div className="showcaseCompositionFrame">
          <ProductCompositionExample />
        </div>
      </section>
      <section className="showcaseDocSection">
        <h3>Measurable defaults</h3>
        <div className="showcaseTableScroll">
          <table className="showcasePropsTable showcaseTokenTable">
            <thead>
              <tr>
                <th scope="col">Area</th>
                <th scope="col">Standard</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Spacing</th>
                <td>
                  4px scale (`--nex-space-1` to `-12`); card padding
                  `--nex-space-5`; card/panel/control radius `--nex-radius-md`
                  (8px); overlays `--nex-radius-lg` (12px).
                </td>
              </tr>
              <tr>
                <th scope="row">Surfaces</th>
                <td>
                  Neutral surface plus 1px subtle border; no decorative shadows
                  on content cards; `--nex-shadow-md` reserved for overlays.
                </td>
              </tr>
              <tr>
                <th scope="row">Typography</th>
                <td>
                  xs/sm/md tokens; product page titles cap at 24px; semibold
                  headings, medium controls, no all-bold walls of text.
                </td>
              </tr>
              <tr>
                <th scope="row">Controls</th>
                <td>
                  32/38/44px control heights with 44px minimum interactive
                  targets; dimensions stay stable across states.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="showcaseDocSection">
        <h3>Typography roles</h3>
        <p className="showcaseDocText">
          Typography hierarchy uses existing size, weight, line-height and
          letter-spacing tokens. Semibold is reserved for titles and headings;
          medium marks labels, table headers and selected controls; normal
          carries values, body copy and secondary metadata.
        </p>
        <div className="showcaseTableScroll">
          <table className="showcasePropsTable showcaseTokenTable">
            <thead>
              <tr>
                <th scope="col">Role</th>
                <th scope="col">Treatment</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Page title</th>
                <td>
                  `--nex-font-size-2xl` max (24px), semibold, tight line-height
                  and letter spacing; one per page.
                </td>
              </tr>
              <tr>
                <th scope="row">Section/modal heading</th>
                <td>
                  `md`/`lg`/`xl` semibold with tight/normal line-height; dialog
                  title uses `xl`.
                </td>
              </tr>
              <tr>
                <th scope="row">Table header / value</th>
                <td>
                  Header `xs` medium muted sentence case with normal
                  line-height; value `sm` normal line-height.
                </td>
              </tr>
              <tr>
                <th scope="row">Form label / helper</th>
                <td>
                  Label `sm` medium normal; helper/secondary metadata `xs`
                  normal muted/secondary.
                </td>
              </tr>
              <tr>
                <th scope="row">Description / body</th>
                <td>
                  `sm`/`md` normal normal or relaxed; no all-bold text or
                  decorative uppercase labels.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      <section className="showcaseDocSection">
        <h3>Density and whitespace</h3>
        <p className="showcaseDocText">
          Use space to express grouping rather than to fill the screen. Keep
          page and collection gaps between 16–24px, dense toolbar block padding
          at 8px, table/list rows at 44–52px, cards/panels at 16–20px padding,
          modals at 20px, and empty states at 20–24px padding. Shared
          FileDropzone/EmptyState defaults stay compact in the same ranges.
          Whitespace between major sections must be larger than whitespace
          inside their content; avoid oversized upload zones, empty bands, or
          arbitrary vertical offsets that push primary work below the fold.
        </p>
      </section>
      <section className="showcaseDocSection">
        <h3>Decorative restraint</h3>
        <p className="showcaseDocText">
          Prefer subtle 1px borders, neutral surfaces, and intentional
          proportions over decoration. Use no gradients or backdrop filters, and
          no shadows on static content cards or control thumbs. Reserve
          `--nex-shadow-md` for overlays (dialogs, popovers, toasts). Menus,
          anchored popovers, toasts, and upload cards use `--nex-radius-md`;
          dialogs use `--nex-radius-lg`; pills/avatars use `--nex-radius-full`;
          compact count chips use `--nex-radius-sm`. Draw borders with real
          border tokens rather than inset shadows. Keep semantic status,
          selected, and invalid backgrounds/states—those carry real meaning.
        </p>
      </section>
      <section className="showcaseDocSection">
        <h3>AI-generated anti-patterns to reject</h3>
        <ul className="showcaseDocList">
          <li>
            Applying large radius and shadows to every card, panel, and control.
          </li>
          <li>
            Wrapping every section or row in a card (card walls) and nesting
            padded containers.
          </li>
          <li>
            Decorative gradients, glows, noise, or accent-painted content
            surfaces.
          </li>
          <li>
            Oversized headings/buttons, redundant eyebrow plus title plus card
            subtitle, and multiple competing primary actions.
          </li>
          <li>
            Badges on every metadata item, generic empty states with decorative
            filler, and mixed icon sizes or action placement.
          </li>
          <li>
            Raw spacing values or page-level padding/margin overrides that
            compensate for shared component defaults.
          </li>
        </ul>
      </section>
    </article>
  );
}
