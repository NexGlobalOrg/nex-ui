import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { IconButton } from "@/components/actions/icon-button.component.js";

describe("IconButton", () => {
  it("exposes the caller label and keeps the icon decorative", () => {
    render(<IconButton icon="search" label="Search" />);

    const button = screen.getByRole("button", { name: "Search" });

    expect(button.className).toContain("_ghost_");
    expect(button.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("preserves disabled and loading button behavior", () => {
    const { rerender } = render(<IconButton disabled icon="x" label="Close" />);

    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled();

    rerender(<IconButton icon="x" label="Close" loading />);

    expect(screen.getByRole("button", { name: "Close" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(
      screen.getByRole("button", { name: "Close" }).querySelector("svg"),
    ).toBeInTheDocument();
    expect(
      screen
        .getByRole("button", { name: "Close" })
        .querySelector("[data-loading-indicator]"),
    ).toBeInTheDocument();
  });

  it("forwards the native button ref", () => {
    const buttonRef = createRef<HTMLButtonElement>();
    render(<IconButton icon="search" label="Search" ref={buttonRef} />);

    expect(buttonRef.current).toBe(
      screen.getByRole("button", { name: "Search" }),
    );
  });

  it("preserves the controlled pressed state for selectable icon actions", () => {
    render(<IconButton aria-pressed icon="bell" label="Notifications" />);

    expect(
      screen.getByRole("button", { name: "Notifications" }),
    ).toHaveAttribute("aria-pressed", "true");
  });

  it("replaces a non-icon-sized action glyph with its centered spinner", () => {
    render(<IconButton icon="search" label="Search" loading size="md" />);

    const button = screen.getByRole("button", { name: "Search" });

    expect(button.className).toContain("_iconButton_");
    expect(
      button.querySelector("[data-loading-indicator]"),
    ).toBeInTheDocument();
    expect(button.querySelector("svg")).toBeInTheDocument();
  });
});
