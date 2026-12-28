import {
  autoPlacement,
  autoUpdate,
  flip,
  FloatingFocusManager,
  FloatingPortal,
  offset,
  shift,
  size,
  useDismiss,
  useFloating,
  useInteractions,
  type Middleware,
  type Placement,
} from "@floating-ui/react";
import { useEffect } from "react";
import type { ReactNode } from "react";

/** Semantic side options supported by Nex UI anchored overlays. */
export type FloatingLayerSide = "bottom" | "left" | "right" | "top";

/** Logical alignment options supported by Nex UI anchored overlays. */
export type FloatingLayerAlignment = "center" | "end" | "start";

/** Collision strategy for retaining or automatically selecting a side. */
export type FloatingLayerPlacementStrategy = "auto" | "flip";

/** Product-independent positioning inputs for an anchored dialog surface. */
export interface FloatingLayerProps {
  /** Element whose geometry anchors the floating surface. */
  readonly anchorElement: HTMLElement;
  /** Alignment along the requested side. */
  readonly align: FloatingLayerAlignment;
  /** Whether collision middleware may flip or shift the surface. */
  readonly avoidCollisions: boolean;
  /** Sides considered after the requested side or by automatic placement. */
  readonly fallbackSides?: readonly FloatingLayerSide[];
  /** Space reserved between the surface and viewport/clipping boundary. */
  readonly collisionPadding: number;
  /** Optional description element id. */
  readonly describedBy?: string;
  /** Optional additional style class for the floating surface. */
  readonly className?: string;
  /** Content rendered inside the floating surface. */
  readonly children: ReactNode;
  /** Stable element id. */
  readonly id: string;
  /** Alignment-axis offset in CSS pixels. */
  readonly alignOffset: number;
  /** Identifier of the visible element that names the surface. */
  readonly labelledBy: string;
  /** Whether the surface should match the anchor's width. */
  readonly matchAnchorWidth: boolean;
  /** Callback invoked by Escape or an outside press. */
  readonly onClose: () => void;
  /** Portal host used while the nearest theme and motion scopes are mirrored. */
  readonly portalRoot: HTMLElement;
  /** Theme source mirrored onto the body-level portal surface. */
  readonly themeScopeElement: HTMLElement;
  /** Motion preference source mirrored onto the body-level portal surface. */
  readonly motionProviderElement: HTMLElement | null;
  /** Requested placement side. */
  readonly side: FloatingLayerSide;
  /** Whether placement follows the requested side or chooses the best fit. */
  readonly placementStrategy: FloatingLayerPlacementStrategy;
  /** Whether the anchor belongs to a modal surface that owns this layer. */
  readonly isAnchoredInModal: boolean;
  /** Accessible role assigned to the floating surface. */
  readonly role: "dialog" | "listbox" | "menu" | "presentation";
  /** Whether opening the surface moves focus into it. */
  readonly manageFocus: boolean;
  /** Distance from the anchor in CSS pixels. */
  readonly sideOffset: number;
}

/**
 * Converts a selected side and alignment into the positioning engine's input.
 *
 * @param placementSide - Physical side chosen by the caller or middleware.
 * @param align - Logical alignment along that side.
 * @returns The engine placement identifier.
 */
function toPlacement(
  placementSide: FloatingLayerSide,
  align: FloatingLayerAlignment,
): Placement {
  return align === "center" ? placementSide : `${placementSide}-${align}`;
}

/**
 * Renders a non-modal, dismissible floating layer using the private positioning
 * dependency. The public Popover API remains independent of vendor types.
 *
 * @param props - Owned placement, accessibility, and dismissal inputs.
 * @returns A collision-aware floating layer with managed focus.
 */
