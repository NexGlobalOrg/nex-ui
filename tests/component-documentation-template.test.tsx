import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import type { ComponentDocumentation } from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import { getShowcaseComponentPath } from "@showcase/routing.js";
import { Showcase } from "@showcase/showcase.js";

/**
 * Resolves one component documentation entry by slug.
 *
 * @param slug - Stable documentation slug.
 *
 * @throws {Error} When no documentation entry matches the slug.
 *
 * @returns Matching documentation metadata.
 */
function getDocumentation(slug: string): ComponentDocumentation {
  const doc = componentDocumentations.find((entry) => entry.slug === slug);
  if (doc === undefined) {
    throw new Error(`Missing component documentation ${slug}.`);
  }
  return doc;
}

/**
 * Renders the showcase at one component documentation route.
 *
 * @param slug - Component documentation slug to render.
 *
 * @throws {Error} When the rendered showcase omits the article element.
 *
 * @returns The rendered documentation article element.
 */
function renderComponentDoc(slug: string): HTMLElement {
  const doc = getDocumentation(slug);
  window.history.replaceState(null, "", getShowcaseComponentPath(doc));
  render(<Showcase />);
  const article = document.getElementById(doc.slug);
  if (article === null) {
    throw new Error(`Missing rendered documentation article ${doc.slug}.`);
  }
  return article;
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  document.title = "";
});

