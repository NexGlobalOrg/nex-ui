import { Component, type PropsWithChildren } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  ThemeProvider,
  ThemeScope,
  applyInitialTheme,
  getSystemTheme,
  useTheme,
} from "@/providers/theme-provider.js";
import { Button } from "@/components/actions/button.component.js";
import type { ThemePreferenceStorage } from "@/themes/theme-preference.js";

/**
 * Renders theme state and a control that changes the preference.
 *
 * @returns Theme state and the preference update control.
 */
function ThemeValue() {
  const { mode, resolvedTheme, setMode } = useTheme();

  return (
    <div>
      <div role="status">{`${mode}:${resolvedTheme}`}</div>
      <Button onClick={() => setMode("dark")}>Set dark</Button>
    </div>
  );
}

/** State retained by the test error boundary after a render failure. */
interface ThemeErrorBoundaryState {
  /** Captured rendering error, when the child throws. */
  readonly error: Error | undefined;
}

/** Captures the expected error from rendering a hook outside its provider. */
class ThemeErrorBoundary extends Component<
  PropsWithChildren,
  ThemeErrorBoundaryState
> {
  /** Current captured error, if the child has thrown. */
  public override state: ThemeErrorBoundaryState = { error: undefined };

  /**
   * Stores the thrown render error for display by this boundary.
   *
   * @param error - Render error captured by React.
   * @returns State containing the captured error.
   */
  public static getDerivedStateFromError(
    error: Error,
  ): ThemeErrorBoundaryState {
    return { error };
  }

  /**
   * Renders children until an error is captured, then displays its message.
   *
   * @returns Child content or the captured error message.
   */
  public override render() {
    return this.state.error === undefined ? (
      this.props.children
    ) : (
      <div role="status">{this.state.error.message}</div>
    );
  }
}

/**
 * Creates a mutable in-memory implementation of the preference storage API.
 *
 * @param initialValue - Preference initially returned by the adapter.
 * @returns Adapter and reader for asserting persisted values.
 */
function createMemoryStorage(initialValue: "light" | "dark" | "system" | null) {
  let savedPreference = initialValue;
  const storage: ThemePreferenceStorage = {
    get: () => savedPreference,
    set: (preference) => {
      savedPreference = preference;
    },
  };

  return { storage, read: () => savedPreference };
}

