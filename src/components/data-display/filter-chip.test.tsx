import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  FilterChip,
  FilterChipGroup,
  FilterCount,
} from "@/components/data-display/filter-chip.component.js";

describe("filter presentation primitives", () => {
  it("shows a named count only when a filter category is active", () => {
    const { rerender } = render(
      <FilterCount count={0} label="No active filters" />,
    );
    expect(screen.queryByText("0")).not.toBeInTheDocument();

    rerender(<FilterCount count={2} label="2 active filter groups" />);
    expect(screen.getByLabelText("2 active filter groups")).toHaveTextContent(
      "2",
    );
  });

  it("groups removable chips and invokes the selected removal action", () => {
    const onRemove = vi.fn();
    render(
      <FilterChipGroup label="Active filters">
        <FilterChip onRemove={onRemove} removeLabel="Remove Draft filter">
          Draft
        </FilterChip>
      </FilterChipGroup>,
    );

    expect(
      screen.getByRole("group", { name: "Active filters" }),
    ).toHaveTextContent("Draft");
    fireEvent.click(
      screen.getByRole("button", { name: "Remove Draft filter" }),
    );
    expect(onRemove).toHaveBeenCalledOnce();
  });
});
