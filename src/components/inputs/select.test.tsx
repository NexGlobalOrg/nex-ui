import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Select } from "@/components/inputs/select.component.js";
import type {
  SelectItem,
  SelectOption,
} from "@/components/inputs/select.types.js";

const themeOptions: readonly SelectOption<"light" | "dark">[] = [
  { label: "Light", value: "light" },
  { label: "Dark", value: "dark" },
];

describe("Select", () => {
  it("keeps the same trailing icon while expanded state changes", async () => {
    render(<Select label="Theme" options={themeOptions} />);
    const trigger = screen.getByRole("combobox", {
      name: "Theme Select an option",
    });
    const chevron = trigger.querySelector("svg");
    expect(chevron).toHaveAttribute("aria-hidden", "true");
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    await screen.findByRole("listbox", { name: "Theme" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.querySelector("svg")).toBe(chevron);
  });

  it("tracks pointer focus on an enabled listbox option", async () => {
    render(<Select label="Theme" options={themeOptions} />);
    const trigger = screen.getByRole("combobox", {
      name: "Theme Select an option",
    });

    fireEvent.click(trigger);
    const darkOption = await screen.findByRole("option", { name: "Dark" });
    fireEvent.mouseMove(darkOption);

    expect(trigger).toHaveAttribute("aria-activedescendant", darkOption.id);
  });

  it("reports controlled selection without changing caller-owned state", async () => {
    const handleChange = vi.fn();
    const { rerender } = render(
      <Select
        label="Theme"
        onValueChange={handleChange}
        options={themeOptions}
        value="light"
      />,
    );

    fireEvent.click(screen.getByRole("combobox", { name: "Theme Light" }));
    fireEvent.click(await screen.findByRole("option", { name: "Dark" }));

    expect(handleChange).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("combobox", { name: "Theme Light" })).toBeVisible();

    rerender(
      <Select
        label="Theme"
        onValueChange={handleChange}
        options={themeOptions}
        value="dark"
      />,
    );

    expect(screen.getByRole("combobox", { name: "Theme Dark" })).toBeVisible();
  });

  it("keeps focus on the trigger and skips disabled options during keyboard navigation", async () => {
    render(
      <Select
        defaultValue="first"
        label="Destination"
        options={[
          { label: "First", value: "first" },
          { disabled: true, label: "Unavailable", value: "unavailable" },
          { label: "Last", value: "last" },
        ]}
      />,
    );

    const trigger = screen.getByRole("combobox", {
      name: "Destination First",
    });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    await screen.findByRole("listbox", { name: "Destination" });

    expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      expect.stringContaining("-option-0"),
    );
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(trigger).toHaveAttribute(
      "aria-activedescendant",
      expect.stringContaining("-option-2"),
    );
    expect(document.activeElement).toBe(trigger);

    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(
      screen.getByRole("combobox", { name: "Destination Last" }),
    ).toBeVisible();
  });

  it("supports grouped choices, typeahead, and consumer option rendering", async () => {
    const groups: readonly SelectItem<string>[] = [
      {
        label: "Pages",
        options: [
          { label: "Contracts", value: "contracts" },
          { label: "Dashboard", value: "dashboard" },
        ],
      },
    ];

    render(
      <Select
        label="Page"
        options={groups}
        renderOption={(option, state) => (
          <span data-active={state.active} data-selected={state.selected}>
            {option.label}
          </span>
        )}
      />,
    );

    const trigger = screen.getByRole("combobox", {
      name: "Page Select an option",
    });
    fireEvent.keyDown(trigger, { key: "d" });

    const option = await screen.findByRole("option", { name: "Dashboard" });
    expect(screen.getByRole("group", { name: "Pages" })).toContainElement(
      option,
    );
    expect(trigger).toHaveAttribute("aria-activedescendant", option.id);
    expect(option.querySelector("span")).toHaveAttribute("data-active", "true");
  });

  it("submits a clearable value through a hidden form control and associates errors", async () => {
    const handleChange = vi.fn();
    const { container } = render(
      <form aria-label="Preferences" noValidate>
        <Select
          clearLabel="Clear theme"
          clearable
          defaultValue="dark"
          errorMessage="Choose a theme."
          label="Theme"
          name="theme"
          onValueChange={handleChange}
          options={themeOptions}
        />
      </form>,
    );

    const trigger = screen.getByRole("combobox", { name: "Theme Dark" });
    expect(trigger).toHaveAttribute("aria-invalid", "true");
    expect(trigger).toHaveAccessibleDescription("Choose a theme.");

    fireEvent.click(trigger);
    fireEvent.click(await screen.findByRole("option", { name: "Clear theme" }));

    const form = container.querySelector<HTMLFormElement>("form");
    if (form === null) {
      throw new Error("The Preferences form was not rendered.");
    }

    expect(new FormData(form).get("theme")).toBe("");
    expect(handleChange).toHaveBeenCalledWith("");
    expect(
      screen.getByRole("combobox", { name: "Theme Select an option" }),
    ).toBeVisible();
  });

  it("shows a decorative pending indicator in the trigger without changing its name", () => {
    const { rerender } = render(
      <Select label="Choices" options={themeOptions} />,
    );
    const trigger = screen.getByRole("combobox", {
      name: "Choices Select an option",
    });
    expect(trigger.querySelector("[data-nex-motion-loading]")).toBeNull();
    rerender(<Select label="Choices" loading options={themeOptions} />);
    expect(trigger).toHaveAttribute("aria-busy", "true");
    expect(trigger.querySelector("[data-nex-motion-loading]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    rerender(<Select label="Choices" options={themeOptions} />);
    expect(trigger.querySelector("[data-nex-motion-loading]")).toBeNull();
    expect(trigger).toHaveAccessibleName("Choices Select an option");
  });

  it("announces loading and empty states and respects a disabled trigger", async () => {
    render(
      <>
        <Select
          label="Loading choices"
          loading
          loadingMessage="Fetching choices."
          options={[]}
        />
        <Select
          emptyMessage="No choices found."
          label="Empty choices"
          options={[]}
        />
        <Select disabled label="Disabled choices" options={themeOptions} />
      </>,
    );

    fireEvent.click(
      screen.getByRole("combobox", {
        name: "Loading choices Select an option",
      }),
    );
    const loadingListbox = await screen.findByRole("listbox", {
      name: "Loading choices",
    });
    expect(loadingListbox).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Fetching choices.");
    expect(
      screen.queryByRole("option", { name: "Fetching choices." }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("combobox", { name: "Empty choices Select an option" }),
    );
    expect(
      await screen.findByRole("option", { name: "No choices found." }),
    ).toBeVisible();

    expect(
      screen.getByRole("combobox", {
        name: "Disabled choices Select an option",
      }),
    ).toBeDisabled();
  });

  it("does not expose stale selectable options while asynchronous choices load", async () => {
    const onValueChange = vi.fn();
    render(
      <Select
        label="Remote choices"
        loading
        loadingMessage="Fetching remote choices."
        onValueChange={onValueChange}
        options={themeOptions}
      />,
    );

    const trigger = screen.getByRole("combobox", {
      name: "Remote choices Select an option",
    });
    fireEvent.click(trigger);
    const listbox = await screen.findByRole("listbox", {
      name: "Remote choices",
    });

    expect(listbox).toHaveAttribute("aria-busy", "true");
    expect(screen.queryAllByRole("option")).toHaveLength(0);
    expect(trigger).not.toHaveAttribute("aria-activedescendant");

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(onValueChange).not.toHaveBeenCalled();
  });
});
