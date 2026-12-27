import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/actions/button.component.js";
import { MotionPresence } from "@/components/feedback/motion-presence.component.js";
import styles from "@/components/feedback/toast.module.css";

/** Semantic visual variants supported by the generic Toast. */
export type ToastVariant =
  "danger" | "info" | "neutral" | "success" | "warning";

/** Supported fixed viewport locations for Toast notifications. */
export type ToastPosition =
  "bottom-left" | "bottom-right" | "top-left" | "top-right";

/** Props for a generic transient notification. */
export interface ToastProps {
  /** Optional action copy rendered as a native action button. */
  readonly actionLabel?: string;
  /** Callback invoked when the optional action is activated. */
  readonly onAction?: () => void;
  /** Additional caller-owned content. */
  readonly children?: ReactNode;
  /** Localized accessible label for the close action. */
  readonly closeLabel?: string;
  /** Optional description content or text. */
  readonly description?: ReactNode;
  /** Milliseconds before automatic dismissal; zero disables the timer. */
  readonly duration?: number;
  /** Whether the notification is visible. */
  readonly open?: boolean;
  /** Callback invoked after a close request or timer expiry. */
  readonly onClose?: () => void;
  /** Requests controlled visibility changes. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Called after the exit transition is complete. */
  readonly onExitComplete?: () => void;
  /** Fixed notification viewport location. */
  readonly position?: ToastPosition;
  /** Optional portal host; defaults to the current document body. */
  readonly portalRoot?: HTMLElement;
  /** Optional theme or motion scope to mirror into a body portal. */
  readonly scopeElement?: HTMLElement;
  /** Optional title content. */
  readonly title?: ReactNode;
  /** Semantic visual status variant. */
  readonly variant?: ToastVariant;
}

/**
 * Renders a transient, theme-aware notification with optional action.
 *
 * @param props - Notification content, status, timing and dismissal behavior.
 * @returns A mounted toast while visible or completing its exit transition.
 */
export function Toast({
  actionLabel,
  onAction,
  children,
  closeLabel = "Close",
  description,
  duration = 5000,
  open,
  onClose,
  onOpenChange,
  onExitComplete,
  position = "bottom-right",
  portalRoot,
  scopeElement,
  title,
  variant = "neutral",
}: ToastProps) {
  const titleId = useId();
  const descriptionId = useId();
  const [internalOpen, setInternalOpen] = useState(open ?? true);
  const effectiveOpen = open ?? internalOpen;
  const [isMounted, setIsMounted] = useState(effectiveOpen);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  /**
   * Requests dismissal through controlled and uncontrolled visibility state.
   *
   * @returns No value; updates state and invokes caller callbacks.
   */
  const requestClose = () => {
    setInternalOpen(false);
    onOpenChange?.(false);
    onClose?.();
  };

  useEffect(() => {
    if (open !== undefined) {
      setInternalOpen(open);
    }
  }, [open]);

  useEffect(() => {
    if (effectiveOpen) {
      setIsMounted(true);
    }
  }, [effectiveOpen]);

  useEffect(() => {
    if (!effectiveOpen || duration <= 0) {
      return undefined;
    }
    const timeout = window.setTimeout(requestClose, duration);
    return () => window.clearTimeout(timeout);
  }, [duration, effectiveOpen]);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (viewport === null) {
      return undefined;
    }
    const mirrorSource =
      scopeElement ??
      viewport.parentElement?.closest<HTMLElement>("[data-nex-theme]") ??
      document.documentElement;
    for (let index = 0; index < mirrorSource.style.length; index += 1) {
      const propertyName = mirrorSource.style.item(index);
      if (propertyName.startsWith("--nex-")) {
        viewport.style.setProperty(
          propertyName,
          mirrorSource.style.getPropertyValue(propertyName),
        );
      }
    }
    if (mirrorSource.hasAttribute("data-nex-theme")) {
      viewport.setAttribute(
        "data-nex-theme",
        mirrorSource.getAttribute("data-nex-theme") ?? "",
      );
    }
    return undefined;
  }, [isMounted, scopeElement]);

  if (!isMounted) {
    return null;
  }

  const host = portalRoot ?? document.body;
  const role = variant === "danger" ? "alert" : "status";

  return createPortal(
    <div
      className={styles["viewport"]}
      data-position={position}
      ref={viewportRef}
    >
      <MotionPresence
        aria-labelledby={title === undefined ? undefined : titleId}
        aria-describedby={description === undefined ? undefined : descriptionId}
        role={role}
        className={styles["toast"]}
        data-variant={variant}
        preset="slide-up"
        visible={effectiveOpen}
        onExitComplete={() => {
          setIsMounted(false);
          onExitComplete?.();
        }}
      >
        <div className={styles["copy"]}>
          {title !== undefined ? (
            <p className={styles["title"]} id={titleId}>
              {title}
            </p>
          ) : null}
          {description !== undefined ? (
            <p className={styles["description"]} id={descriptionId}>
              {description}
            </p>
          ) : null}
          {children}
        </div>
        <div className={styles["actions"]}>
          {actionLabel !== undefined ? (
            <Button
              onClick={() => {
                onAction?.();
                requestClose();
              }}
              size="sm"
              variant="ghost"
            >
              {actionLabel}
            </Button>
          ) : null}
          <Button onClick={requestClose} size="sm" variant="ghost">
            {closeLabel}
          </Button>
        </div>
      </MotionPresence>
    </div>,
    host,
  );
}
