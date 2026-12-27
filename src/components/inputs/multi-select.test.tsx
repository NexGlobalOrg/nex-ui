import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import {
  MultiSelect,
  type MultiSelectOption,
} from "@/components/inputs/multi-select.component.js";

const options: readonly MultiSelectOption<"draft" | "review" | "sent">[] = [
  { label: "Draft", value: "draft" },
  { description: "Requires approval.", label: "In review", value: "review" },
  { label: "Sent", value: "sent" },
];

describe("MultiSelect", () => {
  it("updates uncontrolled selection and keeps the checkbox dialog open", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();

    render(
      <MultiSelect
        defaultValue={["draft"]}
        label="Status"
        onValueChange={onValueChange}
        options={options}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Status Draft" });
    const chevron = trigger.querySelector("svg");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "Status" });
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger.querySelector("svg")).toBe(chevron);
    await user.click(within(dialog).getByRole("checkbox", { name: "Sent" }));

    expect(onValueChange).toHaveBeenCalledWith(["draft", "sent"]);
    expect(
      screen.getByRole("button", { name: "Status Draft, Sent" }),
    ).toBeVisible();
    expect(screen.getByRole("dialog", { name: "Status" })).toBeVisible();
  });

  it("reports controlled selection without changing caller-owned values", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    const { rerender } = render(
      <MultiSelect
        label="Status"
        onValueChange={onValueChange}
        options={options}
        value={["draft"]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Status Draft" }));
    const dialog = await screen.findByRole("dialog", { name: "Status" });
    await user.click(within(dialog).getByRole("checkbox", { name: "Sent" }));

    expect(onValueChange).toHaveBeenCalledWith(["draft", "sent"]);
    expect(screen.getByRole("button", { name: "Status Draft" })).toBeVisible();

    rerender(
      <MultiSelect
        label="Status"
        onValueChange={onValueChange}
        options={options}
        value={["draft", "sent"]}
      />,
    );

    expect(
      screen.getByRole("button", { name: "Status Draft, Sent" }),
    ).toBeVisible();
  });

  it("submits selected values as repeated native checkbox values", async () => {
    const user = userEvent.setup();
    const { container } = render(
      <>
        <form aria-label="Document filters" id="document-filters" noValidate />
        <MultiSelect
          defaultValue={["draft"]}
          form="document-filters"
          label="Status"
          name="status"
          options={options}
        />
      </>,
    );

    await user.click(screen.getByRole("button", { name: "Status Draft" }));
    const dialog = await screen.findByRole("dialog", { name: "Status" });
    await user.click(within(dialog).getByRole("checkbox", { name: "Sent" }));

    const form = container.querySelector<HTMLFormElement>("form");
    if (form === null) {
      throw new Error("The Document filters form was not rendered.");
    }

    expect(new FormData(form).getAll("status")).toEqual(["draft", "sent"]);
  });

  it("dismisses the dialog with Escape and restores trigger focus", async () => {
    const user = userEvent.setup();
    render(<MultiSelect label="Status" options={options} />);

    const trigger = screen.getByRole("button", {
      name: "Status Select options",
    });
    await user.click(trigger);
    await screen.findByRole("dialog", { name: "Status" });

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Status" })).toBeNull();
      expect(trigger).toHaveFocus();
    });
  });

  it("shows a decorative pending indicator without changing trigger semantics", () => {
    const { rerender } = render(
      <MultiSelect label="Status" options={options} />,
    );
    const trigger = screen.getByRole("button", {
      name: "Status Select options",
    });
    expect(trigger.querySelector("[data-nex-motion-loading]")).toBeNull();
    rerender(<MultiSelect label="Status" loading options={options} />);
    expect(trigger).toHaveAttribute("aria-busy", "true");
    expect(trigger.querySelector("[data-nex-motion-loading]")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    rerender(<MultiSelect label="Status" options={options} />);
    expect(trigger.querySelector("[data-nex-motion-loading]")).toBeNull();
    expect(trigger).toHaveAccessibleName("Status Select options");
  });

  it("exposes empty, loading, disabled, and validation states", async () => {
    render(
      <>
        <MultiSelect
          emptyMessage="No statuses are configured."
          label="Empty status"
          options={[]}
        />
        <MultiSelect
          label="Loading status"
          loading
          loadingMessage="Fetching statuses."
          options={options}
        />
        <MultiSelect disabled label="Unavailable status" options={options} />
        <MultiSelect
          errorMessage="Choose at least one status."
          label="Invalid status"
          options={options}
        />
      </>,
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Empty status Select options" }),
    );
    const emptyDialog = await screen.findByRole("dialog", {
      name: "Empty status",
    });
    expect(within(emptyDialog).getByRole("status")).toHaveTextContent(
      "No statuses are configured.",
    );

    fireEvent.click(
      screen.getByRole("button", { name: "Loading status Select options" }),
    );
    const loadingDialog = await screen.findByRole("dialog", {
      name: "Loading status",
    });
    expect(within(loadingDialog).getByRole("status")).toHaveTextContent(
      "Fetching statuses.",
    );
    expect(
      within(loadingDialog).getByRole("status").closest('[aria-busy="true"]'),
    ).toBeNull();
    expect(
      within(loadingDialog).getByRole("checkbox", { name: "Draft" }),
    ).toBeDisabled();

    expect(
      screen.getByRole("button", { name: "Unavailable status Select options" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: "Invalid status Select options" }),
    ).toHaveAttribute("aria-invalid", "true");
    expect(
      screen.getByRole("button", { name: "Invalid status Select options" }),
    ).toHaveAccessibleDescription("Choose at least one status.");
  });

  it("announces loading outside the busy content when no options exist", async () => {
    const user = userEvent.setup();
    render(
      <MultiSelect
        label="Status"
        loading
        loadingMessage="Fetching statuses."
        options={[]}
      />,
    );

    await user.click(
      screen.getByRole("button", { name: "Status Select options" }),
    );
    const dialog = await screen.findByRole("dialog", { name: "Status" });
    const status = within(dialog).getByRole("status");
    expect(status).toHaveTextContent("Fetching statuses.");
    expect(status.closest('[aria-busy="true"]')).toBeNull();
    expect(within(dialog).getAllByRole("status")).toHaveLength(1);
    expect(dialog.querySelector('[aria-busy="true"]')).not.toBeNull();
  });
});
