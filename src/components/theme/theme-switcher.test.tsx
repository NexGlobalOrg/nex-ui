import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ThemeSwitcher } from "@/components/theme/theme-switcher.component.js";
import { ThemeProvider, useTheme } from "@/providers/theme-provider.js";

const labels = {
  dark: "Escuro",
  light: "Claro",
  system: "Sistema",
};

/**
 * Displays provider mode and resolved color scheme for the test.
 *
 * @returns A test-readable summary of theme state.
 */
function ThemeSummary() {
  const { mode, resolvedTheme } = useTheme();

  return <div role="status">{`${mode}:${resolvedTheme}`}</div>;
}

describe("ThemeSwitcher", () => {
  it("updates the provider preference with localized labels", async () => {
    render(
      <ThemeProvider defaultMode="light" storage={null}>
        <ThemeSwitcher label="Tema" labels={labels} />
        <ThemeSummary />
      </ThemeProvider>,
    );

    const themeSelect = screen.getByRole("combobox", {
      name: "Tema Claro",
    });

    fireEvent.click(themeSelect);
    fireEvent.click(await screen.findByRole("option", { name: "Escuro" }));

    expect(screen.getByText("dark:dark")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Tema Escuro" })).toBeVisible();
  });
});
