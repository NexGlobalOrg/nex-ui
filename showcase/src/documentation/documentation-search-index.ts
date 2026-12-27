import { componentReference } from "@showcase/generated/component-reference.js";
import type { ComponentReference } from "@showcase/generated/component-reference.js";
import { documentationSectionTitles } from "@showcase/documentation/documentation-sections.js";
import type {
  ComponentDocumentation,
  ShowcaseCategory,
} from "@showcase/documentation/documentation-model.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import { slugifyDocumentationHeading } from "@showcase/documentation/outline.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import {
  getShowcaseCategoryPath,
  getShowcaseComponentPath,
  getShowcaseGuidePath,
  showcaseGuides,
  type ShowcaseGuide,
} from "@showcase/routing.js";

/**
 * Result kinds emitted by the documentation search index.
 */
export type DocumentationSearchKind =
  "category" | "component" | "guide" | "property" | "section";

/**
 * One searchable documentation entry derived from existing documentation data.
 */
export interface DocumentationSearchEntry {
  /** Stable unique identifier for the search entry. */
  readonly id: string;
  /** Entry classification used for ranking and display metadata. */
  readonly kind: DocumentationSearchKind;
  /** Primary result label. */
  readonly title: string;
  /** Secondary result description or excerpt. */
  readonly description: string;
  /** Group heading used to organize results by documentation category. */
  readonly groupLabel: string;
  /** Internal documentation path and optional fragment. */
  readonly href: string;
  /** Additional searchable terms derived from source documentation fields. */
  readonly keywords: readonly string[];
}

/**
 * One category-grouped search result collection.
 */
export interface DocumentationSearchResultGroup {
  /** Stable group identifier derived from the group label. */
  readonly id: string;
  /** Visible category/group heading. */
  readonly label: string;
  /** Matching entries in ranked order. */
  readonly items: readonly DocumentationSearchEntry[];
}

/**
 * Complete result of applying a search query to the documentation index.
 */
export interface DocumentationSearchResults {
  /** Non-empty result groups in canonical group order. */
  readonly groups: readonly DocumentationSearchResultGroup[];
  /** Total number of matching entries before per-group capping. */
  readonly totalMatches: number;
  /** Number of entries presented after per-group capping. */
  readonly shownMatches: number;
  /** Whether the query contains non-whitespace search text. */
  readonly hasQuery: boolean;
}

/**
 * Optional limits applied while grouping documentation search results.
 */
export interface DocumentationSearchOptions {
  /** Maximum entries shown per category group; defaults to 8. */
  readonly maxResultsPerGroup?: number;
}

/**
 * Presentation state and status message for the documentation search palette.
 */
export interface DocumentationSearchStatus {
  /** CommandSearch status value for the current query. */
  readonly status: "empty" | "idle" | "results";
  /** User-facing status or empty-state message. */
  readonly statusMessage: string;
}

/**
 * Normalizes text for case- and diacritic-insensitive token matching.
 *
 * @param value - Raw search or documentation text.
 * @returns Normalized lowercase search text.
 */
function normalizeSearchText(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/gu, "")
    .toLowerCase();
}

/**
 * Joins optional text sources into one normalized-content string.
 *
 * @param parts - Strings or string arrays to concatenate.
 * @returns Space-separated content text.
 */
function joinSearchContent(
  parts: readonly (string | readonly string[] | undefined)[],
): string {
  const values: string[] = [];
  for (const part of parts) {
    if (typeof part === "string") {
      if (part.trim().length > 0) values.push(part);
    } else if (Array.isArray(part)) {
      for (const item of part) {
        if (item.trim().length > 0) values.push(item);
      }
    }
  }
  return values.join(" ");
}

/**
 * Builds a short excerpt for readable search result descriptions.
 *
 * @param text - Content text to shorten.
 * @param fallback - Description used when content is empty.
 * @returns Excerpt of at most 160 characters.
 */
function createExcerpt(text: string, fallback: string): string {
  const normalized = text.replace(/\s+/gu, " ").trim();
  if (normalized.length === 0) return fallback;
  return normalized.length <= 160
    ? normalized
    : `${normalized.slice(0, 157).trimEnd()}...`;
}

