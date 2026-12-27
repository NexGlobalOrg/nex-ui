import { render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { CircularProgress } from "@/components/feedback/circular-progress.component.js";
import { Button } from "@/components/actions/button.component.js";
import { Badge } from "@/components/data-display/badge.component.js";
import { Card } from "@/components/data-display/card.component.js";
import { EmptyState } from "@/components/feedback/empty-state.component.js";
import { LoadingState } from "@/components/feedback/loading-state.component.js";
import { ProgressBar } from "@/components/feedback/progress-bar.component.js";
import { Skeleton } from "@/components/feedback/skeleton.component.js";
import {
  SkeletonGrid,
  SkeletonList,
  SkeletonTable,
  SkeletonText,
} from "@/components/feedback/skeleton-composition.component.js";
import { Spinner } from "@/components/feedback/spinner.component.js";

describe("generic data and feedback components", () => {
  it("renders semantic badge variants and caller-owned labels", () => {
    render(<Badge variant="success">Complete</Badge>);

    expect(screen.getByText("Complete").className).toContain("_success_");
  });

  it("composes a card with native section content", () => {
    render(<Card aria-label="Summary">Content</Card>);

    expect(screen.getByLabelText("Summary")).toHaveTextContent("Content");
  });

  it("renders empty-state copy without owning product translations", () => {
    render(
      <EmptyState
        action={<Button>Create</Button>}
        detail="Try changing the filters."
        title="No results"
      />,
    );

    expect(
      screen.getByRole("heading", { name: "No results" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create" })).toBeInTheDocument();
  });

  it("marks labelled progress as status and leaves decorative progress hidden", () => {
    const { rerender } = render(<Spinner label="Loading records" />);
    expect(
      screen.getByRole("status", { name: "Loading records" }),
    ).toBeInTheDocument();

    rerender(<Spinner />);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("announces a loading state while keeping its indicator decorative", () => {
    render(<LoadingState detail="Please wait." label="Loading records" />);

    expect(
      screen.getByRole("status", { name: "Loading records" }),
    ).not.toHaveAttribute("aria-busy", "true");
  });

  it("renders a decorative skeleton with caller-owned dimensions", () => {
    render(<Skeleton height="2rem" width="12rem" />);

    const skeleton = document.querySelector("[aria-hidden='true']");
    expect(skeleton).toHaveAttribute("style", "height: 2rem; width: 12rem;");
  });

  it("announces list loading while keeping placeholder rows non-interactive", () => {
    render(<SkeletonList label="Loading search results" rows={2} trailing />);

    expect(
      screen.getByRole("region", { name: "Loading search results" }),
    ).toHaveAttribute("aria-busy", "true");
    expect(screen.getByRole("status")).toHaveTextContent(
      "Loading search results",
    );
    expect(screen.getByRole("status").closest('[aria-busy="true"]')).toBeNull();
    const loadingRegion = screen.getByRole("region", {
      name: "Loading search results",
    });
    expect(loadingRegion.querySelectorAll("span[style]")).toHaveLength(8);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("option")).not.toBeInTheDocument();
  });

  it("preserves table headings and grid content while marking only placeholders decorative", () => {
    const { rerender } = render(
      <SkeletonTable
        columns={[
          {
            id: "document",
            label: "Document",
            minWidth: "12rem",
            shape: "avatar-text",
            width: "40%",
          },
          {
            alignment: "center",
            id: "status",
            label: "Status",
            shape: "badge",
          },
        ]}
        label="Loading documents"
        rows={2}
      />,
    );

    expect(
      screen.getByRole("columnheader", { name: "Document" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Status" })).toBeVisible();
    const heading = screen.getByRole("columnheader", { name: "Document" });
    expect(heading.style.minWidth).toBe("12rem");
    expect(heading.style.width).toBe("40%");
    expect(heading).toHaveAttribute("data-alignment", "left");
    expect(
      screen.getByRole("columnheader", { name: "Status" }),
    ).toHaveAttribute("data-alignment", "center");
    const tableRegion = screen.getByRole("region", {
      name: "Loading documents",
    });
    expect(tableRegion).toHaveAttribute("tabindex", "0");
    tableRegion.focus();
    expect(tableRegion).toHaveFocus();
    expect(document.querySelectorAll("tbody tr")).toHaveLength(2);
    expect(document.querySelector("tbody")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(document.querySelectorAll("tbody td")[0]).toHaveAttribute(
      "data-alignment",
      "left",
    );
    expect(document.querySelectorAll("tbody td")[1]).toHaveAttribute(
      "data-alignment",
      "center",
    );
    expect(document.querySelector("tbody td > span")).toHaveAttribute(
      "data-alignment",
      "left",
    );

    rerender(
      <SkeletonGrid label="Loading dashboard cards">
        <SkeletonText lines={2} />
        <SkeletonText />
      </SkeletonGrid>,
    );

    expect(
      screen.getByRole("region", { name: "Loading dashboard cards" }),
    ).toHaveAttribute("aria-busy", "true");
    const loadingGrid = screen.getByRole("region", {
      name: "Loading dashboard cards",
    });
    expect(
      loadingGrid.querySelectorAll("[aria-hidden='true'] > span:not([style])"),
    ).toHaveLength(2);
  });

  it("rejects placeholder counts that cannot produce visible rows", () => {
    expect(() => renderToStaticMarkup(<SkeletonText lines={0} />)).toThrow(
      "lines must be a positive integer.",
    );
    expect(() =>
      renderToStaticMarkup(
        <SkeletonTable
          columns={[{ id: "title", label: "Title" }]}
          label="Loading titles"
          rows={-1}
        />,
      ),
    ).toThrow("rows must be a positive integer.");
  });

  it("exposes determinate and indeterminate progress semantics", () => {
    const { container, rerender } = render(
      <ProgressBar label="Uploading file" max={200} value={0} />,
    );

    expect(
      screen.getByRole("progressbar", { name: "Uploading file" }),
    ).toHaveAttribute("value", "0");
    expect(
      container.querySelector("[data-nex-motion-indeterminate]"),
    ).toBeNull();

    rerender(<ProgressBar label="Uploading file" max={200} value={80} />);

    expect(
      screen.getByRole("progressbar", { name: "Uploading file" }),
    ).toHaveAttribute("value", "80");

    rerender(<ProgressBar label="Preparing file" />);

    const indeterminate = screen.getByRole("progressbar", {
      name: "Preparing file",
    });
    expect(indeterminate).not.toHaveAttribute("value");
    expect(
      container.querySelector('span[data-nex-motion-indeterminate="true"]'),
    ).toContainElement(indeterminate);
  });

  it("exposes circular progress as a labelled progressbar", () => {
    render(<CircularProgress label="Processing file" value={35} />);

    expect(
      screen.getByRole("progressbar", { name: "Processing file" }),
    ).toHaveAttribute("aria-valuenow", "35");
  });
});
