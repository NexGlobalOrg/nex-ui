import type {
  ComponentDocumentation,
  ShowcaseCategory,
  ShowcaseCategoryId,
} from "@showcase/documentation/documentation-model.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";

/**
 * Stable identifiers for standalone documentation guide pages.
 */
export type ShowcaseGuideId =
  "getting-started" | "installation" | "design-tokens" | "accessibility";

/**
 * Display metadata for one standalone documentation guide page.
 */
export interface ShowcaseGuide {
  /** Stable guide identifier used by the route and page renderer. */
  readonly id: ShowcaseGuideId;
  /** Visible guide title and sidebar label. */
  readonly label: string;
  /** Short sentence describing the guide page. */
  readonly description: string;
}

/**
 * Canonical guide metadata and navigation order.
 */
export const showcaseGuides: readonly ShowcaseGuide[] = [
  {
    id: "getting-started",
    label: "Getting started",
    description:
      "Adopt the package, apply a theme, and render a first control.",
  },
  {
    id: "installation",
    label: "Installation",
    description: "Install the package, peer dependencies, and stylesheet.",
  },
  {
    id: "design-tokens",
    label: "Design tokens",
    description: "Apply semantic tokens, density, and customization.",
  },
  {
    id: "accessibility",
    label: "Accessibility",
    description: "Use accessible primitives with labels and keyboard support.",
  },
];

/**
 * Canonical routes supported by the route-based component documentation.
 *
 * @remarks
 * Routes are resolved from pathname only; query parameters and hash fragments
 * do not alter the selected documentation page.
 */
export type ShowcaseRoute =
  | {
      /** Documentation overview route. */
      readonly kind: "home";
    }
  | {
      /** Category overview route for one canonical category. */
      readonly kind: "category";
      /** Canonical category identifier selected by the route. */
      readonly categoryId: ShowcaseCategoryId;
    }
  | {
      /** Component documentation page route. */
      readonly kind: "component";
      /** Canonical category containing the component. */
      readonly categoryId: ShowcaseCategoryId;
      /** Stable component documentation slug. */
      readonly slug: string;
    }
  | {
      /** Standalone guide documentation page route. */
      readonly kind: "guide";
      /** Canonical guide identifier selected by the route. */
      readonly guideId: ShowcaseGuideId;
    }
  | {
      /** Unmatched documentation route rendered with home recovery. */
      readonly kind: "not-found";
    };

/**
 * Resolved route data available to the showcase page renderer.
 */
export interface ResolvedShowcaseRoute {
  /** Parsed route kind and identifiers. */
  readonly route: ShowcaseRoute;
  /** Category metadata when the route identifies a category or component. */
  readonly category: ShowcaseCategory | undefined;
  /** Component documentation when the route identifies a component page. */
  readonly doc: ComponentDocumentation | undefined;
  /** Guide metadata when the route identifies a guide page. */
  readonly guide: ShowcaseGuide | undefined;
}

/**
 * Fallback base path used when Vite provides no base URL.
 *
 * @remarks
 * Local development and unit tests serve the showcase from the domain root.
 */
const defaultShowcaseBasePath = "/";

/**
 * Normalizes a Vite base URL to a leading-slash base without a trailing slash.
 *
 * @param baseUrl - Configured Vite base URL such as `/nex-ui/` or `/`.
 * @returns Normalized base path without a trailing slash, or an empty string.
 */
