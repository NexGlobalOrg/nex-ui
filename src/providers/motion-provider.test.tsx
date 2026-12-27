import { act, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MotionProvider,
  useMotionPreference,
} from "@/providers/motion-provider.js";

/**
 * Renders the active motion preference as a test-readable string.
 *
 * @returns Mode, resolved preference, and reduction state for assertions.
 */
function MotionPreferenceValue() {
  const preference = useMotionPreference();

  return (
    <div role="status">
      {`${preference.mode}:${preference.preference}:${preference.shouldReduceMotion}`}
    </div>
  );
}

describe("MotionProvider", () => {
  const previousMatchMedia = Object.getOwnPropertyDescriptor(
    window,
    "matchMedia",
  );

  afterEach(() => {
    if (previousMatchMedia === undefined) {
      Reflect.deleteProperty(window, "matchMedia");
    } else {
      Object.defineProperty(window, "matchMedia", previousMatchMedia);
    }
  });

  it("uses and follows the operating-system motion preference", () => {
    let systemReduced = false;
    const systemPreferenceListeners: Array<
      (event: MediaQueryListEvent) => void
    > = [];
    const addEventListener = vi.fn(
      (_eventType: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === "function") {
          systemPreferenceListeners.push(
            listener as (event: MediaQueryListEvent) => void,
          );
        }
      },
    );
    const removeEventListener = vi.fn();
    const mediaQuery = new EventTarget();
    Object.defineProperty(mediaQuery, "matches", {
      get: () => systemReduced,
    });
    Object.defineProperty(mediaQuery, "media", {
      value: "(prefers-reduced-motion: reduce)",
    });
    Object.defineProperty(mediaQuery, "onchange", { value: null });
    Object.defineProperty(mediaQuery, "addEventListener", {
      value: addEventListener,
    });
    Object.defineProperty(mediaQuery, "removeEventListener", {
      value: removeEventListener,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => mediaQuery,
    });

    const { unmount } = render(
      <MotionProvider>
        <MotionPreferenceValue />
      </MotionProvider>,
    );

    expect(screen.getByText("system:standard:false")).toBeInTheDocument();

    act(() => {
      systemReduced = true;
      const event = new Event("change") as MediaQueryListEvent;
      systemPreferenceListeners.forEach((listener) => listener(event));
    });

    expect(screen.getByText("system:reduced:true")).toBeInTheDocument();
    expect(
      document.querySelector("[data-nex-motion-provider]"),
    ).toHaveAttribute("data-nex-motion-preference", "reduced");

    unmount();
    expect(removeEventListener).toHaveBeenCalledTimes(2);
  });

  it("honors explicit reduced and no-motion modes", () => {
    const { rerender } = render(
      <MotionProvider mode="reduced">
        <MotionPreferenceValue />
      </MotionProvider>,
    );

    expect(screen.getByText("reduced:reduced:true")).toBeInTheDocument();
    expect(
      document.querySelector("[data-nex-motion-provider]"),
    ).toHaveAttribute("data-nex-motion-preference", "reduced");

    rerender(
      <MotionProvider mode="none">
        <MotionPreferenceValue />
      </MotionProvider>,
    );

    expect(screen.getByText("none:none:true")).toBeInTheDocument();
  });

  it("falls back to the standard system preference outside a provider", () => {
    Reflect.deleteProperty(window, "matchMedia");

    render(<MotionPreferenceValue />);

    expect(screen.getByText("system:standard:false")).toBeInTheDocument();
  });

  it("uses a standard preference for server rendering", () => {
    expect(renderToString(<MotionPreferenceValue />)).toContain(
      "system:standard:false",
    );
  });
});