/**
 * Builds section entries for one component from its documentation and reference.
 *
 * @param doc - Component documentation entry.
 * @param reference - Generated public property reference for the component.
 * @param categoryLabel - Parent documentation category label.
 * @param componentPath - Canonical component documentation path.
 * @returns Section search entries in template order.
 */
function createSectionEntries(
  doc: ComponentDocumentation,
  reference: ComponentReference | undefined,
  categoryLabel: string,
  componentPath: string,
): readonly DocumentationSearchEntry[] {
  const properties = reference?.properties ?? [];
  const callbackText = joinSearchContent(
    properties
      .filter((property) => property.callback)
      .map(
        (property) =>
          `${property.name} ${property.type} ${property.description}`,
      ),
  );
  const propertyText = joinSearchContent(
    properties
      .filter((property) => !property.callback)
      .map(
        (property) =>
          `${property.name} ${property.type} ${property.description}`,
      ),
  );
  const sectionDefinitions = [
    {
      title: documentationSectionTitles.overview,
      content: joinSearchContent([
        doc.summary,
        doc.purpose,
        doc.usage,
        doc.avoid,
      ]),
    },
    {
      title: documentationSectionTitles.purpose,
      content: doc.purpose,
    },
    {
      title: documentationSectionTitles.whenToUse,
      content: joinSearchContent(doc.usage),
    },
    {
      title: documentationSectionTitles.whenNotToUse,
      content: joinSearchContent(doc.avoid),
    },
    {
      title: documentationSectionTitles.import,
      content: doc.importExample,
    },
    {
      title: documentationSectionTitles.examples,
      content: joinSearchContent(
        doc.examples.flatMap((example) => [
          example.title,
          example.description,
          example.code,
        ]),
      ),
    },
    {
      title: documentationSectionTitles.variantsSizesAndStates,
      content: joinSearchContent([doc.variants, doc.sizes, doc.states]),
    },
    {
      title: documentationSectionTitles.playground,
      content:
        doc.playground?.description ??
        "This component exposes no interactive playground properties.",
    },
    {
      title: documentationSectionTitles.api,
      content: joinSearchContent([
        reference?.propsType ?? `${doc.componentName}Props`,
        doc.propsTypes,
        reference?.foreignAttributes ?? undefined,
        propertyText,
        callbackText,
      ]),
    },
    {
      title: documentationSectionTitles.properties,
      content: propertyText,
    },
    {
      title: documentationSectionTitles.callbacks,
      content: callbackText,
    },
    {
      title: documentationSectionTitles.exportedTypes,
      content: joinSearchContent([
        reference?.propsType ?? `${doc.componentName}Props`,
        doc.propsTypes,
        reference?.foreignAttributes ?? undefined,
      ]),
    },
    {
      title: documentationSectionTitles.technicalContracts,
      content: joinSearchContent([
        doc.keyboard,
        doc.accessibility,
        doc.responsive,
        doc.theme,
        doc.motion,
        doc.composition,
        doc.recommended,
        doc.discouraged,
        doc.mistakes,
      ]),
    },
    {
      title: documentationSectionTitles.keyboardInteraction,
      content: joinSearchContent(doc.keyboard),
    },
    {
      title: documentationSectionTitles.accessibilityConsiderations,
      content: joinSearchContent(doc.accessibility),
    },
    {
      title: documentationSectionTitles.responsiveBehavior,
      content: doc.responsive,
    },
    {
      title: documentationSectionTitles.themeCompatibility,
      content: doc.theme,
    },
    {
      title: documentationSectionTitles.motionBehavior,
      content: doc.motion,
    },
    {
      title: documentationSectionTitles.compositionPatterns,
      content: joinSearchContent([
        doc.composition,
        doc.recommended,
        doc.discouraged,
      ]),
    },
    {
      title: documentationSectionTitles.implementationMistakes,
      content: joinSearchContent(doc.mistakes),
    },
  ];

  return sectionDefinitions.map((section) => {
    const anchor = slugifyDocumentationHeading(section.title);
    return {
      description: createExcerpt(
        section.content,
        `${section.title} section of ${doc.componentName} documentation.`,
      ),
      groupLabel: categoryLabel,
      href: `${componentPath}#${anchor}`,
      id: `section-${doc.slug}-${anchor}`,
      keywords: [
        doc.componentName,
        doc.slug,
        doc.category,
        categoryLabel,
        section.title,
        section.content,
      ],
      kind: "section" as const,
      title: `${doc.componentName} — ${section.title}`,
    };
  });
}

