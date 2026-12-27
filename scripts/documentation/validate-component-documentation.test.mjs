import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

import { describe, expect, it } from "vitest";

import { componentReference } from "@showcase/generated/component-reference.js";
import {
  inspectComponentDocumentation,
  isCallbackProperty,
  readDefaultValue,
} from "./validate-component-documentation.mjs";

/**
 * Verifies component documentation coverage against the repository showcase.
 *
 * @returns No value.
 */
describe("component documentation validation", () => {
  it("passes for the repository showcase documentation", async () => {
    const findings = await inspectComponentDocumentation(process.cwd());
    expect(findings).toEqual([]);
  });

  it("derives documented defaults and callback classification from contracts", () => {
    expect(readDefaultValue("Visual intent; defaults to `primary`.")).toBe(
      "primary",
    );
    expect(
      readDefaultValue("Maximum measured progress value; defaults to 100."),
    ).toBe("100");
    expect(readDefaultValue("No fallback is documented.")).toBeNull();
    expect(isCallbackProperty("onOpenChange", "(open: boolean) => void")).toBe(
      true,
    );
    expect(isCallbackProperty("loadOptions", "() => Promise<void>")).toBe(true);
    expect(isCallbackProperty("variant", "ButtonVariant")).toBe(false);

    const buttonVariant = componentReference.Button?.properties.find(
      (property) => property.name === "variant",
    );
    expect(buttonVariant?.defaultValue).toBe("primary");
    expect(buttonVariant?.callback).toBe(false);
    const dialogCallback = componentReference.Dialog?.properties.find(
      (property) => property.name === "onOpenChange",
    );
    expect(dialogCallback?.callback).toBe(true);
  });

  it("reports incomplete documentation content and example fields", async () => {
    const rootDirectory = await mkdtemp(join(tmpdir(), "nex-ui-docs-content-"));
    try {
      await mkdir(join(rootDirectory, "src", "components"), {
        recursive: true,
      });
      await mkdir(join(rootDirectory, "showcase", "src", "documentation"), {
        recursive: true,
      });
      await writeFile(
        join(rootDirectory, "src", "index.ts"),
        [
          'export { Button } from "@/components/button.component.js";',
          'export type { ButtonProps } from "@/components/button.component.js";',
        ].join("\n"),
        "utf8",
      );
      await writeFile(
        join(rootDirectory, "src", "components", "button.component.tsx"),
        [
          "export interface ButtonProps {",
          "  /** Visible button label. */",
          "  readonly label: string;",
          "}",
        ].join("\n"),
        "utf8",
      );
      await writeFile(
        join(
          rootDirectory,
          "showcase",
          "src",
          "documentation",
          "button-docs.ts",
        ),
        `export const buttonDocumentation = {
  componentName: "Button",
  slug: "button",
  category: "actions",
  summary: "",
  purpose: "Purpose.",
  usage: [],
  avoid: ["Avoid."],
  importExample: 'import { Button } from "@nexglobalorg/nex-ui";',
  examples: [
    {
      id: "example",
      title: "",
      description: "Description.",
      code: "<Button />",
      render: () => null,
    },
  ],
  variants: [],
  sizes: [],
  states: ["Default."],
  keyboard: ["Keyboard."],
  accessibility: ["Accessibility."],
  responsive: "Responsive.",
  theme: "Theme.",
  motion: "Motion.",
  composition: "Composition.",
  mistakes: ["Mistake."],
  recommended: ["Recommended."],
  discouraged: ["Discouraged."],
  propsTypes: ["ButtonProps"],
};
`,
        "utf8",
      );
      const findings = await inspectComponentDocumentation(rootDirectory);
      const joined = findings.join("\n");
      expect(joined).toContain(
        'Button documentation field "summary" must contain a non-empty string.',
      );
      expect(joined).toContain(
        'Button documentation field "usage" must contain at least one entry.',
      );
      expect(joined).toContain(
        'Button example 1 field "title" must contain a non-empty string.',
      );
    } finally {
      await rm(rootDirectory, { force: true, recursive: true });
    }
  });

  it("reports public components without documentation and stale references", async () => {
    const rootDirectory = await mkdtemp(join(tmpdir(), "nex-ui-docs-check-"));
    try {
      await mkdir(join(rootDirectory, "src", "components"), {
        recursive: true,
      });
      await writeFile(
        join(rootDirectory, "src", "index.ts"),
        [
          'export { Button } from "@/components/button.component.js";',
          'export type { ButtonProps } from "@/components/button.component.js";',
        ].join("\n"),
        "utf8",
      );
      await writeFile(
        join(rootDirectory, "src", "components", "button.component.tsx"),
        [
          "export interface ButtonProps {",
          "  /** Visible button label. */",
          "  readonly label: string;",
          "}",
        ].join("\n"),
        "utf8",
      );
      const findings = await inspectComponentDocumentation(rootDirectory);
      expect(findings.join("\n")).toContain(
        "Public component Button has no showcase documentation entry",
      );
      expect(findings.join("\n")).toContain(
        "generated component reference is out of date",
      );
    } finally {
      await rm(rootDirectory, { force: true, recursive: true });
    }
  });
});
