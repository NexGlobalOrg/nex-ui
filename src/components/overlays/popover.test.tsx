import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import {
  Popover,
  type PopoverPlacementStrategy,
  type PopoverSide,
} from "@/components/overlays/popover.component.js";
import {
  MotionProvider,
  type MotionMode,
} from "@/providers/motion-provider.js";

/**
 * Provides an anchored popover and controllable themed wrapper for tests.
 *
 * @param props - Close callback and optional theme scope toggle.
 * @returns Trigger, outside control, and conditionally mounted popover.
 */
function PopoverHarness({
  onClose,
  themeScoped = false,
  insideDialog = false,
  motionMode,
  fallbackSides,
  placementStrategy = "flip",
  side = "bottom",
}: {
  /** Callback invoked when the popover requests dismissal. */
  readonly onClose: () => void;
  /** Whether to place the trigger and popover inside a dark theme scope. */
  readonly themeScoped?: boolean;
  /** Whether the trigger belongs to a modal dialog surface. */
  readonly insideDialog?: boolean;
  /** Optional preference provider surrounding the trigger and popover. */
  readonly motionMode?: MotionMode;
  /** Sides offered to the active placement strategy. */
  readonly fallbackSides?: readonly PopoverSide[];
  /** Collision strategy used by the popover. */
  readonly placementStrategy?: PopoverPlacementStrategy;
  /** Preferred side used before collision handling. */
  readonly side?: PopoverSide;
}) {
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(true);

  const content = (
    <>
      <Button
        aria-controls="preferences"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        ref={setAnchorElement}
      >
        Open
      </Button>
      <Button>Outside</Button>
      {isOpen && anchorElement ? (
        <Popover
          anchorElement={anchorElement}
          {...(fallbackSides === undefined ? {} : { fallbackSides })}
          id="preferences"
          labelledBy="heading"
          onClose={() => {
            onClose();
            setIsOpen(false);
          }}
          placementStrategy={placementStrategy}
          side={side}
        >
          <h2 id="heading">Preferences</h2>
          <Button>First action</Button>
          <Button>Last action</Button>
        </Popover>
      ) : null}
    </>
  );

  const themedContent = themeScoped ? (
    <section data-nex-theme="dark">{content}</section>
  ) : (
    content
  );
  const dialogContent = insideDialog ? (
    <section aria-label="Test modal" aria-modal="true" role="dialog">
      {themedContent}
    </section>
  ) : (
    themedContent
  );

  return motionMode === undefined ? (
    dialogContent
  ) : (
    <MotionProvider mode={motionMode}>{dialogContent}</MotionProvider>
  );
}

