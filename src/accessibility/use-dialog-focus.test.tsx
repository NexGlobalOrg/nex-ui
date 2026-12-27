import { fireEvent, render, screen } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";

import { useDialogFocus } from "@/accessibility/use-dialog-focus.js";
import { Button } from "@/components/actions/button.component.js";

/**
 * Mounts the focus hook around two controls that define a dialog's Tab bounds.
 *
 * @param onClose - Callback used when the dialog receives Escape.
 * @returns A named dialog containing its first and last focusable actions.
 */
function DialogContent({
  onClose,
}: {
  /** Callback invoked when Escape is pressed while the dialog is mounted. */
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef, onClose);

  return (
    <div aria-label="Preferences" ref={dialogRef} role="dialog" tabIndex={-1}>
      <Button>First action</Button>
      <Button>Last action</Button>
    </div>
  );
}

/**
 * Toggles a dialog while keeping an external trigger available for restoration.
 *
 * @param props - Dialog visibility and Escape callback.
 * @param props.onClose - Callback passed to the mounted dialog.
 * @param props.open - Whether to mount the focus-managed dialog.
 * @returns The trigger, optional dialog, and outside focus target.
 */
function DialogHarness({
  onClose,
  open,
}: {
  /** Callback invoked when Escape is pressed while the dialog is mounted. */
  readonly onClose: () => void;
  /** Controls whether the dialog content participates in the tree. */
  readonly open: boolean;
}) {
  return (
    <>
      <Button>Open preferences</Button>
      {open ? <DialogContent onClose={onClose} /> : null}
      <Button>Outside action</Button>
    </>
  );
}

/**
 * Mounts the focus hook on a dialog without controls for the empty-state path.
 *
 * @param onClose - Callback used when the dialog receives Escape.
 * @returns A focusable dialog container with no child controls.
 */
function EmptyDialog({
  onClose,
}: {
  /** Callback invoked when Escape is pressed while the empty dialog is mounted. */
  readonly onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(dialogRef, onClose);

  return (
    <div
      aria-label="Empty dialog"
      ref={dialogRef}
      role="dialog"
      tabIndex={-1}
    />
  );
}

describe("useDialogFocus", () => {
  it("focuses the first control, traps both Tab boundaries, and restores trigger focus", () => {
    const handleClose = vi.fn();
    const { rerender } = render(
      <DialogHarness onClose={handleClose} open={false} />,
    );
    const trigger = screen.getByRole("button", { name: "Open preferences" });
    trigger.focus();

    rerender(<DialogHarness onClose={handleClose} open />);

    const firstAction = screen.getByRole("button", { name: "First action" });
    const lastAction = screen.getByRole("button", { name: "Last action" });
    expect(firstAction).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab", shiftKey: true });
    expect(lastAction).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(firstAction).toHaveFocus();

    rerender(<DialogHarness onClose={handleClose} open={false} />);
    expect(trigger).toHaveFocus();
  });

  it("uses the latest dismissal callback and redirects outside focus", () => {
    const initialClose = vi.fn();
    const latestClose = vi.fn();
    const { rerender } = render(<DialogHarness onClose={initialClose} open />);
    const dialog = screen.getByRole("dialog", { name: "Preferences" });
    const outsideAction = screen.getByRole("button", {
      name: "Outside action",
    });

    rerender(<DialogHarness onClose={latestClose} open />);
    outsideAction.focus();
    fireEvent.keyDown(document, { key: "Tab" });
    expect(dialog).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(latestClose).toHaveBeenCalledOnce();
    expect(initialClose).not.toHaveBeenCalled();
  });

  it("keeps an empty dialog focused when Tab is pressed", () => {
    const handleClose = vi.fn();
    render(<EmptyDialog onClose={handleClose} />);

    const dialog = screen.getByRole("dialog", { name: "Empty dialog" });
    expect(dialog).toHaveFocus();

    fireEvent.keyDown(document, { key: "Tab" });
    expect(dialog).toHaveFocus();
    expect(handleClose).not.toHaveBeenCalled();
  });
});