describe("ThemeProvider", () => {
  it("restores a saved preference and persists runtime updates", () => {
    const memoryStorage = createMemoryStorage("light");
    render(
      <ThemeProvider defaultMode="system" storage={memoryStorage.storage}>
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(screen.getByText("light:light")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Set dark" }));
    expect(screen.getByText("dark:dark")).toBeInTheDocument();
    expect(memoryStorage.read()).toBe("dark");
  });

  it("uses the system preference when requested and follows changes", () => {
    let systemThemeListener: ((event: MediaQueryListEvent) => void) | undefined;
    const addEventListener = vi.fn(
      (_eventType: string, listener: EventListenerOrEventListenerObject) => {
        if (typeof listener === "function") {
          systemThemeListener = listener as (
            event: MediaQueryListEvent,
          ) => void;
        }
      },
    );
    const removeEventListener = vi.fn();
    const mediaQuery = new EventTarget();
    Object.defineProperty(mediaQuery, "matches", { value: false });
    Object.defineProperty(mediaQuery, "media", {
      value: "(prefers-color-scheme: dark)",
    });
    Object.defineProperty(mediaQuery, "onchange", { value: null });
    Object.defineProperty(mediaQuery, "addEventListener", {
      value: addEventListener,
    });
    Object.defineProperty(mediaQuery, "removeEventListener", {
      value: removeEventListener,
    });
    const previousMatchMedia = Object.getOwnPropertyDescriptor(
      window,
      "matchMedia",
    );
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: () => mediaQuery,
    });

    const { unmount } = render(
      <ThemeProvider defaultMode="system" storage={null}>
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(screen.getByText("system:light")).toBeInTheDocument();
    expect(systemThemeListener).toBeTypeOf("function");
    act(() => {
      const event = new Event("change") as MediaQueryListEvent;
      Object.defineProperty(event, "matches", { value: true });
      systemThemeListener?.(event);
    });
    expect(screen.getByText("system:dark")).toBeInTheDocument();

    unmount();
    expect(removeEventListener).toHaveBeenCalledOnce();

    if (previousMatchMedia === undefined) {
      Reflect.deleteProperty(window, "matchMedia");
    } else {
      Object.defineProperty(window, "matchMedia", previousMatchMedia);
    }
  });

  it("reports storage failure and falls back to the configured mode", () => {
    const storage: ThemePreferenceStorage = {
      get() {
        throw new DOMException("Storage denied.");
      },
      set() {
        throw new DOMException("Storage denied.");
      },
    };
    const onStorageError = vi.fn();
    render(
      <ThemeProvider
        defaultMode="dark"
        onStorageError={onStorageError}
        storage={storage}
      >
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(screen.getByText("dark:dark")).toBeInTheDocument();
    expect(onStorageError).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Set dark" }));
    expect(onStorageError).toHaveBeenCalledTimes(2);
  });

  it("uses the default console reporting path when storage fails silently", () => {
    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const storage: ThemePreferenceStorage = {
      get() {
        throw new DOMException("Storage denied.");
      },
      set() {
        throw new DOMException("Storage denied.");
      },
    };

    render(
      <ThemeProvider defaultMode="light" storage={storage}>
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(screen.getByText("light:light")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Set dark" }));
    expect(consoleError).toHaveBeenCalled();
  });

  it("prefers controlled and initial preferences over saved values", () => {
    const savedPreference = createMemoryStorage("dark");
    const onModeChange = vi.fn();
    const { rerender } = render(
      <ThemeProvider
        initialMode="light"
        onModeChange={onModeChange}
        storage={savedPreference.storage}
      >
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(screen.getByText("light:light")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Set dark" }));
    expect(screen.getByText("dark:dark")).toBeInTheDocument();
    expect(onModeChange).toHaveBeenCalledWith("dark");

    rerender(
      <ThemeProvider
        mode="light"
        onModeChange={onModeChange}
        storage={savedPreference.storage}
      >
        <ThemeValue />
      </ThemeProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Set dark" }));
    expect(screen.getByText("light:light")).toBeInTheDocument();
    expect(onModeChange).toHaveBeenLastCalledWith("dark");
  });

  it("restores the previous attributes and custom values on its scope", () => {
    const scope = document.createElement("section");
    scope.setAttribute("data-nex-theme", "dark");
    scope.setAttribute("data-nex-density", "compact");
    scope.style.setProperty("--nex-color-primary", "rebeccapurple");
    const { unmount } = render(
      <ThemeProvider
        scope={scope}
        storage={null}
        theme={{ colors: { primary: "#222222" }, density: "comfortable" }}
      >
        <ThemeValue />
      </ThemeProvider>,
    );

    expect(scope).toHaveAttribute("data-nex-theme", "light");
    expect(scope).toHaveAttribute("data-nex-density", "comfortable");
    expect(scope.style.getPropertyValue("--nex-color-primary")).toBe("#222222");

    unmount();

    expect(scope).toHaveAttribute("data-nex-theme", "dark");
    expect(scope).toHaveAttribute("data-nex-density", "compact");
    expect(scope.style.getPropertyValue("--nex-color-primary")).toBe(
      "rebeccapurple",
    );
  });

  it("applies pre-render and nested theme scopes without changing the preference", () => {
    const target = document.createElement("div");
    const appliedTheme = applyInitialTheme({
      preference: "dark",
      scope: target,
      storage: null,
    });

    expect(appliedTheme).toBe("dark");
    expect(target).toHaveAttribute("data-nex-theme", "dark");
    expect(getSystemTheme()).toBe("light");

    render(
      <ThemeProvider defaultMode="light" storage={null}>
        <ThemeScope theme={{ colors: { primary: "#222222" } }}>
          <ThemeValue />
        </ThemeScope>
      </ThemeProvider>,
    );

    expect(screen.getByText("light:light")).toBeInTheDocument();
    expect(
      screen.getByText("light:light").parentElement?.parentElement,
    ).toHaveAttribute("data-nex-theme", "light");
  });

  it("rejects use outside the provider", () => {
    const expectedErrorMessage =
      "useTheme must be used within a ThemeProvider.";
    /**
     * Suppresses only the expected global error emitted by the hook test.
     *
     * @param event - Global error event emitted by the test environment.
     * @returns No value; prevents reporting the expected error.
     */
    const preventExpectedGlobalError = (event: ErrorEvent) => {
      if (event.message === expectedErrorMessage) {
        event.preventDefault();
      }
    };
    const reportExpectedError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    window.addEventListener("error", preventExpectedGlobalError);

    try {
      render(
        <ThemeErrorBoundary>
          <ThemeValue />
        </ThemeErrorBoundary>,
      );

      expect(screen.getByText(expectedErrorMessage)).toBeInTheDocument();
    } finally {
      window.removeEventListener("error", preventExpectedGlobalError);
      reportExpectedError.mockRestore();
    }
  });
});
