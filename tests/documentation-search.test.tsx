import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";

import { Showcase } from "@showcase/showcase.js";

/**
 * Renders the showcase at one documentation path.
 *
 * @param pathname - Root-relative documentation path.
 * @returns The testing-library render result.
 */
function renderShowcaseAt(pathname: string = "/") {
  window.history.replaceState(null, "", pathname);
  return render(<Showcase />);
}

/**
 * Opens the documentation command palette using its topbar trigger.
 *
 * @param user - User interaction helper.
 * @returns The palette search combobox.
 */
async function openPaletteWithTrigger(
  user: ReturnType<typeof userEvent.setup>,
): Promise<HTMLElement> {
  await user.click(
    screen.getByRole("button", { name: "Search documentation" }),
  );
  return screen.findByRole("combobox", { name: "Search documentation" });
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
  document.title = "";
});

describe("global documentation search", () => {
  it("opens from the trigger, shows idle and empty states, and groups results", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");

    const trigger = screen.getByRole("button", {
      name: "Search documentation",
    });
    expect(trigger).toHaveAttribute("aria-keyshortcuts", "Meta+K Control+K");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");

    const input = await openPaletteWithTrigger(user);
    expect(
      screen.getByRole("heading", { name: "Search documentation" }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Type to search components, sections, properties, and guides.",
      ),
    ).toBeInTheDocument();

    await user.type(input, "zzzz-not-a-component");
    expect(
      await screen.findByText(
        /No results for "zzzz-not-a-component"\. Try a component name/,
      ),
    ).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);

    await user.click(
      screen.getByRole("button", { name: "Clear documentation search" }),
    );
    expect(
      screen.getByText(
        "Type to search components, sections, properties, and guides.",
      ),
    ).toBeInTheDocument();

    await user.type(input, "button");
    const actionsGroup = await screen.findByRole("group", {
      name: "Actions",
    });
    expect(within(actionsGroup).getByText("Button")).toBeInTheDocument();
    expect(
      screen.getByRole("group", { name: "Categories" }),
    ).toBeInTheDocument();
  });

  it("opens with Ctrl+K or Meta+K, closes with Escape, and clears the query", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");

    fireEvent.keyDown(window, { ctrlKey: true, key: "k" });
    let input = await screen.findByRole("combobox", {
      name: "Search documentation",
    });
    await user.type(input, "button");
    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Search documentation" }),
      ).not.toBeInTheDocument();
    });

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    input = await screen.findByRole("combobox", {
      name: "Search documentation",
    });
    expect(input).toHaveValue("");
    expect(
      screen.getByText(
        "Type to search components, sections, properties, and guides.",
      ),
    ).toBeInTheDocument();
    await user.keyboard("{Escape}");
  });

  it("navigates to a component and documentation sections using keyboard selection", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");

    let input = await openPaletteWithTrigger(user);
    await user.type(input, "button");
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => {
      expect(window.location.pathname).toBe("/components/actions/button");
    });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Button" }),
    ).toBeInTheDocument();

    input = await openPaletteWithTrigger(user);
    await user.type(input, "Button keyboard");
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => {
      expect(window.location.pathname).toBe("/components/actions/button");
      expect(window.location.hash).toBe("#keyboard-interaction");
    });
    expect(document.getElementById("keyboard-interaction")).toBeInTheDocument();

    input = await openPaletteWithTrigger(user);
    await user.type(input, "Button API");
    await user.keyboard("{ArrowDown}{Enter}");
    await waitFor(() => {
      expect(window.location.hash).toBe("#api");
    });
    const outline = screen.getByRole("navigation", { name: "On this page" });
    await waitFor(() => {
      expect(
        within(outline).getByRole("link", { name: "API" }),
      ).toHaveAttribute("aria-current", "location");
    });
  });

  it("navigates directly to a public property section", async () => {
    const user = userEvent.setup();
    renderShowcaseAt("/");

    const input = await openPaletteWithTrigger(user);
    await user.type(input, "Dialog.onOpenChange");
    await user.keyboard("{ArrowDown}{Enter}");

    await waitFor(() => {
      expect(window.location.pathname).toBe("/components/overlays/dialog");
      expect(window.location.hash).toBe("#callbacks");
    });
    expect(
      await screen.findByRole("heading", { level: 1, name: "Dialog" }),
    ).toBeInTheDocument();
    expect(document.getElementById("callbacks")).toBeInTheDocument();
  });
});
