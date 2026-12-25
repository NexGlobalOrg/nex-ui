import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { Toast } from "@/components/feedback/toast.component.js";
import { MotionProvider } from "@/providers/motion-provider.js";

describe("Toast", () => {
  it("announces a status toast and handles an optional action", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn();
    const onClose = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <Toast
          actionLabel="Undo"
          closeLabel="Dismiss"
          description="The record was saved."
          duration={0}
          onAction={onAction}
          onClose={onClose}
          title="Saved"
          variant="success"
        />
      </MotionProvider>,
    );

    expect(await screen.findByRole("status")).toHaveAccessibleName("Saved");
    expect(screen.getByRole("status")).toHaveAccessibleDescription(
      "The record was saved.",
    );
    await user.click(screen.getByRole("button", { name: "Undo" }));
    expect(onAction).toHaveBeenCalledOnce();
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("uses alert semantics for danger variants and closes manually", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <Toast
          closeLabel="Dismiss"
          duration={0}
          onClose={onClose}
          title="Upload failed"
          variant="danger"
        />
      </MotionProvider>,
    );

    expect(await screen.findByRole("alert")).toHaveAccessibleName(
      "Upload failed",
    );
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(onClose).toHaveBeenCalledOnce();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });
  });

  it("auto-dismisses after the configured duration", async () => {
    const onClose = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <Toast duration={20} onClose={onClose} title="Timed" />
      </MotionProvider>,
    );

    await screen.findByRole("status");
    await waitFor(
      () => {
        expect(onClose).toHaveBeenCalledOnce();
      },
      { timeout: 1000 },
    );
  });

  it("reports exit completion after a manually closed toast", async () => {
    const user = userEvent.setup();
    const onExitComplete = vi.fn();
    render(
      <MotionProvider mode="reduced">
        <Toast
          closeLabel="Dismiss"
          duration={0}
          onExitComplete={onExitComplete}
          title="Closing"
        />
      </MotionProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    await waitFor(() => {
      expect(onExitComplete).toHaveBeenCalledOnce();
    });
  });
});
