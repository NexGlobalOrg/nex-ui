import type { ReactNode } from "react";

import { Button } from "@/components/actions/button.component.js";
import {
  Dialog,
  type DialogProps,
} from "@/components/overlays/dialog.component.js";
import styles from "@/components/overlays/alert-dialog.module.css";

/** Props for a generic confirmation dialog that presents explicit actions. */
export interface AlertDialogProps extends Omit<
  DialogProps,
  "children" | "closeOnBackdrop" | "closeOnEscape"
> {
  /** Localized label for the cancel action. */
  readonly cancelLabel?: string;
  /** Caller-owned supplementary content below the title and description. */
  readonly children?: ReactNode;
  /** Whether confirmation is pending and the confirm action is disabled. */
  readonly confirmLoading?: boolean;
  /** Localized label for the pending confirmation state. */
  readonly confirmLoadingLabel?: string;
  /** Localized label for the confirming action. */
  readonly confirmLabel: string;
  /** Callback invoked for cancellation or Escape/outside dismissal. */
  readonly onCancel?: () => void;
  /** Callback invoked for the confirming action. */
  readonly onConfirm: () => void;
  /** Use destructive styling for an irreversible confirmation. */
  readonly destructive?: boolean;
}

/**
 * Renders a modal alert dialog with cancellation and confirmation actions.
 *
 * @param props - Alert copy, action labels, callbacks and Dialog behavior.
 * @returns A named alert dialog with native action semantics.
 */
export function AlertDialog({
  cancelLabel = "Cancel",
  children,
  confirmLoading = false,
  confirmLoadingLabel,
  confirmLabel,
  destructive = false,
  onCancel,
  onConfirm,
  onClose,
  onOpenChange,
  ...dialogProps
}: AlertDialogProps) {
  /**
   * Reports cancellation through the public callbacks and closes the dialog.
   *
   * @returns No value; invokes caller-owned cancellation behavior.
   */
  const cancel = () => {
    onCancel?.();
    onOpenChange?.(false);
    onClose?.();
  };

  return (
    <Dialog
      {...dialogProps}
      closeOnBackdrop={false}
      closeOnEscape
      onClose={cancel}
      {...(onOpenChange === undefined ? {} : { onOpenChange })}
      role="alertdialog"
    >
      {children}
      <div className={styles["actions"]}>
        <Button onClick={cancel} variant="secondary">
          {cancelLabel}
        </Button>
        <Button
          loading={confirmLoading}
          {...(confirmLoadingLabel === undefined
            ? {}
            : { loadingLabel: confirmLoadingLabel })}
          onClick={onConfirm}
          variant={destructive ? "destructive" : "primary"}
        >
          {confirmLabel}
        </Button>
      </div>
    </Dialog>
  );
}
