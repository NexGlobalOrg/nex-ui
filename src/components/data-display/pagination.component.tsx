import { useEffect, useRef, useState, type ReactNode } from "react";

import { Button } from "@/components/actions/button.component.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import { Select } from "@/components/inputs/select.component.js";
import type { SelectOption } from "@/components/inputs/select.types.js";
import styles from "@/components/data-display/pagination.module.css";

/**
 * Numbered pages and visual separators emitted by the compact page algorithm.
 */
type PageToken = number | "ellipsis";

/**
 * Visible item range supplied to the consumer's localized range formatter.
 */
export interface PaginationRange {
  /** One-based index of the first visible result, or zero when empty. */
  readonly from: number;
  /** One-based index of the last visible result, or zero when empty. */
  readonly to: number;
  /** Total number of records matching the current query. */
  readonly total: number;
}

/**
 * Localized names and range formatting required by Pagination controls.
 */
export interface PaginationLabels {
  /** Accessible name for the complete page navigation. */
  readonly navigation: string;
  /** Accessible name for the first-page action. */
  readonly firstPage: string;
  /** Accessible name for the previous-page action. */
  readonly previousPage: string;
  /** Accessible name for the next-page action. */
  readonly nextPage: string;
  /** Accessible name for the last-page action. */
  readonly lastPage: string;
  /** Accessible name for the controlled page-size selector. */
  readonly pageSize: string;
  /** Accessible name for one numbered page button. */
  readonly page: (pageNumber: number) => string;
  /** Localized compact indicator for the current and total page counts. */
  readonly currentPage?: (pageNumber: number, pageCount: number) => string;
  /** Formats the visible range using consumer-owned locale rules. */
  readonly range: (range: PaginationRange) => ReactNode;
}

/**
 * Controlled offset-pagination state and callbacks.
 */
export interface PaginationProps {
  /** Current one-based page requested by the consumer. */
  readonly page: number;
  /** Current number of rows requested on each page. */
  readonly pageSize: number;
  /** Total records matching filters and search before pagination. */
  readonly totalItems: number;
  /** Page sizes offered in the consumer's intended order. */
  readonly pageSizeOptions: readonly number[];
  /** Requests a different one-based page. */
  readonly onPageChange: (pageNumber: number) => void;
  /** Requests a new page size; the consumer owns page-reset behavior. */
  readonly onPageSizeChange: (pageSize: number) => void;
  /** Localized labels for navigation and the visible item range. */
  readonly labels: PaginationLabels;
  /** Optional class applied to the navigation region. */
  readonly className?: string;
}

/**
 * Creates a compact sequence of numbered pages with ellipses for large ranges.
 *
 * @param currentPage - Page displayed as current.
 * @param pageCount - Number of pages in the collection.
 * @returns Numbered page tokens in navigation order.
 */
function getPageTokens(currentPage: number, pageCount: number): PageToken[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pageCandidates = [
    ...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount]),
  ]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
    .sort((left, right) => left - right);
  const pageTokens: PageToken[] = [];

  for (const [index, pageNumber] of pageCandidates.entries()) {
    const previousPage = pageCandidates[index - 1];

    if (previousPage !== undefined && pageNumber - previousPage > 2) {
      pageTokens.push("ellipsis");
    } else if (previousPage !== undefined && pageNumber - previousPage === 2) {
      pageTokens.push(previousPage + 1);
    }

    pageTokens.push(pageNumber);
  }

  return pageTokens;
}

/**
 * Creates a reduced page sequence for a tablet pagination container.
 *
 * @param currentPage - Current one-based page.
 * @param pageCount - Total one-based page count.
 * @returns First, neighboring, ellipsis and last-page tokens.
 */
function getTabletPageTokens(
  currentPage: number,
  pageCount: number,
): PageToken[] {
  if (pageCount <= 5) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const candidates = [
    ...new Set([1, currentPage - 1, currentPage, currentPage + 1, pageCount]),
  ]
    .filter((pageNumber) => pageNumber >= 1 && pageNumber <= pageCount)
    .sort((left, right) => left - right);
  const tokens: PageToken[] = [];

  for (const [index, pageNumber] of candidates.entries()) {
    const previous = candidates[index - 1];
    if (previous !== undefined && pageNumber - previous > 2) {
      tokens.push("ellipsis");
    } else if (previous !== undefined && pageNumber - previous === 2) {
      tokens.push(previous + 1);
    }
    tokens.push(pageNumber);
  }
  return tokens;
}