/**
 * Builds the complete documentation search index from existing documentation
 * sources, shared section titles, categories, guides, and public property
 * contracts.
 *
 * @param documentations - Component documentation entries.
 * @param reference - Generated component property reference keyed by component.
 * @param categories - Canonical documentation categories.
 * @param guides - Standalone documentation guide metadata.
 * @returns Searchable documentation entries in canonical group order.
 */
export function buildDocumentationSearchIndex(
  documentations: readonly ComponentDocumentation[],
  reference: Readonly<Record<string, ComponentReference>>,
  categories: readonly ShowcaseCategory[],
  guides: readonly ShowcaseGuide[],
): readonly DocumentationSearchEntry[] {
  const categoryLabels = new Map(
    categories.map((category) => [category.id, category.label]),
  );
  const entries: DocumentationSearchEntry[] = [];

  for (const doc of documentations) {
    const categoryLabel = categoryLabels.get(doc.category) ?? doc.category;
    const componentPath = getShowcaseComponentPath(doc);
    const componentReferenceEntry = reference[doc.componentName];
    const properties = componentReferenceEntry?.properties ?? [];

    entries.push({
      description: doc.summary,
      groupLabel: categoryLabel,
      href: componentPath,
      id: `component-${doc.slug}`,
      keywords: [
        doc.componentName,
        doc.slug,
        doc.category,
        categoryLabel,
        doc.summary,
        doc.purpose,
        doc.usage.join(" "),
        doc.avoid.join(" "),
        doc.variants.join(" "),
        doc.sizes.join(" "),
        doc.states.join(" "),
        doc.composition,
        doc.propsTypes.join(" "),
      ],
      kind: "component",
      title: doc.componentName,
    });

    entries.push(
      ...createSectionEntries(
        doc,
        componentReferenceEntry,
        categoryLabel,
        componentPath,
      ),
    );

    for (const property of properties) {
      const anchor = slugifyDocumentationHeading(
        property.callback
          ? documentationSectionTitles.callbacks
          : documentationSectionTitles.properties,
      );
      entries.push({
        description: `${property.type} — ${property.description}`,
        groupLabel: categoryLabel,
        href: `${componentPath}#${anchor}`,
        id: `property-${doc.slug}-${property.name}`,
        keywords: [
          doc.componentName,
          doc.slug,
          doc.category,
          categoryLabel,
          property.name,
          property.type,
          property.description,
          componentReferenceEntry?.propsType ?? `${doc.componentName}Props`,
          doc.propsTypes.join(" "),
        ],
        kind: "property",
        title: `${doc.componentName}.${property.name}`,
      });
    }
  }

  for (const guide of guides) {
    entries.push({
      description: guide.description,
      groupLabel: "Guides",
      href: getShowcaseGuidePath(guide.id),
      id: `guide-${guide.id}`,
      keywords: [guide.id, guide.label, guide.description, "guide"],
      kind: "guide",
      title: guide.label,
    });
  }

  for (const category of categories) {
    entries.push({
      description: category.description,
      groupLabel: "Categories",
      href: getShowcaseCategoryPath(category.id),
      id: `category-${category.id}`,
      keywords: [category.id, category.label, category.description],
      kind: "category",
      title: category.label,
    });
  }

  return entries;
}

/**
 * Ranks and groups documentation search entries for one query.
 *
 * @param entries - Prebuilt documentation search entries.
 * @param query - Raw user search query.
 * @param options - Optional grouping limits.
 * @returns Grouped results, match totals, and query presence.
 */
