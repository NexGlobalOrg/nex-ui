import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { componentReference } from "@showcase/generated/component-reference.js";
import { documentationSectionTitles } from "@showcase/documentation/documentation-sections.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import {
  buildDocumentationSearchIndex,
  documentationSearchIndex,
  getDocumentationSearchStatus,
  searchDocumentationIndex,
} from "@showcase/documentation/documentation-search-index.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import { slugifyDocumentationHeading } from "@showcase/documentation/outline.js";
import { showcaseGuides } from "@showcase/routing.js";

/**
 * Reads one repository source file relative to the test working directory.
 *
 * @param filePath - Repository-relative path.
 * @returns File text.
 */
function readSource(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

describe("documentation search index", () => {
  it("builds entries from existing documentation, categories, guides, sections, and properties", () => {
    const index = documentationSearchIndex;
    const buttonDoc = componentDocumentations.find(
      (doc) => doc.componentName === "Button",
    );
    expect(buttonDoc).toBeDefined();

    const buttonEntry = index.find(
      (entry) => entry.kind === "component" && entry.title === "Button",
    );
    expect(buttonEntry).toMatchObject({
      description: buttonDoc?.summary,
      groupLabel: "Actions",
      href: "/components/actions/button",
    });

    const feedbackCategory = index.find(
      (entry) => entry.kind === "category" && entry.title === "Feedback",
    );
    expect(feedbackCategory).toMatchObject({
      groupLabel: "Categories",
      href: "/components/feedback",
    });

    const installationGuide = index.find(
      (entry) => entry.kind === "guide" && entry.title === "Installation",
    );
    expect(installationGuide).toMatchObject({
      groupLabel: "Guides",
      href: "/docs/installation",
    });

    const apiSection = index.find((entry) => entry.title === "Button — API");
    expect(apiSection).toMatchObject({
      groupLabel: "Actions",
      href: "/components/actions/button#api",
      kind: "section",
    });

    const keyboardSection = index.find(
      (entry) => entry.title === "Button — Keyboard interaction",
    );
    expect(keyboardSection).toMatchObject({
      href: "/components/actions/button#keyboard-interaction",
      kind: "section",
    });

    const variantProperty = index.find(
      (entry) => entry.title === "Button.variant",
    );
    expect(variantProperty?.kind).toBe("property");
    expect(variantProperty?.href).toBe("/components/actions/button#properties");
    expect(variantProperty?.description).toContain(
      "Visual intent; defaults to `primary`.",
    );

    const dialogCallback = index.find(
      (entry) => entry.title === "Dialog.onOpenChange",
    );
    expect(dialogCallback?.href).toBe("/components/overlays/dialog#callbacks");
  });

  it("derives complete section and property coverage without manual search metadata", () => {
    const expectedComponents = componentDocumentations.length;
    const expectedSectionCount =
      expectedComponents * Object.keys(documentationSectionTitles).length;
    const expectedPropertyCount = componentDocumentations.reduce(
      (count, doc) =>
        count + (componentReference[doc.componentName]?.properties.length ?? 0),
      0,
    );
    const componentEntries = documentationSearchIndex.filter(
      (entry) => entry.kind === "component",
    );
    const sectionEntries = documentationSearchIndex.filter(
      (entry) => entry.kind === "section",
    );
    const propertyEntries = documentationSearchIndex.filter(
      (entry) => entry.kind === "property",
    );

    expect(componentEntries).toHaveLength(expectedComponents);
    expect(sectionEntries).toHaveLength(expectedSectionCount);
    expect(propertyEntries).toHaveLength(expectedPropertyCount);
    expect(
      documentationSearchIndex.filter((entry) => entry.kind === "category"),
    ).toHaveLength(showcaseCategories.length);
    expect(
      documentationSearchIndex.filter((entry) => entry.kind === "guide"),
    ).toHaveLength(showcaseGuides.length);

    for (const entry of sectionEntries) {
      const sectionTitle = entry.title.split(" — ")[1] ?? "";
      const hash = entry.href.split("#")[1];
      expect(hash).toBe(slugifyDocumentationHeading(sectionTitle));
    }

    const searchIndexSource = readSource(
      "showcase/src/documentation/documentation-search-index.ts",
    );
    const componentDocSource = readSource(
      "showcase/src/documentation/component-doc-view.tsx",
    );
    expect(searchIndexSource).toContain("documentationSectionTitles");
    expect(componentDocSource).toContain("documentationSectionTitles");
    expect(searchIndexSource).not.toContain(
      `"${documentationSectionTitles.overview}"`,
    );
    expect(searchIndexSource).toContain("componentDocumentations");
    expect(searchIndexSource).toContain("componentReference");
  });

  it("searches components, sections, categories, guides, and properties", () => {
    const index = documentationSearchIndex;

    const buttonResults = searchDocumentationIndex(index, "button");
    expect(buttonResults.hasQuery).toBe(true);
    const actionsGroup = buttonResults.groups.find(
      (group) => group.label === "Actions",
    );
    expect(actionsGroup?.items[0]?.title).toBe("Button");
    expect(
      buttonResults.groups.some(
        (group) =>
          group.label === "Categories" &&
          group.items.some((entry) => entry.title === "Actions"),
      ),
    ).toBe(true);

    const indexWithCategories = searchDocumentationIndex(index, "feedback");
    expect(
      indexWithCategories.groups.some(
        (group) =>
          group.label === "Categories" &&
          group.items.some((entry) => entry.title === "Feedback"),
      ),
    ).toBe(true);
    expect(
      indexWithCategories.groups.some((group) => group.label === "Feedback"),
    ).toBe(true);

    const keyboardResults = searchDocumentationIndex(index, "Button keyboard");
    expect(
      keyboardResults.groups
        .flatMap((group) => group.items)
        .some(
          (entry) =>
            entry.title === "Button — Keyboard interaction" &&
            entry.href === "/components/actions/button#keyboard-interaction",
        ),
    ).toBe(true);

    const propertyResults = searchDocumentationIndex(
      index,
      "Dialog.onOpenChange",
    );
    expect(propertyResults.groups[0]?.items[0]).toMatchObject({
      href: "/components/overlays/dialog#callbacks",
      kind: "property",
      title: "Dialog.onOpenChange",
    });

    const guideResults = searchDocumentationIndex(index, "INSTALLATION");
    expect(
      guideResults.groups
        .flatMap((group) => group.items)
        .some(
          (entry) =>
            entry.kind === "guide" &&
            entry.title === "Installation" &&
            entry.href === "/docs/installation",
        ),
    ).toBe(true);
  });

  it("returns empty results and meaningful idle, empty, and capped status messages", () => {
    const emptyQuery = searchDocumentationIndex(documentationSearchIndex, "  ");
    expect(emptyQuery).toEqual({
      groups: [],
      hasQuery: false,
      shownMatches: 0,
      totalMatches: 0,
    });
    expect(
      getDocumentationSearchStatus("  ", emptyQuery).statusMessage,
    ).toContain("Type to search components, sections, properties, and guides.");

    const noResults = searchDocumentationIndex(
      documentationSearchIndex,
      "zzzz-not-a-component",
    );
    expect(noResults.totalMatches).toBe(0);
    expect(noResults.groups).toEqual([]);
    const emptyStatus = getDocumentationSearchStatus(
      "zzzz-not-a-component",
      noResults,
    );
    expect(emptyStatus.status).toBe("empty");
    expect(emptyStatus.statusMessage).toContain(
      'No results for "zzzz-not-a-component"',
    );

    const capped = searchDocumentationIndex(
      documentationSearchIndex,
      "button",
      {
        maxResultsPerGroup: 2,
      },
    );
    expect(capped.groups.every((group) => group.items.length <= 2)).toBe(true);
    expect(capped.totalMatches).toBeGreaterThan(capped.shownMatches);
    const cappedStatus = getDocumentationSearchStatus("button", capped);
    expect(cappedStatus.status).toBe("results");
    expect(cappedStatus.statusMessage).toContain("Refine your search");
  });

  it("allows rebuilding the index from supplied sources", () => {
    const rebuilt = buildDocumentationSearchIndex(
      componentDocumentations,
      componentReference,
      showcaseCategories,
      showcaseGuides,
    );
    expect(rebuilt).toHaveLength(documentationSearchIndex.length);
    expect(rebuilt[0]?.kind).toBe("component");
  });
});