/**
 * Rejects pagination values that cannot be represented safely in page controls.
 *
 * @param page - Requested one-based page.
 * @param pageSize - Requested records per page.
 * @param totalItems - Matching record count.
 * @param pageSizeOptions - Supported page sizes.
 * @returns No value when the controlled pagination state is valid.
 * @throws {RangeError} If a count is unsafe or a size option is invalid.
 */
function validatePaginationInputs(
  page: number,
  pageSize: number,
  totalItems: number,
  pageSizeOptions: readonly number[],
): void {
  const isPageValid = Number.isSafeInteger(page) && page >= 1;
  const isPageSizeValid = Number.isSafeInteger(pageSize) && pageSize > 0;
  const isTotalValid = Number.isSafeInteger(totalItems) && totalItems >= 0;
  const areOptionsValid = pageSizeOptions.every(
    (size) => Number.isSafeInteger(size) && size > 0,
  );
  const hasUniqueOptions =
    new Set(pageSizeOptions).size === pageSizeOptions.length;
  const includesCurrentSize =
    pageSizeOptions.length === 0 || pageSizeOptions.includes(pageSize);

  if (
    !isPageValid ||
    !isPageSizeValid ||
    !isTotalValid ||
    !areOptionsValid ||
    !hasUniqueOptions ||
    !includesCurrentSize
  ) {
    throw new RangeError("Pagination requires safe, positive page values.");
  }
}

/**
 * Renders caller-controlled numbered navigation and item-range feedback.
 *
 * @remarks
 * Pagination emits requested changes and never fetches or slices collection
 * records. Changing page size is delegated to the consumer, which can reset
 * its query to page one.
 *
 * @param props - Page state, matching totals, supported sizes, labels, and callbacks.
 * @returns Accessible page navigation, optional size selection, and range copy.
 */