export function searchDocumentationIndex(
  entries: readonly DocumentationSearchEntry[],
  query: string,
  options: DocumentationSearchOptions = {},
): DocumentationSearchResults {
  const normalizedQuery = normalizeSearchText(query).trim();
  if (normalizedQuery.length === 0) {
    return { groups: [], hasQuery: false, shownMatches: 0, totalMatches: 0 };
  }
  const tokens = normalizedQuery.split(/\s+/u).filter(Boolean);
  const kindRank: Readonly<Record<DocumentationSearchKind, number>> = {
    category: 2,
    component: 0,
    guide: 1,
    property: 4,
    section: 3,
  };
  const matches: {
    /** Ranked documentation search entry. */
    readonly entry: DocumentationSearchEntry;
    /** Lower is better ranking score. */
    readonly score: number;
  }[] = [];

  for (const entry of entries) {
    const searchableText = normalizeSearchText(
      [
        entry.title,
        entry.description,
        entry.groupLabel,
        ...entry.keywords,
      ].join(" "),
    );
    if (!tokens.every((token) => searchableText.includes(token))) continue;

    const normalizedTitle = normalizeSearchText(entry.title);
    let score = kindRank[entry.kind];
    if (normalizedTitle === normalizedQuery) {
      score -= 30;
    } else if (normalizedTitle.startsWith(normalizedQuery)) {
      score -= 20;
    } else if (normalizedTitle.includes(normalizedQuery)) {
      score -= 10;
    }
    for (const token of tokens) {
      if (normalizedTitle.includes(token)) score -= 2;
    }
    matches.push({ entry, score });
  }

  matches.sort(
    (left, right) =>
      left.score - right.score ||
      left.entry.title.localeCompare(right.entry.title) ||
      left.entry.id.localeCompare(right.entry.id),
  );

  const groupOrder: string[] = [];
  for (const entry of entries) {
    if (!groupOrder.includes(entry.groupLabel)) {
      groupOrder.push(entry.groupLabel);
    }
  }
  const maxResultsPerGroup = options.maxResultsPerGroup ?? 8;
  const grouped = new Map<string, DocumentationSearchEntry[]>();
  const bestScoreByGroup = new Map<string, number>();
  for (const match of matches) {
    const label = match.entry.groupLabel;
    const group = grouped.get(label) ?? [];
    group.push(match.entry);
    grouped.set(label, group);
    if (!bestScoreByGroup.has(label)) {
      bestScoreByGroup.set(label, match.score);
    }
  }
  const orderedGroups = [...grouped.keys()].sort((left, right) => {
    const scoreDifference =
      (bestScoreByGroup.get(left) ?? 0) - (bestScoreByGroup.get(right) ?? 0);
    if (scoreDifference !== 0) return scoreDifference;
    return groupOrder.indexOf(left) - groupOrder.indexOf(right);
  });

  const groups: DocumentationSearchResultGroup[] = [];
  for (const label of orderedGroups) {
    const items = grouped.get(label);
    if (items === undefined || items.length === 0) continue;
    groups.push({
      id: slugifyDocumentationHeading(label),
      items: items.slice(0, maxResultsPerGroup),
      label,
    });
  }

  return {
    groups,
    hasQuery: true,
    shownMatches: groups.reduce(
      (count, group) => count + group.items.length,
      0,
    ),
    totalMatches: matches.length,
  };
}

/**
 * Derives the palette status and status message for a query and result set.
 *
 * @param query - Raw user search query.
 * @param results - Search results produced for that query.
 * @returns CommandSearch status and meaningful user-facing message.
 */
export function getDocumentationSearchStatus(
  query: string,
  results: DocumentationSearchResults,
): DocumentationSearchStatus {
  const trimmedQuery = query.trim();
  if (trimmedQuery.length === 0 || !results.hasQuery) {
    return {
      status: "idle",
      statusMessage:
        "Type to search components, sections, properties, and guides.",
    };
  }
  if (results.totalMatches === 0) {
    return {
      status: "empty",
      statusMessage: `No results for "${trimmedQuery}". Try a component name, category, section, or property.`,
    };
  }
  if (results.shownMatches < results.totalMatches) {
    return {
      status: "results",
      statusMessage: `Showing ${results.shownMatches} of ${results.totalMatches} results. Refine your search.`,
    };
  }
  return {
    status: "results",
    statusMessage:
      results.totalMatches === 1
        ? "1 result"
        : `${results.totalMatches} results`,
  };
}

/**
 * Prebuilt search index derived from the repository documentation sources.
 */
export const documentationSearchIndex = buildDocumentationSearchIndex(
  componentDocumentations,
  componentReference,
  showcaseCategories,
  showcaseGuides,
);
