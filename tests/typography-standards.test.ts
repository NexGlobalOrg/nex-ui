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

describe("typography standards", () => {
  it("uses medium table headers, normal table values, and no decorative uppercase labels", () => {
    const dataTable = readSource(
      "src/components/data-display/data-table.module.css",
    );
    const skeletonTable = readSource(
      "src/components/feedback/skeleton-composition.module.css",
    );
    const commandSearch = readSource(
      "src/components/overlays/command-search.module.css",
    );
    const showcase = readSource("showcase/src/showcase.css");

    expect(dataTable).toContain("font-weight: var(--nex-font-weight-medium);");
    expect(dataTable).toContain(
      ".table td {\n  padding: var(--nex-space-3);\n  font-size: var(--nex-font-size-sm);\n  line-height: var(--nex-line-height-normal);",
    );
    expect(skeletonTable).toContain(
      "font-weight: var(--nex-font-weight-medium);",
    );
    expect(commandSearch).not.toContain("text-transform: uppercase");
    expect(showcase).not.toContain("text-transform: uppercase");
    expect(showcase).not.toContain("font-size: clamp(2rem");
  });

  it("uses medium form labels and selected indicators, tokenized showcase type, and no raw line-heights", () => {
    const checkbox = readSource("src/components/inputs/checkbox.module.css");
    const radio = readSource("src/components/inputs/radio-group.module.css");
    const textArea = readSource("src/components/inputs/text-area.module.css");
    const pagination = readSource(
      "src/components/data-display/pagination.module.css",
    );
    const showcase = readSource("showcase/src/showcase.css");

    for (const source of [checkbox, radio, textArea]) {
      expect(source).toContain("font-weight: var(--nex-font-weight-medium);");
      expect(source).not.toContain(
        "font-weight: var(--nex-font-weight-semibold);",
      );
    }
    expect(pagination).toContain("font-weight: var(--nex-font-weight-medium);");
    expect(pagination).not.toContain(
      "font-weight: var(--nex-font-weight-semibold);",
    );
    expect(showcase).toContain("font-size: var(--nex-font-size-2xl);");
    expect(showcase).toContain("line-height: var(--nex-line-height-relaxed);");
    expect(showcase).not.toContain("line-height: 1.6;");
  });
});
