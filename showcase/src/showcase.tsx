import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";

import {
  Button,
  Icon,
  IconButton,
  ThemeProvider,
  ThemeSwitcher,
  useTheme,
  type ResolvedTheme,
} from "@/index.js";
import { ComponentDocView } from "@showcase/documentation/component-doc-view.js";
import { CompositionGuide } from "@showcase/documentation/composition-guide.js";
import type {
  ComponentDocumentation,
  ShowcaseCategory,
  ShowcaseCategoryId,
} from "@showcase/documentation/documentation-model.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import {
  GettingStartedGuide,
  ShowcaseGuidePage,
} from "@showcase/documentation/guide-pages.js";
import { DocumentationSearch } from "@showcase/documentation/documentation-search.js";
import { OnThisPage } from "@showcase/documentation/on-this-page.js";
import {
  collectDocumentationOutline,
  findActiveDocumentationHeading,
  readDocumentationStickyOffset,
  type DocumentationHeading,
} from "@showcase/documentation/outline.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import {
  getShowcaseAssetPath,
  getShowcaseCategoryPath,
  getShowcaseComponentPath,
  getShowcaseGuidePath,
  resolveShowcasePath,
  showcaseHomePath,
  type ResolvedShowcaseRoute,
  type ShowcaseGuideId,
} from "@showcase/routing.js";

const themeLabels = {
  dark: "Dark",
  light: "Light",
  system: "System",
};

/**
 * Builds the initial expansion state with every category expanded.
 *
 * @returns Expansion flags keyed by canonical category identifier.
 */
function getInitialExpandedCategories(): Record<ShowcaseCategoryId, boolean> {
  const expanded: Record<ShowcaseCategoryId, boolean> = {
    "getting-started": true,
    foundations: true,
    actions: true,
    inputs: true,
    "data-display": true,
    layout: true,
    feedback: true,
    overlays: true,
    motion: true,
    "composition-patterns": true,
  };
  return expanded;
}

/**
 * Renders the route-based Nex UI component documentation gallery.
 *
 * @returns The theme-aware documentation shell and selected page.
 */
export function Showcase() {
  return (
    <ThemeProvider defaultMode="system">
      <ShowcaseContents />
    </ThemeProvider>
  );
}

/**
 * Checks whether a link click should use client-side showcase navigation.
 *
 * @param event - Mouse event from an internal documentation link.
 * @returns Whether the event is an unmodified primary-button activation.
 */
function isClientNavigationClick(
  event: MouseEvent<HTMLAnchorElement>,
): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

/**
 * Intercepts an internal anchor click and forwards its path to navigation.
 *
 * @param event - Anchor click event.
 * @param href - Root-relative target path.
 * @param onNavigate - History navigation callback.
 * @returns No value; the event is prevented only for same-origin plain clicks.
 */
function handleAnchorNavigation(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  onNavigate: (href: string) => void,
): void {
  if (!isClientNavigationClick(event)) return;
  const currentUrl = new URL(window.location.href);
  const targetUrl = new URL(href, currentUrl);
  if (targetUrl.origin !== currentUrl.origin) return;
  event.preventDefault();
  onNavigate(`${targetUrl.pathname}${targetUrl.search}${targetUrl.hash}`);
}

/**
 * Calculates the browser document title for one resolved route.
 *
 * @param resolved - Current route and resolved category/document/guide.
 * @returns Accessible browser tab title.
 */
function getDocumentTitle(resolved: ResolvedShowcaseRoute): string {
  if (resolved.route.kind === "component" && resolved.doc !== undefined) {
    return `${resolved.doc.componentName} — Nex UI`;
  }
  if (resolved.route.kind === "category" && resolved.category !== undefined) {
    return `${resolved.category.label} — Nex UI`;
  }
  if (resolved.route.kind === "guide" && resolved.guide !== undefined) {
    return `${resolved.guide.label} — Nex UI`;
  }
  if (resolved.route.kind === "not-found") {
    return "Page not found — Nex UI";
  }
  return "Nex UI — Component system";
}

