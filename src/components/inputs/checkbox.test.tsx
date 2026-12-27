import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  Checkbox,
  CheckboxGroup,
} from "@/components/inputs/checkbox.component.js";

describe("Checkbox", () => {
  it("forwards the native input ref", () => {
    const inputRef = createRef<HTMLInputElement>();
    render(<Checkbox aria-label="Native reference" ref={inputRef} />);

    expect(inputRef.current).toBe(
      screen.getByRole("checkbox", { name: "Native reference" }),
    );
  });

  it("supports uncontrolled changes and reports the next value", () => {
    const handleChange = vi.fn();

    render(
      <Checkbox
        defaultChecked
        label="Receive updates"
        onCheckedChange={handleChange}
      />,
    );

    const checkbox = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Receive updates",
    });

    expect(checkbox).toBeChecked();
    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledWith(false);
  });

  it("keeps controlled values, associates errors, and exposes indeterminate state", () => {
    const handleChange = vi.fn();

    render(
      <Checkbox
        aria-label="Select all documents"
        checked={false}
        errorMessage="Choose at least one document."
        indeterminate
        onCheckedChange={handleChange}
      />,
    );

    const checkbox = screen.getByRole<HTMLInputElement>("checkbox", {
      name: "Select all documents",
    });

    expect(checkbox).toHaveAttribute("aria-checked", "mixed");
    expect(checkbox).toHaveAttribute("aria-invalid", "true");
    expect(checkbox).toHaveAccessibleDescription(
      "Choose at least one document.",
    );
    expect(checkbox.indeterminate).toBe(true);

    fireEvent.click(checkbox);

    expect(checkbox).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledWith(true);
  });

  it("prevents interaction while loading and submits checked group values", () => {
    const handleGroupChange = vi.fn();
    const { rerender } = render(
      <Checkbox
        aria-label="Saving preference"
        loading
        onCheckedChange={vi.fn()}
      />,
    );
    const loadingCheckbox = screen.getByRole("checkbox", {
      name: "Saving preference",
    });

    expect(loadingCheckbox).toBeDisabled();
    expect(loadingCheckbox).toHaveAttribute("aria-busy", "true");

    rerender(
      <form aria-label="Notification preferences" noValidate>
        <CheckboxGroup
          label="Notifications"
          name="notifications"
          onValueChange={handleGroupChange}
          options={[
            { label: "Email", value: "email" },
            { label: "Product updates", value: "product" },
          ]}
        />
      </form>,
    );

    const emailOption = screen.getByRole("checkbox", { name: "Email" });
    fireEvent.click(emailOption);

    expect(emailOption).toBeChecked();
    expect(handleGroupChange).toHaveBeenCalledWith(["email"]);
    expect(
      new FormData(
        screen.getByRole<HTMLFormElement>("form", {
          name: "Notification preferences",
        }),
      ).getAll("notifications"),
    ).toEqual(["email"]);
  });

  it("reports the complete next selection from a controlled checkbox group", () => {
    const handleGroupChange = vi.fn();
    render(
      <CheckboxGroup
        label="Access"
        onValueChange={handleGroupChange}
        options={[
          { label: "Read", value: "read" },
          { label: "Write", value: "write" },
        ]}
        value={["read"]}
      />,
    );

    fireEvent.click(screen.getByRole("checkbox", { name: "Write" }));
    expect(handleGroupChange).toHaveBeenCalledWith(["read", "write"]);
    fireEvent.click(screen.getByRole("checkbox", { name: "Read" }));
    expect(handleGroupChange).toHaveBeenCalledWith([]);
  });
});
