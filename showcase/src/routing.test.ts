import { describe, expect, it } from "vitest";

import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import {
  buildShowcaseHref,
  getShowcaseAssetPath,
  getShowcaseCategoryPath,
  getShowcaseComponentPath,
  getShowcaseGuidePath,
  getShowcaseHomePath,
  normalizeShowcaseBasePath,
  parseShowcasePath,
  resolveShowcasePath,
  showcaseGuides,
  showcaseHomePath,
  stripShowcaseBasePath,
} from "@showcase/routing.js";

describe("showcase routing", () => {
  it("resolves home routes and the components alias", () => {
    expect(parseShowcasePath("/")).toEqual({ kind: "home" });
    expect(parseShowcasePath("")).toEqual({ kind: "home" });
    expect(parseShowcasePath("/components")).toEqual({ kind: "home" });
    expect(parseShowcasePath("/components/")).toEqual({ kind: "home" });
    expect(parseShowcasePath(showcaseHomePath)).toEqual({ kind: "home" });
  });

  it("resolves every category path regardless of suffix syntax", () => {
    for (const category of showcaseCategories) {
      const path = getShowcaseCategoryPath(category.id);
      expect(parseShowcasePath(path)).toEqual({
        kind: "category",
        categoryId: category.id,
      });
      expect(parseShowcasePath(`${path}/?tab=preview#example`)).toEqual({
        kind: "category",
        categoryId: category.id,
      });
    }
  });

  it("resolves every component route canonically and by unique slug alias", () => {
    for (const doc of componentDocumentations) {
      const path = getShowcaseComponentPath(doc);
      expect(parseShowcasePath(path)).toEqual({
        kind: "component",
        categoryId: doc.category,
        slug: doc.slug,
      });
      expect(parseShowcasePath(`/components/${doc.slug}`)).toEqual({
        kind: "component",
        categoryId: doc.category,
        slug: doc.slug,
      });
      const resolved = resolveShowcasePath(path);
      expect(resolved.category?.id).toBe(doc.category);
      expect(resolved.doc?.componentName).toBe(doc.componentName);
    }
  });

  it("resolves every guide route with suffixes and metadata", () => {
    for (const guide of showcaseGuides) {
      const path = getShowcaseGuidePath(guide.id);
      expect(path).toBe(`/docs/${guide.id}`);
      expect(parseShowcasePath(path)).toEqual({
        kind: "guide",
        guideId: guide.id,
      });
      expect(parseShowcasePath(`${path}/?tab=usage#install`)).toEqual({
        kind: "guide",
        guideId: guide.id,
      });
      const resolved = resolveShowcasePath(path);
      expect(resolved.guide?.label).toBe(guide.label);
      expect(resolved.category).toBeUndefined();
      expect(resolved.doc).toBeUndefined();
    }
  });

  it("rejects unknown or malformed guide routes", () => {
    expect(parseShowcasePath("/docs")).toEqual({ kind: "not-found" });
    expect(parseShowcasePath("/docs/unknown-guide")).toEqual({
      kind: "not-found",
    });
    expect(parseShowcasePath("/docs/getting-started/extra")).toEqual({
      kind: "not-found",
    });
  });

  it("resolves the composition guide category and unknown routes", () => {
    expect(parseShowcasePath("/components/composition-patterns")).toEqual({
      kind: "category",
      categoryId: "composition-patterns",
    });
    expect(parseShowcasePath("/unknown")).toEqual({ kind: "not-found" });
    expect(parseShowcasePath("/components/unknown-category")).toEqual({
      kind: "not-found",
    });
    expect(parseShowcasePath("/components/inputs/unknown-component")).toEqual({
      kind: "not-found",
    });
    expect(parseShowcasePath("/components/actions/text-input")).toEqual({
      kind: "not-found",
    });
    expect(parseShowcasePath("/components/%E0%A4%A")).toEqual({
      kind: "not-found",
    });
    expect(parseShowcasePath("/components/inputs/text-input/extra")).toEqual({
      kind: "not-found",
    });
  });

  it("normalizes and strips the GitHub Pages base path", () => {
    expect(normalizeShowcaseBasePath("/")).toBe("");
    expect(normalizeShowcaseBasePath("")).toBe("");
    expect(normalizeShowcaseBasePath("/nex-ui/")).toBe("/nex-ui");
    expect(normalizeShowcaseBasePath("nex-ui/")).toBe("/nex-ui");
    expect(normalizeShowcaseBasePath("/nex-ui//")).toBe("/nex-ui");
    expect(stripShowcaseBasePath("/nex-ui", "/nex-ui")).toBe("/");
    expect(stripShowcaseBasePath("/nex-ui/", "/nex-ui")).toBe("/");
    expect(stripShowcaseBasePath("/nex-ui/components/actions", "/nex-ui")).toBe(
      "/components/actions",
    );
    expect(stripShowcaseBasePath("/components/actions", "/nex-ui")).toBe(
      "/components/actions",
    );
    expect(stripShowcaseBasePath("/components/actions", "")).toBe(
      "/components/actions",
    );
  });

  it("builds base-prefixed hrefs, routes, and asset paths", () => {
    expect(buildShowcaseHref("/", "")).toBe("/");
    expect(buildShowcaseHref("/components", "")).toBe("/components");
    expect(getShowcaseHomePath("/nex-ui")).toBe("/nex-ui/");
    expect(buildShowcaseHref("/", "/nex-ui")).toBe("/nex-ui/");
    expect(buildShowcaseHref("docs/getting-started", "/nex-ui")).toBe(
      "/nex-ui/docs/getting-started",
    );
    expect(getShowcaseCategoryPath("actions", "/nex-ui")).toBe(
      "/nex-ui/components/actions",
    );
    expect(
      getShowcaseComponentPath(
        { category: "actions", slug: "button" },
        "/nex-ui",
      ),
    ).toBe("/nex-ui/components/actions/button");
    expect(getShowcaseGuidePath("installation", "/nex-ui")).toBe(
      "/nex-ui/docs/installation",
    );
    expect(
      getShowcaseAssetPath("/branding/nex-ui-logo-light.svg", "/nex-ui"),
    ).toBe("/nex-ui/branding/nex-ui-logo-light.svg");
    expect(getShowcaseAssetPath("branding/nex-ui-icon-dark.svg", "")).toBe(
      "/branding/nex-ui-icon-dark.svg",
    );
  });

  it("resolves routes when browser pathnames include the base path", () => {
    expect(parseShowcasePath("/nex-ui", "/nex-ui")).toEqual({ kind: "home" });
    expect(parseShowcasePath("/nex-ui/", "/nex-ui")).toEqual({ kind: "home" });
    expect(
      parseShowcasePath("/nex-ui/components/actions/button", "/nex-ui"),
    ).toEqual({ kind: "component", categoryId: "actions", slug: "button" });
    expect(
      parseShowcasePath("/nex-ui/docs/getting-started", "/nex-ui"),
    ).toEqual({ kind: "guide", guideId: "getting-started" });
    expect(
      resolveShowcasePath("/nex-ui/components/inputs/select", "/nex-ui").doc
        ?.slug,
    ).toBe("select");
    expect(parseShowcasePath("/other/components/actions", "/nex-ui")).toEqual({
      kind: "not-found",
    });
  });
});
