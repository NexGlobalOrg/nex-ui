import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useRef, useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import { AlertDialog } from "@/components/overlays/alert-dialog.component.js";
import { Dialog } from "@/components/overlays/dialog.component.js";
import { MotionProvider } from "@/providers/motion-provider.js";

/**
 * Provides a reduced-motion dialog with a stable trigger for focus restoration.
 *
 * @returns A mounted dialog harness and trigger.
 */
function DialogHarness() {
  const [open, setOpen] = useState(true);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  return (
    <MotionProvider mode="reduced">
      <Button ref={triggerRef}>Open dialog</Button>
      <Dialog
        description="Review the dialog content."
        open={open}
        onOpenChange={setOpen}
        returnFocusRef={triggerRef}
        title="Example dialog"
      >
        <Button>Dialog action</Button>
      </Dialog>
    </MotionProvider>
  );
}

describe("Dialog", () => {
  it("can retain the dialog open when Escape dismissal is disabled", async () => {
    const user = userEvent.setup();
    render(
      <MotionProvider mode="reduced">
        <Dialog closeOnEscape={false} title="Persistent dialog">
          <span>Content</span>
        </Dialog>
      </MotionProvider>,
    );

    await screen.findByRole("dialog", { name: "Persistent dialog" });
    await user.keyboard("{Escape}");
    expect(
      screen.getByRole("dialog", { name: "Persistent dialog" }),
    ).toBeInTheDocument();
  });

  it("renders a modal named surface, traps focus and restores it on Escape", async () => {
    const user = userEvent.setup();
    render(<DialogHarness />);

    const dialog = await screen.findByRole("dialog", {
      name: "Example dialog",
    });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleDescription("Review the dialog content.");
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: "Dialog action" }),
      ).toHaveFocus();
    });

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Open dialog" })).toHaveFocus();
    });
  });

  it("can dismiss by backdrop and preserve exit completion callbacks", async () => {
    const onExitComplete = vi.fn();
    /**
     * Provides controlled backdrop dismissal for the lifecycle test.
     *
     * @returns A mounted controlled Dialog surface.
     */
    function BackdropHarness() {
      const [open, setOpen] = useState(true);
      return (
        <Dialog
          open={open}
          onOpenChange={setOpen}
          onExitComplete={onExitComplete}
          title="Backdrop dialog"
        >
          <span>Content</span>
        </Dialog>
      );
    }
    render(
      <MotionProvider mode="reduced">
        <BackdropHarness />
      </MotionProvider>,
    );

    const dialog = await screen.findByRole("dialog", {
      name: "Backdrop dialog",
    });
    fireEvent.pointerDown(dialog.parentElement!);
    await waitFor(() => {
      expect(onExitComplete).toHaveBeenCalledOnce();
    });
  });
});

describe("AlertDialog", () => {
  it("provides alert semantics and separate cancel and confirm actions", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <AlertDialog
          cancelLabel="Keep"
          confirmLabel="Delete"
          destructive
          onCancel={onCancel}
          onConfirm={onConfirm}
          title="Delete item?"
        >
          <p>This action cannot be undone.</p>
        </AlertDialog>
      </MotionProvider>,
    );

    const alert = await screen.findByRole("alertdialog", {
      name: "Delete item?",
    });
    expect(alert).toHaveAttribute("aria-modal", "true");
    await user.click(screen.getByRole("button", { name: "Keep" }));
    expect(onCancel).toHaveBeenCalledOnce();
    await user.click(screen.getByRole("button", { name: "Delete" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it("keeps confirmation disabled while loading and reports cancellation", async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <AlertDialog
          confirmLoading
          confirmLoadingLabel="Deleting"
          confirmLabel="Delete"
          onCancel={onCancel}
          onConfirm={onConfirm}
          title="Confirm delete"
        >
          <p>Delete this item?</p>
        </AlertDialog>
      </MotionProvider>,
    );

    expect(screen.getByRole("button", { name: "Delete" })).toBeDisabled();
    expect(
      screen.getByRole("status", { name: "Deleting" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onCancel).toHaveBeenCalledOnce();
  });
});
