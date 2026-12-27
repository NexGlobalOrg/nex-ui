import type { CSSProperties, ReactNode } from "react";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";
import type { IconName } from "@/adapters/icon-adapter.js";
import {
  dataTableColumnMinWidths,
  type DataTableAlignment,
} from "@/components/data-display/data-table-layout.js";
import { SkeletonTableBody } from "@/components/feedback/skeleton-composition.component.js";
import type { SkeletonTableColumn } from "@/components/feedback/skeleton-composition.component.js";
import styles from "@/components/data-display/data-table.module.css";

/**
 * Returns the decorative marker associated with an active sort direction.
 *
 * @param direction - Active direction, if the column is currently sorted.
 * @returns The icon for an upward, downward, or neutral sort marker.
 */
function getSortIndicator(
  direction: DataTableSort["direction"] | undefined,
): IconName {
  if (direction === "asc") {
    return "arrow-up";
  }

  if (direction === "desc") {
    return "arrow-down";
  }

  return "chevrons-up-down";
}

/**
 * Converts the active sort state to the table header's accessibility value.
 *
 * @param direction - Active direction, if the column is currently sorted.
 * @returns The announced sort direction or no value for an unsorted column.
 */
function getAriaSort(
  direction: DataTableSort["direction"] | undefined,
): "ascending" | "descending" | undefined {
  if (direction === "asc") {
    return "ascending";
  }

  if (direction === "desc") {
    return "descending";
  }

  return undefined;
}

/**
 * One typed column rendered by a controlled DataTable.
 *
 * @typeParam Row - Record shape supplied by the consuming application.
 */
export interface DataTableColumn<Row> {
  /** Stable identifier used for the header and each corresponding cell. */
  readonly id: string;
  /** Visible or assistive-technology heading for this column. */
  readonly header: ReactNode;
  /** Renders the cell from one supplied record without changing its data. */
  readonly renderCell: (row: Row) => ReactNode;
  /** Allowlisted key emitted when this header is activated for sorting. */
  readonly sortKey?: string;
  /** Optional column width shared by loaded and loading table states. */
  readonly width?: CSSProperties["width"];
  /** Optional minimum column width retained inside the scrollable region. */
  readonly minWidth?: CSSProperties["minWidth"];
  /** Maximum column width when content can wrap within the supplied limit. */
  readonly maxWidth?: CSSProperties["maxWidth"];
  /** Single horizontal alignment shared by the heading, values, sortable control, and placeholders. */
  readonly alignment?: DataTableAlignment;
}

/**
 * Controlled sort value used to announce the active column and direction.
 */
export interface DataTableSort {
  /** Consumer-defined key identifying a sortable column. */
  readonly key: string;
  /** Direction requested from the consuming collection owner. */
  readonly direction: "asc" | "desc";
}

/**
 * Structured loading presentation that preserves the table's real headings.
 */
export interface DataTableLoading {
  /** Localized status announced while the first rows are unavailable. */
  readonly label: string;
  /** Real heading labels and decorative geometry for the placeholder rows. */
  readonly columns: readonly SkeletonTableColumn[];
  /** Number of inert placeholder rows; defaults to the SkeletonTable behavior. */
  readonly rows?: number;
}

/**
 * Controlled rows, columns, sorting, and asynchronous states for a data table.
 *
 * @typeParam Row - Record shape rendered by each column.
 */
export interface DataTableProps<Row> {
  /** Accessible name that identifies this collection table. */
  readonly label: string;
  /** Columns in their intended display order. */
  readonly columns: readonly DataTableColumn<Row>[];
  /** Current page or bounded local rows supplied by the consumer. */
  readonly rows: readonly Row[];
  /** Returns a stable unique identifier for each visible record. */
  readonly getRowId: (row: Row) => string;
  /** Controlled server sort; omit it when the table is not sortable. */
  readonly sort?: DataTableSort;
  /** Requests a sort change; this component never sorts supplied rows locally. */
  readonly onSortChange?: (sort: DataTableSort) => void;
  /** Renders inert rows under persistent headers when the requested rows are unavailable. */
  readonly loading?: DataTableLoading;
  /** Marks supplied rows as refreshing without replacing them with placeholders. */
  readonly isFetching?: boolean;
  /** Fades newly mounted row bodies using the active motion preference. */
  readonly animateBodyOnMount?: boolean;
  /** Consumer-owned content shown when a settled collection has no rows. */
  readonly emptyState?: ReactNode;
  /** Optional class applied to the scrollable table region. */
  readonly className?: string;
  /** Optional class applied to the semantic table and its loading skeleton. */
  readonly tableClassName?: string;
}

