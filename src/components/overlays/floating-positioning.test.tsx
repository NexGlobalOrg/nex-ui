import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  Popover,
  type PopoverSide,
} from "@/components/overlays/popover.component.js";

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
 * Creates and positions a button anchor appended to the document body.
 *
 * @param x - Left coordinate.
 * @param y - Top coordinate.
 * @param width - Measured horizontal size of the anchor.
 * @param height - Measured vertical size of the anchor.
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
 * Optional placement configuration used by positioning tests.
 */
interface PositionedPopoverOptions {
  /** Sides offered to flip or automatic placement. */
  readonly fallbackSides?: readonly PopoverSide[];
  /** Whether the floating surface matches its anchor width. */
  readonly matchAnchorWidth?: boolean;
  /** Viewport-edge collision margin in CSS pixels. */
  readonly collisionPadding?: number;
  /** Distance between anchor and surface in CSS pixels. */
  readonly sideOffset?: number;
  /** Alignment along the requested side. */
  readonly align?: "start" | "end" | "center";
}

/**
 * Renders a positioned popover with one named heading.
 *
 * @param anchor - Element anchoring the overlay.
 * @param options - Optional placement configuration overrides.
 * @returns Nothing; renders into the document.
 */
function renderPositionedPopover(
  anchor: HTMLElement,
  options: PositionedPopoverOptions = {},
): void {
  render(
    <Popover
      {...(options.align === undefined ? {} : { align: options.align })}
      anchorElement={anchor}
      {...(options.collisionPadding === undefined
        ? {}
        : { collisionPadding: options.collisionPadding })}
      {...(options.fallbackSides === undefined
        ? {}
        : { fallbackSides: options.fallbackSides })}
      id="positioning-popover"
      labelledBy="positioning-heading"
      {...(options.matchAnchorWidth === true ? { matchAnchorWidth: true } : {})}
      onClose={vi.fn()}
      {...(options.sideOffset === undefined
        ? {}
        : { sideOffset: options.sideOffset })}
      side="bottom"
    >
      <h2 id="positioning-heading">Positioning preferences</h2>
    </Popover>,
  );
}

afterEach(() => {
  for (const cleanup of cleanupCallbacks.splice(0).reverse()) {
    cleanup();
  }
});

