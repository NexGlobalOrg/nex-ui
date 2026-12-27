import { readFileSync } from "node:fs";

import { cleanup, render, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { componentReference } from "@showcase/generated/component-reference.js";
import {
  apiPropertyColumns,
  isComplexDocumentationType,
  summarizeDocumentationType,
} from "@showcase/documentation/api-property-table.js";
import type { ComponentDocumentation } from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import { getShowcaseComponentPath } from "@showcase/routing.js";
import { Showcase } from "@showcase/showcase.js";

/**
 * Reads one repository source file relative to the test working directory.
 *
 * @param filePath - Repository-relative path.
 * @returns Complete file text.
 */
function readSource(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

/**
 * Collapses CSS whitespace for stable source assertions.
 *
 * @param css - Stylesheet source.
 * @returns Single-line normalized source.
 */
function normalize(css: string): string {
  return css.replace(/\s+/g, " ").trim();
}

/**
 * Renders one component documentation route and returns its article.
 *
 * @param doc - Documentation entry to render.
 *
 * @throws {Error} When the rendered showcase omits the requested article.
 *
 * @returns The rendered documentation article.
 */
function renderDocumentation(doc: ComponentDocumentation): HTMLElement {
  window.history.replaceState(null, "", getShowcaseComponentPath(doc));
  render(<Showcase />);
  const article = document.getElementById(doc.slug);
  if (article === null) {
    throw new Error(`Missing rendered documentation article ${doc.slug}.`);
  }
  return article;
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  document.title = "";
});

describe("API property table helpers", () => {
  it("detects and summarizes complex TypeScript contract types", () => {
    expect(isComplexDocumentationType("string")).toBe(false);
    expect(isComplexDocumentationType("number | string")).toBe(false);
    expect(isComplexDocumentationType("ButtonVariant")).toBe(false);
    expect(isComplexDocumentationType("() => void")).toBe(true);
    expect(isComplexDocumentationType("(open: boolean) => void")).toBe(true);
    expect(isComplexDocumentationType("readonly DataTableColumn<Row>[]")).toBe(
      true,
    );
    expect(isComplexDocumentationType('"sm" | "md" | "lg"')).toBe(true);
    expect(
      isComplexDocumentationType("{\n  title: string;\n  open: boolean;\n}"),
    ).toBe(true);
    expect(
      isComplexDocumentationType(
        "SomeVeryLongTypeNameThatExceedsTheCompactSummaryLengthThreshold",
      ),
    ).toBe(true);

    expect(summarizeDocumentationType("ButtonVariant")).toBe("ButtonVariant");
    expect(
      summarizeDocumentationType("(\n  request: Request,\n) => Promise<Page>"),
    ).toBe("( request: Request, ) => Promise<Page>");
    const longSummary = summarizeDocumentationType(
      "SomeVeryLongTypeNameThatExceedsTheCompactSummaryLengthThreshold",
    );
    expect(longSummary.endsWith("...")).toBe(true);
    expect(longSummary.length).toBeLessThanOrEqual(48);
  });

  it("defines one authoritative standardized column configuration", () => {
    expect(apiPropertyColumns.map((column) => column.label)).toEqual([
      "Property",
      "Type",
      "Default",
      "Required",
      "Description",
    ]);
    expect(apiPropertyColumns.map((column) => column.id)).toEqual([
      "property",
      "type",
      "default",
      "required",
      "description",
    ]);
    expect(
      apiPropertyColumns.every((column) => column.alignment === "left"),
    ).toBe(true);
  });
});

describe("standardized API reference tables", () => {
  it("renders standardized columns with matching header and cell alignment", () => {
    const doc = componentDocumentations.find(
      (entry) => entry.componentName === "Button",
    );
    if (doc === undefined) throw new Error("Missing Button documentation.");
    const article = renderDocumentation(doc);
    const table = within(article).getByRole("table", {
      name: "Button declared properties",
    });
    const headers = within(table).getAllByRole("columnheader");

    expect(headers.map((header) => header.textContent)).toEqual([
      "Property",
      "Type",
      "Default",
      "Required",
      "Description",
    ]);
    const headerColumns = headers.map((header) => ({
      align: header.getAttribute("data-align"),
      column: header.getAttribute("data-column"),
    }));
    expect(headerColumns).toEqual([
      { align: "left", column: "property" },
      { align: "left", column: "type" },
      { align: "left", column: "default" },
      { align: "left", column: "required" },
      { align: "left", column: "description" },
    ]);

    const variantRow = within(table)
      .getByRole("rowheader", { name: "variant" })
      .closest("tr");
    expect(variantRow).not.toBeNull();
    if (variantRow === null) throw new Error("Missing variant row.");
    const cells = [
      within(variantRow).getByRole("rowheader", { name: "variant" }),
      ...within(variantRow).getAllByRole("cell"),
    ];
    expect(
      cells.map((cell) => ({
        align: cell.getAttribute("data-align"),
        column: cell.getAttribute("data-column"),
      })),
    ).toEqual(headerColumns);
    expect(within(variantRow).getByText("ButtonVariant").tagName).toBe("CODE");
    expect(within(variantRow).getByText("primary").tagName).toBe("CODE");
    expect(
      within(variantRow).getByText("Visual intent; defaults to `primary`.")
        .tagName,
    ).toBe("TD");
    expect(
      within(table).queryByRole("button", {
        name: "Show full type for variant",
      }),
    ).not.toBeInTheDocument();
  });

  it("renders expandable details for complex types and keeps callbacks standardized", async () => {
    const user = userEvent.setup();
    const doc = componentDocumentations.find(
      (entry) => entry.componentName === "Dialog",
    );
    if (doc === undefined) throw new Error("Missing Dialog documentation.");
    const article = renderDocumentation(doc);
    const propertiesTable = within(article).getByRole("table", {
      name: "Dialog declared properties",
    });
    const callbacksTable = within(article).getByRole("table", {
      name: "Dialog callback props",
    });

    expect(
      within(callbacksTable)
        .getAllByRole("columnheader")
        .map((header) => header.textContent),
    ).toEqual(["Property", "Type", "Default", "Required", "Description"]);
    expect(
      within(propertiesTable).queryByRole("rowheader", {
        name: "onOpenChange",
      }),
    ).not.toBeInTheDocument();
    const callbackRow = within(callbacksTable)
      .getByRole("rowheader", { name: "onOpenChange" })
      .closest("tr");
    expect(callbackRow).not.toBeNull();
    if (callbackRow === null) throw new Error("Missing callback row.");
    expect(
      within(callbackRow).getByText("No documented default"),
    ).toBeInTheDocument();

    const toggle = within(callbacksTable).getByRole("button", {
      name: "Show full type for onOpenChange",
    });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    const detailId = toggle.getAttribute("aria-controls");
    expect(detailId).not.toBeNull();
    const detailRow = document.getElementById(detailId ?? "");
    expect(detailRow).not.toBeNull();
    if (detailRow === null) throw new Error("Missing type detail row.");
    expect(detailRow).toHaveAttribute("hidden");
    expect(
      within(detailRow).getByText("Full TypeScript type"),
    ).toBeInTheDocument();
    expect(
      within(detailRow).getByText("(open: boolean) => void"),
    ).toBeInTheDocument();

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Hide full type for onOpenChange");
    expect(detailRow).not.toHaveAttribute("hidden");

    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(detailRow).toHaveAttribute("hidden");
  });

  it("keeps every public component API table consistent with generated contracts", () => {
    for (const doc of componentDocumentations) {
      const article = renderDocumentation(doc);
      const reference = componentReference[doc.componentName];
      const properties = reference?.properties ?? [];
      const plainProperties = properties.filter(
        (property) => !property.callback,
      );
      const callbacks = properties.filter((property) => property.callback);

      if (plainProperties.length === 0) {
        expect(
          within(article).getByText(
            /This contract declares no non-callback own properties/,
          ),
        ).toBeInTheDocument();
      } else {
        const table = within(article).getByRole("table", {
          name: `${doc.componentName} declared properties`,
        });
        expect(
          within(table)
            .getAllByRole("rowheader")
            .map((header) => header.textContent),
        ).toEqual(plainProperties.map((property) => property.name));

        for (const property of plainProperties) {
          const rowHeader = within(table).getByRole("rowheader", {
            name: property.name,
          });
          const row = rowHeader.closest("tr");
          if (row === null) throw new Error("Missing property row.");
          const complex = isComplexDocumentationType(property.type);
          expect(
            within(row).getByText(
              complex
                ? summarizeDocumentationType(property.type)
                : property.type,
            ),
          ).toBeInTheDocument();
          expect(
            within(row).getByText(property.optional ? "No" : "Yes"),
          ).toBeInTheDocument();
          expect(
            within(row).getByText(property.description),
          ).toBeInTheDocument();
          if (property.defaultValue === null) {
            expect(
              within(row).getByText("No documented default"),
            ).toBeInTheDocument();
          } else {
            expect(
              within(row).getByText(property.defaultValue),
            ).toBeInTheDocument();
          }
          if (complex) {
            const toggle = within(row).getByRole("button", {
              name: `Show full type for ${property.name}`,
            });
            const detailId = toggle.getAttribute("aria-controls");
            const detailRow = document.getElementById(detailId ?? "");
            expect(detailRow).not.toBeNull();
            if (detailRow !== null) {
              expect(
                within(detailRow).getByText(property.type),
              ).toBeInTheDocument();
            }
          }
        }
      }

      if (callbacks.length === 0) {
        expect(
          within(article).getByText(
            "This contract declares no callback props.",
          ),
        ).toBeInTheDocument();
      } else {
        const table = within(article).getByRole("table", {
          name: `${doc.componentName} callback props`,
        });
        expect(
          within(table)
            .getAllByRole("rowheader")
            .map((header) => header.textContent),
        ).toEqual(callbacks.map((property) => property.name));
      }

      cleanup();
    }
  }, 60000);
});

describe("API reference table layout constraints", () => {
  it("uses shared alignment, bounded scroll, fixed columns, and wrapping token styles", () => {
    const css = normalize(
      readSource("showcase/src/documentation/documentation.css"),
    );

    expect(css).toContain(
      ".showcasePropsScroll { max-width: 100%; min-width: 0; overflow-x: auto;",
    );
    expect(css).toContain(
      ".showcaseApiTable { min-width: 48rem; table-layout: fixed; }",
    );
    expect(css).toContain(
      '.showcaseApiTable th[data-align="left"], .showcaseApiTable td[data-align="left"] { padding: var(--nex-space-3); text-align: left; vertical-align: top; }',
    );
    expect(css).toContain(
      '.showcaseApiTable col[data-column="property"] { width: 17%; }',
    );
    expect(css).toContain(
      '.showcaseApiTable col[data-column="description"] { width: 35%; }',
    );
    expect(css).toContain(
      ".showcaseApiTable code { white-space: normal; overflow-wrap: anywhere; }",
    );
    expect(css).toContain(
      ".showcaseApiTypeDetailCode { margin: 0; padding: var(--nex-space-3); overflow-x: auto;",
    );
    expect(css).toContain("white-space: pre-wrap;");
    expect(css).toContain(".showcaseApiDetailRow[hidden] { display: none; }");
    expect(css).toContain(
      '.showcaseApiTypeToggle[aria-expanded="true"] svg { transform: rotate(180deg); }',
    );
    expect(css).toMatch(
      /@media \(prefers-reduced-motion: reduce\) \{[^}]*\.showcaseApiTypeToggle svg[^}]*transition-duration: var\(--nex-motion-instant\);/,
    );
    expect(css).not.toMatch(/#[0-9a-f]{3,8}\b/i);
  });
});
