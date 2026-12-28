/**
 * One heading entry derived from the currently rendered documentation article.
 */
export interface DocumentationHeading {
  /** Stable, URL-safe heading identifier used by fragment links. */
  readonly id: string;
  /** Heading level included in the contextual outline. */
  readonly level: 2 | 3;
  /** Visible heading text used as the outline link label. */
  readonly text: string;
}

/**
 * One heading viewport measurement used to choose the active outline entry.
 */
export interface DocumentationHeadingMeasurement {
  /** Heading identifier being measured. */
  readonly id: string;
  /** Heading top edge relative to the viewport. */
  readonly top: number;
}

/**
 * Converts heading text into a deterministic URL-safe identifier.
 *
 * @param text - Visible heading text.
 * @returns Lowercase hyphen-separated identifier, or `section` when empty.
 */
export function slugifyDocumentationHeading(text: string): string {
  const slug = text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
  return slug.length > 0 ? slug : "section";
}

/**
 * Derives the contextual outline from rendered documentation article headings.
 *
 * @remarks
 * Queries `.showcaseDoc h2` and `.showcaseDoc h3` elements, preserves unique
 * existing IDs, assigns deterministic unique IDs when absent or duplicated,
 * writes IDs back to the heading elements, and skips empty headings.
 *
 * @param root - Document or main-content root containing the documentation article.
 * @returns Ordered outline entries for the current article.
 */
export function collectDocumentationOutline(
  root: ParentNode,
): readonly DocumentationHeading[] {
  const headings = root.querySelectorAll<HTMLHeadingElement>(
    ".showcaseDoc h2, .showcaseDoc h3",
  );
  const usedIds = new Set<string>();
  for (const element of root.querySelectorAll<HTMLElement>("[id]")) {
    if (element.tagName !== "H2" && element.tagName !== "H3") {
      usedIds.add(element.id);
    }
  }

  const outline: DocumentationHeading[] = [];
  for (const heading of headings) {
    const text = (heading.textContent ?? "").replace(/\s+/gu, " ").trim();
    if (text.length === 0) continue;

    const existingId = heading.id.trim();
    let id =
      existingId.length > 0 ? existingId : slugifyDocumentationHeading(text);
    if (usedIds.has(id)) {
      const baseId =
        existingId.length > 0 && existingId === id
          ? id
          : slugifyDocumentationHeading(text);
      let suffix = 2;
      while (usedIds.has(`${baseId}-${suffix}`)) {
        suffix += 1;
      }
      id = `${baseId}-${suffix}`;
    }

    if (heading.id !== id) {
      heading.id = id;
    }
    usedIds.add(id);
    outline.push({
      id,
      level: heading.tagName === "H2" ? 2 : 3,
      text,
    });
  }
  return outline;
}

/**
 * Reads the computed sticky scroll margin from a documentation heading.
 *
 * @remarks
 * The shared showcase stylesheet owns the header-height and layout-gap
 * calculation. Reading the resolved scroll-margin-top keeps active-heading
 * tracking aligned with anchor landings without duplicating pixel offsets.
 *
 * @param element - Heading element whose computed scroll margin is inspected.
 * @returns Positive pixel offset, or undefined when layout style is unavailable.
 */
export function readDocumentationStickyOffset(
  element: HTMLElement | null,
): number | undefined {
  if (element === null || typeof globalThis.getComputedStyle !== "function") {
    return undefined;
  }
  const offset = Number.parseFloat(
    globalThis.getComputedStyle(element).scrollMarginTop,
  );
  return Number.isFinite(offset) && offset > 0 ? offset : undefined;
}

/**
 * Selects the active outline entry from heading viewport measurements.
 *
 * @param measurements - Ordered heading measurements from the current article.
 * @param offset - Viewport top offset below the sticky header.
 * @returns The last heading above the offset, or the first heading as fallback.
 */
export function findActiveDocumentationHeading(
  measurements: readonly DocumentationHeadingMeasurement[],
  offset = 120,
): string | null {
  const firstId = measurements[0]?.id ?? null;
  let activeId = firstId;
  for (const measurement of measurements) {
    if (measurement.top <= offset) {
      activeId = measurement.id;
    }
  }
  return activeId;
}