export function Pagination({
  className = "",
  labels,
  onPageChange,
  onPageSizeChange,
  page,
  pageSize,
  pageSizeOptions,
  totalItems,
}: PaginationProps) {
  validatePaginationInputs(page, pageSize, totalItems, pageSizeOptions);
  const rootRef = useRef<HTMLElement>(null);
  const [layout, setLayout] = useState<"desktop" | "tablet" | "mobile">(
    "desktop",
  );
  useEffect(() => {
    const root = rootRef.current;
    if (root === null || typeof ResizeObserver === "undefined") {
      return;
    }

    /**
     * Updates the rendered pagination composition for a container width.
     *
     * @param width - Measured inline container width in CSS pixels.
     * @returns No value; state is updated for the matching layout.
     */
    const updateLayout = (width: number): void => {
      if (width <= 448) {
        setLayout("mobile");
      } else if (width <= 640) {
        setLayout("tablet");
      } else {
        setLayout("desktop");
      }
    };
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (entry !== undefined) {
        updateLayout(entry.contentRect.width);
      }
    });
    observer.observe(root);
    return () => {
      observer.disconnect();
    };
  }, []);
  const pageCount = Math.ceil(totalItems / pageSize);
  const safePage = Math.min(Math.max(page, 1), Math.max(pageCount, 1));
  const range: PaginationRange = {
    from: totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1,
    to: Math.min(safePage * pageSize, totalItems),
    total: totalItems,
  };
  const pageTokens = getPageTokens(safePage, pageCount);
  const tabletPageTokens = getTabletPageTokens(safePage, pageCount);
  const mobilePageLabel =
    labels.currentPage?.(pageCount === 0 ? 0 : safePage, pageCount) ??
    (pageCount === 0 ? "Page 0 of 0" : `Page ${safePage} of ${pageCount}`);
  const pageSizeOptionsForSelect: readonly SelectOption<string>[] =
    pageSizeOptions.map((size) => ({
      label: String(size),
      value: String(size),
    }));
  const resolvedClassName = [styles["root"] ?? "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      aria-label={labels.navigation}
      className={resolvedClassName}
      data-layout={layout}
      ref={rootRef}
    >
      <span className={styles["range"] ?? ""}>{labels.range(range)}</span>
      <div className={styles["controls"] ?? ""}>
        {pageSizeOptions.length > 1 && (
          <Select
            className={styles["pageSize"] ?? ""}
            label={labels.pageSize}
            onValueChange={(value) => {
              const selectedSize = pageSizeOptions.find(
                (size) => String(size) === value,
              );

              if (selectedSize !== undefined) {
                onPageSizeChange(selectedSize);
              }
            }}
            options={pageSizeOptionsForSelect}
            value={String(pageSize)}
          />
        )}
        <div className={styles["pages"] ?? ""}>
          {layout === "desktop" && (
            <div className={styles["desktopPages"] ?? ""} data-layout="desktop">
              <IconButton
                disabled={safePage <= 1 || pageCount === 0}
                icon="chevrons-left"
                label={labels.firstPage}
                onClick={() => {
                  onPageChange(1);
                }}
                size="sm"
              />
              <IconButton
                disabled={safePage <= 1 || pageCount === 0}
                icon="chevron-left"
                label={labels.previousPage}
                onClick={() => {
                  onPageChange(safePage - 1);
                }}
                size="sm"
              />
              {pageTokens.map((token, index) =>
                token === "ellipsis" ? (
                  <span
                    aria-hidden="true"
                    className={styles["ellipsis"] ?? ""}
                    key={`ellipsis-${index}`}
                  >
                    …
                  </span>
                ) : (
                  <Button
                    aria-current={token === safePage ? "page" : undefined}
                    aria-label={labels.page(token)}
                    className={
                      token === safePage ? (styles["currentPage"] ?? "") : ""
                    }
                    key={token}
                    onClick={() => {
                      onPageChange(token);
                    }}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    {token}
                  </Button>
                ),
              )}
              <IconButton
                disabled={safePage >= pageCount || pageCount === 0}
                icon="chevron-right"
                label={labels.nextPage}
                onClick={() => {
                  onPageChange(safePage + 1);
                }}
                size="sm"
              />
              <IconButton
                disabled={safePage >= pageCount || pageCount === 0}
                icon="chevrons-right"
                label={labels.lastPage}
                onClick={() => {
                  onPageChange(pageCount);
                }}
                size="sm"
              />
            </div>
          )}
          {layout === "tablet" && (
            <div className={styles["tabletPages"] ?? ""} data-layout="tablet">
              <IconButton
                disabled={safePage <= 1 || pageCount === 0}
                icon="chevron-left"
                label={labels.previousPage}
                onClick={() => {
                  onPageChange(safePage - 1);
                }}
                size="sm"
              />
              {tabletPageTokens.map((token, index) =>
                token === "ellipsis" ? (
                  <span
                    aria-hidden="true"
                    className={styles["ellipsis"] ?? ""}
                    key={`ellipsis-${index}`}
                  >
                    …
                  </span>
                ) : (
                  <Button
                    aria-current={token === safePage ? "page" : undefined}
                    aria-label={labels.page(token)}
                    className={
                      token === safePage ? (styles["currentPage"] ?? "") : ""
                    }
                    key={token}
                    onClick={() => {
                      onPageChange(token);
                    }}
                    size="sm"
                    type="button"
                    variant="ghost"
                  >
                    {token}
                  </Button>
                ),
              )}
              <IconButton
                disabled={safePage >= pageCount || pageCount === 0}
                icon="chevron-right"
                label={labels.nextPage}
                onClick={() => {
                  onPageChange(safePage + 1);
                }}
                size="sm"
              />
            </div>
          )}
          {layout === "mobile" && (
            <div className={styles["mobilePages"] ?? ""} data-layout="mobile">
              <IconButton
                disabled={safePage <= 1 || pageCount === 0}
                icon="chevron-left"
                label={labels.previousPage}
                onClick={() => {
                  onPageChange(safePage - 1);
                }}
                size="sm"
              />
              <span
                aria-label={mobilePageLabel}
                className={styles["mobileIndicator"] ?? ""}
                role="status"
              >
                {mobilePageLabel}
              </span>
              <IconButton
                disabled={safePage >= pageCount || pageCount === 0}
                icon="chevron-right"
                label={labels.nextPage}
                onClick={() => {
                  onPageChange(safePage + 1);
                }}
                size="sm"
              />
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
