import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import {
  CommandSearch,
  type CommandSearchGroup,
  type CommandSearchProps,
} from "@/components/overlays/command-search.component.js";

const groups: readonly CommandSearchGroup<string>[] = [
  {
    id: "documents",
    label: "Documents",
    items: [
      {
        id: "nda",
        label: "Non-disclosure agreement",
        description: "Updated today",
        metadata: "Draft",
        value: "document-nda",
      },
      {
        id: "proposal",
        label: "Project proposal",
        value: "document-proposal",
      },
    ],
  },
  {
    id: "pages",
    label: "Pages",
    items: [
      {
        id: "settings",
        label: "Settings",
        value: "page-settings",
      },
    ],
  },
];

/**
 * Provides controlled input state for command-search interaction tests.
 *
 * @param props - Optional selection handler used by an individual test.
 * @returns Search trigger and controlled command-search surface.
 */
function CommandSearchHarness({
  onSelect = vi.fn(),
}: {
  /** Optional selection spy passed through to the search component. */
  readonly onSelect?: (item: (typeof groups)[number]["items"][number]) => void;
}) {
  const [value, setValue] = useState("");

  return (
    <CommandSearch
      clearLabel="Clear search"
      groups={groups}
      id="test-command-search"
      inputLabel="Search everything"
      instructionsLabel="Use arrows to navigate, Enter to open, Escape to close."
      label="Search"
      onOpenChange={vi.fn()}
      onSelect={onSelect}
      onValueChange={setValue}
      placeholder="Type to search"
      renderTrigger={(triggerProps) => (
        <Button {...triggerProps}>Open search</Button>
      )}
      resultsLabel="Search results"
      status="results"
      statusMessage=""
      value={value}
    />
  );
}

describe("CommandSearch", () => {
  it("renders grouped results and selects only an explicitly activated option", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CommandSearchHarness onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Open search" }));
    const input = await screen.findByRole("combobox", {
      name: "Search everything",
    });

    await waitFor(() => {
      expect(input).toHaveFocus();
    });
    expect(screen.getByRole("group", { name: "Documents" })).toBeVisible();
    expect(screen.getByRole("group", { name: "Pages" })).toBeVisible();
    expect(onSelect).not.toHaveBeenCalled();

    await user.keyboard("{ArrowDown}{Enter}");

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ value: "document-nda" }),
    );
    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Search" }),
      ).not.toBeInTheDocument();
    });
  });

  it("wraps keyboard navigation and restores trigger focus after Escape", async () => {
    const user = userEvent.setup();
    render(<CommandSearchHarness />);
    const trigger = screen.getByRole("button", { name: "Open search" });

    await user.click(trigger);
    const input = await screen.findByRole("combobox", {
      name: "Search everything",
    });
    await user.keyboard("{ArrowUp}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "test-command-search-option-2",
    );

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(
        screen.queryByRole("dialog", { name: "Search" }),
      ).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(trigger).toHaveFocus();
    });
  });

  it("supports Home and End navigation plus pointer result selection", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(<CommandSearchHarness onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: "Open search" }));
    const input = await screen.findByRole("combobox", {
      name: "Search everything",
    });

    await user.keyboard("{ArrowDown}{End}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "test-command-search-option-2",
    );

    await user.keyboard("{Home}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      "test-command-search-option-0",
    );

    const proposal = screen.getByRole("option", {
      name: "Project proposal",
    });
    fireEvent.mouseMove(proposal);
    expect(proposal).toHaveAttribute("aria-selected", "true");
    fireEvent.click(proposal);

    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ value: "document-proposal" }),
    );
  });

  it("announces loading and error states and exposes retry when supplied", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const { rerender } = render(
      <CommandSearch
        clearLabel="Clear search"
        groups={[]}
        id="status-search"
        inputLabel="Search everything"
        instructionsLabel="Use arrows to navigate."
        label="Search"
        onRetry={onRetry}
        onSelect={vi.fn()}
        onValueChange={vi.fn()}
        placeholder="Type to search"
        renderTrigger={(triggerProps) => (
          <Button {...triggerProps}>Open search</Button>
        )}
        resultsLabel="Search results"
        status="loading"
        statusMessage="Searching"
        value=""
      />,
    );

    await user.click(screen.getByRole("button", { name: "Open search" }));
    expect(await screen.findByRole("status")).toHaveTextContent("Searching");
    expect(screen.getByRole("region", { name: "Searching" })).toHaveAttribute(
      "aria-busy",
      "true",
    );
    expect(screen.queryByRole("option")).not.toBeInTheDocument();

    const errorProps: CommandSearchProps<string> = {
      clearLabel: "Clear search",
      groups: [],
      id: "status-search",
      inputLabel: "Search everything",
      instructionsLabel: "Use arrows to navigate.",
      label: "Search",
      onRetry,
      onSelect: vi.fn(),
      onValueChange: vi.fn(),
      placeholder: "Type to search",
      renderTrigger: (triggerProps) => (
        <Button {...triggerProps}>Open search</Button>
      ),
      resultsLabel: "Search results",
      retryLabel: "Try again",
      status: "error",
      statusMessage: "Search failed",
      value: "",
    };
    rerender(<CommandSearch {...errorProps} />);

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Search failed");
    expect(onRetry).toHaveBeenCalledOnce();
    expect(
      screen.getByRole("combobox", { name: "Search everything" }),
    ).toHaveFocus();
    expect(screen.getByRole("button", { name: "Open search" })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    rerender(
      <CommandSearch
        {...errorProps}
        retrying
        retryLoadingLabel="Retrying search"
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Search failed");
    expect(screen.getByRole("button", { name: "Try again" })).toBeDisabled();
    expect(
      screen.getByRole("status", { name: "Retrying search" }),
    ).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("clears the value and keeps input focus", async () => {
    const user = userEvent.setup();
    render(<CommandSearchHarness />);

    await user.click(screen.getByRole("button", { name: "Open search" }));
    const input = await screen.findByRole("combobox", {
      name: "Search everything",
    });
    fireEvent.change(input, { target: { value: "agreement" } });

    await user.click(screen.getByRole("button", { name: "Clear search" }));

    expect(input).toHaveValue("");
    expect(input).toHaveFocus();
  });
});