export function normalizeShowcaseBasePath(baseUrl: string): string {
  const trimmed = baseUrl.trim();
  if (trimmed === "" || trimmed === "/") {
    return "";
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.replace(/\/+$/u, "");
}

/**
 * Reads the normalized base path configured for the current showcase build.
 *
 * @returns Base path without trailing slash, or an empty string for root hosting.
 */
export function getShowcaseBasePath(): string {
  const configuredBaseUrl: string =
    import.meta.env.BASE_URL ?? defaultShowcaseBasePath;
  return normalizeShowcaseBasePath(configuredBaseUrl);
}

/**
 * Removes the configured showcase base prefix from a browser pathname.
 *
 * @param pathname - Browser pathname or route-like path.
 * @param basePath - Normalized base path returned by `normalizeShowcaseBasePath`.
 * @returns Path without the base prefix; unmatched paths are unchanged.
 */
export function stripShowcaseBasePath(
  pathname: string,
  basePath: string,
): string {
  if (basePath === "") {
    return pathname;
  }
  if (pathname === basePath) {
    return "/";
  }
  if (pathname.startsWith(`${basePath}/`)) {
    return pathname.slice(basePath.length);
  }
  return pathname;
}

/**
 * Prefixes a canonical route path with the configured base path.
 *
 * @param routePath - Canonical root-relative route path such as `/components`.
 * @param basePath - Normalized base path returned by `normalizeShowcaseBasePath`.
 * @returns Browser-ready href including the base path.
 */
export function buildShowcaseHref(routePath: string, basePath: string): string {
  const normalizedPath = routePath.startsWith("/")
    ? routePath
    : `/${routePath}`;
  if (basePath === "") {
    return normalizedPath;
  }
  if (normalizedPath === "/") {
    return `${basePath}/`;
  }
  return `${basePath}${normalizedPath}`;
}

/**
 * Resolves a public showcase asset path such as a logo or favicon.
 *
 * @param assetPath - Public asset path relative to the showcase public root.
 * @param basePath - Normalized base path returned by `normalizeShowcaseBasePath`.
 * @returns Browser-ready asset URL including the configured base path.
 */
export function getShowcaseAssetPath(
  assetPath: string,
  basePath: string = getShowcaseBasePath(),
): string {
  const normalizedAssetPath = assetPath.replace(/^\/+/u, "");
  return buildShowcaseHref(`/${normalizedAssetPath}`, basePath);
}

/**
 * Builds the canonical documentation overview path for one base.
 *
 * @param basePath - Normalized base path returned by `normalizeShowcaseBasePath`.
 * @returns Browser-ready home href including the base path.
 */
export function getShowcaseHomePath(
  basePath: string = getShowcaseBasePath(),
): string {
  return buildShowcaseHref("/", basePath);
}

/**
 * Canonical path for the documentation overview.
 */
export const showcaseHomePath = getShowcaseHomePath();

/**
 * Builds the canonical path for a category overview page.
 *
 * @param categoryId - Canonical category identifier.
 * @param basePath - Normalized base path used to prefix the route.
 * @returns Browser-ready category route path.
 */
export function getShowcaseCategoryPath(
  categoryId: ShowcaseCategoryId,
  basePath: string = getShowcaseBasePath(),
): string {
  return buildShowcaseHref(`/components/${categoryId}`, basePath);
}

/**
 * Builds the canonical path for one component documentation page.
 *
 * @param doc - Component documentation entry with category and slug.
 * @param basePath - Normalized base path used to prefix the route.
 * @returns Browser-ready component route path.
 */
export function getShowcaseComponentPath(
  doc: Pick<ComponentDocumentation, "category" | "slug">,
  basePath: string = getShowcaseBasePath(),
): string {
  return buildShowcaseHref(`/components/${doc.category}/${doc.slug}`, basePath);
}

/**
 * Builds the canonical path for one standalone guide page.
 *
 * @param guideId - Canonical guide identifier.
 * @param basePath - Normalized base path used to prefix the route.
 * @returns Browser-ready guide route path.
 */
export function getShowcaseGuidePath(
  guideId: ShowcaseGuideId,
  basePath: string = getShowcaseBasePath(),
): string {
  return buildShowcaseHref(`/docs/${guideId}`, basePath);
}

/**
 * Checks whether a path segment names a standalone guide page.
 *
 * @param value - Candidate path segment.
 * @returns Whether the segment matches a canonical guide identifier.
 */
export function isShowcaseGuideId(value: string): value is ShowcaseGuideId {
  return showcaseGuides.some((guide) => guide.id === value);
}

/**
 * Looks up guide metadata by canonical identifier.
 *
 * @param guideId - Canonical guide identifier.
 * @returns Matching guide metadata when known.
 */
export function getShowcaseGuide(
  guideId: ShowcaseGuideId,
): ShowcaseGuide | undefined {
  return showcaseGuides.find((guide) => guide.id === guideId);
}

/**
 * Splits a pathname into decoded non-empty segments.
 *
 * @param pathname - Raw path or path-like location string.
 * @param basePath - Normalized base path stripped before splitting.
 * @returns Decoded segments, or null when percent encoding is malformed.
 */
function parsePathSegments(
  pathname: string,
  basePath: string = getShowcaseBasePath(),
): string[] | null {
  const withoutBase = stripShowcaseBasePath(pathname, basePath);
  const withoutQueryOrHash = withoutBase.split(/[?#]/, 1)[0] ?? "/";
  try {
    const decoded = decodeURIComponent(withoutQueryOrHash);
    return decoded.split("/").filter((segment) => segment.length > 0);
  } catch {
    return null;
  }
}

/**
 * Resolves a component route from a slug, optionally constrained by category.
 *
 * @param slug - Component slug segment from the URL.
 * @param categoryId - Category segment when present.
 * @returns A component route or null when no unique doc matches.
 */
function resolveComponentRoute(
  slug: string,
  categoryId?: string,
): ShowcaseRoute | null {
  const matchingDocs = componentDocumentations.filter((doc) => {
    const isSlugMatch = doc.slug === slug;
    const isCategoryMatch =
      categoryId === undefined || doc.category === categoryId;
    return isSlugMatch && isCategoryMatch;
  });
  const doc = matchingDocs[0];
  if (doc === undefined) {
    return null;
  }
  return {
    kind: "component",
    categoryId: doc.category,
    slug: doc.slug,
  };
}

/**
 * Resolves a guide route from its path segments.
 *
 * @param segments - Decoded path segments beginning with the docs root.
 * @returns A guide route, or null when the path is not a known guide.
 */
function parseGuideRoute(segments: readonly string[]): ShowcaseRoute | null {
  if (segments.length !== 2) {
    return null;
  }
  const guideSegment = segments[1];
  if (guideSegment === undefined || !isShowcaseGuideId(guideSegment)) {
    return null;
  }
  return { kind: "guide", guideId: guideSegment };
}

/**
 * Parses a pathname into the matching showcase route.
 *
 * @param pathname - Browser pathname or route-like path to resolve.
 * @param basePath - Normalized base path stripped before route parsing.
 * @returns Home, category, component, guide or not-found route.
 */
export function parseShowcasePath(
  pathname: string,
  basePath: string = getShowcaseBasePath(),
): ShowcaseRoute {
  const segments = parsePathSegments(pathname, basePath);
  if (segments === null) {
    return { kind: "not-found" };
  }
  if (segments.length === 0) {
    return { kind: "home" };
  }
  const rootSegment = segments[0];
  if (rootSegment === undefined) {
    return { kind: "home" };
  }
  if (rootSegment === "docs") {
    return parseGuideRoute(segments) ?? { kind: "not-found" };
  }
  const isComponentRoot = rootSegment === "components";
  if (!isComponentRoot) {
    return { kind: "not-found" };
  }
  const categorySegment = segments[1];
  if (categorySegment === undefined) {
    return { kind: "home" };
  }
  const slugSegment = segments[2];
  if (slugSegment === undefined) {
    if (segments.length === 2) {
      const category = showcaseCategories.find(
        (candidate) => candidate.id === categorySegment,
      );
      if (category !== undefined) {
        return { kind: "category", categoryId: category.id };
      }
      return resolveComponentRoute(categorySegment) ?? { kind: "not-found" };
    }
    return { kind: "not-found" };
  }
  if (segments.length === 3) {
    return (
      resolveComponentRoute(slugSegment, categorySegment) ?? {
        kind: "not-found",
      }
    );
  }
  return { kind: "not-found" };
}

/**
 * Resolves a route and the category/document/guide metadata it references.
 *
 * @param pathname - Browser pathname to resolve.
 * @param basePath - Normalized base path stripped before route parsing.
 * @returns Route plus matching category, documentation or guide when available.
 */
export function resolveShowcasePath(
  pathname: string,
  basePath: string = getShowcaseBasePath(),
): ResolvedShowcaseRoute {
  const route = parseShowcasePath(pathname, basePath);
  if (route.kind === "category") {
    const category = showcaseCategories.find(
      (candidate) => candidate.id === route.categoryId,
    );
    return { route, category, doc: undefined, guide: undefined };
  }
  if (route.kind === "component") {
    const category = showcaseCategories.find(
      (candidate) => candidate.id === route.categoryId,
    );
    const doc = componentDocumentations.find(
      (candidate) =>
        candidate.category === route.categoryId &&
        candidate.slug === route.slug,
    );
    return { route, category, doc, guide: undefined };
  }
  if (route.kind === "guide") {
    const guide = getShowcaseGuide(route.guideId);
    return { route, category: undefined, doc: undefined, guide };
  }
  return { route, category: undefined, doc: undefined, guide: undefined };
}
