import { useEffect, useRef, useState } from "react";
import type { MutableRefObject, TransitionEvent } from "react";
import { useMotionPreference } from "@/providers/motion-provider.js";

/** Lifecycle of a motion-presence surface. */
export type MotionPresencePhase = "entering" | "present" | "exiting" | "absent";

/** State and handlers shared by MotionPresence renderers. */
export interface MotionPresenceState {
  /** Whether the surface remains mounted. */
  isPresent: boolean;
  /** Whether the surface is requested to be visible. */
  isVisible: boolean;
  /** Current presence transition phase. */
  phase: MotionPresencePhase;
  /** Ref for the rendered transition surface. */
  ref: MutableRefObject<HTMLDivElement | null>;
  /** Completes exit after the surface opacity transition. */
  onTransitionEnd: (event: TransitionEvent<HTMLDivElement>) => void;
}

/**
 * Converts a CSS time value in seconds or milliseconds to milliseconds.
 *
 * @param value - CSS time token to parse.
 * @returns Duration in milliseconds, or null for an unsupported value.
 */
function parseCssTime(value: string): number | null {
  const normalizedValue = value.trim();
  const parsedValue = Number.parseFloat(normalizedValue);

  if (!Number.isFinite(parsedValue)) {
    return null;
  }

  if (normalizedValue.endsWith("ms")) {
    return parsedValue;
  }

  if (normalizedValue.endsWith("s")) {
    return parsedValue * 1000;
  }

  return null;
}

/**
 * Reads the surface's configured exit duration with a transition fallback.
 *
 * @param element - Transition surface whose computed style is inspected.
 * @returns Exit duration in milliseconds.
 */
function getExitDuration(element: HTMLElement): number {
  const computedStyle = window.getComputedStyle(element);
  const tokenDuration = parseCssTime(
    computedStyle.getPropertyValue("--nex-motion-exit-duration"),
  );
  const transitionDuration = parseCssTime(
    computedStyle.transitionDuration.split(",")[0] ?? "",
  );

  return tokenDuration ?? transitionDuration ?? 180;
}

/**
 * Coordinates CSS entry and exit transitions with mount state.
 *
 * @param visible - Whether the surface is currently requested to be visible.
 * @returns Presence phase, mount state, ref, and transition completion handler.
 */
export function useMotionPresence(visible: boolean): MotionPresenceState {
  const { shouldReduceMotion } = useMotionPreference();
  const [isPresent, setIsPresent] = useState(visible);
  const [phase, setPhase] = useState<MotionPresencePhase>(
    visible ? "entering" : "absent",
  );
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (visible) {
      setIsPresent(true);
      setPhase("entering");
      return;
    }

    if (isPresent) {
      setPhase("exiting");
    }
  }, [isPresent, visible]);

  useEffect(() => {
    if (!isPresent) {
      return undefined;
    }

    if (shouldReduceMotion) {
      if (visible) {
        setPhase("present");
      } else {
        setIsPresent(false);
        setPhase("absent");
      }

      return undefined;
    }

    if (phase === "entering") {
      const frame = requestAnimationFrame(() => setPhase("present"));
      return () => cancelAnimationFrame(frame);
    }

    if (phase !== "exiting") {
      return undefined;
    }

    const element = ref.current;

    if (element === null) {
      setIsPresent(false);
      setPhase("absent");
      return undefined;
    }

    const timeout = window.setTimeout(() => {
      setIsPresent(false);
      setPhase("absent");
    }, getExitDuration(element));

    return () => window.clearTimeout(timeout);
  }, [isPresent, phase, shouldReduceMotion, visible]);

  /**
   * Completes exit when this surface's opacity transition ends.
   *
   * @param event - Transition event emitted by the surface.
   * @returns No value; marks the surface absent when opacity finishes.
   */
  const onTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
    if (
      event.target === event.currentTarget &&
      event.propertyName === "opacity" &&
      phase === "exiting"
    ) {
      setIsPresent(false);
      setPhase("absent");
    }
  };

  return {
    isPresent,
    isVisible: visible,
    phase,
    ref,
    onTransitionEnd,
  };
}
