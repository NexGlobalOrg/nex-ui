import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import type { ComponentDocumentation } from "@showcase/documentation/documentation-model.js";
import { showcaseCategories } from "@showcase/documentation/documentation-model.js";
import { componentDocumentations } from "@showcase/documentation/registry.js";
import {
  getShowcaseCategoryPath,
  getShowcaseComponentPath,
  getShowcaseGuidePath,
  showcaseGuides,
} from "@showcase/routing.js";
import { Showcase } from "@showcase/showcase.js";

/**
 * Resolves one component documentation entry by its slug.
 *
 * @param slug - Stable component documentation slug.
 *
 * @throws {Error} When no documentation entry matches the requested slug.
 *
 * @returns The documentation entry for the requested slug.
 */
function getDocumentBySlug(slug: string): ComponentDocumentation {
  const doc = componentDocumentations.find((entry) => entry.slug === slug);
  if (doc === undefined) {
    throw new Error("Missing component documentation " + slug);
  }
  return doc;
}

/**
 * Renders the showcase at one path after updating jsdom history.
 *
 * @param pathname - Root-relative route path to render.
 * @returns The testing-library render result.
 */
function renderShowcaseAt(pathname: string) {
  window.history.replaceState(null, "", pathname);
  return render(<Showcase />);
}

/**
 * Renders one component documentation page by slug.
 *
 * @param slug - Component documentation slug to render.
 * @returns The testing-library render result.
 */
function renderComponentDoc(slug: string) {
  const doc = getDocumentBySlug(slug);
  return renderShowcaseAt(getShowcaseComponentPath(doc));
}

/**
 * Resolves one rendered documentation entry by its slug identifier.
 *
 * @param slug - Documentation slug rendered as the article id.
 *
 * @throws {Error} When the rendered article element is absent.
 *
 * @returns The documentation article element.
 */
function getDocumentationEntry(slug: string): HTMLElement {
  const element = document.getElementById(slug);
  if (element === null) {
    throw new Error("Missing documentation entry " + slug);
  }
  return element;
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  document.title = "";
});

