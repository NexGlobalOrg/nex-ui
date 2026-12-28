import { readFileSync } from "node:fs";
import { join } from "node:path";

import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import { AsyncSelect } from "@/components/inputs/async-select.component.js";
import type { AsyncSelectPage } from "@/components/inputs/async-select.component.js";
import { MultiSelect } from "@/components/inputs/multi-select.component.js";
import { Select } from "@/components/inputs/select.component.js";
import { FilterPopover } from "@/components/overlays/filter-popover.component.js";
import { DropdownMenu } from "@/components/overlays/dropdown-menu.component.js";
import { CommandSearch } from "@/components/overlays/command-search.component.js";
import { MotionProvider } from "@/providers/motion-provider.js";

/**
 * Long option text that must not widen dropdown surfaces.
 */
const longOptionLabel =
  "Extremely long option label that should truncate or wrap instead of widening the dropdown beyond its trigger or available viewport";

/**
 * Shared placement assertion for dropdown surfaces.
 */
const bottomPlacement = "bottom-start";

/**
 * Shared upward placement assertion for flipped dropdown surfaces.
 */
const topPlacement = "top-start";

/**
 * Cleanup callbacks registered by geometry and viewport helpers.
 */
const cleanupCallbacks: Array<() => void> = [];

/**
 * Overrides one global property and registers its restoration.
 *
 * @param target - Object whose property is replaced.
 * @param key - Property name to override.
 * @param value - Replacement value.
 * @returns No value; restores the original descriptor after each test.
 */
function overrideProperty(target: object, key: string, value: unknown): void {
  const descriptor = Object.getOwnPropertyDescriptor(target, key);
  Object.defineProperty(target, key, { configurable: true, value });
  cleanupCallbacks.push(() => {
    if (descriptor === undefined) {
      Reflect.deleteProperty(target, key);
    } else {
      Object.defineProperty(target, key, descriptor);
    }
  });
}

/**
 * Defines the layout viewport size used by Floating UI measurements.
 *
 * @param width - Viewport width in CSS pixels.
 * @param height - Viewport height in CSS pixels.
 * @returns No value; values restore after each test.
 */
function setViewport(width: number, height: number): void {
  overrideProperty(window, "innerWidth", width);
  overrideProperty(window, "innerHeight", height);
  overrideProperty(document.documentElement, "clientWidth", width);
  overrideProperty(document.documentElement, "clientHeight", height);
}

/**
 * Mocks an element's client rectangle.
 *
 * @param element - Element measured by Floating UI.
 * @param x - Left coordinate.
 * @param y - Top coordinate.
 * @param width - Rectangle width.
 * @param height - Rectangle height.
 * @returns No value; the mock restores after each test.
 */
function mockRect(
  element: HTMLElement,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  overrideProperty(
    element,
    "getBoundingClientRect",
    () => new DOMRect(x, y, width, height),
  );
}

/**
 * Mocks the floating element's measured box dimensions.
 *
 * @param element - Floating surface element.
 * @param width - Measured width in CSS pixels.
 * @param height - Measured height in CSS pixels.
 * @returns No value; values restore after each test.
 */
function mockBox(element: HTMLElement, width: number, height: number): void {
  overrideProperty(element, "offsetWidth", width);
  overrideProperty(element, "offsetHeight", height);
}

/**
 * Creates a positioned button anchor appended to the document body.
 *
 * @param x - Left coordinate.
 * @param y - Top coordinate.
 * @param width - Measured horizontal size of the trigger.
 * @param height - Measured vertical size of the trigger.
 * @returns Anchored button element.
 */
function createAnchor(
  x: number,
  y: number,
  width: number,
  height: number,
): HTMLButtonElement {
  const anchor = document.createElement("button");
  anchor.type = "button";
  mockRect(anchor, x, y, width, height);
  document.body.append(anchor);
  cleanupCallbacks.push(() => {
    anchor.remove();
  });
  return anchor;
}

/**
 * Resolves one asynchronous option page for positioning tests.
 *
 * @returns A single-page response with one long option.
 */
async function loadLongOptionPage(): Promise<AsyncSelectPage<string>> {
  return {
    options: [{ label: longOptionLabel, value: "long" }],
    page: 1,
    totalPages: 1,
  };
}

/**
 * Finds the floating surface containing one rendered element.
 *
 * @param element - Element inside the floating content.
 * @throws {Error} When the element does not belong to a floating surface.
 * @returns The closest floating placement surface.
 */
function getFloatingSurface(element: HTMLElement): HTMLElement {
  const surface = element.closest<HTMLElement>("[data-placement]");
  if (surface === null) {
    throw new Error("The floating placement surface was not rendered.");
  }
  return surface;
}

/**
 * Reads one repository CSS module with normalized whitespace.
 *
 * @param relativePath - Repository-relative stylesheet path.
 * @returns Stylesheet text with collapsed whitespace.
 */
