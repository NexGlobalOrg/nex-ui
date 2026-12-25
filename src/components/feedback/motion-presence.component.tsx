import type { HTMLAttributes, ReactNode } from "react";
import { useCallback, useEffect, useRef } from "react";
import {
  useMotionPresence,
  type MotionPresencePhase,
} from "@/motion/use-motion-presence.js";

/** Built-in transition variants for presentational surfaces. */
export type MotionPresencePreset = "fade" | "fade-up" | "scale" | "slide-up";

/** State supplied to a MotionPresence render function. */
export interface MotionPresenceRenderState {
  /** Whether the surface remains mounted. */
  isPresent: boolean;
  /** Whether the surface is requested to be visible. */
  isVisible: boolean;
  /** Current presence transition phase. */
  phase: MotionPresencePhase;
}

/** Props for a surface that remains mounted during its exit transition. */
export interface MotionPresenceProps extends Omit<
  HTMLAttributes<HTMLDivElement>,
  "children"
> {
  /** Whether the surface should be visible. */
  visible: boolean;
  /** CSS transition preset; defaults to a subtle upward fade. */
  preset?: MotionPresencePreset;
  /** Keep a full-screen surface intercepting pointer input while exiting. */
  blockInteractionsOnExit?: boolean;
  /** Keep accessible semantics and focus containment until a blocking exit ends. */
  accessibleWhileExiting?: boolean;
  /** Called after an exit transition has removed the surface. */
  onExitComplete?: () => void;
  /** Surface content or a renderer receiving presence state. */
  children: ReactNode | ((state: MotionPresenceRenderState) => ReactNode);
}

/**
 * Coordinates a surface's mount state with its CSS exit transition.
 *
 * @param props - Visibility, transition, accessibility, and content options.
 * @returns The mounted transition surface, or null after its exit.
 */
export function MotionPresence({
  visible,
  preset = "fade-up",
  blockInteractionsOnExit = false,
  accessibleWhileExiting = false,
  onExitComplete,
  children,
  className,
  style,
  ...attributes
}: MotionPresenceProps) {
  const state = useMotionPresence(visible);
  const onExitCompleteRef = useRef(onExitComplete);
  const wasPresentRef = useRef(state.isPresent);

  useEffect(() => {
    onExitCompleteRef.current = onExitComplete;
  }, [onExitComplete]);

  useEffect(() => {
    if (wasPresentRef.current && !state.isPresent) {
      onExitCompleteRef.current?.();
    }
    wasPresentRef.current = state.isPresent;
  }, [state.isPresent]);

  const isAccessible = state.isVisible || accessibleWhileExiting;
  const setPresenceRef = useCallback(
    (element: HTMLDivElement | null) => {
      state.ref.current = element;

      if (element !== null) {
        element.toggleAttribute("inert", !isAccessible);
        element.inert = !isAccessible;
      }
    },
    [isAccessible, state.ref],
  );

  if (!state.isPresent) {
    return null;
  }

  const renderState: MotionPresenceRenderState = {
    isPresent: state.isPresent,
    isVisible: state.isVisible,
    phase: state.phase,
  };
  const content =
    typeof children === "function" ? children(renderState) : children;
  return (
    <div
      {...attributes}
      ref={setPresenceRef}
      aria-hidden={!isAccessible}
      className={className}
      data-nex-motion-blocking={blockInteractionsOnExit ? "true" : undefined}
      data-nex-motion-phase={state.phase}
      data-nex-motion-presence=""
      data-nex-motion-preset={preset}
      onTransitionEnd={state.onTransitionEnd}
      style={style}
    >
      {content}
    </div>
  );
}