describe("component showcase routing", () => {
  it("renders an overview with category links and no component documentation examples", () => {
    const { container } = renderShowcaseAt("/");

    expect(
      screen.getByRole("heading", { level: 1, name: "Component system" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Nex UI — Component system");
    expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(0);
    for (const category of showcaseCategories) {
      expect(
        screen.getByRole("link", { name: `Browse ${category.label}` }),
      ).toHaveAttribute("href", getShowcaseCategoryPath(category.id));
    }
  });

  it("renders every public component documentation route independently", () => {
    for (const doc of componentDocumentations) {
      const { container } = renderShowcaseAt(getShowcaseComponentPath(doc));
      expect(
        screen.getByRole("heading", { level: 1, name: doc.componentName }),
      ).toBeInTheDocument();
      expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(1);
      expect(document.title).toBe(`${doc.componentName} — Nex UI`);
      const article = getDocumentationEntry(doc.slug);
      for (const section of ["Overview", "Playground", "API"]) {
        expect(
          within(article).getByRole("heading", { level: 2, name: section }),
        ).toBeInTheDocument();
      }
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
        ).toHaveAttribute("aria-expanded", "false");
      }
      cleanup();
    }
  }, 30000);

  it("links every public component from the sidebar without mounting its page", () => {
    const { container } = renderShowcaseAt("/");

    expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(0);
    for (const doc of componentDocumentations) {
      const link = screen.getByRole("link", { name: doc.componentName });
      expect(link).toHaveAttribute("href", getShowcaseComponentPath(doc));
    }
  });

  it("renders one category index with component links and no doc examples", () => {
    const inputs = showcaseCategories.find(
      (category) => category.id === "inputs",
    );
    if (inputs === undefined) {
      throw new Error("Missing inputs category.");
    }
    const { container } = renderShowcaseAt(getShowcaseCategoryPath("inputs"));

    expect(
      screen.getByRole("heading", { level: 1, name: inputs.label }),
    ).toBeInTheDocument();
    expect(document.title).toBe(`${inputs.label} — Nex UI`);
    expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(0);
    const textInputDoc = getDocumentBySlug("text-input");
    expect(
      within(screen.getByRole("main")).getByRole("link", {
        name: new RegExp(textInputDoc.componentName),
      }),
    ).toHaveAttribute("href", getShowcaseComponentPath(textInputDoc));
  });

  it("renders only the selected component route and supports direct deep links", () => {
    const doc = getDocumentBySlug("button");
    const { container } = renderShowcaseAt(getShowcaseComponentPath(doc));

    expect(
      screen.getByRole("heading", { level: 1, name: doc.componentName }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Button — Nex UI");
    expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(1);
    expect(getDocumentationEntry(doc.slug)).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 1, name: "Pagination" }),
    ).not.toBeInTheDocument();
  });

  it("supports link navigation, popstate back-forward updates, and title changes", async () => {
    renderShowcaseAt("/");
    const user = userEvent.setup();

    await user.click(screen.getByRole("link", { name: "Button" }));
    expect(window.location.pathname).toBe("/components/actions/button");
    expect(
      screen.getByRole("heading", { level: 1, name: "Button" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Button — Nex UI");
    expect(screen.getByRole("link", { name: "Button" })).toHaveAttribute(
      "aria-current",
      "page",
    );

    window.history.replaceState(null, "", "/components/inputs/text-input");
    window.dispatchEvent(new PopStateEvent("popstate"));
    expect(
      await screen.findByRole("heading", { level: 1, name: "TextInput" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("TextInput — Nex UI");

    await user.click(
      within(
        screen.getByRole("navigation", { name: "Documentation navigation" }),
      ).getByRole("link", { name: "Overview" }),
    );
    expect(window.location.pathname).toBe("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Component system" }),
    ).toBeInTheDocument();
  });

  it("resolves a component alias route and renders a recoverable not-found page", async () => {
    renderShowcaseAt("/components/button");
    expect(
      screen.getByRole("heading", { level: 1, name: "Button" }),
    ).toBeInTheDocument();

    cleanup();
    renderShowcaseAt("/components/not-a-real-route");
    expect(
      screen.getByRole("heading", { level: 1, name: "Page not found" }),
    ).toBeInTheDocument();
    expect(document.title).toBe("Page not found — Nex UI");
    const user = userEvent.setup();
    await user.click(screen.getByRole("link", { name: "Back to overview" }));
    expect(window.location.pathname).toBe("/");
    expect(
      screen.getByRole("heading", { level: 1, name: "Component system" }),
    ).toBeInTheDocument();
  });

  it("renders the composition guide on its category route", () => {
    renderShowcaseAt(getShowcaseCategoryPath("composition-patterns"));

    expect(
      screen.getByRole("heading", { level: 1, name: "Composition Patterns" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 2,
        name: "Measurable visual identity",
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 3, name: "Product composition" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", {
        level: 3,
        name: "AI-generated anti-patterns to reject",
      }),
    ).toBeInTheDocument();
  });

  it("keeps the empty search example independently editable", () => {
    renderComponentDoc("search-input");

    const searchDoc = getDocumentationEntry("search-input");
    const emptySearch = within(searchDoc).getByRole("searchbox", {
      name: "Empty search",
    });
    const filledSearches = within(searchDoc).getAllByRole("searchbox", {
      name: "Search documents",
    });
    const filledSearch = filledSearches.find(
      (input) => (input as HTMLInputElement).value === "agreement",
    );
    expect(filledSearch).toBeDefined();

    fireEvent.change(emptySearch, { target: { value: "report" } });

    expect(emptySearch).toHaveValue("report");
    expect(filledSearch).toHaveValue("agreement");
    expect(
      within(searchDoc).getByRole("button", { name: "Clear empty search" }),
    ).toBeInTheDocument();
  });

  it("renders separate popover corner triggers and a bottom-aligned motion row on their routes", () => {
    renderComponentDoc("popover");
    const popoverDoc = getDocumentationEntry("popover");
    const stage = popoverDoc.querySelector(".showcasePopoverStage");
    expect(stage).not.toBeNull();
    for (const corner of [
      "top left",
      "top right",
      "bottom left",
      "bottom right",
    ]) {
      const trigger = within(popoverDoc).getByRole("button", { name: corner });
      expect(trigger).toHaveClass("showcasePopoverCorner");
      expect(stage).toContainElement(trigger);
    }

    cleanup();
    renderComponentDoc("motion-presence");
    const motionDoc = getDocumentationEntry("motion-presence");
    const motionButton = within(motionDoc).getByRole("button", {
      name: "Close surface",
    });
    const motionSelect = within(motionDoc).getByRole("combobox", {
      name: /Motion preference/,
    });
    expect(motionButton.closest(".showcaseMotionControls")).toContainElement(
      motionSelect,
    );
  });

  it("allows the pagination gallery demo to change page size", async () => {
    const user = userEvent.setup();
    renderComponentDoc("pagination");

    const paginationDoc = getDocumentationEntry("pagination");
    const pageSizeControls = within(paginationDoc).getAllByRole("combobox", {
      name: /Rows per page/,
    });
    await user.click(pageSizeControls[0]!);
    const options = await screen.findAllByRole("option", { name: "25" });
    await user.click(options[0]!);

    expect(pageSizeControls[0]).toBeVisible();
  });

  it("updates the gallery TextArea counter as text is entered", () => {
    renderComponentDoc("text-area");

    const textAreaDoc = getDocumentationEntry("text-area");
    const description = within(textAreaDoc).getAllByRole("textbox", {
      name: "Description",
    })[0]!;
    fireEvent.change(description, { target: { value: "Agreement" } });

    expect(
      within(textAreaDoc).getByText("9 / 120 characters"),
    ).toBeInTheDocument();
  });

  it("opens the contextual gallery menu and runs a selected action", async () => {
    const user = userEvent.setup();
    renderComponentDoc("dropdown-menu");

    const dropdownDoc = getDocumentationEntry("dropdown-menu");
    await user.click(
      within(dropdownDoc).getAllByRole("button", {
        name: "Actions for Agreement",
      })[0]!,
    );
    const menu = await screen.findByRole("menu", {
      name: "Actions for Agreement",
    });
    expect(menu).toBeInTheDocument();
    expect(screen.getByRole("separator")).toBeInTheDocument();
    await user.click(
      screen.getByRole("menuitem", { name: "Rename Agreement" }),
    );
    expect(screen.getByText("Rename selected")).toBeInTheDocument();
  });

  it("renders the composed gallery dialog with its footer actions and close action", async () => {
    const user = userEvent.setup();
    renderComponentDoc("dialog");

    const dialogDoc = getDocumentationEntry("dialog");
    await user.click(
      within(dialogDoc).getByRole("button", { name: "Open wide dialog" }),
    );

    const dialog = screen.getByRole("dialog", { name: "Example dialog" });
    expect(dialog.className).toContain("_lg_");
    expect(dialog).toHaveAccessibleDescription(
      "This modal is a generic Nex UI surface.",
    );
    const footer = dialog.querySelector("footer");
    expect(footer).toContainElement(
      screen.getByRole("button", { name: "Cancel" }),
    );
    expect(footer).toContainElement(
      screen.getByRole("button", { name: "Save example" }),
    );
    expect(
      screen.getByRole("button", { name: "Close example dialog" }),
    ).toBeInTheDocument();
  });

  it("opens and dismisses the splash preview", () => {
    renderComponentDoc("splash-screen");

    const splashDoc = getDocumentationEntry("splash-screen");
    fireEvent.click(
      within(splashDoc).getByRole("button", { name: "Preview startup" }),
    );
    expect(
      screen.getByRole("progressbar", { name: "Preparing application" }),
    ).toBeInTheDocument();
    fireEvent.click(
      within(splashDoc).getByRole("button", { name: "Close preview" }),
    );
    expect(
      screen.queryByRole("progressbar", { name: "Preparing application" }),
    ).not.toBeInTheDocument();
  });

  it("updates the Button playground preview and copyable source from property controls", async () => {
    const user = userEvent.setup();
    renderComponentDoc("button");

    const buttonDoc = getDocumentationEntry("button");
    await user.click(
      within(buttonDoc).getByRole("switch", { name: "Loading" }),
    );
    let codeText = within(buttonDoc)
      .getAllByLabelText("TSX code")
      .map((element) => element.textContent ?? "")
      .join("\n");
    expect(codeText).toMatch(/<Button[^>]*loading/);

    await user.click(
      within(buttonDoc).getByRole("combobox", { name: /Variant/ }),
    );
    const secondaryOption = await screen.findByRole("option", {
      name: "secondary",
    });
    await user.click(secondaryOption);
    codeText = within(buttonDoc)
      .getAllByLabelText("TSX code")
      .map((element) => element.textContent ?? "")
      .join("\n");
    expect(codeText).toMatch(/<Button[^>]*variant="secondary"/);
  });

  it("copies generated source through the clipboard action", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    renderComponentDoc("button");

    const buttonDoc = getDocumentationEntry("button");
    await user.click(
      within(buttonDoc).getByRole("button", {
        name: "Copy Button playground source",
      }),
    );
    await waitFor(() => {
      expect(writeText).toHaveBeenCalled();
    });
    expect(
      within(buttonDoc).getByRole("button", { name: /Copied/ }),
    ).toBeInTheDocument();
  });

  it("supports dialog and confirmation playground interactions", async () => {
    const user = userEvent.setup();
    renderComponentDoc("dialog");
    const dialogDoc = getDocumentationEntry("dialog");
    await user.click(
      within(dialogDoc).getAllByRole("button", { name: "Open dialog" })[0]!,
    );
    let dialog = screen.getByRole("dialog", { name: "Example dialog" });
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Example dialog" }),
      ).not.toBeInTheDocument();
    });
    await user.click(
      within(dialogDoc).getAllByRole("button", { name: "Open dialog" })[0]!,
    );
    dialog = screen.getByRole("dialog", { name: "Example dialog" });
    await user.click(
      within(dialog).getByRole("button", { name: "Save example" }),
    );

    cleanup();
    renderComponentDoc("alert-dialog");
    const alertDoc = getDocumentationEntry("alert-dialog");
    await user.click(
      within(alertDoc).getByRole("button", { name: "Open alert dialog" }),
    );
    let alertDialog = screen.getByRole("alertdialog", {
      name: "Delete document?",
    });
    await user.click(
      within(alertDialog).getByRole("button", { name: "Cancel" }),
    );
    await waitFor(() => {
      expect(
        screen.queryByRole("alertdialog", { name: "Delete document?" }),
      ).not.toBeInTheDocument();
    });
    await user.click(
      within(alertDoc).getByRole("button", { name: "Open alert dialog" }),
    );
    alertDialog = screen.getByRole("alertdialog", { name: "Delete document?" });
    await user.click(
      within(alertDialog).getByRole("button", { name: "Delete document" }),
    );

    await user.click(
      within(alertDoc).getByRole("button", { name: "Delete document" }),
    );
    alertDialog = screen.getByRole("alertdialog", { name: "Delete document?" });
    await user.click(
      within(alertDialog).getByRole("button", { name: "Keep document" }),
    );
    await user.click(
      within(alertDoc).getByRole("button", { name: "Delete document" }),
    );
    alertDialog = screen.getByRole("alertdialog", { name: "Delete document?" });
    await user.click(
      within(alertDialog).getByRole("button", { name: "Delete document" }),
    );
  });

  it("supports popover and dropdown menu playground interactions", async () => {
    const user = userEvent.setup();
    renderComponentDoc("popover");
    const popoverDoc = getDocumentationEntry("popover");
    const popoverTrigger = within(popoverDoc).getByRole("button", {
      name: "Anchored popover",
    });
    fireEvent.click(popoverTrigger);
    expect(
      screen.getByText(/The popover follows its anchor/),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
    fireEvent.click(popoverTrigger);
    fireEvent.click(popoverTrigger);

    cleanup();
    renderComponentDoc("dropdown-menu");
    const dropdownDoc = getDocumentationEntry("dropdown-menu");
    const triggers = within(dropdownDoc).getAllByRole("button", {
      name: "Actions for Agreement",
    });
    for (const itemName of [
      "Rename Agreement",
      "Duplicate Agreement",
      "Delete Agreement",
    ]) {
      await user.click(triggers[0]!);
      await user.click(await screen.findByRole("menuitem", { name: itemName }));
    }
    for (const itemName of [
      "Rename Agreement",
      "Duplicate Agreement",
      "Delete Agreement",
    ]) {
      await user.click(triggers[1]!);
      await user.click(await screen.findByRole("menuitem", { name: itemName }));
    }
  });

  it("supports toast playground and example interactions", async () => {
    const user = userEvent.setup();
    renderComponentDoc("toast");
    const toastDoc = getDocumentationEntry("toast");
    await user.click(
      within(toastDoc).getByRole("button", { name: "Show toast" }),
    );
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Undo" }),
      ).not.toBeInTheDocument();
    });
    await user.click(
      within(toastDoc).getByRole("button", { name: "Show toast" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" }),
    );
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Dismiss notification" }),
      ).not.toBeInTheDocument();
    });

    await user.click(
      within(toastDoc).getByRole("button", { name: "Show saved toast" }),
    );
    await user.click(screen.getByRole("button", { name: "Undo" }));
    await waitFor(() => {
      expect(
        screen.queryByRole("button", { name: "Undo" }),
      ).not.toBeInTheDocument();
    });
    await user.click(
      within(toastDoc).getByRole("button", { name: "Show saved toast" }),
    );
    await user.click(
      screen.getByRole("button", { name: "Dismiss notification" }),
    );
  });

  it("supports filter chip and pagination playground interactions", async () => {
    const user = userEvent.setup();
    renderComponentDoc("filter-chip");
    const filterDoc = getDocumentationEntry("filter-chip");
    for (const removeButton of within(filterDoc).getAllByRole("button", {
      name: /^Remove .* filter$/,
    })) {
      await user.click(removeButton);
    }
    await user.click(
      within(filterDoc).getByRole("button", { name: "Restore filters" }),
    );

    cleanup();
    renderComponentDoc("pagination");
    const paginationDoc = getDocumentationEntry("pagination");
    const nextPageButtons = within(paginationDoc).getAllByRole("button", {
      name: "Next page",
    });
    await user.click(nextPageButtons[0]!);
    const pageSizeControls = within(paginationDoc).getAllByRole("combobox", {
      name: /Rows per page/,
    });
    await user.click(pageSizeControls[0]!);
    await user.click(await screen.findByRole("option", { name: "25" }));
  });

  it("renders each standalone guide page directly with an active sidebar link", () => {
    for (const guide of showcaseGuides) {
      const { container } = renderShowcaseAt(getShowcaseGuidePath(guide.id));
      expect(
        screen.getByRole("heading", { level: 1, name: guide.label }),
      ).toBeInTheDocument();
      expect(document.title).toBe(`${guide.label} — Nex UI`);
      expect(container.querySelectorAll(".showcaseDoc")).toHaveLength(1);
      const nav = screen.getByRole("navigation", {
        name: "Documentation navigation",
      });
      const link = within(nav).getByRole("link", { name: guide.label });
      expect(link).toHaveAttribute("href", getShowcaseGuidePath(guide.id));
      expect(link).toHaveAttribute("aria-current", "page");
      cleanup();
    }
  });

  it("renders the getting started guide on its category route", () => {
    renderShowcaseAt(getShowcaseCategoryPath("getting-started"));
    expect(
      screen.getByRole("heading", { level: 1, name: "Getting started" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: "Adopt the package" }),
    ).toBeInTheDocument();
  });

  it("renders sidebar sections and highlights the selected component", () => {
    renderShowcaseAt("/components/actions/button");
    const nav = screen.getByRole("navigation", {
      name: "Documentation navigation",
    });
    for (const heading of ["Getting started", "Foundations", "Components"]) {
      expect(
        within(nav).getByRole("heading", { level: 2, name: heading }),
      ).toBeInTheDocument();
    }
    expect(
      within(nav).getByRole("link", { name: "Installation" }),
    ).toHaveAttribute("href", getShowcaseGuidePath("installation"));
    expect(
      within(nav).getByRole("link", { name: "Design tokens" }),
    ).toHaveAttribute("href", getShowcaseGuidePath("design-tokens"));
    expect(
      within(nav).getByRole("link", { name: "Accessibility" }),
    ).toHaveAttribute("href", getShowcaseGuidePath("accessibility"));

    const buttonLink = within(nav).getByRole("link", { name: "Button" });
    expect(buttonLink).toHaveAttribute("aria-current", "page");
    expect(buttonLink).toHaveClass("showcaseNavLinkActive");
    expect(within(nav).getByRole("button", { name: "Actions" })).toHaveClass(
      "showcaseNavToggleActive",
    );
    expect(
      within(nav).getByRole("link", { name: "TextInput" }),
    ).not.toHaveAttribute("aria-current");
  });

  it("collapses category groups and preserves expansion state across navigation", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");
    const inputsToggle = screen.getByRole("button", { name: "Inputs" });
    expect(inputsToggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "TextInput" })).toBeInTheDocument();

    await user.click(inputsToggle);
    expect(inputsToggle).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: "TextInput" }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Getting started" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Getting started" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Inputs" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(
      screen.queryByRole("link", { name: "TextInput" }),
    ).not.toBeInTheDocument();
  });

  it("opens an accessible mobile drawer with shared navigation state and focus handling", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");
    const menuButton = screen.getByRole("button", {
      name: "Open navigation menu",
    });

    await user.click(screen.getByRole("button", { name: "Inputs" }));
    await user.click(menuButton);
    let dialog = screen.getByRole("dialog", { name: "Navigation menu" });
    expect(
      within(dialog).getByRole("button", { name: "Inputs" }),
    ).toHaveAttribute("aria-expanded", "false");
    expect(
      within(dialog).getByRole("button", { name: "Close navigation menu" }),
    ).toHaveFocus();

    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("dialog", { name: "Navigation menu" }),
    ).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();

    await user.click(menuButton);
    dialog = screen.getByRole("dialog", { name: "Navigation menu" });
    await user.click(within(dialog).getByRole("button", { name: "Inputs" }));
    expect(
      within(dialog).getByRole("button", { name: "Inputs" }),
    ).toHaveAttribute("aria-expanded", "true");

    await user.click(screen.getByRole("button", { name: "Close navigation" }));
    expect(
      screen.queryByRole("dialog", { name: "Navigation menu" }),
    ).not.toBeInTheDocument();
    expect(menuButton).toHaveFocus();
    expect(screen.getByRole("link", { name: "TextInput" })).toBeInTheDocument();

    await user.click(menuButton);
    dialog = screen.getByRole("dialog", { name: "Navigation menu" });
    await user.click(within(dialog).getByRole("link", { name: "Button" }));
    expect(window.location.pathname).toBe("/components/actions/button");
    expect(
      screen.queryByRole("dialog", { name: "Navigation menu" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 1, name: "Button" }),
    ).toBeInTheDocument();
  });

  it("supports input playground interactions", async () => {
    const user = userEvent.setup();
    renderComponentDoc("select");
    const selectDoc = getDocumentationEntry("select");
    await user.click(
      within(selectDoc).getAllByRole("combobox", {
        name: /Notification priority/,
      })[0]!,
    );
    await user.click(
      await screen.findByRole("option", { name: "All activity" }),
    );

    cleanup();
    renderComponentDoc("checkbox-group");
    const checkboxGroupDoc = getDocumentationEntry("checkbox-group");
    const productChoices = within(checkboxGroupDoc).getAllByRole("checkbox", {
      name: "Product updates",
    });
    await user.click(productChoices[0]!);
    await user.click(productChoices[1]!);

    cleanup();
    renderComponentDoc("radio-group");
    const radioDoc = getDocumentationEntry("radio-group");
    await user.click(
      within(radioDoc).getAllByRole("radio", { name: /All activity/ })[0]!,
    );

    cleanup();
    renderComponentDoc("file-upload");
    const uploadDoc = getDocumentationEntry("file-upload");
    await user.click(
      within(uploadDoc).getAllByRole("combobox", { name: /Status/ })[0]!,
    );
    await user.click(await screen.findByRole("option", { name: "error" }));
    await user.click(
      within(uploadDoc).getAllByRole("button", { name: "Retry" })[0]!,
    );
    await user.click(
      within(uploadDoc).getAllByRole("button", {
        name: "Remove quarterly report",
      })[0]!,
    );
  });
});
