import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/**
 * Reads one repository source file relative to the test working directory.
 *
 * @param filePath - Repository-relative path.
 * @returns Complete text content.
 */
function readSource(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

/**
 * Collapses CSS whitespace so grouped selectors and declarations match text
 * assertions regardless of formatting.
 *
 * @param css - Stylesheet source.
 * @returns Single-line normalized source.
 */
function normalize(css: string): string {
  return css.replace(/\s+/g, " ").trim();
}

/**
 * Escapes a literal string for use inside a regular expression.
 *
 * @param value - Literal selector text.
 * @returns Escaped selector pattern.
 */
function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Reads one top-level CSS rule body from normalized stylesheet source.
 *
 * @param css - Normalized stylesheet text.
 * @param selector - Selector or grouped selector list.
 * @returns Declarations inside the matching rule body.
 */
function getRuleBody(css: string, selector: string): string {
  const match = css.match(
    new RegExp(`${escapeRegExp(selector)} \\{([^}]*)\\}`),
  );
  return match?.[1] ?? "";
}

describe("documentation visual hierarchy", () => {
  const documentationCss = normalize(
    readSource("showcase/src/documentation/documentation.css"),
  );
  const showcaseCss = normalize(readSource("showcase/src/showcase.css"));

  it("uses one shared documentation stylesheet imported by the gallery", () => {
    const main = readSource("showcase/src/main.tsx");

    expect(main).toContain(
      'import "@showcase/documentation/documentation.css";',
    );
    expect(main.match(/documentation\.css/g)).toHaveLength(1);
    expect(showcaseCss).not.toContain(".showcaseDoc {");
    expect(showcaseCss).not.toContain(".showcasePropsTable");
    expect(showcaseCss).not.toContain(".showcaseGuide");
    expect(showcaseCss).not.toContain(".showcaseCode {");
  });

  it("defines a consistent token-based typography scale and reading measure", () => {
    const pageTitle = getRuleBody(
      documentationCss,
      ".showcasePageHeader h1, .showcaseDocHeader h1",
    );
    expect(pageTitle).toContain("font-size: var(--nex-font-size-2xl);");
    expect(pageTitle).toContain(
      "font-weight: var(--nex-font-weight-semibold);",
    );
    expect(pageTitle).toContain("line-height: var(--nex-line-height-tight);");

    const sectionHeading = getRuleBody(
      documentationCss,
      ".showcaseDocHeader h2, .showcaseDocSection h2",
    );
    expect(sectionHeading).toContain("font-size: var(--nex-font-size-lg);");
    expect(sectionHeading).toContain(
      "font-weight: var(--nex-font-weight-semibold);",
    );

    const subsectionHeading = getRuleBody(
      documentationCss,
      ".showcaseDocSection h3, .showcaseDocExample h3, .showcaseDocExample h4",
    );
    expect(subsectionHeading).toContain("font-size: var(--nex-font-size-md);");
    expect(subsectionHeading).toContain(
      "font-weight: var(--nex-font-weight-semibold);",
    );

    const body = getRuleBody(documentationCss, ".showcaseDocText");
    expect(body).toContain("max-width: 68ch;");
    expect(body).toContain("font-size: var(--nex-font-size-md);");
    expect(body).toContain("font-weight: var(--nex-font-weight-normal);");
    expect(body).toContain("line-height: var(--nex-line-height-relaxed);");
    expect(body).toContain("color: var(--nex-color-text-secondary);");

    const listItem = getRuleBody(documentationCss, ".showcaseDocList li");
    expect(listItem).toContain("max-width: 68ch;");
    expect(listItem).toContain("font-size: var(--nex-font-size-md);");
    expect(listItem).toContain("line-height: var(--nex-line-height-relaxed);");
  });

  it("distinguishes technical metadata, inline code, code blocks, and tables", () => {
    const metadata = getRuleBody(
      documentationCss,
      ".showcasePageEyebrow, .showcaseDocCategory",
    );
    expect(metadata).toContain("font-size: var(--nex-font-size-xs);");
    expect(metadata).toContain("font-weight: var(--nex-font-weight-medium);");
    expect(metadata).toContain("color: var(--nex-color-text-muted);");
    expect(documentationCss).toContain(
      ".showcaseDocCategory { font-family: var(--nex-font-family-mono); }",
    );

    const inlineCode = getRuleBody(documentationCss, ".showcaseDocText code");
    expect(inlineCode).toContain("font-family: var(--nex-font-family-mono);");
    expect(inlineCode).toContain(
      "background-color: var(--nex-color-surface-muted);",
    );

    const codeBlock = getRuleBody(documentationCss, ".showcaseCodeBlock");
    expect(codeBlock).toContain(
      "border: var(--nex-border-width) solid var(--nex-color-border-subtle);",
    );
    expect(codeBlock).toContain(
      "background-color: var(--nex-color-surface-muted);",
    );

    const codeSource = getRuleBody(documentationCss, ".showcaseCode");
    expect(codeSource).toContain("font-family: var(--nex-font-family-mono);");
    expect(codeSource).toContain("font-size: var(--nex-font-size-sm);");
    expect(codeSource).toContain("overflow-x: auto;");
    expect(codeSource).toContain("background-color: transparent;");

    const tableHeader = getRuleBody(
      documentationCss,
      ".showcasePropsTable thead th",
    );
    expect(tableHeader).toContain("font-size: var(--nex-font-size-xs);");
    expect(tableHeader).toContain(
      "font-weight: var(--nex-font-weight-medium);",
    );
    expect(tableHeader).toContain("color: var(--nex-color-text-muted);");

    const tableCells = getRuleBody(
      documentationCss,
      ".showcasePropsTable th, .showcasePropsTable td",
    );
    expect(tableCells).toContain("padding: var(--nex-space-3);");
    expect(tableCells).toContain("font-size: var(--nex-font-size-sm);");
    expect(tableCells).toContain("line-height: var(--nex-line-height-normal);");
  });

  it("keeps documentation surfaces flat, token-only, and free of decoration", () => {
    const article = getRuleBody(documentationCss, ".showcaseDoc");
    expect(article).toContain("display: grid;");
    expect(article).toContain("gap: var(--nex-space-6);");
    expect(article).not.toContain("border");
    expect(article).not.toContain("background");
    expect(article).not.toContain("padding");

    const header = getRuleBody(documentationCss, ".showcaseDocHeader");
    expect(header).toContain("display: grid;");
    expect(header).not.toContain("border");
    expect(header).not.toContain("padding");

    expect(documentationCss).toContain(
      ".showcaseDocExamples { display: grid; gap: var(--nex-space-6); }",
    );
    expect(documentationCss).toContain(
      ".showcaseDocPreview { display: flex; min-width: 0; flex-wrap: wrap; align-items: center; gap: var(--nex-space-3); padding: var(--nex-space-4); border: var(--nex-border-width) solid var(--nex-color-border-subtle); border-radius: var(--nex-radius-md); background-color: var(--nex-color-surface-muted); }",
    );
    expect(documentationCss).not.toMatch(/text-transform:\s*uppercase/i);
    expect(documentationCss).not.toMatch(/#[0-9a-f]{3,8}\b/i);
    expect(documentationCss).not.toContain("box-shadow");
    expect(documentationCss).not.toContain("gradient");
  });

  it("uses token-based facts and accessible progressive-disclosure styles", () => {
    const facts = getRuleBody(documentationCss, ".showcaseDocFacts");
    expect(facts).toContain("display: grid;");
    expect(facts).toContain("gap: var(--nex-space-4);");

    const disclosureTrigger = getRuleBody(
      documentationCss,
      ".showcaseDoc .showcaseDisclosureTrigger",
    );
    expect(disclosureTrigger).toContain("width: 100%;");
    expect(disclosureTrigger).toContain("padding: var(--nex-space-2);");
    expect(disclosureTrigger).toContain("background-color: transparent;");
    expect(disclosureTrigger).toContain(
      "color: var(--nex-color-text-primary);",
    );
    expect(documentationCss).toContain(
      ".showcaseDisclosureContent[hidden] { display: none; }",
    );
    expect(documentationCss).toContain(
      ".showcaseDoc .showcaseDisclosureTrigger:focus-visible { outline: var(--nex-focus-width) solid var(--nex-color-focus-ring);",
    );
  });

  it("migrates guide and composition documents onto shared heading and body styles", () => {
    const guidePages = readSource("showcase/src/documentation/guide-pages.tsx");
    const componentDoc = readSource(
      "showcase/src/documentation/component-doc-view.tsx",
    );
    const compositionGuide = readSource(
      "showcase/src/documentation/composition-guide.tsx",
    );

    expect(guidePages).toContain('className="showcaseDoc"');
    expect(guidePages).toContain('className="showcaseDocHeader"');
    expect(guidePages).toContain('className="showcaseDocSection"');
    expect(guidePages).toContain('className="showcaseDocList"');
    expect(guidePages).toContain("DocumentationCodeBlock");
    expect(guidePages).not.toContain("showcaseGuide");

    expect(componentDoc).toContain('data-doc-section="overview"');
    expect(componentDoc).toContain('data-doc-section="playground"');
    expect(componentDoc).toContain('data-doc-section="api"');
    expect(componentDoc).toContain("documentationSectionTitles");
    expect(componentDoc).toContain(
      "<h2>{documentationSectionTitles.overview}</h2>",
    );
    expect(componentDoc).toContain(
      "<h2>{documentationSectionTitles.playground}</h2>",
    );
    expect(componentDoc).toContain("<h2>{documentationSectionTitles.api}</h2>");
    expect(componentDoc).toContain("DocumentationCodeBlock");
    expect(compositionGuide).toContain("<h2>Measurable visual identity</h2>");
    expect(compositionGuide).not.toContain("<h4>");
    expect(compositionGuide).not.toContain("<h5>");
  });
});
