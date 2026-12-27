import type { ReactNode } from "react";

import type { DocumentationHeading } from "@showcase/documentation/outline.js";

/**
 * Props for the contextual documentation heading navigation panel.
 */
export interface OnThisPageProps {
  /** Identifier of the heading currently visible in the viewport. */
  readonly activeId: string | null;
  /** Ordered headings derived from the current documentation article. */
  readonly headings: readonly DocumentationHeading[];
}

/**
 * Renders the contextual "On this page" navigation for the current article.
 *
 * @param props - Derived headings and the active heading identifier.
 * @returns A labelled navigation panel, or null when the article has no headings.
 */
export function OnThisPage({ activeId, headings }: OnThisPageProps): ReactNode {
  if (headings.length === 0) {
    return null;
  }

  return (
    <nav aria-label="On this page" className="showcaseOnThisPage">
      <p className="showcaseOnThisPageTitle">On this page</p>
      <ul className="showcaseOnThisPageList">
        {headings.map((heading) => {
          const isActive = heading.id === activeId;
          return (
            <li key={heading.id}>
              <a
                aria-current={isActive ? "location" : undefined}
                className={
                  isActive
                    ? "showcaseOnThisPageLink showcaseOnThisPageLinkActive"
                    : "showcaseOnThisPageLink"
                }
                data-level={heading.level}
                href={`#${heading.id}`}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
