import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import { CheckboxGroup } from "@/components/inputs/checkbox.component.js";
import { FilterPopover } from "@/components/overlays/filter-popover.component.js";

/**
 * Renders an anchored filter panel with caller-owned draft selection.
 *
 * @param props - Apply, clear, and dismissal observers.
 * @returns A filter trigger and its controlled panel.
 */
function FilterPopoverHarness({
  onApply,
  onClear,
  onClose,
}: {
  /** Observes explicit application of the current draft. */
  readonly onApply: () => void;
  /** Observes a draft-only clear action. */
  readonly onClear: () => void;
  /** Observes panel dismissal without applying draft values. */
  readonly onClose: () => void;
}) {
  const [anchorElement, setAnchorElement] = useState<HTMLButtonElement | null>(
    null,
  );
  const [isOpen, setIsOpen] = useState(false);
  const [draftStatuses, setDraftStatuses] = useState<readonly string[]>([]);

  return (
    <>
      <Button
        aria-controls="document-filter-panel"
        aria-expanded={isOpen}
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        ref={setAnchorElement}
      >
        Filters
      </Button>
      {anchorElement !== null && (
        <FilterPopover
          activeCount={1}
          activeCountLabel="1 active filter group"
          anchorElement={anchorElement}
          applyLabel="Apply filters"
          cancelLabel="Cancel"
          clearLabel="Clear draft"
          closeLabel="Close filters"
          id="document-filter-panel"
          onApply={() => {
            onApply();
            setIsOpen(false);
          }}
          onClear={() => {
            onClear();
            setDraftStatuses([]);
          }}
          onClose={() => {
            onClose();
            setIsOpen(false);
          }}
          open={isOpen}
          title="Filter documents"
        >
          <CheckboxGroup
            label="Status"
            onValueChange={setDraftStatuses}
            options={[
              { label: "Draft", value: "draft" },
              { label: "Complete", value: "completed" },
            ]}
            value={draftStatuses}
          />
        </FilterPopover>
      )}
    </>
  );
}

describe("FilterPopover", () => {
  it("opens a named dialog without applying draft values", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    render(
      <FilterPopoverHarness
        onApply={onApply}
        onClear={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Filters" }));

    const dialog = await screen.findByRole("dialog", {
      name: "Filter documents",
    });
    expect(dialog).toHaveTextContent("Status");
    expect(screen.getByLabelText("1 active filter group")).toHaveTextContent(
      "1",
    );
    await user.click(screen.getByRole("checkbox", { name: "Draft" }));
    expect(onApply).not.toHaveBeenCalled();
  });

  it("clears draft controls without applying and lets the consumer apply explicitly", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const onClear = vi.fn();
    render(
      <FilterPopoverHarness
        onApply={onApply}
        onClear={onClear}
        onClose={vi.fn()}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("checkbox", { name: "Draft" }));
    await user.click(screen.getByRole("button", { name: "Clear draft" }));

    expect(onClear).toHaveBeenCalledOnce();
    expect(screen.getByRole("checkbox", { name: "Draft" })).not.toBeChecked();
    expect(onApply).not.toHaveBeenCalled();

    await user.click(screen.getByRole("button", { name: "Apply filters" }));
    expect(onApply).toHaveBeenCalledOnce();
  });

  it("dismisses without invoking the apply callback", async () => {
    const user = userEvent.setup();
    const onApply = vi.fn();
    const onClose = vi.fn();
    render(
      <FilterPopoverHarness
        onApply={onApply}
        onClear={vi.fn()}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(onApply).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
