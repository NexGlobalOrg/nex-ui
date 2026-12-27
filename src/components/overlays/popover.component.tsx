import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  FloatingLayer,
  type FloatingLayerAlignment,
  type FloatingLayerPlacementStrategy,
  type FloatingLayerSide,
} from "@/adapters/floating-ui-adapter.js";
import { MotionPresence } from "@/components/feedback/motion-presence.component.js";
import styles from "@/components/overlays/popover.module.css";

/** Side choices supported by the public anchored Popover API. */
export type PopoverSide = FloatingLayerSide;

/** Logical alignment choices supported by the public Popover API. */
export type PopoverAlignment = FloatingLayerAlignment;

/** Retain a preferred side or choose the side with the most available space. */
export type PopoverPlacementStrategy = FloatingLayerPlacementStrategy;

/**
 * Caller-owned content, placement, and dismissal contract for a popover.
 */
export interface PopoverProps {
  /** Element that activates and positions the popover. */
  readonly anchorElement: HTMLElement;
  /** Logical alignment along the requested side; defaults to `start`. */
  readonly align?: PopoverAlignment;
  /**
   * Enable collision-aware side selection and shifting; size remains bounded
   * by available space when disabled.
   */
  readonly avoidCollisions?: boolean;
  /**
   * Sides considered after `side`, or candidates allowed by `auto`; defaults
   * to Floating UI's standard fallbacks for `flip` and all sides for `auto`.
   */
  readonly fallbackSides?: readonly PopoverSide[];
  /** CSS-pixel collision margin; defaults to 8. */
  readonly collisionPadding?: number;
  /** Content rendered inside the popover. */
  readonly children: ReactNode;
  /** Optional consumer style class appended to the floating surface. */
  readonly className?: string;
  /** Optional description element referenced by `aria-describedby`. */
  readonly describedBy?: string;
  /** Stable identifier referenced by the trigger's `aria-controls`. */
  readonly id: string;
  /** Alignment-axis offset in CSS pixels; defaults to 0. */
  readonly alignOffset?: number;
  /** Identifier of the visible heading that names the popover. */
  readonly labelledBy: string;
  /** Make the popover as wide as its anchor when space allows. */
  readonly matchAnchorWidth?: boolean;
  /** Callback invoked by Escape or an outside press. */
  readonly onClose: () => void;
  /** Surface semantics; defaults to a named dialog. */
  readonly role?: "dialog" | "listbox" | "menu" | "presentation";
  /** Keep trigger focus in place for active-descendant composites. */
  readonly manageFocus?: boolean;
  /** Whether the anchored surface is visible; defaults to `true`. */
  readonly open?: boolean;
  /** Called after a controlled exit transition unmounts the surface. */
  readonly onExitComplete?: () => void;
  /**
   * Optional portal host; the default is `document.body` to escape clipping
   * ancestors.
   */
  readonly portalRoot?: HTMLElement;
  /** Requested placement side; defaults to `bottom`. */
  readonly side?: PopoverSide;
  /** Retain the requested side or choose the best fit; defaults to `flip`. */
  readonly placementStrategy?: PopoverPlacementStrategy;
  /** Distance from the anchor in CSS pixels; defaults to 8. */
  readonly sideOffset?: number;
}

/**
 * Renders a named, non-modal popover anchored to a caller-owned trigger.
 *
 * @remarks
 * Escape and outside presses dismiss it, focus moves into the content and
 * returns to the anchor on dismissal. It portals to `document.body` to escape
 * clipping ancestors, mirrors the nearest theme scope and motion preference,
 * raises surfaces anchored in a modal above that modal, and does not make the
 * page modal.
 *
 * @param props - Stable dialog ids, content, and dismissal behavior.
 * @returns A themed, collision-aware floating dialog surface.
 */
export function Popover({
  align = "start",
  alignOffset = 0,
  anchorElement,
  avoidCollisions = true,
  children,
  className = "",
  collisionPadding = 8,
  fallbackSides,
  describedBy,
  id,
  labelledBy,
  matchAnchorWidth = false,
  onClose,
  role = "dialog",
  manageFocus = true,
  open = true,
  onExitComplete,
  portalRoot,
  side = "bottom",
  placementStrategy = "flip",
  sideOffset = 8,
}: PopoverProps) {
  const [isMounted, setIsMounted] = useState(open);
  const wasOpenRef = useRef(open);
  const popoverClassNames = [styles.popover, className]
    .filter(Boolean)
    .join(" ");
  const isAnchoredInModal =
    anchorElement.closest('[aria-modal="true"]') !== null;
  const nearestThemeScope =
    anchorElement.closest<HTMLElement>("[data-nex-theme]");
  const defaultPortalRoot = anchorElement.ownerDocument.body;
  const themeScopeElement =
    nearestThemeScope ?? anchorElement.ownerDocument.documentElement;
  const motionProviderElement = anchorElement.closest<HTMLElement>(
    "[data-nex-motion-provider]",
  );

  useEffect(() => {
    if (open) {
      setIsMounted(true);
    } else if (wasOpenRef.current) {
      anchorElement.focus();
    }

    wasOpenRef.current = open;
  }, [anchorElement, open]);

  if (!isMounted) {
    return null;
  }

  return (
    <FloatingLayer
      align={align}
      alignOffset={alignOffset}
      anchorElement={anchorElement}
      avoidCollisions={avoidCollisions}
      {...(fallbackSides === undefined ? {} : { fallbackSides })}
      className={popoverClassNames}
      collisionPadding={collisionPadding}
      {...(describedBy === undefined ? {} : { describedBy })}
      id={id}
      isAnchoredInModal={isAnchoredInModal}
      labelledBy={labelledBy}
      matchAnchorWidth={matchAnchorWidth}
      motionProviderElement={motionProviderElement}
      onClose={onClose}
      portalRoot={portalRoot ?? defaultPortalRoot}
      placementStrategy={placementStrategy}
      role={role}
      manageFocus={manageFocus}
      side={side}
      sideOffset={sideOffset}
      themeScopeElement={themeScopeElement}
    >
      <MotionPresence
        onExitComplete={() => {
          setIsMounted(false);
          onExitComplete?.();
        }}
        className={styles.motionContent}
        preset="fade"
        visible={open}
      >
        {children}
      </MotionPresence>
    </FloatingLayer>
  );
}
