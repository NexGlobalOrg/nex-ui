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

describe("density and whitespace standards", () => {
  it("uses compact shared FileDropzone and EmptyState defaults", () => {
    const dropzone = readSource(
      "src/components/inputs/file-dropzone.module.css",
    );
    const emptyState = readSource(
      "src/components/feedback/empty-state.module.css",
    );

    expect(dropzone).toContain("min-height: 5.5rem;");
    expect(dropzone).toContain("padding: var(--nex-space-3);");
    expect(emptyState).toContain("padding: var(--nex-space-6);");
  });

  it("keeps the showcase documentation shell on compact token rhythm", () => {
    const showcase = readSource("showcase/src/showcase.css");

    expect(showcase).toContain("margin-bottom: var(--nex-space-6);");
    expect(showcase).toContain(
      ".showcaseCategory {\n  margin-top: var(--nex-space-6);\n}",
    );
    expect(showcase).toContain(
      ".showcaseDocs {\n  display: grid;\n  gap: var(--nex-space-4);\n}",
    );
    expect(showcase).not.toContain("margin-bottom: var(--nex-space-10);");
    expect(showcase).not.toContain("margin-top: var(--nex-space-10);");
  });
});
