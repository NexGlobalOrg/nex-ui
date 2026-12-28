import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Showcase } from "@showcase/showcase.js";

/**
 * Renders the showcase at one pathname with its optional URL fragment.
 *
 * @param pathname - Root-relative route path, optionally including a hash.
 * @returns The testing-library render result.
 */
function renderShowcaseAt(pathname: string) {
  window.history.replaceState(null, "", pathname);
  return render(<Showcase />);
}

/**
 * Finds the contextual On this page navigation landmark.
 *
 * @returns The outline navigation element.
 */
async function findOnThisPage(): Promise<HTMLElement> {
  return screen.findByRole("navigation", { name: "On this page" });
}

const originalScrollIntoView = HTMLElement.prototype.scrollIntoView as unknown;

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  document.title = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalScrollIntoView === undefined) {
    delete (
      HTMLElement.prototype as {
        /** Optional browser scroll helper absent in jsdom. */
        scrollIntoView?: unknown;
      }
    ).scrollIntoView;
  } else {
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: originalScrollIntoView,
    });
  }
});

describe("contextual On this page navigation", () => {
  it("derives component documentation entries from headings and links fragments", async () => {
    renderShowcaseAt("/components/actions/button");
    const nav = await findOnThisPage();

    expect(within(nav).getByText("On this page")).toBeInTheDocument();
    const links = within(nav).getAllByRole("link");
    expect(links.map((link) => link.textContent)).toEqual([
      "Overview",
      "Purpose",
      "When to use",
      "When not to use",
      "Import",
      "Examples",
      "Variants, sizes, and states",
      "Playground",
      "API",
      "Properties",
      "Callbacks",
      "Exported types",
      "Technical contracts",
    ]);
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "href",
      "#overview",
    );
    expect(within(nav).getByRole("link", { name: "Purpose" })).toHaveAttribute(
      "href",
      "#purpose",
    );
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "data-level",
      "2",
    );
    expect(within(nav).getByRole("link", { name: "Purpose" })).toHaveAttribute(
      "data-level",
      "3",
    );
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );
    expect(document.getElementById("overview")).toHaveTextContent("Overview");
    expect(document.getElementById("purpose")).toHaveTextContent("Purpose");
    expect(document.getElementById("api")).toHaveTextContent("API");
  });

  it("renders outline entries on guide and composition pages and hides it on overview", async () => {
    renderShowcaseAt("/docs/getting-started");
    let nav = await findOnThisPage();
    expect(
      within(nav).getByRole("link", { name: "Adopt the package" }),
    ).toHaveAttribute("href", "#adopt-the-package");
    expect(document.getElementById("adopt-the-package")).toHaveTextContent(
      "Adopt the package",
    );

    cleanup();
    renderShowcaseAt("/components/composition-patterns");
    nav = await findOnThisPage();
    expect(
      within(nav).getByRole("link", { name: "Measurable visual identity" }),
    ).toHaveAttribute("href", "#measurable-visual-identity");
    expect(
      within(nav).getByRole("link", { name: "Product composition" }),
    ).toHaveAttribute("href", "#product-composition");
    expect(
      within(nav).getByRole("link", { name: "Product composition" }),
    ).toHaveAttribute("data-level", "3");

    cleanup();
    renderShowcaseAt("/");
    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Component system",
      }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("navigation", { name: "On this page" }),
    ).not.toBeInTheDocument();
  });

  it("activates and scrolls to a direct URL fragment on initial load", async () => {
    const scrollIntoView = vi.fn();
    Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });

    renderShowcaseAt("/components/actions/button#api");
    const nav = await findOnThisPage();

    await waitFor(() => {
      expect(within(nav).getByRole("link", { name: "API" })).toHaveAttribute(
        "aria-current",
        "location",
      );
    });
    expect(scrollIntoView).toHaveBeenCalled();
    expect(document.getElementById("api")).toHaveTextContent("API");
  });

  it("synchronizes the rendered topbar height into the shared sticky layout variable", async () => {
    let resizeCallback: (() => void) | undefined;
    /**
     * Test ResizeObserver that exposes its callback for layout verification.
     */
    class TestResizeObserver {
      /**
       * Captures the observer callback used to simulate a topbar resize.
       *
       * @param callback - Browser resize observer callback.
       * @returns No value; stores a callback wrapper for the test.
       */
      constructor(callback: ResizeObserverCallback) {
        resizeCallback = () => {
          callback([], this as unknown as ResizeObserver);
        };
      }

      /**
       * Registers an observed element without side effects.
       *
       * @returns No value.
       */
      observe() {}

      /**
       * Removes an observed element without side effects.
       *
       * @returns No value.
       */
      unobserve() {}

      /**
       * Tears down the observer without side effects.
       *
       * @returns No value.
       */
      disconnect() {}
    }
    vi.stubGlobal("ResizeObserver", TestResizeObserver);
    renderShowcaseAt("/components/actions/button");
    const shell = document.querySelector(".showcaseShell") as HTMLElement;
    const topbar = document.querySelector(".showcaseTopbar") as HTMLElement;
    vi.spyOn(topbar, "getBoundingClientRect").mockReturnValue({
      height: 96,
    } as DOMRect);

    resizeCallback?.();

    await waitFor(() => {
      expect(
        shell.style.getPropertyValue("--nex-documentation-topbar-height"),
      ).toBe("96px");
    });
  });

  it("updates the active entry on hashchange and scroll", async () => {
    renderShowcaseAt("/components/actions/button");
    const nav = await findOnThisPage();
    expect(within(nav).getByRole("link", { name: "Overview" })).toHaveAttribute(
      "aria-current",
      "location",
    );

    window.history.replaceState(
      null,
      "",
      "/components/actions/button#examples",
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    await waitFor(() => {
      expect(
        within(nav).getByRole("link", { name: "Examples" }),
      ).toHaveAttribute("aria-current", "location");
    });

    const headingTops = new Map<string, number>([
      ["overview", -300],
      ["purpose", -120],
      ["when-to-use", 40],
      ["examples", 400],
    ]);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(
      function (this: HTMLElement) {
        const top = headingTops.get(this.id) ?? 1000;
        return {
          bottom: top + 24,
          height: 24,
          left: 0,
          right: 0,
          top,
          width: 0,
          x: 0,
          y: top,
          toJSON: () => ({}),
        } as DOMRect;
      },
    );
    fireEvent.scroll(window);
    await waitFor(() => {
      expect(
        within(nav).getByRole("link", { name: "When to use" }),
      ).toHaveAttribute("aria-current", "location");
    });

    headingTops.set("when-to-use", -40);
    headingTops.set("import", 80);
    fireEvent.scroll(window);
    await waitFor(() => {
      expect(within(nav).getByRole("link", { name: "Import" })).toHaveAttribute(
        "aria-current",
        "location",
      );
    });
  });
});
