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

describe("decorative styling restraint", () => {
  it("removes decorative thumb and inset shadows and uses a real search border", () => {
    const toggle = readSource("src/components/inputs/switch.module.css");
    const search = readSource("src/components/inputs/search-input.module.css");

    expect(toggle).not.toContain("box-shadow");
    expect(search).not.toContain("inset 0 0 0");
    expect(search).toContain(
      "border: var(--nex-border-width) solid var(--nex-color-input-border);",
    );
    expect(search).toContain("border-color: var(--nex-color-danger);");
  });

  it("applies role radii and keeps elevation limited to overlays", () => {
    const popover = readSource("src/components/overlays/popover.module.css");
    const toast = readSource("src/components/feedback/toast.module.css");
    const upload = readSource("src/components/inputs/file-upload.module.css");
    const dialog = readSource("src/components/overlays/dialog.module.css");
    const count = readSource(
      "src/components/data-display/filter-chip.module.css",
    );

    for (const source of [popover, toast, upload]) {
      expect(source).toContain("border-radius: var(--nex-radius-md);");
      expect(source).not.toContain("border-radius: var(--nex-radius-lg);");
    }
    expect(upload).toContain(
      "border: var(--nex-border-width) solid var(--nex-color-border-subtle);",
    );
    expect(dialog).toContain("border-radius: var(--nex-radius-lg);");
    expect(count).toContain("border-radius: var(--nex-radius-sm);");
    expect(popover).toContain("box-shadow: var(--nex-shadow-md);");
    expect(toast).toContain("box-shadow: var(--nex-shadow-md);");
  });
});
