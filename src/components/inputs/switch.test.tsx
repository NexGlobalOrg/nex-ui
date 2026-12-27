import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Switch } from "@/components/inputs/switch.component.js";

describe("Switch", () => {
  it("supports uncontrolled changes and reports the next value", () => {
    const onCheckedChange = vi.fn();

    render(
      <Switch
        defaultChecked
        label="Enable notifications"
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("switch", {
      name: "Enable notifications",
    });

    expect(control).toBeChecked();
    fireEvent.click(control);
    expect(control).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(false);
  });

  it("keeps the controlled value and associates description and errors", () => {
    const onCheckedChange = vi.fn();

    render(
      <Switch
        aria-label="Public profile"
        checked={false}
        description="Allow people to find this profile."
        errorMessage="Choose whether the profile is public."
        onCheckedChange={onCheckedChange}
      />,
    );

    const control = screen.getByRole("switch", { name: "Public profile" });

    expect(control).not.toBeChecked();
    expect(control).toHaveAttribute("aria-invalid", "true");
    expect(control).toHaveAccessibleDescription(
      "Allow people to find this profile. Choose whether the profile is public.",
    );
    fireEvent.click(control);
    expect(control).not.toBeChecked();
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it("disables changes while loading and preserves native form submission", () => {
    const onCheckedChange = vi.fn();
    const { rerender } = render(
      <Switch
        aria-label="Saving preference"
        loading
        onCheckedChange={onCheckedChange}
      />,
    );
    const loadingSwitch = screen.getByRole("switch", {
      name: "Saving preference",
    });

    expect(loadingSwitch).toBeDisabled();
    expect(loadingSwitch).toHaveAttribute("aria-busy", "true");

    rerender(
      <form aria-label="Preferences" noValidate>
        <Switch defaultChecked name="public-profile" required value="yes" />
      </form>,
    );
    expect(
      new FormData(
        screen.getByRole<HTMLFormElement>("form", { name: "Preferences" }),
      ).get("public-profile"),
    ).toBe("yes");
  });
});
