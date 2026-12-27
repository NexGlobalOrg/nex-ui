/**
 * Horizontal alignment supported by one table column configuration.
 */
export type DataTableAlignment = "left" | "center" | "right";

/**
 * Suggested minimum widths for common table column responsibilities.
 *
 * Consumers can override these values when their content requires more space.
 */
export const dataTableColumnMinWidths = {
  action: "4rem",
  date: "11rem",
  default: "10rem",
  description: "17.5rem",
  email: "15rem",
  number: "6rem",
  person: "12.5rem",
  resource: "15rem",
  selection: "3rem",
  status: "9rem",
} as const;

/**
 * Semantic alignment defaults for common table column responsibilities.
 *
 * @remarks
 * Text, identifiers, descriptions, dates, and person or resource columns align
 * left; numeric values align right; status, selection, and action columns align
 * center. Consumers apply one value to both the column header and body cells.
 */
export const dataTableColumnAlignments = {
  action: "center",
  date: "left",
  default: "left",
  description: "left",
  email: "left",
  number: "right",
  person: "left",
  resource: "left",
  selection: "center",
  status: "center",
} as const satisfies Record<
  keyof typeof dataTableColumnMinWidths,
  DataTableAlignment
>;
