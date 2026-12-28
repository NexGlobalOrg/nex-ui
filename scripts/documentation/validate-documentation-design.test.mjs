import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

import { describe, expect, it, vi } from "vitest";

import {
  documentationDesignPaths,
  inspectDocumentationDesign,
  runCheck,
} from "./validate-documentation-design.mjs";

/**
 * Loads the current repository source snapshot for validation tests.
 *
 * @returns Repository-relative source paths mapped to contents.
 */
function loadCurrentFiles() {
  return new Map(
    Object.values(documentationDesignPaths).map((filePath) => [
      filePath,
      readFileSync(join(process.cwd(), filePath), "utf8"),
    ]),
  );
}

describe("inspectDocumentationDesign", () => {
  it("accepts the current documentation implementation", () => {
    expect(inspectDocumentationDesign(loadCurrentFiles())).toEqual([]);
  });

  it("reports route-based documentation regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.routing,
      files
        .get(documentationDesignPaths.routing)
        .replace(
          "export function parseShowcasePath",
          "function parseShowcasePath",
        ),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "route-based documentation requires the source marker",
    );
    expect(findings).toContain("parseShowcasePath");
  });

  it("reports missing persistent navigation, outline, and fragment navigation", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.showcase,
      files
        .get(documentationDesignPaths.showcase)
        .replace("<OnThisPage", "<RemovedOutline"),
    );
    files.set(
      documentationDesignPaths.showcaseCss,
      files
        .get(documentationDesignPaths.showcaseCss)
        .replaceAll("position: sticky", "position: static"),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "persistent navigation and contextual table of contents requires the source marker",
    );
    expect(findings).toContain(
      "contextual table of contents must use position: sticky",
    );
  });

  it("reports typography, spacing, and flat article regressions", () => {
    const files = loadCurrentFiles();
    const documentationCss = files
      .get(documentationDesignPaths.documentationCss)
      .replace("font-size: var(--nex-font-size-2xl);", "font-size: 24px;")
      .replace(".showcaseDoc {", ".showcaseDoc { border: 1px solid;");
    files.set(documentationDesignPaths.documentationCss, documentationCss);

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain("documentation typography and spacing requires");
    expect(findings).toContain("keeps documentation articles flat");
  });

  it("reports hardcoded sticky offsets and heading scroll margins", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.showcaseCss,
      files
        .get(documentationDesignPaths.showcaseCss)
        .replace(
          "top: var(--nex-documentation-sticky-offset);",
          "top: calc(var(--nex-space-10) + var(--nex-space-2));",
        ),
    );
    files.set(
      documentationDesignPaths.documentationCss,
      files
        .get(documentationDesignPaths.documentationCss)
        .replace(
          "scroll-margin-top: var(--nex-documentation-sticky-offset);",
          "scroll-margin-top: calc(var(--nex-space-10) + var(--nex-space-4));",
        ),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "must position the contextual outline using the shared sticky offset",
    );
    expect(findings).toContain(
      "must use the shared sticky offset for heading anchor scroll-margin-top",
    );
    expect(findings).toContain(
      "must not hardcode heading anchor scroll-margin-top calculations",
    );
  });

  it("reports missing content separation markers", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.componentPlayground,
      files
        .get(documentationDesignPaths.componentPlayground)
        .replace("Generated source", "Removed source")
        .replaceAll("DocumentationCodeBlock", "RemovedCodeBlock"),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain("content separation requires the source marker");
    expect(findings).toContain("Generated source");
  });

  it("reports completeness and shared metadata regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.packageJson,
      files
        .get(documentationDesignPaths.packageJson)
        .replace("pnpm docs:components", "pnpm docs:removed"),
    );
    files.set(
      documentationDesignPaths.searchIndex,
      files
        .get(documentationDesignPaths.searchIndex)
        .replaceAll("documentationSectionTitles", "removedSections"),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "docs:check must enforce component documentation coverage",
    );
    expect(findings).toContain("complete component documentation requires");
  });

  it("reports theme-token and raw-color policy regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.packageJson,
      files
        .get(documentationDesignPaths.packageJson)
        .replace("pnpm check:theme", "pnpm check:removed"),
    );
    files.set(
      documentationDesignPaths.documentationCss,
      `${files.get(documentationDesignPaths.documentationCss)}
[data-nex-theme="dark"] .showcaseDoc { color: #ffffff; }
`,
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain("quality gate to run pnpm check:theme");
    expect(findings).toContain(
      "forbids raw colors and theme-specific selectors",
    );
  });

  it("reports responsive and overflow-containment regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.showcaseCss,
      files
        .get(documentationDesignPaths.showcaseCss)
        .replaceAll("@media (width <= 64rem)", "@media (width <= 99rem)"),
    );
    files.set(
      documentationDesignPaths.documentationCss,
      files
        .get(documentationDesignPaths.documentationCss)
        .replaceAll("overflow-x: auto;", "overflow-x: visible;"),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "responsive layouts requires @media (width <= 64rem)",
    );
    expect(findings).toContain(
      "must contain table scrolling inside .showcasePropsScroll",
    );
  });

  it("reports alignment, padding, and table contract regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.documentationCss,
      files
        .get(documentationDesignPaths.documentationCss)
        .replace("table-layout: fixed;", "table-layout: auto;")
        .replace(
          ".showcaseApiTable code {\n  white-space: normal;\n  overflow-wrap: anywhere;\n}",
          ".showcaseApiTable code {\n  white-space: nowrap;\n  overflow-wrap: normal;\n}",
        ),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain("padding, alignment, and table rules requires");
    expect(findings).toContain("fixed-layout API tables");
  });

  it("reports minimalist composition and manual-review boundary regressions", () => {
    const files = loadCurrentFiles();
    files.set(
      documentationDesignPaths.documentationCss,
      `${files.get(documentationDesignPaths.documentationCss)}
.showcaseDoc { box-shadow: 0 1px 2px var(--nex-color-shadow); text-transform: uppercase; }
`,
    );
    files.set(
      documentationDesignPaths.accessibilitySkill,
      files
        .get(documentationDesignPaths.accessibilitySkill)
        .replaceAll("manual visual review", "visual check"),
    );

    const findings = inspectDocumentationDesign(files).join("\n");
    expect(findings).toContain(
      "minimalist visual composition prohibits box shadows",
    );
    expect(findings).toContain(
      "manual visual review requires the source marker",
    );
  });
});

describe("documentation design checker process", () => {
  it("returns zero and prints a validation summary for the current package", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => undefined);
    expect(runCheck()).toBe(0);
    expect(log).toHaveBeenCalledWith(
      expect.stringContaining("documentation design source invariants"),
    );
    log.mockRestore();
  });

  it("returns one and prints findings for an invalid snapshot", () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    expect(runCheck(process.cwd(), new Map())).toBe(1);
    expect(error).toHaveBeenCalledWith(
      "Documentation design violations were found:",
    );
    error.mockRestore();
  });
});