describe("standardized component documentation template", () => {
  it("renders Overview, Playground, and API with no repeated fields", () => {
    const doc = getDocumentation("button");
    const article = renderComponentDoc("button");
    const overview = article.querySelector<HTMLElement>(
      '[data-doc-section="overview"]',
    );
    const playground = article.querySelector<HTMLElement>(
      '[data-doc-section="playground"]',
    );
    const api = article.querySelector<HTMLElement>('[data-doc-section="api"]');
    expect(overview).not.toBeNull();
    expect(playground).not.toBeNull();
    expect(api).not.toBeNull();
    if (overview === null || playground === null || api === null) {
      throw new Error("Missing documentation primary sections.");
    }

    expect(
      within(article).getByRole("heading", { level: 2, name: "Overview" }),
    ).toBeInTheDocument();
    expect(
      within(article).getByRole("heading", { level: 2, name: "Playground" }),
    ).toBeInTheDocument();
    expect(
      within(article).getByRole("heading", { level: 2, name: "API" }),
    ).toBeInTheDocument();

    expect(within(overview).getByText(doc.purpose)).toBeInTheDocument();
    expect(within(overview).getByText(doc.usage[0]!)).toBeInTheDocument();
    expect(within(overview).getByText(doc.avoid[0]!)).toBeInTheDocument();
    expect(
      within(overview).getByLabelText("TypeScript code"),
    ).toBeInTheDocument();
    expect(
      within(overview).getByRole("heading", {
        level: 4,
        name: doc.examples[0]!.title,
      }),
    ).toBeInTheDocument();
    expect(within(overview).getByText("Variants")).toBeInTheDocument();
    expect(within(overview).getByText("Sizes")).toBeInTheDocument();
    expect(within(overview).getByText("States")).toBeInTheDocument();
    expect(within(overview).getByText(doc.states[0]!)).toBeInTheDocument();
    expect(within(article).getAllByText(doc.purpose)).toHaveLength(1);

    expect(
      within(playground).getByRole("switch", { name: "Loading" }),
    ).toBeInTheDocument();
    expect(within(playground).getAllByLabelText("TSX code")).toHaveLength(1);

    expect(
      within(api).getByRole("heading", { level: 3, name: "Properties" }),
    ).toBeInTheDocument();
    expect(
      within(api).getByRole("heading", { level: 3, name: "Callbacks" }),
    ).toBeInTheDocument();
    expect(
      within(api).getByRole("heading", { level: 3, name: "Exported types" }),
    ).toBeInTheDocument();
    expect(
      within(api).getByRole("heading", {
        level: 3,
        name: "Technical contracts",
      }),
    ).toBeInTheDocument();

    const propertiesTable = within(api).getByRole("table", {
      name: "Button declared properties",
    });
    const variantRow = within(propertiesTable)
      .getByText("variant")
      .closest("tr");
    expect(variantRow).not.toBeNull();
    if (variantRow === null) {
      throw new Error("Missing variant property row.");
    }
    expect(within(variantRow).getByText("primary")).toBeInTheDocument();
    expect(
      within(api).getByText("This contract declares no callback props."),
    ).toBeInTheDocument();
  });

  it("partitions callback properties from declared properties", () => {
    const article = renderComponentDoc("dialog");
    const propertiesTable = within(article).getByRole("table", {
      name: "Dialog declared properties",
    });
    const callbacksTable = within(article).getByRole("table", {
      name: "Dialog callback props",
    });

    const sizeRow = within(propertiesTable).getByText("size").closest("tr");
    expect(sizeRow).not.toBeNull();
    if (sizeRow === null) {
      throw new Error("Missing size property row.");
    }
    expect(within(sizeRow).getByText("md")).toBeInTheDocument();
    expect(
      within(propertiesTable).queryByText("onOpenChange"),
    ).not.toBeInTheDocument();
    expect(
      within(callbacksTable).getByText("onOpenChange"),
    ).toBeInTheDocument();
    expect(within(callbacksTable).getByText("onClose")).toBeInTheDocument();
  });

  it("uses progressive disclosure for preserved technical contracts", async () => {
    const user = userEvent.setup();
    const doc = getDocumentation("button");
    const article = renderComponentDoc("button");

    const motionButton = within(article).getByRole("button", {
      name: "Motion behavior",
    });
    expect(motionButton).toHaveAttribute("aria-expanded", "false");
    const motionRegionId = motionButton.getAttribute("aria-controls");
    expect(motionRegionId).not.toBeNull();
    const motionRegion = document.getElementById(motionRegionId ?? "");
    expect(motionRegion).not.toBeNull();
    if (motionRegion === null) {
      throw new Error("Missing motion contract region.");
    }
    expect(motionRegion).toHaveAttribute("hidden");
    expect(within(article).getAllByText(doc.motion)).toHaveLength(1);

    await user.click(motionButton);
    expect(motionButton).toHaveAttribute("aria-expanded", "true");
    expect(motionRegion).not.toHaveAttribute("hidden");
    expect(within(motionRegion).getByText(doc.motion)).toBeInTheDocument();

    await user.click(motionButton);
    expect(motionButton).toHaveAttribute("aria-expanded", "false");
    expect(motionRegion).toHaveAttribute("hidden");

    const themeButton = within(article).getByRole("button", {
      name: "Theme compatibility",
    });
    themeButton.focus();
    await user.keyboard("{Enter}");
    expect(themeButton).toHaveAttribute("aria-expanded", "true");
    expect(within(article).getAllByText(doc.theme)).toHaveLength(1);

    for (const contract of [
      "Keyboard interaction",
      "Accessibility considerations",
      "Responsive behavior",
      "Theme compatibility",
      "Motion behavior",
      "Composition patterns",
      "Implementation mistakes",
    ]) {
      expect(
        within(article).getByRole("button", { name: contract }),
      ).toBeInTheDocument();
    }

    const compositionButton = within(article).getByRole("button", {
      name: "Composition patterns",
    });
    await user.click(compositionButton);
    expect(within(article).getAllByText(doc.composition)).toHaveLength(1);
    expect(within(article).getAllByText(doc.recommended[0]!)).toHaveLength(1);
    expect(within(article).getAllByText(doc.discouraged[0]!)).toHaveLength(1);
    expect(within(article).getAllByText(doc.keyboard[0]!)).toHaveLength(1);
    expect(within(article).getAllByText(doc.accessibility[0]!)).toHaveLength(1);
    expect(within(article).getAllByText(doc.responsive)).toHaveLength(1);
    expect(within(article).getAllByText(doc.mistakes[0]!)).toHaveLength(1);
  });

  it("renders the Playground fallback for components without playground metadata", () => {
    const article = renderComponentDoc("card");
    const playground = article.querySelector<HTMLElement>(
      '[data-doc-section="playground"]',
    );
    expect(playground).not.toBeNull();
    if (playground === null) {
      throw new Error("Missing playground section.");
    }
    expect(
      within(playground).getByRole("heading", {
        level: 2,
        name: "Playground",
      }),
    ).toBeInTheDocument();
    expect(
      within(playground).getByText(/no interactive playground properties/),
    ).toBeInTheDocument();
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});
