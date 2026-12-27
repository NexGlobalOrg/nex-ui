import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SearchInput } from "@/components/inputs/search-input.component.js";

describe("SearchInput", () => {
  it("forwards edited text and announces pending search feedback", () => {
    const onValueChange = vi.fn();
    const { rerender } = render(
      <SearchInput
        clearLabel="Clear search"
        isPending={false}
        label="Search documents"
        onValueChange={onValueChange}
        pendingLabel="Searching documents"
        value=""
      />,
    );

    fireEvent.change(
      screen.getByRole("searchbox", { name: "Search documents" }),
      {
        target: { value: "agreement" },
      },
    );
    expect(onValueChange).toHaveBeenCalledWith("agreement");
    expect(
      screen.queryByRole("button", { name: "Clear search" }),
    ).not.toBeInTheDocument();

    rerender(
      <SearchInput
        clearLabel="Clear search"
        isPending
        label="Search documents"
        onValueChange={onValueChange}
        pendingLabel="Searching documents"
        value="agreement"
      />,
    );
    expect(
      screen.getByRole("status", { name: "Searching documents" }),
    ).toBeInTheDocument();
  });

  it("clears a nonempty value through the explicitly labelled action", () => {
    const onValueChange = vi.fn();
    render(
      <SearchInput
        clearLabel="Clear search"
        isPending={false}
        label="Search documents"
        onValueChange={onValueChange}
        pendingLabel="Searching documents"
        value="agreement"
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });

  it("keeps the trailing slots mounted as pending and value change", () => {
    const onValueChange = vi.fn();
    const props = {
      clearLabel: "Clear search",
      label: "Search documents",
      onValueChange,
      pendingLabel: "Searching documents",
    };
    const { rerender } = render(
      <SearchInput {...props} isPending={false} value="" />,
    );
    const input = screen.getByRole("searchbox");
    const pendingSlot = input.nextElementSibling;
    const actionSlot = pendingSlot?.nextElementSibling;
    expect(actionSlot).toBeEmptyDOMElement();

    rerender(<SearchInput {...props} isPending value="agreement" />);
    expect(input.nextElementSibling).toBe(pendingSlot);
    expect(pendingSlot?.nextElementSibling).toBe(actionSlot);
    expect(actionSlot).toContainElement(
      screen.getByRole("button", { name: "Clear search" }),
    );
    expect(pendingSlot).toContainElement(screen.getByRole("status"));
  });

  it("does not offer clearing a disabled or read-only value", () => {
    const props = {
      clearLabel: "Clear search",
      isPending: false,
      label: "Search documents",
      onValueChange: vi.fn(),
      pendingLabel: "Searching documents",
      value: "agreement",
    };
    const { rerender } = render(<SearchInput {...props} disabled />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
    rerender(<SearchInput {...props} readOnly />);
    expect(screen.queryByRole("button", { name: "Clear search" })).toBeNull();
  });

  it("clears by keyboard without submitting its form", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault());
    const onValueChange = vi.fn();
    render(
      <form noValidate onSubmit={onSubmit}>
        <SearchInput
          clearLabel="Clear search"
          isPending={false}
          label="Search documents"
          onValueChange={onValueChange}
          pendingLabel="Searching documents"
          value="agreement"
        />
      </form>,
    );
    await user.tab();
    await user.tab();
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("");
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByRole("searchbox")).toHaveFocus();
  });
});