/**
 * Renders caller-supplied rows in a semantic table with controlled sorting.
 *
 * @remarks
 * DataTable does not filter, sort, paginate, or fetch rows. Sort controls emit
 * the requested key and direction so a remote collection owner can update its
 * query and return the corresponding page. Loading replaces only the body, so
 * the header controls remain available and retain focus.
 *
 * @typeParam Row - Record shape rendered by the supplied column functions.
 * @param props - Accessible table name, rows, columns, sort state, and loading UI.
 * @returns A semantic table, structured loading region, empty content, or null.
 * @throws {RangeError} If no columns are supplied.
 */
export function DataTable<Row>({
  animateBodyOnMount = false,
  className = "",
  columns,
  emptyState,
  getRowId,
  isFetching = false,
  label,
  loading,
  onSortChange,
  rows,
  sort,
  tableClassName = "",
}: DataTableProps<Row>) {
  if (columns.length === 0) {
    throw new RangeError("DataTable requires at least one column.");
  }

  const resolvedClassName = [styles["region"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  const isLoading = rows.length === 0 && loading !== undefined;
  if (rows.length === 0 && !isLoading && emptyState !== undefined) {
    return <div className={resolvedClassName}>{emptyState}</div>;
  }

  if (rows.length === 0 && !isLoading) {
    return null;
  }

  const resolvedTableClassName = [styles["table"] ?? "", tableClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      {isLoading && (
        <span className={styles["srOnly"] ?? ""} role="status">
          {loading.label}
        </span>
      )}
      <div
        aria-busy={isLoading || isFetching || undefined}
        aria-label={isLoading ? loading.label : label}
        className={resolvedClassName}
        role="region"
        tabIndex={0}
      >
        <table aria-label={label} className={resolvedTableClassName}>
          <thead>
            <tr>
              {columns.map((column) => {
                const isSortable =
                  column.sortKey !== undefined && onSortChange !== undefined;
                const isSortedColumn =
                  isSortable && sort?.key === column.sortKey;
                const activeDirection = isSortedColumn
                  ? sort?.direction
                  : undefined;
                const sortIndicator = getSortIndicator(activeDirection);
                const ariaSort = getAriaSort(activeDirection);
                const alignment = column.alignment ?? "left";

                return (
                  <th
                    aria-sort={ariaSort}
                    className={isSortable ? (styles["sortableCell"] ?? "") : ""}
                    data-alignment={alignment}
                    key={column.id}
                    scope="col"
                    style={{
                      maxWidth: column.maxWidth,
                      minWidth:
                        column.minWidth ?? dataTableColumnMinWidths.default,
                      textAlign: alignment,
                      width: column.width,
                    }}
                  >
                    {isSortable ? (
                      <Button
                        className={styles["sortButton"] ?? ""}
                        contentLayout="custom"
                        onClick={() => {
                          const nextDirection =
                            activeDirection === "asc" ? "desc" : "asc";
                          onSortChange({
                            key: column.sortKey ?? column.id,
                            direction: nextDirection,
                          });
                        }}
                        type="button"
                        variant="ghost"
                      >
                        <span>{column.header}</span>
                        <Icon
                          aria-hidden="true"
                          className={styles["sortIndicator"] ?? ""}
                          data-alignment={alignment}
                          name={sortIndicator}
                        />
                      </Button>
                    ) : (
                      column.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          {isLoading ? (
            <SkeletonTableBody
              columns={columns.map((column) => ({
                ...(loading.columns.find((item) => item.id === column.id) ?? {
                  id: column.id,
                  label: "",
                }),
                alignment: column.alignment ?? "left",
              }))}
              rows={loading.rows ?? 4}
            />
          ) : (
            <tbody
              className={animateBodyOnMount ? "nexMotionReveal" : undefined}
              data-nex-motion-reveal={animateBodyOnMount ? "" : undefined}
            >
              {rows.map((row) => (
                <tr key={getRowId(row)}>
                  {columns.map((column) => {
                    const alignment = column.alignment ?? "left";
                    return (
                      <td
                        data-alignment={alignment}
                        key={column.id}
                        style={{ textAlign: alignment }}
                      >
                        <div
                          className={styles["cellContent"] ?? ""}
                          data-alignment={alignment}
                        >
                          {column.renderCell(row)}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          )}
        </table>
      </div>
    </>
  );
}
