import { useId, useState, type ReactNode } from "react";

import { IconButton } from "@/index.js";
import type { ComponentPropertyReference } from "@showcase/generated/component-reference.js";

/**
 * Stable identifiers for standardized API reference table columns.
 */
export type ApiPropertyColumnId =
  "property" | "type" | "default" | "required" | "description";

/**
 * One standardized API reference column and its shared alignment.
 */
export interface ApiPropertyColumn {
  /** Stable column identifier used by header, body, and width styles. */
  readonly id: ApiPropertyColumnId;
  /** Visible column heading. */
  readonly label: string;
  /** Alignment applied identically to header and body cells. */
  readonly alignment: "left";
}

/**
 * Authoritative column configuration shared by every API reference table.
 */
export const apiPropertyColumns: readonly ApiPropertyColumn[] = [
  {
    alignment: "left",
    id: "property",
    label: "Property",
  },
  {
    alignment: "left",
    id: "type",
    label: "Type",
  },
  {
    alignment: "left",
    id: "default",
    label: "Default",
  },
  {
    alignment: "left",
    id: "required",
    label: "Required",
  },
  {
    alignment: "left",
    id: "description",
    label: "Description",
  },
];

/**
 * Checks whether a TypeScript contract type is complex enough to benefit from
 * expandable detail presentation.
 *
 * @param type - Declared TypeScript type text for one property.
 * @returns Whether the type should show a summary with expandable details.
 */
export function isComplexDocumentationType(type: string): boolean {
  const normalized = type.replace(/\s+/gu, " ").trim();
  if (normalized.length === 0) return false;
  const unionCount = normalized.match(/\|/gu)?.length ?? 0;
  return (
    type.includes("\n") ||
    normalized.includes("=>") ||
    normalized.includes("{") ||
    normalized.includes("}") ||
    normalized.includes("<") ||
    normalized.includes("readonly ") ||
    normalized.length > 48 ||
    unionCount >= 2
  );
}

/**
 * Builds a compact single-line summary for a TypeScript property type.
 *
 * @param type - Declared TypeScript type text.
 * @returns Collapsed and trimmed type summary.
 */
export function summarizeDocumentationType(type: string): string {
  const normalized = type.replace(/\s+/gu, " ").trim();
  return normalized.length <= 48
    ? normalized
    : `${normalized.slice(0, 45).trimEnd()}...`;
}

/**
 * Renders one API property row and its optional expandable full-type detail.
 *
 * @param props - Generated public property contract reference.
 * @returns One table row plus a hidden complex-type detail row when needed.
 */
function ApiPropertyRow({
  property,
}: {
  /** Generated public property contract metadata. */
  readonly property: ComponentPropertyReference;
}): ReactNode {
  const [isExpanded, setIsExpanded] = useState(false);
  const detailId = useId();
  const isComplex = isComplexDocumentationType(property.type);
  const typeSummary = isComplex
    ? summarizeDocumentationType(property.type)
    : property.type;

  return (
    <>
      <tr className="showcaseApiRow">
        <th
          className="showcaseApiPropertyName"
          data-align="left"
          data-column="property"
          scope="row"
        >
          <code>{property.name}</code>
        </th>
        <td
          className="showcaseApiTypeCell"
          data-align="left"
          data-column="type"
        >
          <div className="showcaseApiTypeSummary">
            <code>{typeSummary}</code>
            {isComplex ? (
              <IconButton
                aria-controls={detailId}
                aria-expanded={isExpanded}
                className="showcaseApiTypeToggle"
                icon="chevron-down"
                label={
                  isExpanded
                    ? `Hide full type for ${property.name}`
                    : `Show full type for ${property.name}`
                }
                onClick={() => {
                  setIsExpanded((current) => !current);
                }}
                size="sm"
              />
            ) : null}
          </div>
        </td>
        <td
          className="showcaseApiDefault"
          data-align="left"
          data-column="default"
        >
          {property.defaultValue === null ? (
            <span className="showcaseApiEmptyValue">
              <span aria-hidden="true">—</span>
              <span className="showcaseSrOnly">No documented default</span>
            </span>
          ) : (
            <code>{property.defaultValue}</code>
          )}
        </td>
        <td
          className="showcaseApiRequired"
          data-align="left"
          data-column="required"
        >
          {property.optional ? "No" : "Yes"}
        </td>
        <td
          className="showcaseApiDescription"
          data-align="left"
          data-column="description"
        >
          {property.description}
        </td>
      </tr>
      {isComplex ? (
        <tr className="showcaseApiDetailRow" hidden={!isExpanded} id={detailId}>
          <td
            className="showcaseApiDetailCell"
            colSpan={apiPropertyColumns.length}
          >
            <div className="showcaseApiTypeDetail">
              <p className="showcaseApiTypeDetailLabel">Full TypeScript type</p>
              <pre className="showcaseApiTypeDetailCode">
                <code>{property.type}</code>
              </pre>
            </div>
          </td>
        </tr>
      ) : null}
    </>
  );
}

/**
 * Props for one standardized API reference property table.
 */
export interface ApiPropertyTableProps {
  /** Visible table caption describing the property collection. */
  readonly caption: string;
  /** Generated public property contract entries to display. */
  readonly properties: readonly ComponentPropertyReference[];
}

/**
 * Renders one standardized API reference table from generated public contracts.
 *
 * @param props - Table caption and generated property contract entries.
 * @returns A bounded, horizontally scrollable semantic API table.
 */
export function ApiPropertyTable({
  caption,
  properties,
}: ApiPropertyTableProps): ReactNode {
  return (
    <div className="showcasePropsScroll">
      <table className="showcasePropsTable showcaseApiTable">
        <caption>{caption}</caption>
        <colgroup>
          {apiPropertyColumns.map((column) => (
            <col
              className="showcaseApiColumn"
              data-column={column.id}
              key={column.id}
            />
          ))}
        </colgroup>
        <thead>
          <tr>
            {apiPropertyColumns.map((column) => (
              <th
                data-align={column.alignment}
                data-column={column.id}
                key={column.id}
                scope="col"
              >
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {properties.map((property) => (
            <ApiPropertyRow key={property.name} property={property} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
