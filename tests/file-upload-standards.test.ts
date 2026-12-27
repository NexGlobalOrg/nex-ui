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

describe("file upload presentation standards", () => {
  it("keeps a compact token-based dropzone with transition and reduced motion", () => {
    const dropzone = readSource(
      "src/components/inputs/file-dropzone.module.css",
    );
    const component = readSource(
      "src/components/inputs/file-dropzone.component.tsx",
    );

    expect(dropzone).toContain("min-height: 5.5rem;");
    expect(dropzone).toContain("padding: var(--nex-space-3);");
    expect(dropzone).toContain("border-color var(--nex-motion-fast)");
    expect(dropzone).toContain("prefers-reduced-motion: reduce");
    expect(component).toContain('name="arrow-up"');
  });

  it("uses a structured file item with token padding, semantic states and transitions", () => {
    const upload = readSource("src/components/inputs/file-upload.module.css");
    const component = readSource(
      "src/components/inputs/file-upload.component.tsx",
    );

    expect(upload).toContain("grid-template-columns: auto minmax(0, 1fr);");
    expect(upload).toContain("padding: var(--nex-space-3);");
    expect(upload).toContain("border-color: var(--nex-color-danger-border);");
    expect(upload).toContain("var(--nex-color-success)");
    expect(upload).toContain("prefers-reduced-motion: reduce");
    expect(component).toContain('name="file-text"');
    expect(component).toContain('name="alert-circle"');
    expect(component).toContain('name="check"');
  });
});
