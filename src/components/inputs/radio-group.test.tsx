import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { RadioGroup } from "@/components/inputs/radio-group.component.js";

describe("RadioGroup", () => {
  it("selects one enabled option and preserves native group form semantics", () => {
    const handleChange = vi.fn();

    render(
      <form aria-label="Appearance preferences" noValidate>
        <RadioGroup
          defaultValue="light"
          label="Theme"
          name="theme"
          onValueChange={handleChange}
          options={[
            { label: "Light", value: "light" },
            {
              description: "Unavailable for this workspace.",
              disabled: true,
              label: "System",
              value: "system",
            },
            { label: "Dark", value: "dark" },
          ]}
          required
        />
      </form>,
    );

    const lightOption = screen.getByRole("radio", { name: "Light" });
    const darkOption = screen.getByRole("radio", { name: "Dark" });
    const systemOption = screen.getByRole("radio", { name: /System/ });

    expect(lightOption).toBeChecked();
    expect(systemOption).toBeDisabled();
    expect(darkOption).toBeRequired();
    fireEvent.click(darkOption);

    expect(darkOption).toBeChecked();
    expect(lightOption).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledWith("dark");
    expect(
      new FormData(
        screen.getByRole<HTMLFormElement>("form", {
          name: "Appearance preferences",
        }),
      ).get("theme"),
    ).toBe("dark");
  });

  it("keeps controlled selection caller-owned and announces validation feedback", () => {
    const handleChange = vi.fn();

    render(
      <RadioGroup
        errorMessage="Choose a delivery method."
        label="Delivery"
        onValueChange={handleChange}
        options={[
          { label: "Email", value: "email" },
          { label: "Link", value: "link" },
        ]}
        value="email"
      />,
    );

    const emailOption = screen.getByRole("radio", { name: "Email" });
    const linkOption = screen.getByRole("radio", { name: "Link" });

    expect(screen.getByRole("group", { name: "Delivery" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(emailOption).toBeChecked();
    fireEvent.click(linkOption);

    expect(handleChange).toHaveBeenCalledWith("link");
    expect(emailOption).toBeChecked();
    expect(linkOption).not.toBeChecked();
  });
});
