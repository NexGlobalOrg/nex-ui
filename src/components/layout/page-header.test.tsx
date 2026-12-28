import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "@/components/actions/button.component.js";
import { PageHeader } from "@/components/layout/page-header.component.js";

describe("PageHeader", () => {
  it("renders a semantic page heading and its supporting description", () => {
    render(
      <PageHeader
        description="Review recent activity in this workspace."
        title="Workspace overview"
      />,
    );

    const header = screen.getByRole("banner");
    const heading = within(header).getByRole("heading", {
      level: 1,
      name: "Workspace overview",
    });

    expect(heading).toBeInTheDocument();
    expect(
      within(header).getByText("Review recent activity in this workspace."),
    ).toBeInTheDocument();
  });

  it("composes breadcrumb, eyebrow, actions, and contextual information", () => {
    render(
      <PageHeader
        actions={
          <>
            <Button>Primary action</Button>
            <Button variant="outline">Secondary action</Button>
          </>
        }
        breadcrumbs={
          <nav aria-label="Breadcrumbs">
            <a href="/workspace">Workspace</a>
          </nav>
        }
        context={<span>Updated just now</span>}
        eyebrow="Library"
        title="Documents"
      />,
    );

    const header = screen.getByRole("banner");

    expect(
      within(header).getByRole("navigation", { name: "Breadcrumbs" }),
    ).toBeInTheDocument();
    expect(within(header).getByText("Library")).toBeInTheDocument();
    expect(
      within(header).getByRole("button", { name: "Primary action" }),
    ).toBeInTheDocument();
    expect(
      within(header).getByRole("button", { name: "Secondary action" }),
    ).toBeInTheDocument();
    expect(within(header).getByText("Updated just now")).toBeInTheDocument();
  });
});
