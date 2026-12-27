import { readFileSync } from "node:fs";

import { describe, expect, it, vi } from "vitest";

import {
  collectDocumentationOutline,
  findActiveDocumentationHeading,
  readDocumentationStickyOffset,
  slugifyDocumentationHeading,
} from "@showcase/documentation/outline.js";

/**
 * Reads one repository source file relative to the test working directory.
 *
 * @param filePath - Repository-relative file path.
 * @returns Complete file text.
 */
function readSource(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

/**
 * Collapses stylesheet whitespace for stable source assertions.
 *
 * @param css - Stylesheet source.
 * @returns Single-line normalized source.
 */
function normalize(css: string): string {
  return css.replace(/\s+/g, " ").trim();
}

describe("documentation outline helpers", () => {
  it("builds deterministic URL-safe slugs with fallbacks", () => {
    expect(slugifyDocumentationHeading("API")).toBe("api");
    expect(slugifyDocumentationHeading("Variants, sizes, and states")).toBe(
      "variants-sizes-and-states",
    );
    expect(slugifyDocumentationHeading("Café & Crème")).toBe("cafe-creme");
    expect(slugifyDocumentationHeading("!!!")).toBe("section");
  });

  it("derives h2/h3 outline entries, unique IDs, and preserves existing IDs", () => {
    document.body.innerHTML = `
      <div class="showcaseDoc">
        <h2>Overview</h2>
        <h3>Purpose</h3>
        <h3>   </h3>
        <h2 id="custom-api">API</h2>
        <h3>Purpose</h3>
      </div>
      <h2>Outside article</h2>
    `;

    const outline = collectDocumentationOutline(document);

    expect(outline).toEqual([
      { id: "overview", level: 2, text: "Overview" },
      { id: "purpose", level: 3, text: "Purpose" },
      { id: "custom-api", level: 2, text: "API" },
      { id: "purpose-2", level: 3, text: "Purpose" },
    ]);
    expect(document.querySelector(".showcaseDoc h2")?.id).toBe("overview");
    expect(document.getElementById("purpose-2")).toHaveTextContent("Purpose");
    const articleHeadings = [...document.querySelectorAll(".showcaseDoc h3")];
    expect(articleHeadings[0]?.id).toBe("purpose");
    expect(articleHeadings[1]?.id).toBe("");
    expect(articleHeadings[2]?.id).toBe("purpose-2");
    const outsideHeading = [...document.querySelectorAll("h2")].at(-1);
    expect(outsideHeading?.id).toBe("");
  });

  it("avoids IDs already used by other elements", () => {
    document.body.innerHTML = `
      <span id="overview"></span>
      <div class="showcaseDoc">
        <h2>Overview</h2>
      </div>
    `;

    const outline = collectDocumentationOutline(document);

    expect(outline).toEqual([{ id: "overview-2", level: 2, text: "Overview" }]);
  });

  it("selects the active heading from viewport measurements", () => {
    expect(findActiveDocumentationHeading([])).toBeNull();
    expect(
      findActiveDocumentationHeading([
        { id: "overview", top: 200 },
        { id: "purpose", top: 400 },
      ]),
    ).toBe("overview");
    expect(
      findActiveDocumentationHeading([
        { id: "overview", top: -200 },
        { id: "purpose", top: 40 },
        { id: "examples", top: 300 },
      ]),
    ).toBe("purpose");
    expect(
      findActiveDocumentationHeading(
        [
          { id: "overview", top: -200 },
          { id: "purpose", top: 80 },
          { id: "examples", top: 160 },
        ],
        100,
      ),
    ).toBe("purpose");
  });

  it("reads the computed sticky scroll offset without duplicating pixel values", () => {
    const heading = document.createElement("h2");
    const getComputedStyleSpy = vi
      .spyOn(globalThis, "getComputedStyle")
      .mockReturnValue({ scrollMarginTop: "85px" } as CSSStyleDeclaration);

    expect(readDocumentationStickyOffset(heading)).toBe(85);
    getComputedStyleSpy.mockReturnValue({
      scrollMarginTop: "0px",
    } as CSSStyleDeclaration);
    expect(readDocumentationStickyOffset(heading)).toBeUndefined();
    expect(readDocumentationStickyOffset(null)).toBeUndefined();
  });

  it("derives entries from the rendered article selector without manual configuration", () => {
    const source = readSource("showcase/src/documentation/outline.ts");
    expect(source).toContain('".showcaseDoc h2, .showcaseDoc h3"');
    expect(source).not.toContain("Overview");
  });
});

describe("On this page layout and motion source constraints", () => {
  it("keeps the desktop panel sticky, hides it on smaller screens, and respects reduced motion", () => {
    const showcaseCss = normalize(readSource("showcase/src/showcase.css"));
    const primitivesCss = normalize(readSource("src/tokens/primitives.css"));

    expect(primitivesCss).toContain("--nex-documentation-topbar-height: calc(");
    expect(primitivesCss).toContain(
      "var(--nex-interactive-target-min-size) + (var(--nex-space-3) * 2) + var(--nex-border-width)",
    );
    expect(primitivesCss).toContain(
      "--nex-documentation-layout-gap: var(--nex-space-4);",
    );
    expect(primitivesCss).toContain(
      "--nex-documentation-sticky-offset: calc( var(--nex-documentation-topbar-height) + var(--nex-documentation-layout-gap) );",
    );
    expect(showcaseCss).toContain(
      "min-height: var(--nex-documentation-topbar-height);",
    );
    expect(showcaseCss).toContain(
      ".showcaseOnThisPage { position: sticky; top: var(--nex-documentation-sticky-offset);",
    );
    expect(showcaseCss).toContain(
      "max-height: calc( 100dvh - var(--nex-documentation-sticky-offset) - var(--nex-documentation-layout-gap) );",
    );
    expect(showcaseCss).toContain("overflow-y: auto;");
    expect(showcaseCss).not.toContain(
      "calc(var(--nex-space-10) + var(--nex-space-2))",
    );
    expect(showcaseCss).not.toContain(
      "calc(100vh - var(--nex-space-10) - var(--nex-space-4))",
    );
    expect(showcaseCss).toContain(".showcaseOnThisPage { display: none; }");
    expect(showcaseCss).toContain(
      ".showcaseContentRowWithOutline { width: min(100% - 3rem, 76rem); grid-template-columns: minmax(0, 1fr); }",
    );
    expect(showcaseCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.showcaseOnThisPageLink[^}]*transition-duration: var\(--nex-motion-instant\);/,
    );
    expect(showcaseCss).toContain(
      ".showcaseOnThisPageLinkActive { background-color: var(--nex-color-accent);",
    );
    expect(showcaseCss).toContain(
      '.showcaseOnThisPageLink[data-level="3"] { padding-inline-start: var(--nex-space-4); }',
    );
  });

  it("adds shared sticky-offset scroll margin to documentation headings", () => {
    const documentationCss = normalize(
      readSource("showcase/src/documentation/documentation.css"),
    );
    expect(documentationCss).toContain(
      ".showcaseDoc h2, .showcaseDoc h3, .showcaseDisclosureHeading { scroll-margin-top: var(--nex-documentation-sticky-offset); }",
    );
    expect(documentationCss).not.toContain(
      "calc(var(--nex-space-10) + var(--nex-space-4))",
    );
  });
});
