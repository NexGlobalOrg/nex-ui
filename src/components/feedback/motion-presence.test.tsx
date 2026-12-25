import {
  act,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import type { CSSProperties } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MotionPresence } from "@/components/feedback/motion-presence.component.js";
import { useMotionPresence } from "@/motion/use-motion-presence.js";
import { MotionProvider } from "@/providers/motion-provider.js";

describe("MotionPresence", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("keeps an exiting surface mounted until its opacity transition ends", () => {
    const onExitComplete = vi.fn();
    const { rerender } = render(
      <MotionPresence onExitComplete={onExitComplete} visible>
        <p>Presence content</p>
      </MotionPresence>,
    );

    const surface = screen.getByText("Presence content").parentElement;
    expect(surface).toHaveAttribute("data-nex-motion-phase", "entering");

    rerender(
      <MotionPresence onExitComplete={onExitComplete} visible={false}>
        <p>Presence content</p>
      </MotionPresence>,
    );

    expect(screen.getByText("Presence content").parentElement).toHaveAttribute(
      "data-nex-motion-phase",
      "exiting",
    );
    expect(screen.getByText("Presence content").parentElement).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByText("Presence content").parentElement).toHaveAttribute(
      "inert",
    );
    expect(onExitComplete).not.toHaveBeenCalled();

    if (surface === null) {
      throw new Error("MotionPresence surface was not rendered.");
    }

    fireEvent.transitionEnd(screen.getByText("Presence content"), {
      propertyName: "opacity",
    });
    expect(screen.getByText("Presence content")).toBeInTheDocument();

    fireEvent.transitionEnd(surface, {
      propertyName: "transform",
    });
    expect(screen.getByText("Presence content")).toBeInTheDocument();

    fireEvent.transitionEnd(surface, {
      propertyName: "opacity",
    });

    expect(screen.queryByText("Presence content")).not.toBeInTheDocument();
    expect(onExitComplete).toHaveBeenCalledOnce();
  });

  it("skips presence transitions when reduced motion is requested", () => {
    const { rerender } = render(
      <MotionProvider mode="reduced">
        <MotionPresence visible>
          <p>Reduced content</p>
        </MotionPresence>
      </MotionProvider>,
    );

    expect(screen.getByText("Reduced content")).toBeInTheDocument();

    rerender(
      <MotionProvider mode="reduced">
        <MotionPresence visible={false}>
          <p>Reduced content</p>
        </MotionPresence>
      </MotionProvider>,
    );

    expect(screen.queryByText("Reduced content")).not.toBeInTheDocument();
  });

  it("finishes an exit when the transition event is not delivered", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <MotionPresence visible>
        <p>Timer fallback content</p>
      </MotionPresence>,
    );

    rerender(
      <MotionPresence visible={false}>
        <p>Timer fallback content</p>
      </MotionPresence>,
    );

    expect(screen.getByText("Timer fallback content")).toBeInTheDocument();
    act(() => {
      vi.advanceTimersByTime(180);
    });
    expect(
      screen.queryByText("Timer fallback content"),
    ).not.toBeInTheDocument();
  });

  it("reverses an exit when visibility returns before completion", () => {
    vi.useFakeTimers();
    const { rerender } = render(
      <MotionPresence visible>
        <p>Reversible content</p>
      </MotionPresence>,
    );

    rerender(
      <MotionPresence visible={false}>
        <p>Reversible content</p>
      </MotionPresence>,
    );
    rerender(
      <MotionPresence visible>
        <p>Reversible content</p>
      </MotionPresence>,
    );

    act(() => {
      vi.advanceTimersByTime(180);
    });

    expect(screen.getByText("Reversible content")).toBeInTheDocument();
  });

  it("keeps explicitly accessible blocking content through its token transition", () => {
    vi.useFakeTimers();
    const style = {
      "--nex-motion-exit-duration": "50ms",
      transitionDuration: "5s",
    } as CSSProperties;
    const { rerender } = render(
      <MotionPresence
        accessibleWhileExiting
        blockInteractionsOnExit
        style={style}
        visible
      >
        {(state) => <p>{state.phase}</p>}
      </MotionPresence>,
    );

    rerender(
      <MotionPresence
        accessibleWhileExiting
        blockInteractionsOnExit
        style={style}
        visible={false}
      >
        {(state) => <p>{state.phase}</p>}
      </MotionPresence>,
    );

    const surface = screen.getByText("exiting").parentElement;
    expect(surface).toHaveAttribute("data-nex-motion-blocking", "true");
    expect(surface).toHaveAttribute("aria-hidden", "false");
    expect(surface).not.toHaveAttribute("inert");

    act(() => {
      vi.advanceTimersByTime(49);
    });
    expect(screen.getByText("exiting")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByText("exiting")).not.toBeInTheDocument();
  });

  it("falls back to the computed transition when the token is not a CSS time", () => {
    vi.useFakeTimers();
    const style = {
      "--nex-motion-exit-duration": "50",
      transitionDuration: "0.05s",
    } as CSSProperties;
    const { rerender } = render(
      <MotionPresence style={style} visible>
        <p>Computed duration content</p>
      </MotionPresence>,
    );

    rerender(
      <MotionPresence style={style} visible={false}>
        <p>Computed duration content</p>
      </MotionPresence>,
    );

    act(() => {
      vi.advanceTimersByTime(49);
    });
    expect(screen.getByText("Computed duration content")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(
      screen.queryByText("Computed duration content"),
    ).not.toBeInTheDocument();
  });

  it("completes an exit when no transition surface is attached", async () => {
    const { result, rerender } = renderHook(
      ({ visible }) => useMotionPresence(visible),
      { initialProps: { visible: true } },
    );

    rerender({ visible: false });

    await waitFor(() => {
      expect(result.current.isPresent).toBe(false);
    });
  });
});
