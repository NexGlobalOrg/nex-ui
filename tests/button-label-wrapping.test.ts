import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

/**
 * Reads one repository source file relative to the test working directory.
 *
 * @remarks
 * Source-level CSS assertions are used because jsdom does not calculate layout.
 *
 * @param filePath - Repository-relative source path.
 *
 * @returns Complete source text.
 */
function readSource(filePath: string): string {
  return readFileSync(filePath, "utf8");
}

describe("button label wrapping", () => {
  it("constrains long action labels inside their container instead of forcing page overflow", () => {
    const buttonStyles = readSource("src/components/actions/button.module.css");
    const showcaseStyles = readSource("showcase/src/showcase.css");

    const buttonRuleEnd = buttonStyles.indexOf("}");
    const buttonRule = buttonStyles.slice(0, buttonRuleEnd);
    expect(buttonRule).toContain("max-width: 100%;");
    expect(buttonRule).toContain("overflow-wrap: anywhere;");
    expect(buttonRule).toContain("white-space: normal;");
    expect(buttonRule).not.toContain("white-space: nowrap;");
    expect(showcaseStyles).toContain(
      ".showcaseRow {\n  display: flex;\n  max-width: 100%;\n  min-width: 0;",
    );
  });
});
