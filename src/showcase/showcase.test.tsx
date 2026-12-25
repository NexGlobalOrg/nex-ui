import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { Showcase } from "@/showcase/showcase.js";
import { componentStories } from "@/showcase/stories.js";

describe("component showcase", () => {
  it("renders a named preview card for every public component story", () => {
    render(<Showcase />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Component system" }),
    ).toBeInTheDocument();

    for (const story of componentStories) {
      expect(
        screen.getByRole("heading", { level: 2, name: story.title }),
      ).toBeInTheDocument();
    }
  });

  it("keeps the empty search example independently editable", () => {
    render(<Showcase />);

    const emptySearch = screen.getByRole("searchbox", { name: "Empty search" });
    const filledSearch = screen.getByRole("searchbox", {
      name: "Search documents",
    });

    fireEvent.change(emptySearch, { target: { value: "report" } });

    expect(emptySearch).toHaveValue("report");
    expect(filledSearch).toHaveValue("agreement");
    expect(
      screen.getByRole("button", { name: "Clear empty search" }),
    ).toBeInTheDocument();
  });

  it("renders separate popover corner triggers and a bottom-aligned motion row", () => {
    render(<Showcase />);

    const stage = document.querySelector(".showcasePopoverStage");
    expect(stage).not.toBeNull();

    for (const corner of [
      "top left",
      "top right",
      "bottom left",
      "bottom right",
    ]) {
      const trigger = screen.getByRole("button", { name: corner });
      expect(trigger).toHaveClass("showcasePopoverCorner");
      expect(stage).toContainElement(trigger);
    }

    const motionButton = screen.getByRole("button", {
      name: "Close surface",
    });
    const motionSelect = screen.getByRole("combobox", {
      name: /Motion preference/,
    });
    expect(motionButton.closest(".showcaseMotionControls")).toContainElement(
      motionSelect,
    );
  });

  it("allows the pagination gallery demo to change page size", async () => {
    const user = userEvent.setup();
    render(<Showcase />);

    const pageSizeControls = screen.getAllByRole("combobox", {
      name: /Rows per page/,
    });
    await user.click(pageSizeControls[0]!);
    const options = await screen.findAllByRole("option", { name: "25" });
    await user.click(options[0]!);

    expect(pageSizeControls[0]).toBeVisible();
  });
});