export function FloatingLayer({
  align,
  alignOffset,
  anchorElement,
  avoidCollisions,
  children,
  className,
  collisionPadding,
  fallbackSides,
  describedBy,
  id,
  isAnchoredInModal,
  labelledBy,
  matchAnchorWidth,
  motionProviderElement,
  onClose,
  portalRoot,
  role,
  manageFocus,
  side,
  themeScopeElement,
  placementStrategy,
  sideOffset,
}: FloatingLayerProps) {
  const placement = toPlacement(side, align);
  const placementMiddleware: Middleware[] = [];
  const shiftMiddleware: Middleware[] = [];

  if (avoidCollisions) {
    if (placementStrategy === "auto") {
      const allowedSides =
        fallbackSides === undefined
          ? undefined
          : [...new Set([side, ...fallbackSides])];

      placementMiddleware.push(
        autoPlacement({
          ...(align === "center" ? {} : { alignment: align }),
          padding: collisionPadding,
          ...(allowedSides === undefined
            ? {}
            : {
                allowedPlacements: allowedSides.map((placementSide) =>
                  toPlacement(placementSide, align),
                ),
              }),
        }),
      );
    } else {
      const fallbackPlacements = fallbackSides
        ?.filter((fallbackSide) => fallbackSide !== side)
        .map((fallbackSide) => toPlacement(fallbackSide, align));

      placementMiddleware.push(
        flip({
          padding: collisionPadding,
          ...(fallbackPlacements === undefined ? {} : { fallbackPlacements }),
        }),
      );
    }

    shiftMiddleware.push(shift({ padding: collisionPadding, crossAxis: true }));
  }
  const {
    context,
    floatingStyles,
    isPositioned,
    placement: resolvedPlacement,
    refs,
  } = useFloating({
    elements: { reference: anchorElement },
    middleware: [
      offset({ mainAxis: sideOffset, crossAxis: alignOffset }),
      ...placementMiddleware,
      size({
        padding: collisionPadding,
        apply({ availableHeight, availableWidth, elements, rects }) {
          const safeAvailableHeight = Math.max(0, availableHeight);
          const safeAvailableWidth = Math.max(0, availableWidth);
          elements.floating.style.maxHeight = `min(${safeAvailableHeight}px, 90dvh, 60rem)`;
          elements.floating.style.maxWidth = `min(${safeAvailableWidth}px, 100vw)`;
          elements.floating.style.setProperty(
            "--nex-floating-available-height",
            `${safeAvailableHeight}px`,
          );
          elements.floating.style.setProperty(
            "--nex-floating-available-width",
            `${safeAvailableWidth}px`,
          );
          elements.floating.style.width = matchAnchorWidth
            ? `${Math.min(rects.reference.width, safeAvailableWidth)}px`
            : "";
        },
      }),
      ...shiftMiddleware,
    ],
    onOpenChange(open) {
      if (!open) {
        onClose();
      }
    },
    open: true,
    placement,
    strategy: "fixed",
    whileElementsMounted(reference, floating, update) {
      const visualViewport =
        floating.ownerDocument.defaultView?.visualViewport ?? null;
      const cleanupAutoUpdate = autoUpdate(reference, floating, update, {
        animationFrame: true,
      });
      /**
       * Recalculates placement when the visual viewport changes.
       *
       * @remarks
       * Mobile virtual keyboards and browser chrome resize the visual viewport
       * without always firing a window resize event.
       *
       * @returns No value; schedules a Floating UI position update.
       */
      const handleVisualViewportChange = (): void => {
        update();
      };
      visualViewport?.addEventListener("resize", handleVisualViewportChange);
      visualViewport?.addEventListener("scroll", handleVisualViewportChange);

      return () => {
        cleanupAutoUpdate();
        visualViewport?.removeEventListener(
          "resize",
          handleVisualViewportChange,
        );
        visualViewport?.removeEventListener(
          "scroll",
          handleVisualViewportChange,
        );
      };
    },
  });
  useEffect(() => {
    const floatingElement = refs.floating.current;

    if (floatingElement === null) {
      return undefined;
    }

    const mirroredThemeProperties = new Set<string>();
    /**
     * Copies one provider attribute to the floating element.
     *
     * @param source - Provider that owns the attribute.
     * @param attribute - Scoped attribute to synchronize.
     * @returns No value; updates the portal surface in place.
     */
    const syncAttribute = (source: HTMLElement, attribute: string): void => {
      const value = source.getAttribute(attribute);
      if (value === null) {
        floatingElement.removeAttribute(attribute);
      } else {
        floatingElement.setAttribute(attribute, value);
      }
    };
    /**
     * Mirrors current theme and motion settings into the body-level portal.
     *
     * @returns No value; updates the floating surface's inherited settings.
     */
    const syncScope = (): void => {
      syncAttribute(themeScopeElement, "data-nex-theme");
      syncAttribute(themeScopeElement, "data-nex-density");
      if (motionProviderElement !== null) {
        syncAttribute(motionProviderElement, "data-nex-motion-provider");
        syncAttribute(motionProviderElement, "data-nex-motion-mode");
        syncAttribute(motionProviderElement, "data-nex-motion-preference");
      }

      const nextThemeProperties = new Set<string>();
      for (let index = 0; index < themeScopeElement.style.length; index += 1) {
        const propertyName = themeScopeElement.style.item(index);
        if (propertyName.startsWith("--nex-")) {
          floatingElement.style.setProperty(
            propertyName,
            themeScopeElement.style.getPropertyValue(propertyName),
          );
          nextThemeProperties.add(propertyName);
        }
      }

      for (const propertyName of mirroredThemeProperties) {
        if (!nextThemeProperties.has(propertyName)) {
          floatingElement.style.removeProperty(propertyName);
        }
      }
      mirroredThemeProperties.clear();
      for (const propertyName of nextThemeProperties) {
        mirroredThemeProperties.add(propertyName);
      }
    };

    syncScope();
    const MutationObserverConstructor =
      themeScopeElement.ownerDocument.defaultView?.MutationObserver;
    if (MutationObserverConstructor === undefined) {
      return undefined;
    }

    const observer = new MutationObserverConstructor(syncScope);
    observer.observe(themeScopeElement, {
      attributes: true,
      attributeFilter: ["data-nex-theme", "data-nex-density", "style"],
    });
    if (motionProviderElement !== null) {
      observer.observe(motionProviderElement, {
        attributes: true,
        attributeFilter: ["data-nex-motion-mode", "data-nex-motion-preference"],
      });
    }

    return () => {
      observer.disconnect();
      for (const propertyName of mirroredThemeProperties) {
        floatingElement.style.removeProperty(propertyName);
      }
      for (const attribute of [
        "data-nex-theme",
        "data-nex-density",
        "data-nex-motion-provider",
        "data-nex-motion-mode",
        "data-nex-motion-preference",
      ]) {
        floatingElement.removeAttribute(attribute);
      }
    };
  }, [isPositioned, motionProviderElement, refs.floating, themeScopeElement]);
  const dismiss = useDismiss(context, {
    escapeKey: true,
    outsidePress: true,
  });
  const { getFloatingProps } = useInteractions([dismiss]);
  const floatingSurface = (
    <div
      {...getFloatingProps()}
      aria-describedby={describedBy}
      aria-labelledby={labelledBy}
      className={className}
      data-placement={resolvedPlacement}
      data-nex-popover-layer={isAnchoredInModal ? "modal" : undefined}
      id={id}
      ref={refs.setFloating}
      role={role}
      style={{
        ...floatingStyles,
        visibility: isPositioned ? undefined : "hidden",
      }}
      tabIndex={-1}
    >
      {children}
    </div>
  );

  return (
    <FloatingPortal root={portalRoot}>
      {isPositioned && manageFocus ? (
        <FloatingFocusManager
          context={context}
          initialFocus={0}
          modal={false}
          returnFocus
        >
          {floatingSurface}
        </FloatingFocusManager>
      ) : (
        floatingSurface
      )}
    </FloatingPortal>
  );
}