describe("Popover", () => {
  it("anchors a named non-modal surface and restores focus after Escape", async () => {
    const user = userEvent.setup();
    const handleClose = vi.fn();
    render(
      <PopoverHarness motionMode="reduced" onClose={handleClose} themeScoped />,
    );

    const dialog = await screen.findByRole("dialog", { name: "Preferences" });
    const trigger = screen.getByRole("button", { name: "Open" });
    const themeScope = trigger.closest<HTMLElement>('[data-nex-theme="dark"]');
    const motionScope = trigger.closest("[data-nex-motion-provider]");
    if (themeScope === null) {
      throw new Error("The themed trigger scope was not rendered.");
    }
    if (motionScope === null) {
      throw new Error("The motion provider scope was not rendered.");
    }
    themeScope.style.setProperty("--nex-color-primary", "#123456");

    expect(dialog).not.toHaveAttribute("aria-modal");
    expect(dialog).not.toHaveAttribute("data-nex-popover-layer");
    expect(dialog).toHaveAttribute("data-placement", "bottom-start");
    expect(dialog.closest('[data-nex-theme="dark"]')).toBeInTheDocument();
    expect(dialog.closest("section")).toBeNull();
    expect(motionScope).toHaveAttribute("data-nex-motion-scope", "");
    expect(dialog).not.toHaveAttribute("data-nex-motion-scope");
    expect(dialog).toHaveAttribute("data-nex-motion-preference", "reduced");
    await waitFor(() => {
      expect(dialog.style.getPropertyValue("--nex-color-primary")).toBe(
        "#123456",
      );
    });
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "First action" }),
      ).toHaveFocus();
    });

    await user.keyboard("{Escape}");

    expect(handleClose).toHaveBeenCalledOnce();
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("raises a popover anchored inside a modal above its owner", async () => {
    render(<PopoverHarness insideDialog onClose={vi.fn()} />);

    const dialog = await screen.findByRole("dialog", { name: "Preferences" });

    expect(dialog).toHaveAttribute("data-nex-popover-layer", "modal");
  });

  it("dismisses on outside pointer press without using a backdrop", () => {
    const handleClose = vi.fn();
    render(<PopoverHarness onClose={handleClose} />);

    fireEvent.pointerDown(screen.getByRole("button", { name: "Outside" }));

    expect(handleClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("presentation")).not.toBeInTheDocument();
  });

  it("flips above the anchor when the requested side has insufficient room", async () => {
    const originalHeight = window.innerHeight;
    const originalClientHeight = document.documentElement.clientHeight;
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 200,
    });

    try {
      render(<PopoverHarness onClose={vi.fn()} />);
      const trigger = screen.getByRole("button", { name: "Open" });
      const dialog = await screen.findByRole("dialog", {
        name: "Preferences",
      });

      Object.defineProperty(trigger, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(100, 170, 40, 20),
      });
      Object.defineProperty(dialog, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(0, 0, 180, 80),
      });
      Object.defineProperty(dialog, "offsetWidth", {
        configurable: true,
        value: 180,
      });
      Object.defineProperty(dialog, "offsetHeight", {
        configurable: true,
        value: 80,
      });
      fireEvent(window, new Event("resize"));

      await waitFor(() => {
        expect(dialog.getAttribute("data-placement")).toMatch(/^top-/);
      });
    } finally {
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalHeight,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
    }
  });

  it("uses only the configured fallback sides for preferred placement", async () => {
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    const originalClientWidth = document.documentElement.clientWidth;
    const originalClientHeight = document.documentElement.clientHeight;
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 500,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 500,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 200,
    });

    try {
      render(
        <PopoverHarness
          fallbackSides={["left"]}
          onClose={vi.fn()}
          side="bottom"
        />,
      );
      const trigger = screen.getByRole("button", { name: "Open" });
      const dialog = await screen.findByRole("dialog", {
        name: "Preferences",
      });

      Object.defineProperty(trigger, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(250, 130, 40, 20),
      });
      Object.defineProperty(dialog, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(0, 0, 180, 100),
      });
      Object.defineProperty(dialog, "offsetWidth", {
        configurable: true,
        value: 180,
      });
      Object.defineProperty(dialog, "offsetHeight", {
        configurable: true,
        value: 100,
      });
      fireEvent(window, new Event("resize"));

      await waitFor(() => {
        expect(dialog).toHaveAttribute("data-placement", "left-start");
      });
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: originalWidth,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalHeight,
      });
      Object.defineProperty(document.documentElement, "clientWidth", {
        configurable: true,
        value: originalClientWidth,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
    }
  });

  it("updates matched surface width when the reference width changes", async () => {
    const originalClientWidth = document.documentElement.clientWidth;
    const originalClientHeight = document.documentElement.clientHeight;
    const anchorElement = document.createElement("button");
    let anchorWidth = 180;
    Object.defineProperty(anchorElement, "getBoundingClientRect", {
      configurable: true,
      value: () => new DOMRect(100, 50, anchorWidth, 40),
    });
    document.body.appendChild(anchorElement);
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 800,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 600,
    });

    try {
      render(
        <Popover
          anchorElement={anchorElement}
          id="matched-width"
          labelledBy="matched-width-heading"
          matchAnchorWidth
          onClose={vi.fn()}
        >
          <h2 id="matched-width-heading">Matched width</h2>
        </Popover>,
      );
      const dialog = await screen.findByRole("dialog", {
        name: "Matched width",
      });
      await waitFor(() => {
        expect(dialog.style.width).toBe("180px");
      });

      anchorWidth = 220;
      fireEvent(window, new Event("resize"));
      await waitFor(() => {
        expect(dialog.style.width).toBe("220px");
      });
    } finally {
      Object.defineProperty(document.documentElement, "clientWidth", {
        configurable: true,
        value: originalClientWidth,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
      anchorElement.remove();
    }
  });

  it("shifts the surface away from the viewport edge without changing sides", async () => {
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    const originalClientWidth = document.documentElement.clientWidth;
    const originalClientHeight = document.documentElement.clientHeight;
    const anchorElement = document.createElement("button");
    Object.defineProperty(anchorElement, "getBoundingClientRect", {
      configurable: true,
      value: () => new DOMRect(460, 50, 40, 20),
    });
    document.body.appendChild(anchorElement);
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 500,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 500,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 200,
    });

    try {
      render(
        <Popover
          align="end"
          anchorElement={anchorElement}
          id="shifted-placement"
          labelledBy="shifted-placement-heading"
          onClose={vi.fn()}
        >
          <h2 id="shifted-placement-heading">Preferences</h2>
        </Popover>,
      );
      const dialog = await screen.findByRole("dialog", {
        name: "Preferences",
      });
      Object.defineProperty(dialog, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(0, 0, 180, 80),
      });
      Object.defineProperty(dialog, "offsetWidth", {
        configurable: true,
        value: 180,
      });
      Object.defineProperty(dialog, "offsetHeight", {
        configurable: true,
        value: 80,
      });
      fireEvent(window, new Event("resize"));

      await waitFor(() => {
        expect(dialog).toHaveAttribute("data-placement", "bottom-end");
        expect(dialog.style.transform).toContain("312px");
      });
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: originalWidth,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalHeight,
      });
      Object.defineProperty(document.documentElement, "clientWidth", {
        configurable: true,
        value: originalClientWidth,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
      anchorElement.remove();
    }
  });

  it("chooses a best-fit side with auto placement", async () => {
    const originalWidth = window.innerWidth;
    const originalHeight = window.innerHeight;
    const originalClientWidth = document.documentElement.clientWidth;
    const originalClientHeight = document.documentElement.clientHeight;
    const anchorElement = document.createElement("button");
    Object.defineProperty(anchorElement, "getBoundingClientRect", {
      configurable: true,
      value: () => new DOMRect(100, 80, 40, 20),
    });
    document.body.appendChild(anchorElement);
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 240,
    });
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 400,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 240,
    });

    try {
      const { unmount } = render(
        <Popover
          anchorElement={anchorElement}
          id="auto-placement"
          labelledBy="auto-placement-heading"
          onClose={vi.fn()}
          placementStrategy="auto"
        >
          <h2 id="auto-placement-heading">Preferences</h2>
        </Popover>,
      );
      const dialog = await screen.findByRole("dialog", {
        name: "Preferences",
      });

      Object.defineProperty(dialog, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(0, 0, 180, 100),
      });
      Object.defineProperty(dialog, "offsetWidth", {
        configurable: true,
        value: 180,
      });
      Object.defineProperty(dialog, "offsetHeight", {
        configurable: true,
        value: 100,
      });
      fireEvent(window, new Event("resize"));

      await waitFor(() => {
        expect(dialog).toHaveAttribute("data-placement", "right-start");
      });
      unmount();
    } finally {
      Object.defineProperty(window, "innerWidth", {
        configurable: true,
        value: originalWidth,
      });
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalHeight,
      });
      Object.defineProperty(document.documentElement, "clientWidth", {
        configurable: true,
        value: originalClientWidth,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
      anchorElement.remove();
    }
  });

  it("keeps dynamic boundary measurements within CSS size caps", async () => {
    const originalHeight = window.innerHeight;
    const originalClientHeight = document.documentElement.clientHeight;
    Object.defineProperty(window, "innerHeight", {
      configurable: true,
      value: 200,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 200,
    });

    try {
      render(<PopoverHarness onClose={vi.fn()} />);
      const trigger = screen.getByRole("button", { name: "Open" });
      const dialog = await screen.findByRole("dialog", {
        name: "Preferences",
      });

      Object.defineProperty(trigger, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(100, 170, 40, 20),
      });
      Object.defineProperty(dialog, "getBoundingClientRect", {
        configurable: true,
        value: () => new DOMRect(0, 0, 180, 80),
      });
      Object.defineProperty(dialog, "offsetWidth", {
        configurable: true,
        value: 180,
      });
      Object.defineProperty(dialog, "offsetHeight", {
        configurable: true,
        value: 80,
      });
      fireEvent(window, new Event("resize"));

      await waitFor(() => {
        expect(dialog.style.maxHeight).toContain("90dvh");
      });
      expect(dialog.style.maxHeight).toContain("60rem");
      expect(dialog.style.maxWidth).toContain("100vw");
      expect(
        dialog.querySelector("[data-nex-motion-presence]"),
      ).toHaveAttribute("data-nex-motion-preset", "fade");
    } finally {
      Object.defineProperty(window, "innerHeight", {
        configurable: true,
        value: originalHeight,
      });
      Object.defineProperty(document.documentElement, "clientHeight", {
        configurable: true,
        value: originalClientHeight,
      });
    }
  });

  it("allows Tab to leave the non-modal surface", async () => {
    const user = userEvent.setup();
    render(<PopoverHarness onClose={vi.fn()} />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "First action" }),
      ).toHaveFocus();
    });
    await user.tab();

    expect(screen.getByRole("button", { name: "Last action" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Open" })).toHaveFocus();
  });

  it("keeps the positioned layer mounted through its controlled exit", async () => {
    const onExitComplete = vi.fn();
    const anchorElement = document.createElement("button");
    document.body.appendChild(anchorElement);
    const { rerender } = render(
      <Popover
        anchorElement={anchorElement}
        id="controlled-exit-popover"
        labelledBy="controlled-exit-heading"
        onClose={vi.fn()}
        open
        onExitComplete={onExitComplete}
      >
        <h2 id="controlled-exit-heading">Controlled content</h2>
      </Popover>,
    );

    const controlledDialog = await screen.findByRole("dialog", {
      name: "Controlled content",
    });
    await waitFor(() => {
      expect(controlledDialog.style.transform).not.toBe("");
    });
    const floatingTransform = controlledDialog.style.transform;

    rerender(
      <Popover
        anchorElement={anchorElement}
        id="controlled-exit-popover"
        labelledBy="controlled-exit-heading"
        onClose={vi.fn()}
        onExitComplete={onExitComplete}
        open={false}
      >
        <h2 id="controlled-exit-heading">Controlled content</h2>
      </Popover>,
    );

    expect(controlledDialog.style.transform).toBe(floatingTransform);
    const motionSurface = controlledDialog.querySelector<HTMLElement>(
      "[data-nex-motion-presence]",
    );
    if (motionSurface === null) {
      throw new Error("Popover motion surface was not rendered.");
    }

    expect(motionSurface).toHaveAttribute("inert");
    fireEvent.transitionEnd(motionSurface, { propertyName: "opacity" });

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Controlled content" }),
      ).not.toBeInTheDocument();
    });
    expect(onExitComplete).toHaveBeenCalledOnce();
    expect(controlledDialog.style.transform).toBe(floatingTransform);
    anchorElement.remove();
  });
});