function readCss(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8").replace(
    /\s+/gu,
    " ",
  );
}

afterEach(() => {
  for (const cleanup of cleanupCallbacks.splice(0).reverse()) {
    cleanup();
  }
});

describe("dropdown positioning", () => {
  it("positions Select downward, upward, and within horizontal viewport bounds", async () => {
    setViewport(500, 400);
    render(
      <Select
        label="Theme"
        options={[{ label: longOptionLabel, value: "long" }]}
      />,
    );
    const trigger = screen.getByRole("combobox", {
      name: "Theme Select an option",
    });
    mockRect(trigger, 100, 80, 200, 40);
    fireEvent.click(trigger);
    const listbox = await screen.findByRole("listbox", { name: "Theme" });
    const surface = getFloatingSurface(listbox);
    mockBox(surface, 200, 120);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(surface).toHaveAttribute("data-placement", bottomPlacement);
    });
    expect(surface.style.transform).toContain("124px");
    expect(surface.style.width).toBe("200px");
    expect(surface.style.maxHeight).toContain("268px");
    expect(
      screen.getByRole("option", { name: longOptionLabel }),
    ).toBeInTheDocument();

    mockRect(trigger, 100, 300, 200, 40);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(surface).toHaveAttribute("data-placement", topPlacement);
    });
    expect(surface.style.maxHeight).toContain("288px");

    setViewport(300, 400);
    mockRect(trigger, 260, 50, 40, 20);
    mockBox(surface, 40, 100);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(surface).toHaveAttribute("data-placement", bottomPlacement);
      expect(surface.style.width).toBe("32px");
    });
    expect(surface.style.maxWidth).toContain("32px");
  });

  it("constrains MultiSelect height and width without sideways flipping", async () => {
    setViewport(500, 400);
    render(
      <MultiSelect
        label="Status"
        options={[{ label: longOptionLabel, value: "long" }]}
      />,
    );
    const trigger = screen.getByRole("button", {
      name: "Status Select options",
    });
    mockRect(trigger, 100, 80, 220, 40);
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Status" });
    mockBox(dialog, 220, 160);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", bottomPlacement);
    });
    expect(dialog.style.width).toBe("220px");
    expect(dialog.style.maxHeight).toContain("268px");
    expect(
      screen.getByRole("checkbox", { name: longOptionLabel }),
    ).toBeInTheDocument();

    mockRect(trigger, 100, 300, 220, 40);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", topPlacement);
    });
    expect(dialog.style.maxHeight).toContain("288px");

    setViewport(300, 400);
    mockRect(trigger, 260, 50, 40, 20);
    mockBox(dialog, 40, 160);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", bottomPlacement);
      expect(dialog.style.width).toBe("32px");
    });
  });

  it("keeps AsyncSelect search visible while bounding results and flipping", async () => {
    setViewport(500, 400);
    render(
      <AsyncSelect
        label="Fruit"
        loadOptions={loadLongOptionPage}
        searchLabel="Search fruit"
      />,
    );
    const trigger = screen.getByRole("button", {
      name: "Fruit Select an option",
    });
    mockRect(trigger, 100, 80, 200, 40);
    fireEvent.click(trigger);
    await screen.findByRole("option", { name: longOptionLabel });
    const dialog = await screen.findByRole("dialog", { name: "Fruit" });
    mockBox(dialog, 200, 200);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", bottomPlacement);
    });
    expect(dialog.style.width).toBe("200px");
    expect(dialog.style.maxHeight).toContain("268px");
    expect(
      screen.getByRole("combobox", { name: "Search fruit" }),
    ).toBeVisible();
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    mockRect(trigger, 100, 300, 200, 40);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", topPlacement);
    });
    expect(dialog.style.maxHeight).toContain("288px");
  });

  it("bounds CommandSearch to available viewport height and flips upward", async () => {
    setViewport(500, 400);
    render(
      <CommandSearch
        clearLabel="Clear search"
        groups={[
          {
            id: "results",
            label: "Results",
            items: [{ id: "long", label: longOptionLabel, value: "long" }],
          },
        ]}
        id="positioning-command-search"
        inputLabel="Search everything"
        instructionsLabel="Use arrows to navigate."
        label="Search"
        onSelect={vi.fn()}
        onValueChange={vi.fn()}
        placeholder="Type to search"
        renderTrigger={(triggerProps) => (
          <Button {...triggerProps}>Open search</Button>
        )}
        resultsLabel="Search results"
        status="results"
        statusMessage=""
        value=""
      />,
    );
    const trigger = screen.getByRole("button", { name: "Open search" });
    mockRect(trigger, 400, 80, 80, 40);
    fireEvent.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Search" });
    mockBox(dialog, 300, 200);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-end");
    });
    expect(dialog.style.maxHeight).toContain("264px");
    expect(
      screen.getByRole("combobox", { name: "Search everything" }),
    ).toBeVisible();

    mockRect(trigger, 400, 300, 80, 40);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "top-end");
    });
    expect(dialog.style.maxHeight).toContain("284px");
  });

  it("keeps DropdownMenu and FilterPopover vertically adaptive at viewport edges", async () => {
    setViewport(500, 400);
    const filterAnchor = createAnchor(400, 80, 80, 40);
    const consoleRender = render(
      <MotionProvider mode="reduced">
        <DropdownMenu
          items={[{ id: "rename", label: longOptionLabel, onSelect: vi.fn() }]}
          triggerLabel="Actions for Agreement"
        />
        <FilterPopover
          activeCount={0}
          activeCountLabel="0 active filters"
          anchorElement={filterAnchor}
          applyLabel="Apply filters"
          cancelLabel="Cancel"
          clearLabel="Clear draft"
          closeLabel="Close filters"
          id="positioned-filter"
          onApply={vi.fn()}
          onClear={vi.fn()}
          onClose={vi.fn()}
          open
          title="Filter documents"
        >
          <p>Filters</p>
        </FilterPopover>
      </MotionProvider>,
    );

    const menuTrigger = screen.getByRole("button", {
      name: "Actions for Agreement",
    });
    mockRect(menuTrigger, 400, 80, 32, 32);
    fireEvent.click(menuTrigger);
    const menu = await screen.findByRole("menu", {
      name: "Actions for Agreement",
    });
    mockBox(menu, 192, 120);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(menu).toHaveAttribute("data-placement", "bottom-end");
    });
    expect(menu.style.maxHeight).toContain("272px");

    mockRect(menuTrigger, 400, 300, 32, 32);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(menu).toHaveAttribute("data-placement", "top-end");
    });
    expect(menu.style.maxHeight).toContain("284px");

    const filterDialog = screen.getByRole("dialog", {
      name: "Filter documents",
    });
    mockBox(filterDialog, 400, 300);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(filterDialog).toHaveAttribute("data-placement", bottomPlacement);
    });
    expect(filterDialog.style.maxHeight).toContain("264px");
    consoleRender.unmount();
  });

  it("keeps dropdown surfaces internally scrollable with focus-ring room", () => {
    const selectCss = readCss("src/components/inputs/select.module.css");
    const multiCss = readCss("src/components/inputs/multi-select.module.css");
    const asyncCss = readCss("src/components/inputs/async-select.module.css");
    const commandCss = readCss(
      "src/components/overlays/command-search.module.css",
    );
    const filterCss = readCss(
      "src/components/overlays/filter-popover.module.css",
    );
    const popoverCss = readCss("src/components/overlays/popover.module.css");
    const checkboxCss = readCss("src/components/inputs/checkbox.module.css");

    expect(selectCss).toContain(
      ".listbox { display: grid; min-height: 0; flex: 1 1 auto; gap: var(--nex-space-1); overflow-y: auto; overscroll-behavior: contain; }",
    );
    expect(selectCss).toContain(
      ".listboxPopover { display: flex; min-width: 0; flex-direction: column; overflow: hidden; padding: var(--nex-space-1); outline: none; }",
    );
    expect(selectCss).toContain("text-overflow: ellipsis;");
    expect(selectCss).toContain("overflow-wrap: anywhere;");
    expect(multiCss).toContain(
      ".dialogContent { min-height: 0; flex: 1 1 auto; overflow-y: auto; overscroll-behavior: contain; padding: var(--nex-space-3); }",
    );
    expect(multiCss).toContain(
      ".popover { display: flex; min-width: 0; flex-direction: column; overflow: hidden; padding: 0; }",
    );
    expect(checkboxCss).toContain("overflow-wrap: anywhere;");
    expect(asyncCss).toContain(
      ".popover { display: flex; flex-direction: column; overflow: hidden; padding: 0; }",
    );
    expect(asyncCss).toContain(
      ".surface { display: flex; min-width: 0; max-height: var(--nex-popover-max-height); min-height: 0; flex: 0 1 auto; flex-direction: column; }",
    );
    expect(asyncCss).toContain("overflow-y: auto;");
    expect(asyncCss).toContain("overscroll-behavior: contain;");
    expect(commandCss).toContain(
      ".surface { display: flex; min-height: 0; flex: 0 1 auto; flex-direction: column; }",
    );
    expect(commandCss).toContain(
      ".results { min-height: 0; flex: 1 1 auto; overflow: auto; overscroll-behavior: contain; }",
    );
    expect(filterCss).toContain(
      ".surface { display: flex; width: var(--nex-filter-popover-width); max-height: var(--nex-filter-popover-max-height); flex-direction: column; overflow: hidden; }",
    );
    expect(filterCss).toContain("overscroll-behavior: contain;");
    expect(popoverCss).toContain("overscroll-behavior: contain;");
  });
});
