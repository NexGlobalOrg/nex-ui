import { createContext, useContext, useSyncExternalStore } from "react";
import type { PropsWithChildren } from "react";

/** Motion preference requested by the application. */
export type MotionMode = "system" | "reduced" | "none";

/** Motion preference after resolving the system setting. */
export type ResolvedMotionPreference = "standard" | "reduced" | "none";

/** Resolved motion settings available to Nex UI components. */
export interface MotionPreference {
  /** Motion mode requested by the application. */
  mode: MotionMode;
  /** Effective preference used by components and tokens. */
  preference: ResolvedMotionPreference;
  /** Whether non-essential motion should be skipped. */
  shouldReduceMotion: boolean;
}

/** Props for the root motion preference provider. */
export interface MotionProviderProps extends PropsWithChildren {
  /** Application override; defaults to the operating-system preference. */
  mode?: MotionMode;
  /** Optional class applied to the provider root. */
  className?: string;
}

const MotionPreferenceContext = createContext<MotionPreference | null>(null);
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Reads whether the browser currently requests reduced motion.
 *
 * @returns Whether the system preference requests reduced motion.
 */
function getSystemPreference(): boolean {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return false;
  }

  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Subscribes to changes in the operating-system motion preference.
 *
 * @param onChange - Listener called when the system preference changes.
 * @returns A function that removes the media-query listener.
 */
function subscribeToSystemPreference(onChange: () => void): () => void {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return () => undefined;
  }

  const mediaQuery = window.matchMedia(REDUCED_MOTION_QUERY);
  mediaQuery.addEventListener("change", onChange);

  return () => mediaQuery.removeEventListener("change", onChange);
}

/**
 * Supplies the standard motion preference during server rendering.
 *
 * @returns False because server rendering has no browser preference.
 */
function getServerPreference(): boolean {
  return false;
}

/**
 * Tracks the browser motion preference through React's external-store API.
 *
 * @returns Whether the browser currently requests reduced motion.
 */
function useSystemPreference(): boolean {
  return useSyncExternalStore(
    subscribeToSystemPreference,
    getSystemPreference,
    getServerPreference,
  );
}

/**
 * Resolves the requested mode against the operating-system preference.
 *
 * @param mode - Application-selected motion mode.
 * @param systemReduced - Whether the system requests reduced motion.
 * @returns Effective preference and whether motion should be reduced.
 */
function resolvePreference(
  mode: MotionMode,
  systemReduced: boolean,
): MotionPreference {
  let preference: ResolvedMotionPreference = "standard";

  if (mode === "none") {
    preference = "none";
  } else if (mode === "reduced" || systemReduced) {
    preference = "reduced";
  }

  return {
    mode,
    preference,
    shouldReduceMotion: preference !== "standard",
  };
}

/**
 * Shares the application's motion preference and scopes its token overrides.
 *
 * @param props Provider mode and child content.
 * @returns A provider root containing its children.
 */
export function MotionProvider({
  children,
  className,
  mode = "system",
}: MotionProviderProps) {
  const systemReduced = useSystemPreference();
  const preference = resolvePreference(mode, systemReduced);

  return (
    <MotionPreferenceContext.Provider value={preference}>
      <div
        className={className}
        data-nex-motion-mode={mode}
        data-nex-motion-preference={preference.preference}
        data-nex-motion-provider=""
        data-nex-motion-scope=""
      >
        {children}
      </div>
    </MotionPreferenceContext.Provider>
  );
}

/**
 * Returns the nearest provider preference or the system preference when used
 * outside a provider.
 *
 * @returns The resolved motion preference.
 */
export function useMotionPreference(): MotionPreference {
  const context = useContext(MotionPreferenceContext);
  const systemReduced = useSystemPreference();

  return context ?? resolvePreference("system", systemReduced);
}
