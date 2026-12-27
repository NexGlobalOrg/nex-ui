import type { CSSProperties, ReactNode } from "react";

import type { DataTableAlignment } from "@/components/data-display/data-table-layout.js";

import { dataTableColumnMinWidths } from "@/components/data-display/data-table-layout.js";
import { Skeleton } from "@/components/feedback/skeleton.component.js";
import styles from "@/components/feedback/skeleton-composition.module.css";

/**
 * Accessible wrapper for predictable content that is temporarily unavailable.
 *
 * @remarks
 * The named region stays busy until its consumer replaces the placeholders
 * with real content. Consumers own the localized label and request lifecycle.
 */
export interface SkeletonRegionProps {
  /** Localized description announced while the region contains placeholders. */
  readonly label: string;
  /** Content layout to preserve until the consumer has real data. */
  readonly children: ReactNode;
  /** Optional class applied to the labelled busy region. */
  readonly className?: string;
  /** Optional keyboard focus position for a caller-styled scrollable region. */
  readonly tabIndex?: number;
}

/**
 * Renders caller-composed placeholders in a labelled, busy region.
 *
 * @param props - Consumer copy, placeholder composition, and optional styling.
 * @returns A named region that announces its pending content accessibly.
 */
export function SkeletonRegion({
  children,
  className = "",
  label,
  tabIndex,
}: SkeletonRegionProps) {
  const regionClassName = [styles["region"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <span className={styles["srOnly"] ?? ""} role="status">
        {label}
      </span>
      <div
        aria-busy="true"
        aria-label={label}
        className={regionClassName}
        role="region"
        tabIndex={tabIndex}
      >
        {children}
      </div>
    </>
  );
}

/**
 * Properties for a stack of text-line placeholders.
 */
export interface SkeletonTextProps {
  /** Number of lines matching the pending text block; must be a positive integer. */
  readonly lines?: number;
  /** Width of the final line, which defaults to 72% for multi-line content. */
  readonly lastLineWidth?: CSSProperties["width"];
  /** Optional class applied to the decorative line stack. */
  readonly className?: string;
}

/**
 * Reserves the height and approximate line rhythm of unavailable text.
 *
 * @param props - Line count, final-line width, and optional layout class.
 * @returns Decorative text lines hidden from assistive technology.
 * @throws {RangeError} If `lines` is not a positive integer.
 */
export function SkeletonText({
  className = "",
  lastLineWidth = "72%",
  lines = 1,
}: SkeletonTextProps) {
  const lineIndexes = getPlaceholderIndexes(lines, "lines");
  const textClassName = [styles["textLines"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <span aria-hidden="true" className={textClassName}>
      {lineIndexes.map((lineIndex) => {
        const isFinalLine = lineIndex === lines - 1;
        const width = isFinalLine && lines > 1 ? lastLineWidth : "100%";

        return (
          <Skeleton
            className={styles["textLine"] ?? ""}
            height="0.75em"
            key={lineIndex}
            shape="text"
            width={width}
          />
        );
      })}
    </span>
  );
}

/**
 * Properties for a responsive grid of consumer-composed content placeholders.
 */
export interface SkeletonGridProps {
  /** Localized description announced while the grid's content is pending. */
  readonly label: string;
  /** Card or tile placeholders that mirror the consumer's expected grid. */
  readonly children: ReactNode;
  /** Optional class applied to the responsive grid layout. */
  readonly className?: string;
}

/**
 * Arranges caller-owned placeholder cards in a responsive content grid.
 *
 * @remarks
 * Child structure remains consumer-owned so cards can preserve real product
 * layout without exposing placeholder controls to assistive technology.
 *
 * @param props - Loading label, placeholder cards, and optional grid class.
 * @returns A responsive busy region containing decorative grid content.
 */
export function SkeletonGrid({
  children,
  className = "",
  label,
}: SkeletonGridProps) {
  const gridClassName = [styles["grid"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <SkeletonRegion label={label}>
      <div aria-hidden="true" className={gridClassName}>
        {children}
      </div>
    </SkeletonRegion>
  );
}

/**
 * Properties for a list of non-interactive row placeholders.
 */
export interface SkeletonListProps {
  /** Localized description announced while the list content is pending. */
  readonly label: string;
  /** Number of placeholder rows; must be a positive integer. */
  readonly rows?: number;
  /** Number of text lines that match each expected result row. */
  readonly lines?: 1 | 2;
  /** Whether each row reserves space for a leading avatar or status marker. */
  readonly leading?: boolean;
  /** Whether each row reserves space for trailing metadata or an icon. */
  readonly trailing?: boolean;
  /** Optional class applied to the placeholder list layout. */
  readonly className?: string;
}

/**
 * Reserves list-row geometry without creating fake options or actions.
 *
 * @param props - Loading label, row geometry, and optional layout class.
 * @returns A labelled busy region containing non-interactive row placeholders.
 * @throws {RangeError} If `rows` is not a positive integer.
 */
export function SkeletonList({
  className = "",
  label,
  leading = true,
  lines = 2,
  rows = 3,
  trailing = false,
}: SkeletonListProps) {
  const rowIndexes = getPlaceholderIndexes(rows, "rows");
  const listClassName = [styles["list"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <SkeletonRegion label={label}>
      <div aria-hidden="true" className={listClassName}>
        {rowIndexes.map((rowIndex) => (
          <div className={styles["listRow"] ?? ""} key={rowIndex}>
            {leading && (
              <Skeleton
                className={styles["fixedShape"] ?? ""}
                height="1.25rem"
                shape="circular"
                width="1.25rem"
              />
            )}
            <SkeletonText className={styles["listCopy"] ?? ""} lines={lines} />
            {trailing && (
              <Skeleton
                className={styles["fixedShape"] ?? ""}
                height="1rem"
                width="1rem"
              />
            )}
          </div>
        ))}
      </div>
    </SkeletonRegion>
  );
}

/**
 * Placeholder geometry supported by a structured table column.
 */
export type SkeletonTableCellShape =
  "action" | "avatar-text" | "badge" | "text";

/**
 * Describes one real table heading and its corresponding placeholder geometry.
 */
export interface SkeletonTableColumn {
  /** Stable identifier used to associate each placeholder cell with its column. */
  readonly id: string;
  /** Localized heading retained while the table body is pending. */
  readonly label: string;
  /** Geometry approximating the data expected in this column. */
  readonly shape?: SkeletonTableCellShape;
  /** Optional CSS width that preserves the real column proportions. */
  readonly width?: CSSProperties["width"];
  /** Optional minimum column width retained when the container is narrow. */
  readonly minWidth?: CSSProperties["minWidth"];
  /** Single alignment of the heading and decorative cell contents. */
  readonly alignment?: DataTableAlignment;
  /** Optional CSS width for a text, badge, or action placeholder. */
  readonly placeholderWidth?: CSSProperties["width"];
  /** Whether the heading is available to assistive technology but visually hidden. */
  readonly headerVisuallyHidden?: boolean;
}

/**
 * Properties for a semantic table with a decorative pending body.
 */
export interface SkeletonTableProps {
  /** Localized description announced while table rows are unavailable. */
  readonly label: string;
  /** Real column headings and the expected visual shape of their values. */
  readonly columns: readonly SkeletonTableColumn[];
  /** Number of placeholder rows; must be a positive integer. */
  readonly rows?: number;
  /** Optional class applied to the labelled loading region. */
  readonly className?: string;
  /** Optional class applied to the semantic table for consumer styling. */
  readonly tableClassName?: string;
}

/**
 * Keeps real table headings visible while filling its body with inert shapes.
 *
 * @remarks
 * Placeholder rows are hidden from assistive technology; the named busy region
 * announces the pending data without exposing false records or actions.
 *
 * @param props - Loading copy, real headings, row count, and consumer classes.
 * @returns A semantic table whose body contains only decorative placeholders.
 * @throws {RangeError} If `rows` is not positive or `columns` is empty.
 */
export function SkeletonTable({
  className = "",
  columns,
  label,
  rows = 4,
  tableClassName = "",
}: SkeletonTableProps) {
  if (columns.length === 0) {
    throw new RangeError("SkeletonTable requires at least one column.");
  }

  const resolvedTableClassName = [styles["table"] ?? "", tableClassName]
    .filter(Boolean)
    .join(" ");

  return (
    <SkeletonRegion
      className={[styles["tableRegion"] ?? "", className]
        .filter(Boolean)
        .join(" ")}
      label={label}
      tabIndex={0}
    >
      <table className={resolvedTableClassName}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                data-alignment={column.alignment ?? "left"}
                key={column.id}
                scope="col"
                style={{
                  minWidth: column.minWidth ?? dataTableColumnMinWidths.default,
                  textAlign: column.alignment ?? "left",
                  width: column.width,
                }}
              >
                {column.headerVisuallyHidden ? (
                  <span className={styles["srOnly"] ?? ""}>{column.label}</span>
                ) : (
                  column.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <SkeletonTableBody columns={columns} rows={rows} />
      </table>
    </SkeletonRegion>
  );
}

/**
 * Renders decorative table rows inside a consumer-owned semantic table.
 *
 * @param props - Column geometry and positive row count.
 * @returns A table body containing only inaccessible placeholder cells.
 * @throws {RangeError} If no columns or no positive row count are supplied.
 */
export function SkeletonTableBody({
  columns,
  rows,
}: Pick<SkeletonTableProps, "columns"> &
  Required<Pick<SkeletonTableProps, "rows">>) {
  const rowIndexes = getPlaceholderIndexes(rows, "rows");

  if (columns.length === 0) {
    throw new RangeError("SkeletonTable requires at least one column.");
  }

  return (
    <tbody aria-hidden="true">
      {rowIndexes.map((rowIndex) => (
        <tr key={rowIndex}>
          {columns.map((column) => (
            <td data-alignment={column.alignment ?? "left"} key={column.id}>
              <span
                className={styles["tableCell"] ?? ""}
                data-alignment={column.alignment ?? "left"}
              >
                {renderTableCell(column)}
              </span>
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

/**
 * Produces one decorative table cell matching its declared column shape.
 *
 * @param column - Column descriptor that controls the placeholder geometry.
 * @returns Inert shapes that do not imply a record value or available action.
 */
function renderTableCell(column: SkeletonTableColumn) {
  const placeholderWidth = column.placeholderWidth ?? "70%";

  switch (column.shape ?? "text") {
    case "action":
      return (
        <Skeleton
          height="1rem"
          shape="circular"
          width={column.placeholderWidth ?? "1rem"}
        />
      );
    case "avatar-text":
      return (
        <span className={styles["avatarText"] ?? ""}>
          <Skeleton
            className={styles["fixedShape"] ?? ""}
            height="2rem"
            shape="circular"
            width="2rem"
          />
          <Skeleton height="1rem" shape="text" width={placeholderWidth} />
        </span>
      );
    case "badge":
      return (
        <Skeleton height="1.25rem" width={column.placeholderWidth ?? "5rem"} />
      );
    case "text":
      return <Skeleton height="1rem" shape="text" width={placeholderWidth} />;
  }
}

/**
 * Creates stable placeholder indexes and rejects layouts with no visible rows.
 *
 * @param count - Number of placeholders requested by the caller.
 * @param property - Public prop name included in an invalid-count diagnostic.
 * @returns Zero-based keys for the requested placeholder count.
 * @throws {RangeError} If the count is not a positive integer.
 */
function getPlaceholderIndexes(count: number, property: string): number[] {
  const isPositiveInteger = Number.isInteger(count) && count > 0;

  if (!isPositiveInteger) {
    throw new RangeError(`${property} must be a positive integer.`);
  }

  return Array.from({ length: count }, (_, index) => index);
}
