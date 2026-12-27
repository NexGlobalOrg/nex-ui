import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import { Icon } from "@/components/actions/icon.js";

describe("Button", () => {
  it("defaults to a non-submitting button and invokes its action", () => {
    const handleClick = vi.fn();

    render(<Button onClick={handleClick}>Save</Button>);

    const button = screen.getByRole("button", { name: "Save" });
    expect(button).toHaveAttribute("type", "button");
    fireEvent.click(button);
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("applies the selected visual variant and size", () => {
    render(
      <Button size="lg" variant="outline">
        Cancel
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Cancel" });
    expect(button.className).toContain("_outline_");
    expect(button.className).toContain("_lg_");
  });

  it("forwards its ref and preserves compound children in caller-owned layout", () => {
    const buttonRef = createRef<HTMLButtonElement>();

    render(
      <Button contentLayout="custom" ref={buttonRef}>
        <span data-compound-content="">Save changes</span>
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Save changes" });

    expect(buttonRef.current).toBe(button);
    expect(button.querySelector("[data-compound-content]")?.parentElement).toBe(
      button,
    );
  });

  it("prevents activation and announces a pending operation while loading", () => {
    const handleClick = vi.fn();

    render(
      <Button loading onClick={handleClick}>
        Saving
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Saving" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    expect(
      button.querySelector("[data-loading-indicator]"),
    ).toBeInTheDocument();
    fireEvent.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("keeps leading and trailing icons with the centered loading label", () => {
    render(
      <Button loading variant="destructive">
        <Icon name="check" />
        Saving
        <Icon name="arrow-right" />
      </Button>,
    );

    const button = screen.getByRole("button", { name: "Saving" });

    expect(button.querySelectorAll("svg")).toHaveLength(2);
    expect(
      button.querySelector("[data-loading-indicator]"),
    ).toBeInTheDocument();
    expect(button).toHaveAttribute("data-loading", "true");
  });

  it("preserves direct custom-layout text and the accessible name while loading", () => {
    const { rerender } = render(<Button contentLayout="custom">Save</Button>);
    const button = screen.getByRole("button", { name: "Save" });

    rerender(
      <Button contentLayout="custom" loading>
        Save
      </Button>,
    );

    expect(screen.getByRole("button", { name: "Save" })).toBe(button);
    expect(button).toHaveAttribute("data-loading", "true");
    expect(button).toHaveTextContent("Save");
    expect(
      button.querySelector("[data-loading-indicator]"),
    ).toBeInTheDocument();
  });

  it("preserves the button name and caller description while announcing loading", () => {
    render(
      <>
        <p id="button-hint">Creates a draft.</p>
        <Button
          aria-describedby="button-hint"
          loading
          loadingLabel="Creating draft"
        >
          Create draft
        </Button>
      </>,
    );

    const button = screen.getByRole("button", { name: "Create draft" });
    const descriptionIds = button.getAttribute("aria-describedby");

    expect(descriptionIds).toContain("button-hint");
    expect(descriptionIds).not.toBeNull();
    expect(
      screen.getByRole("status", { name: "Creating draft" }),
    ).toBeInTheDocument();
    expect(button).toHaveAccessibleDescription(
      "Creates a draft. Creating draft",
    );
  });

  it("preserves explicit native disabled behavior", () => {
    render(<Button disabled>Unavailable</Button>);

    expect(screen.getByRole("button", { name: "Unavailable" })).toBeDisabled();
  });
});
