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

describe("component internal padding standards", () => {
  it("gives dropdown menu items token padding on both axes for wrapped labels", () => {
    const dropdown = readSource(
      "src/components/overlays/dropdown-menu.module.css",
    );

    expect(dropdown).toContain(
      "padding: var(--nex-space-2) var(--nex-space-3);",
    );
    expect(dropdown).toContain(
      "min-height: var(--nex-interactive-target-min-size);",
    );
    expect(dropdown).toContain("overflow-wrap: anywhere;");
  });

  it("aligns command-search group headings with option content padding", () => {
    const command = readSource(
      "src/components/overlays/command-search.module.css",
    );

    expect(command).toContain(
      ".groupHeading {\n  margin: 0;\n  padding: var(--nex-space-2) var(--nex-space-3);",
    );
    expect(command).toContain(
      ".option,\n.optionActive {\n  display: flex;\n  min-width: 0;\n  min-height: var(--nex-control-height-lg);\n  align-items: center;\n  gap: var(--nex-space-3);\n  padding: var(--nex-space-2) var(--nex-space-3);",
    );
  });

  it("gives multi-select popover checkbox content adequate internal padding", () => {
    const multiSelect = readSource(
      "src/components/inputs/multi-select.module.css",
    );

    expect(multiSelect).toContain(
      ".popover {\n  display: flex;\n  min-width: 0;\n  flex-direction: column;\n  overflow: hidden;\n  padding: 0;\n}",
    );
    expect(multiSelect).toContain(
      ".dialogContent {\n  min-height: 0;\n  flex: 1 1 auto;\n  overflow-y: auto;\n  overscroll-behavior: contain;\n  padding: var(--nex-space-3);\n}",
    );
    expect(multiSelect).toContain(
      ".status {\n  display: block;\n  padding: var(--nex-space-2) 0;\n}",
    );
  });
});
