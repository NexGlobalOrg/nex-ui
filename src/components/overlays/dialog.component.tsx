import {
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";

import { useDialogFocus } from "@/accessibility/use-dialog-focus.js";
import { IconButton } from "@/components/actions/icon-button.component.js";
import { MotionPresence } from "@/components/feedback/motion-presence.component.js";
import styles from "@/components/overlays/dialog.module.css";

/** Props for a generic modal dialog surface. */
export interface DialogProps {
  /** Optional description content or caller-owned element id. */
  readonly description?: ReactNode;
  /** Optional identifier for an external description element. */
  readonly descriptionId?: string;
  /** Additional class name appended to the dialog surface. */
  readonly className?: string;
  /** Caller-owned dialog body content. */
  readonly children: ReactNode;
  /** Optional footer content, typically the dialog's action controls. */
  readonly footer?: ReactNode;
  /** Width variant for the dialog surface; defaults to `md`. */
  readonly size?: "sm" | "md" | "lg";
  /** Localized accessible label for the header close action; renders the action when supplied. */
  readonly closeLabel?: string;
  /** Disables the header close action while a blocking operation is pending. */
  readonly closeDisabled?: boolean;
  /** Whether the dialog surface is visible. */
  readonly open?: boolean;
  /** Requests Escape or backdrop dismissal. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Requests immediate dismissal for the supplied close reason. */
  readonly onClose?: () => void;
  /** Called after the exit transition is complete. */
  readonly onExitComplete?: () => void;
  /** Whether Escape dismisses the dialog. */
  readonly closeOnEscape?: boolean;
  /** Whether pointer activation on the backdrop dismisses the dialog. */
  readonly closeOnBackdrop?: boolean;
  /** Optional element or element reference that receives initial focus. */
  readonly initialFocusRef?: RefObject<HTMLElement | null>;
  /** Optional element or element reference that receives focus after exit. */
  readonly returnFocusRef?: RefObject<HTMLElement | null>;
  /** Optional portal host; defaults to the current document body. */
  readonly portalRoot?: HTMLElement;
  /** Optional theme or motion scope to mirror into a body portal. */
  readonly scopeElement?: HTMLElement;
  /** Optional title content. */
  readonly title?: ReactNode;
  /** Optional identifier for an external title element. */
  readonly titleId?: string;
  /** Surface semantic role; defaults to dialog. */
  readonly role?: "dialog" | "alertdialog";
}

/**
 * Renders a named, modal dialog with backdrop, motion and focus containment.
 *
 * @param props - Visibility, naming, dismissal and portal behavior.
 * @returns A mounted modal surface while open or exiting.
 */
export function Dialog({
  description,
  descriptionId,
  className = "",
  children,
  footer,
  size = "md",
  closeLabel,
  closeDisabled = false,
  open,
  onOpenChange,
  onClose,
  onExitComplete,
  closeOnEscape = true,
  closeOnBackdrop = true,
  initialFocusRef,
  returnFocusRef,
  portalRoot,
  scopeElement,
  title,
  titleId,
  role = "dialog",
}: DialogProps) {
  const generatedTitleId = useId();
  const generatedDescriptionId = useId();
  const resolvedTitleId =
    titleId ?? (title === undefined ? undefined : generatedTitleId);
  const resolvedDescriptionId =
    descriptionId ??
    (description === undefined ? undefined : generatedDescriptionId);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [internalOpen, setInternalOpen] = useState(open ?? true);
  const effectiveOpen = open ?? internalOpen;
  const [isMounted, setIsMounted] = useState(effectiveOpen);
  const mirrorSource =
    scopeElement ??
    (document.activeElement instanceof HTMLElement
      ? document.activeElement.closest<HTMLElement>("[data-nex-theme]")
      : null) ??
    document.documentElement;
  const motionSource =
    scopeElement?.closest<HTMLElement>("[data-nex-motion-provider]") ??
    (document.activeElement instanceof HTMLElement
      ? document.activeElement.closest<HTMLElement>(
          "[data-nex-motion-provider]",
        )
      : null);

  /**
   * Requests dismissal through both owned and controlled close contracts.
   *
   * @returns No value; updates visibility and invokes caller callbacks.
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
    if (!isMounted) {
      return undefined;
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isMounted]);

  useDialogFocus(dialogRef, closeOnEscape ? requestClose : () => undefined);

  useEffect(() => {
    if (isMounted && effectiveOpen) {
      initialFocusRef?.current?.focus();
    }
  }, [initialFocusRef, isMounted, effectiveOpen]);

  useEffect(() => {
    if (!isMounted || effectiveOpen) {
      return;
    }
    returnFocusRef?.current?.focus();
  }, [effectiveOpen, isMounted, returnFocusRef]);

  useEffect(() => {
    const surface = dialogRef.current;
    if (surface === null) {
      return undefined;
    }
    const mirroredProperties: string[] = [];
    /**
     * Mirrors caller theme variables onto the portalled dialog surface.
     *
     * @returns No value; replaces the currently mirrored custom properties.
     */
    const syncTheme = () => {
      for (const propertyName of mirroredProperties) {
        surface.style.removeProperty(propertyName);
      }
      mirroredProperties.length = 0;
      for (let index = 0; index < mirrorSource.style.length; index += 1) {
        const propertyName = mirrorSource.style.item(index);
        if (propertyName.startsWith("--nex-")) {
          surface.style.setProperty(
            propertyName,
            mirrorSource.style.getPropertyValue(propertyName),
          );
          mirroredProperties.push(propertyName);
        }
      }
    };
    syncTheme();
    const MutationObserverConstructor = document.defaultView?.MutationObserver;
    if (MutationObserverConstructor === undefined) {
      return undefined;
    }
    const observer = new MutationObserverConstructor(syncTheme);
    observer.observe(mirrorSource, {
      attributes: true,
      attributeFilter: ["data-nex-theme", "data-nex-density", "style"],
    });
    return () => {
      observer.disconnect();
      for (const propertyName of mirroredProperties) {
        surface.style.removeProperty(propertyName);
      }
    };
  }, [isMounted, mirrorSource]);

  if (!isMounted) {
    return null;
  }

  const host = portalRoot ?? document.body;
  const surfaceClassName = [styles["surface"], styles[size], className]
    .filter(Boolean)
    .join(" ");
  const hasHeader =
    title !== undefined ||
    description !== undefined ||
    closeLabel !== undefined;
  const hasBody =
    children !== undefined && children !== null && children !== false;
  const hasFooter = footer !== undefined && footer !== null;

  return createPortal(
    <MotionPresence
      accessibleWhileExiting
      blockInteractionsOnExit
      className={styles["backdrop"]}
      preset="scale"
      visible={effectiveOpen}
      onPointerDown={(event) => {
        if (closeOnBackdrop && event.target === event.currentTarget) {
          requestClose();
        }
      }}
      onExitComplete={() => {
        setIsMounted(false);
        onExitComplete?.();
      }}
    >
      <div
        aria-describedby={resolvedDescriptionId}
        aria-labelledby={resolvedTitleId}
        aria-modal="true"
        className={surfaceClassName}
        data-nex-theme={
          mirrorSource.getAttribute("data-nex-theme") ?? undefined
        }
        data-nex-density={
          mirrorSource.getAttribute("data-nex-density") ?? undefined
        }
        data-nex-motion-provider={
          motionSource?.getAttribute("data-nex-motion-provider") ?? undefined
        }
        data-nex-motion-mode={
          motionSource?.getAttribute("data-nex-motion-mode") ?? undefined
        }
        data-nex-motion-preference={
          motionSource?.getAttribute("data-nex-motion-preference") ?? undefined
        }
        ref={dialogRef}
        role={role}
        tabIndex={-1}
      >
        {hasHeader && (
          <header className={styles["header"]}>
            {(title !== undefined || description !== undefined) && (
              <div className={styles["headerText"]}>
                {title !== undefined ? (
                  <h2 className={styles["title"]} id={resolvedTitleId}>
                    {title}
                  </h2>
                ) : null}
                {description !== undefined ? (
                  <p
                    className={styles["description"]}
                    id={resolvedDescriptionId}
                  >
                    {description}
                  </p>
                ) : null}
              </div>
            )}
            {closeLabel !== undefined && (
              <IconButton
                className={styles["close"]}
                disabled={closeDisabled}
                icon="x"
                label={closeLabel}
                onClick={requestClose}
              />
            )}
          </header>
        )}
        {hasBody && <div className={styles["body"]}>{children}</div>}
        {hasFooter && <footer className={styles["footer"]}>{footer}</footer>}
      </div>
    </MotionPresence>,
    host,
  );
}