describe("floating positioning", () => {
  it("opens downward with offset, side-based height, and available space variables", async () => {
    setViewport(500, 400);
    const anchor = createAnchor(100, 80, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 100);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-start");
    });
    expect(dialog.style.transform).toContain("translate(100px, 108px)");
    expect(dialog.style.maxHeight).toContain("284px");
    expect(
      dialog.style.getPropertyValue("--nex-floating-available-height"),
    ).toBe("284px");
    expect(
      dialog.style.getPropertyValue("--nex-floating-available-width"),
    ).toBe("392px");
  });

  it("flips upward when the preferred bottom side has insufficient space", async () => {
    setViewport(500, 300);
    const anchor = createAnchor(100, 250, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 100);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "top-start");
    });
    expect(dialog.style.transform).toContain("translate(100px, 142px)");
    expect(dialog.style.maxHeight).toContain("234px");
  });

  it("constrains height when both vertical sides lack sufficient space", async () => {
    setViewport(500, 160);
    const anchor = createAnchor(100, 100, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 100);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "top-start");
    });
    expect(dialog.style.maxHeight).toContain("84px");
    expect(dialog.style.transform).toMatch(/, 8px\)/u);
  });

  it("shifts away from horizontal viewport edges without flipping sideways", async () => {
    setViewport(300, 400);
    const anchor = createAnchor(260, 50, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 80);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-start");
    });
    expect(dialog.style.maxWidth).toContain("32px");
    expect(dialog.style.transform).toContain("112px");
  });

  it("recalculates dynamic height and flips when the viewport resizes", async () => {
    setViewport(500, 400);
    const anchor = createAnchor(100, 80, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 100);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog.style.maxHeight).toContain("284px");
    });

    setViewport(500, 250);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog.style.maxHeight).toContain("134px");
    });

    setViewport(500, 160);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "top-start");
      expect(dialog.style.maxHeight).toContain("64px");
    });
  });

  it("recalculates placement when option or loading content changes size", async () => {
    setViewport(500, 300);
    const anchor = createAnchor(100, 150, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 80);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-start");
      expect(dialog.style.maxHeight).toContain("114px");
    });

    mockBox(dialog, 180, 160);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "top-start");
      expect(dialog.style.maxHeight).toContain("134px");
    });
  });

  it("updates on visual viewport resize and cleans up listeners", async () => {
    setViewport(500, 400);
    const listeners = new Map<string, Set<() => void>>();
    const visualViewport = {
      height: 400,
      offsetLeft: 0,
      offsetTop: 0,
      width: 500,
      addEventListener: vi.fn((type: string, listener: () => void) => {
        const current = listeners.get(type) ?? new Set<() => void>();
        current.add(listener);
        listeners.set(type, current);
      }),
      removeEventListener: vi.fn((type: string, listener: () => void) => {
        listeners.get(type)?.delete(listener);
      }),
    };
    overrideProperty(window, "visualViewport", visualViewport);
    const anchor = createAnchor(100, 80, 40, 20);
    const view = render(
      <Popover
        anchorElement={anchor}
        collisionPadding={8}
        fallbackSides={["top"]}
        id="viewport-popover"
        labelledBy="viewport-heading"
        onClose={vi.fn()}
        side="bottom"
        sideOffset={8}
      >
        <h2 id="viewport-heading">Viewport preferences</h2>
      </Popover>,
    );
    const dialog = await screen.findByRole("dialog", {
      name: "Viewport preferences",
    });
    mockBox(dialog, 180, 100);
    fireEvent(window, new Event("resize"));
    await waitFor(() => {
      expect(dialog.style.maxHeight).toContain("284px");
    });
    expect(visualViewport.addEventListener).toHaveBeenCalledWith(
      "resize",
      expect.any(Function),
    );
    expect(visualViewport.addEventListener).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
    );

    visualViewport.height = 300;
    for (const listener of listeners.get("resize") ?? []) {
      listener();
    }
    await waitFor(() => {
      expect(dialog.style.maxHeight).toContain("184px");
    });

    view.unmount();
    expect(visualViewport.removeEventListener).toHaveBeenCalledWith(
      "resize",
      expect.any(Function),
    );
    expect(visualViewport.removeEventListener).toHaveBeenCalledWith(
      "scroll",
      expect.any(Function),
    );
  });

  it("applies configured offset and collision padding consistently", async () => {
    setViewport(500, 400);
    const anchor = createAnchor(460, 50, 40, 20);
    renderPositionedPopover(anchor, {
      align: "end",
      collisionPadding: 16,
      fallbackSides: ["top"],
      sideOffset: 12,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 180, 80);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-end");
    });
    expect(dialog.style.transform).toContain("304px");
    expect(dialog.style.transform).toContain("82px");
    expect(dialog.style.maxHeight).toContain("302px");
  });

  it("matches the anchor width while respecting available horizontal space", async () => {
    setViewport(300, 400);
    const anchor = createAnchor(260, 50, 40, 20);
    renderPositionedPopover(anchor, {
      collisionPadding: 8,
      fallbackSides: ["top"],
      matchAnchorWidth: true,
      sideOffset: 8,
    });
    const dialog = await screen.findByRole("dialog", {
      name: "Positioning preferences",
    });
    mockBox(dialog, 40, 80);
    fireEvent(window, new Event("resize"));

    await waitFor(() => {
      expect(dialog).toHaveAttribute("data-placement", "bottom-start");
      expect(dialog.style.width).toBe("32px");
    });
    expect(dialog.style.maxWidth).toContain("32px");
  });
});
