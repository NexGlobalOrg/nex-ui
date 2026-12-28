import { describe, expect, it } from "vitest";

import {
  getPlaygroundInitialValues,
  jsxSnippet,
  readPlaygroundBoolean,
  readPlaygroundOption,
  showcaseCategories,
} from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import { storyExample } from "@showcase/documentation/story-examples.js";

describe("showcase documentation model", () => {
  it("builds initial values and reads typed playground controls", () => {
    const controls = [
      {
        defaultValue: "secondary",
        id: "variant",
        kind: "select" as const,
        label: "Variant",
        options: ["primary", "secondary"],
      },
      {
        defaultValue: true,
        id: "loading",
        kind: "boolean" as const,
        label: "Loading",
      },
    ];
    const values = getPlaygroundInitialValues(controls);

    expect(values).toEqual({ loading: true, variant: "secondary" });
    expect(readPlaygroundBoolean(values, "loading")).toBe(true);
    expect(readPlaygroundBoolean(values, "missing")).toBe(false);
    expect(
      readPlaygroundOption(
        values,
        "variant",
        ["primary", "secondary"] as const,
        "primary",
      ),
    ).toBe("secondary");
    expect(
      readPlaygroundOption(values, "variant", ["primary"] as const, "primary"),
    ).toBe("primary");
    expect(
      readPlaygroundOption(
        { variant: true },
        "variant",
        ["primary"],
        "primary",
      ),
    ).toBe("primary");
  });

  it("formats JSX snippets with omitted false attributes and typed values", () => {
    expect(
      jsxSnippet(
        "Button",
        { disabled: false, loading: true, variant: "primary" },
        "Save",
      ),
    ).toBe('<Button loading variant="primary">Save</Button>');
    expect(jsxSnippet("Spinner", { label: undefined, size: 24 })).toBe(
      "<Spinner size={24} />",
    );
  });

  it("orders unique documentation entries across canonical categories", () => {
    const names = componentDocumentations.map((doc) => doc.componentName);
    const slugs = componentDocumentations.map((doc) => doc.slug);

    expect(componentDocumentations).toHaveLength(48);
    expect(new Set(names).size).toBe(names.length);
    expect(new Set(slugs).size).toBe(slugs.length);
    expect(showcaseCategories.map((category) => category.label)).toEqual([
      "Getting Started",
      "Foundations",
      "Actions",
      "Inputs",
      "Data Display",
      "Layout",
      "Feedback",
      "Overlays",
      "Motion",
      "Composition Patterns",
    ]);
  });

  it("throws a clear error when a story example slug is missing", () => {
    expect(() =>
      storyExample("missing-story", "missing", "Missing", "Missing", "<div />"),
    ).toThrow('Showcase story "missing-story" is missing');
  });
});