/**
 * Renders one internal navigation link with History API interception.
 *
 * @param props - Target path, label content, active state, and link classes.
 * @returns A real anchor with client-side navigation on plain clicks.
 */
function ShowcaseNavLink({
  children,
  className,
  href,
  isActive,
  onNavigate,
}: {
  /** Link content. */
  readonly children: ReactNode;
  /** Optional class names for link layout. */
  readonly className: string;
  /** Root-relative target path. */
  readonly href: string;
  /** Whether the link represents the current documentation route. */
  readonly isActive: boolean;
  /** History push state callback shared by links. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  return (
    <a
      aria-current={isActive ? "page" : undefined}
      className={className}
      href={href}
      onClick={(event) => {
        handleAnchorNavigation(event, href, onNavigate);
      }}
    >
      {children}
    </a>
  );
}

/**
 * Renders the sidebar brand link with client-side navigation.
 *
 * @param props - Client-side navigation callback.
 * @returns The brand anchor linking to the documentation overview.
 */
function ShowcaseBrand({
  onNavigate,
  resolvedTheme,
}: {
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
  /** Resolved theme used to select the matching brand asset. */
  readonly resolvedTheme: ResolvedTheme;
}): ReactNode {
  return (
    <a
      className="showcaseSidebarBrand"
      href={showcaseHomePath}
      onClick={(event) => {
        handleAnchorNavigation(event, showcaseHomePath, onNavigate);
      }}
    >
      <img
        alt="Nex UI"
        className="showcaseSidebarBrandLogo"
        height={42}
        src={getShowcaseAssetPath(`branding/nex-ui-logo-${resolvedTheme}.svg`)}
        width={104}
      />
      <small>Component system</small>
    </a>
  );
}

/**
 * Props shared by desktop sidebar and mobile drawer navigation.
 */
interface ShowcaseNavigationProps {
  /** Current resolved route. */
  readonly resolved: ResolvedShowcaseRoute;
  /** Resolved theme used to select the matching brand assets. */
  readonly resolvedTheme: ResolvedTheme;
  /** Expansion flags keyed by category identifier. */
  readonly expandedCategories: Readonly<Record<ShowcaseCategoryId, boolean>>;
  /** Toggles one collapsible category group. */
  readonly onToggleCategory: (categoryId: ShowcaseCategoryId) => void;
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
  /** Prefix keeping navigation element identifiers unique per surface. */
  readonly idPrefix: string;
}

/**
 * Renders one collapsible category group with its category overview link.
 *
 * @param props - Category metadata, group state, and navigation callbacks.
 * @returns A collapsible category group with toggle button and links.
 */
function ShowcaseCategoryGroup({
  category,
  docs,
  expanded,
  headingLevel,
  idPrefix,
  isActive,
  activeComponentSlug,
  onNavigate,
  onToggle,
}: {
  /** Category metadata rendered as the group label. */
  readonly category: ShowcaseCategory;
  /** Component documentation entries in the category. */
  readonly docs: readonly ComponentDocumentation[];
  /** Whether the group's links are currently expanded. */
  readonly expanded: boolean;
  /** Heading level used for the group toggle heading. */
  readonly headingLevel: "h2" | "h3";
  /** Prefix keeping navigation element identifiers unique per surface. */
  readonly idPrefix: string;
  /** Whether the current route belongs to this category. */
  readonly isActive: boolean;
  /** Active component slug when a component page in the group is selected. */
  readonly activeComponentSlug: string | undefined;
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
  /** Toggles this category group. */
  readonly onToggle: () => void;
}): ReactNode {
  const headingId = `${idPrefix}-category-${category.id}`;
  const contentId = `${idPrefix}-content-${category.id}`;
  const toggleClassName = isActive
    ? "showcaseNavToggle showcaseNavToggleActive"
    : "showcaseNavToggle";
  const Heading = headingLevel;
  return (
    <section aria-labelledby={headingId} className="showcaseNavGroup">
      <Heading className="showcaseNavCategory" id={headingId}>
        <Button
          aria-controls={contentId}
          aria-expanded={expanded}
          className={toggleClassName}
          contentLayout="custom"
          onClick={onToggle}
          size="sm"
          variant="ghost"
        >
          <span>{category.label}</span>
          <Icon
            className="showcaseNavToggleIcon"
            name="chevron-down"
            size={14}
          />
        </Button>
      </Heading>
      {expanded ? (
        <ul className="showcaseNavSublist" id={contentId}>
          {docs.map((doc) => {
            const isComponentActive = activeComponentSlug === doc.slug;
            return (
              <li key={doc.componentName}>
                <ShowcaseNavLink
                  className={
                    isComponentActive
                      ? "showcaseNavLink showcaseNavLinkActive"
                      : "showcaseNavLink"
                  }
                  href={getShowcaseComponentPath(doc)}
                  isActive={isComponentActive}
                  onNavigate={onNavigate}
                >
                  {doc.componentName}
                </ShowcaseNavLink>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}

/**
 * Renders the grouped documentation navigation structure.
 *
 * @param props - Route state, expansion state, and navigation callbacks.
 * @returns Sections, collapsible category groups, and guide links.
 */
function ShowcaseNavigation({
  expandedCategories,
  idPrefix,
  onNavigate,
  onToggleCategory,
  resolved,
}: ShowcaseNavigationProps): ReactNode {
  const { route } = resolved;
  const componentCategories = showcaseCategories.filter(
    (category) =>
      category.id !== "getting-started" &&
      category.id !== "foundations" &&
      category.id !== "composition-patterns",
  );
  const foundationsCategory = showcaseCategories.find(
    (category) => category.id === "foundations",
  );
  const compositionCategory = showcaseCategories.find(
    (category) => category.id === "composition-patterns",
  );

  /**
   * Checks whether a guide route is currently active.
   *
   * @param guideId - Canonical guide identifier.
   * @returns Whether the guide page is selected.
   */
  function isGuideActive(guideId: ShowcaseGuideId): boolean {
    return route.kind === "guide" && route.guideId === guideId;
  }

  /**
   * Checks whether a category route or component within it is active.
   *
   * @param categoryId - Canonical category identifier.
   * @returns Whether a route in the category is selected.
   */
  function isCategoryActive(categoryId: ShowcaseCategoryId): boolean {
    return (
      (route.kind === "category" && route.categoryId === categoryId) ||
      (route.kind === "component" && route.categoryId === categoryId)
    );
  }

  return (
    <nav
      aria-label={
        idPrefix === "mobile"
          ? "Mobile documentation navigation"
          : "Documentation navigation"
      }
      className="showcaseNavigation"
    >
      <ShowcaseNavLink
        className={
          route.kind === "home"
            ? "showcaseNavTopLink showcaseNavLinkActive"
            : "showcaseNavTopLink"
        }
        href={showcaseHomePath}
        isActive={route.kind === "home"}
        onNavigate={onNavigate}
      >
        Overview
      </ShowcaseNavLink>
      <section
        aria-labelledby={`${idPrefix}-section-getting-started`}
        className="showcaseNavSection"
      >
        <h2
          className="showcaseNavSectionLabel"
          id={`${idPrefix}-section-getting-started`}
        >
          Getting started
        </h2>
        <ul className="showcaseNavList">
          <li>
            <ShowcaseNavLink
              className={
                isGuideActive("getting-started")
                  ? "showcaseNavLink showcaseNavLinkActive"
                  : "showcaseNavLink"
              }
              href={getShowcaseGuidePath("getting-started")}
              isActive={isGuideActive("getting-started")}
              onNavigate={onNavigate}
            >
              Getting started
            </ShowcaseNavLink>
          </li>
          <li>
            <ShowcaseNavLink
              className={
                isGuideActive("installation")
                  ? "showcaseNavLink showcaseNavLinkActive"
                  : "showcaseNavLink"
              }
              href={getShowcaseGuidePath("installation")}
              isActive={isGuideActive("installation")}
              onNavigate={onNavigate}
            >
              Installation
            </ShowcaseNavLink>
          </li>
        </ul>
      </section>

      {foundationsCategory !== undefined ? (
        <ShowcaseCategoryGroup
          activeComponentSlug={
            route.kind === "component" &&
            route.categoryId === foundationsCategory.id
              ? route.slug
              : undefined
          }
          category={foundationsCategory}
          docs={componentDocumentations.filter(
            (doc) => doc.category === foundationsCategory.id,
          )}
          expanded={expandedCategories[foundationsCategory.id]}
          headingLevel="h2"
          idPrefix={idPrefix}
          isActive={isCategoryActive(foundationsCategory.id)}
          onNavigate={onNavigate}
          onToggle={() => {
            onToggleCategory(foundationsCategory.id);
          }}
        />
      ) : null}

      <ShowcaseNavLink
        className={
          isGuideActive("design-tokens")
            ? "showcaseNavTopLink showcaseNavLinkActive"
            : "showcaseNavTopLink"
        }
        href={getShowcaseGuidePath("design-tokens")}
        isActive={isGuideActive("design-tokens")}
        onNavigate={onNavigate}
      >
        Design tokens
      </ShowcaseNavLink>

      <section
        aria-labelledby={`${idPrefix}-section-components`}
        className="showcaseNavSection"
      >
        <h2
          className="showcaseNavSectionLabel"
          id={`${idPrefix}-section-components`}
        >
          Components
        </h2>
        <div className="showcaseNavGroups">
          {componentCategories.map((category) => {
            const docs = componentDocumentations.filter(
              (doc) => doc.category === category.id,
            );
            const isActive = isCategoryActive(category.id);
            const activeComponentSlug =
              route.kind === "component" && route.categoryId === category.id
                ? route.slug
                : undefined;
            return (
              <ShowcaseCategoryGroup
                activeComponentSlug={activeComponentSlug}
                category={category}
                docs={docs}
                expanded={expandedCategories[category.id]}
                headingLevel="h3"
                idPrefix={idPrefix}
                isActive={isActive}
                key={category.id}
                onNavigate={onNavigate}
                onToggle={() => {
                  onToggleCategory(category.id);
                }}
              />
            );
          })}
          {compositionCategory !== undefined ? (
            <ShowcaseNavLink
              className={
                isCategoryActive(compositionCategory.id)
                  ? "showcaseNavLink showcaseNavLinkActive"
                  : "showcaseNavLink"
              }
              href={getShowcaseCategoryPath(compositionCategory.id)}
              isActive={isCategoryActive(compositionCategory.id)}
              onNavigate={onNavigate}
            >
              Composition patterns
            </ShowcaseNavLink>
          ) : null}
        </div>
      </section>

      <ShowcaseNavLink
        className={
          isGuideActive("accessibility")
            ? "showcaseNavTopLink showcaseNavLinkActive"
            : "showcaseNavTopLink"
        }
        href={getShowcaseGuidePath("accessibility")}
        isActive={isGuideActive("accessibility")}
        onNavigate={onNavigate}
      >
        Accessibility
      </ShowcaseNavLink>
    </nav>
  );
}

/**
 * Renders the persistent desktop documentation sidebar.
 *
 * @param props - Navigation state and callbacks.
 * @returns A fixed header with an independently scrollable navigation region.
 */
function ShowcaseSidebar(props: ShowcaseNavigationProps): ReactNode {
  return (
    <aside className="showcaseSidebar">
      <div className="showcaseSidebarHeader">
        <ShowcaseBrand
          onNavigate={props.onNavigate}
          resolvedTheme={props.resolvedTheme}
        />
      </div>
      <div className="showcaseSidebarScroll">
        <ShowcaseNavigation {...props} idPrefix="desktop" />
      </div>
    </aside>
  );
}

/**
 * Renders compact breadcrumb text for the active documentation route.
 *
 * @param props - Current route, resolved metadata, and navigation callback.
 * @returns Breadcrumb navigation for the top bar.
 */
function ShowcaseBreadcrumbs({
  resolved,
  onNavigate,
}: {
  /** Current resolved route. */
  readonly resolved: ResolvedShowcaseRoute;
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  const { route, category, doc, guide } = resolved;
  if (route.kind === "home") {
    return (
      <nav aria-label="Breadcrumb" className="showcaseTopbarBreadcrumbs">
        <span>Documentation</span>
      </nav>
    );
  }
  if (route.kind === "not-found") {
    return (
      <nav aria-label="Breadcrumb" className="showcaseTopbarBreadcrumbs">
        <span>Not found</span>
      </nav>
    );
  }
  if (route.kind === "guide") {
    return (
      <nav aria-label="Breadcrumb" className="showcaseTopbarBreadcrumbs">
        <ShowcaseNavLink
          className="showcaseBreadcrumbLink"
          href={showcaseHomePath}
          isActive={false}
          onNavigate={onNavigate}
        >
          Documentation
        </ShowcaseNavLink>
        <span aria-hidden="true">/</span>
        <span>{guide?.label ?? route.guideId}</span>
      </nav>
    );
  }
  return (
    <nav aria-label="Breadcrumb" className="showcaseTopbarBreadcrumbs">
      <ShowcaseNavLink
        className="showcaseBreadcrumbLink"
        href={showcaseHomePath}
        isActive={false}
        onNavigate={onNavigate}
      >
        Documentation
      </ShowcaseNavLink>
      <span aria-hidden="true">/</span>
      {route.kind === "category" || route.kind === "component" ? (
        <ShowcaseNavLink
          className="showcaseBreadcrumbLink"
          href={getShowcaseCategoryPath(route.categoryId)}
          isActive={route.kind === "category"}
          onNavigate={onNavigate}
        >
          {category?.label ?? route.categoryId}
        </ShowcaseNavLink>
      ) : null}
      {route.kind === "component" ? (
        <>
          <span aria-hidden="true">/</span>
          <span>{doc?.componentName ?? route.slug}</span>
        </>
      ) : null}
    </nav>
  );
}

/**
 * Renders the documentation overview with category entry links only.
 *
 * @param props - Categories, documentation lookup, and navigation callback.
 * @returns Overview page with category cards.
 */
function ShowcaseOverview({
  onNavigate,
}: {
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  return (
    <section className="showcasePage">
      <header className="showcasePageHeader">
        <p className="showcasePageEyebrow">Documentation</p>
        <h1>Component system</h1>
        <p className="showcaseDescription">
          Accessible, themeable primitives with explicit public contracts.
          Choose a category or open any component page directly. Each page
          contains only that component&apos;s purpose, usage guidance, live
          examples, interactive property controls, and TypeScript properties.
        </p>
      </header>
      <div className="showcaseCategoryGrid">
        {showcaseCategories.map((category) => {
          const categoryDocs = componentDocumentations.filter(
            (doc) => doc.category === category.id,
          );
          return (
            <CategoryCard
              category={category}
              docs={categoryDocs}
              key={category.id}
              onNavigate={onNavigate}
            />
          );
        })}
      </div>
    </section>
  );
}

/**
 * Renders one category summary card with a link to its index route.
 *
 * @param props - Category metadata, documentation, and navigation callback.
 * @returns A category card containing only navigation information.
 */
function CategoryCard({
  category,
  docs,
  onNavigate,
}: {
  /** Category metadata shown in the card. */
  readonly category: ShowcaseCategory;
  /** Components belonging to the category. */
  readonly docs: readonly ComponentDocumentation[];
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  const countLabel =
    docs.length === 0
      ? "Read the composition guide"
      : `${docs.length} component${docs.length === 1 ? "" : "s"}`;
  return (
    <article className="showcaseCategoryCard">
      <h2>{category.label}</h2>
      <p>{category.description}</p>
      <span className="showcaseCategoryCount">{countLabel}</span>
      <ShowcaseNavLink
        className="showcaseCategoryLink"
        href={getShowcaseCategoryPath(category.id)}
        isActive={false}
        onNavigate={onNavigate}
      >
        Browse {category.label}
      </ShowcaseNavLink>
    </article>
  );
}

/**
 * Renders one category index page or the composition guide route.
 *
 * @param props - Resolved category route, metadata, and navigation callback.
 * @returns Category page with component links or composition guide content.
 */
function ShowcaseCategoryPage({
  category,
  onNavigate,
}: {
  /** Resolved category metadata. */
  readonly category: ShowcaseCategory;
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  if (category.id === "getting-started") {
    return <GettingStartedGuide />;
  }
  const categoryDocs = componentDocumentations.filter(
    (doc) => doc.category === category.id,
  );
  const isCompositionCategory = category.id === "composition-patterns";
  return (
    <section className="showcasePage">
      <header className="showcasePageHeader">
        <p className="showcasePageEyebrow">Category</p>
        <h1>{category.label}</h1>
        <p className="showcaseDescription">{category.description}</p>
      </header>
      {isCompositionCategory ? (
        <CompositionGuide />
      ) : (
        <ul className="showcaseComponentList">
          {categoryDocs.map((doc) => (
            <li key={doc.componentName}>
              <ShowcaseNavLink
                className="showcaseComponentLink"
                href={getShowcaseComponentPath(doc)}
                isActive={false}
                onNavigate={onNavigate}
              >
                <strong>{doc.componentName}</strong>
                <span>{doc.summary}</span>
              </ShowcaseNavLink>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/**
 * Renders the not-found route while preserving navigation recovery.
 *
 * @param props - Navigation callback for returning home.
 * @returns Accessible not-found page with a home link.
 */
function ShowcaseNotFound({
  onNavigate,
}: {
  /** Client-side history navigation callback. */
  readonly onNavigate: (href: string) => void;
}): ReactNode {
  return (
    <section className="showcasePage">
      <header className="showcasePageHeader">
        <p className="showcasePageEyebrow">Not found</p>
        <h1>Page not found</h1>
        <p className="showcaseDescription">
          This documentation route does not exist. Use the navigation or return
          to the component overview to continue browsing.
        </p>
      </header>
      <ShowcaseNavLink
        className="showcaseCategoryLink"
        href={showcaseHomePath}
        isActive={false}
        onNavigate={onNavigate}
      >
        Back to overview
      </ShowcaseNavLink>
    </section>
  );
}

/**
 * Renders the route-based documentation gallery using the active theme logo.
 *
 * @returns The documentation shell and currently selected route content.
 */
function ShowcaseContents() {
  const { resolvedTheme } = useTheme();
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [expandedCategories, setExpandedCategories] = useState(
    getInitialExpandedCategories,
  );
  const [isMobileNavOpen, setMobileNavOpen] = useState(false);
  const [outline, setOutline] = useState<readonly DocumentationHeading[]>([]);
  const [activeHeadingId, setActiveHeadingId] = useState<string | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const mainRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const topbarRef = useRef<HTMLElement>(null);
  const resolved = resolveShowcasePath(pathname);
  const documentTitle = getDocumentTitle(resolved);

  useEffect(() => {
    /**
     * Synchronizes local route state with browser history navigation.
     *
     * @returns No value; updates the rendered pathname.
     */
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
    };
  }, []);

  useEffect(() => {
    document.title = documentTitle;
  }, [documentTitle]);

  useEffect(() => {
    const shell = shellRef.current;
    const topbar = topbarRef.current;
    if (shell === null || topbar === null) return;
    /**
     * Writes the rendered header height into the shared layout variable.
     *
     * @returns No value; keeps sticky offsets aligned with responsive wrapping.
     */
    const syncTopbarHeight = () => {
      const height = topbar.getBoundingClientRect().height;
      if (height > 0) {
        shell.style.setProperty(
          "--nex-documentation-topbar-height",
          `${height}px`,
        );
      }
    };
    syncTopbarHeight();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", syncTopbarHeight);
      return () => {
        window.removeEventListener("resize", syncTopbarHeight);
      };
    }
    const observer = new ResizeObserver(() => {
      syncTopbarHeight();
    });
    observer.observe(topbar);
    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    const root = mainRef.current ?? document;
    const nextOutline = collectDocumentationOutline(root);
    setOutline(nextOutline);
    setActiveHeadingId(nextOutline[0]?.id ?? null);
  }, [pathname]);

  useEffect(() => {
    if (outline.length === 0) {
      setActiveHeadingId(null);
      return;
    }
    const headingElements = new Map<string, HTMLElement>();
    for (const heading of outline) {
      const element = document.getElementById(heading.id);
      if (element !== null) {
        headingElements.set(heading.id, element);
      }
    }

    /**
     * Reads the current URL fragment when it names an outline heading.
     *
     * @returns Matching heading identifier, or null when absent or malformed.
     */
    function readHashHeadingId(): string | null {
      const rawHash = window.location.hash.startsWith("#")
        ? window.location.hash.slice(1)
        : window.location.hash;
      if (rawHash.length === 0) return null;
      let decodedHash: string;
      try {
        decodedHash = decodeURIComponent(rawHash);
      } catch {
        return null;
      }
      return headingElements.has(decodedHash) ? decodedHash : null;
    }

    /**
     * Reveals one outline heading in the viewport without animation.
     *
     * @param headingId - Outline heading identifier to reveal.
     * @returns No value.
     */
    function revealHeading(headingId: string): void {
      const element = headingElements.get(headingId);
      if (
        element !== undefined &&
        typeof element.scrollIntoView === "function"
      ) {
        element.scrollIntoView({ block: "start" });
      }
    }

    /**
     * Measures heading positions and updates the active outline entry.
     *
     * @returns No value; updates active heading state when it changes.
     */
    function updateActiveHeading(): void {
      const measurements = outline.map((heading) => ({
        id: heading.id,
        top:
          headingElements.get(heading.id)?.getBoundingClientRect().top ??
          Number.POSITIVE_INFINITY,
      }));
      const firstHeading =
        outline[0] === undefined
          ? null
          : (headingElements.get(outline[0].id) ?? null);
      const stickyOffset = readDocumentationStickyOffset(firstHeading);
      const nextActiveId = findActiveDocumentationHeading(
        measurements,
        stickyOffset,
      );
      setActiveHeadingId((current) =>
        current === nextActiveId ? current : nextActiveId,
      );
    }

    /**
     * Activates and reveals the heading named by the current URL fragment.
     *
     * @returns No value.
     */
    function handleHashChange(): void {
      const targetId = readHashHeadingId();
      if (targetId === null) return;
      setActiveHeadingId(targetId);
      revealHeading(targetId);
    }

    /**
     * Updates active highlighting in response to viewport scroll or resize.
     *
     * @returns No value.
     */
    function handleScroll(): void {
      updateActiveHeading();
    }

    const initialHashId = readHashHeadingId();
    if (initialHashId !== null) {
      setActiveHeadingId(initialHashId);
      revealHeading(initialHashId);
    } else if (window.scrollY > 0) {
      updateActiveHeading();
    } else {
      setActiveHeadingId(outline[0]?.id ?? null);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll);
    window.addEventListener("hashchange", handleHashChange);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
      window.removeEventListener("hashchange", handleHashChange);
    };
  }, [outline, pathname]);

  useEffect(() => {
    if (!isMobileNavOpen) return;
    closeButtonRef.current?.focus();
  }, [isMobileNavOpen]);

  useEffect(() => {
    if (!isMobileNavOpen) return;
    /**
     * Closes the mobile navigation drawer when Escape is pressed.
     *
     * @param event - Document keyboard event.
     * @returns No value; closes the drawer and restores trigger focus.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileNavOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isMobileNavOpen]);

  /**
   * Updates local route state after History API navigation.
   *
   * @param href - Root-relative destination path.
   * @returns No value; the browser history and route state update.
   */
  function navigate(href: string): void {
    const previousPathname = window.location.pathname;
    window.history.pushState({}, "", href);
    const nextPathname = window.location.pathname;
    setPathname(nextPathname);
    if (nextPathname === previousPathname && window.location.hash.length > 0) {
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  }

  /**
   * Navigates from a navigation link and closes the mobile drawer.
   *
   * @param href - Root-relative destination path.
   * @returns No value.
   */
  function navigateFromNavigation(href: string): void {
    navigate(href);
    setMobileNavOpen(false);
  }

  /**
   * Toggles expansion for one collapsible category group.
   *
   * @param categoryId - Canonical category identifier.
   * @returns No value; expansion state persists across navigation.
   */
  function toggleCategory(categoryId: ShowcaseCategoryId): void {
    setExpandedCategories((current) => ({
      ...current,
      [categoryId]: !current[categoryId],
    }));
  }

  /**
   * Closes the mobile navigation drawer and restores trigger focus.
   *
   * @returns No value.
   */
  function closeMobileNav(): void {
    setMobileNavOpen(false);
    menuButtonRef.current?.focus();
  }

  const navigationProps: ShowcaseNavigationProps = {
    expandedCategories,
    idPrefix: "desktop",
    onNavigate: navigateFromNavigation,
    onToggleCategory: toggleCategory,
    resolved,
    resolvedTheme,
  };

  return (
    <div className="showcaseShell" ref={shellRef}>
      <a className="showcaseSkipLink" href="#showcase-main">
        Skip to component documentation
      </a>
      <ShowcaseSidebar {...navigationProps} />
      <div className="showcaseMainColumn">
        <header className="showcaseTopbar" ref={topbarRef}>
          <div className="showcaseTopbarBrand">
            <IconButton
              className="showcaseMobileMenu"
              icon="menu"
              label="Open navigation menu"
              onClick={() => {
                setMobileNavOpen(true);
              }}
              ref={menuButtonRef}
            />
            <img
              alt="Nex UI"
              className="showcaseBrand"
              height={32}
              src={getShowcaseAssetPath(
                `branding/nex-ui-logo-${resolvedTheme}.svg`,
              )}
              width={79}
            />
            <ShowcaseBreadcrumbs onNavigate={navigate} resolved={resolved} />
          </div>
          <div className="showcaseTopbarActions">
            <DocumentationSearch onNavigate={navigate} />
            <ThemeSwitcher
              className="showcaseThemeSwitcher"
              label="Theme mode"
              labels={themeLabels}
            />
          </div>
        </header>
        <div
          className={
            outline.length > 0
              ? "showcaseContentRow showcaseContentRowWithOutline"
              : "showcaseContentRow"
          }
        >
          <main className="showcaseMain" id="showcase-main" ref={mainRef}>
            {resolved.route.kind === "home" ? (
              <ShowcaseOverview onNavigate={navigate} />
            ) : null}
            {resolved.route.kind === "category" &&
            resolved.category !== undefined ? (
              <ShowcaseCategoryPage
                category={resolved.category}
                onNavigate={navigate}
              />
            ) : null}
            {resolved.route.kind === "guide" ? (
              <ShowcaseGuidePage guideId={resolved.route.guideId} />
            ) : null}
            {resolved.route.kind === "component" &&
            resolved.doc !== undefined ? (
              <ComponentDocView doc={resolved.doc} />
            ) : null}
            {resolved.route.kind === "not-found" ||
            (resolved.route.kind === "component" &&
              resolved.doc === undefined) ||
            (resolved.route.kind === "category" &&
              resolved.category === undefined) ||
            (resolved.route.kind === "guide" &&
              resolved.guide === undefined) ? (
              <ShowcaseNotFound onNavigate={navigate} />
            ) : null}
          </main>
          <OnThisPage activeId={activeHeadingId} headings={outline} />
        </div>
      </div>
      {isMobileNavOpen ? (
        <div className="showcaseDrawerLayer">
          <Button
            aria-label="Close navigation"
            className="showcaseDrawerBackdrop"
            contentLayout="custom"
            onClick={closeMobileNav}
            size="sm"
            variant="ghost"
          />
          <div
            aria-label="Navigation menu"
            aria-modal="true"
            className="showcaseDrawer"
            role="dialog"
          >
            <div className="showcaseDrawerHeader">
              <span className="showcaseDrawerTitle">Nex UI</span>
              <IconButton
                icon="x"
                label="Close navigation menu"
                onClick={closeMobileNav}
                ref={closeButtonRef}
              />
            </div>
            <div className="showcaseSidebarScroll">
              <ShowcaseNavigation {...navigationProps} idPrefix="mobile" />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
