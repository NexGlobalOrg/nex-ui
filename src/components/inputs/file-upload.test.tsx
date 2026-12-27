import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FileUpload } from "@/components/inputs/file-upload.component.js";

describe("FileUpload", () => {
  it("renders measured progress and removal controls", async () => {
    const onRemove = vi.fn();
    const file = new File(["content"], "quarterly-report.pdf", {
      type: "application/pdf",
    });

    render(
      <FileUpload
        file={file}
        onRemove={onRemove}
        progress={65}
        progressLabel="Uploading quarterly report"
        removeLabel="Remove quarterly report"
        sizeLabel="1 KB"
        status="uploading"
        statusLabel="Uploading"
      />,
    );

    expect(
      screen.getByRole("article", { name: file.name }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("progressbar", {
        name: "Uploading quarterly report",
      }),
    ).toHaveValue(65);
    expect(screen.getByText("1 KB")).toBeInTheDocument();
    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Remove quarterly report" }));
    expect(onRemove).toHaveBeenCalledOnce();
  });

  it("renders indeterminate progress and caller-supplied retry", async () => {
    const onRetry = vi.fn();
    const file = new File(["content"], "service-agreement.pdf");

    render(
      <>
        <FileUpload
          file={file}
          progressLabel="Uploading service agreement"
          removeLabel="Remove service agreement"
          status="uploading"
        />
        <FileUpload
          errorMessage="Upload failed"
          file={file}
          onRetry={onRetry}
          removeLabel="Remove failed upload"
          retryLabel="Retry"
          status="error"
        />
      </>,
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Upload failed");
    expect(
      screen.getByRole("progressbar", {
        name: "Uploading service agreement",
      }),
    ).not.toHaveAttribute("value");

    await userEvent
      .setup()
      .click(screen.getByRole("button", { name: "Retry" }));
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it("supports removing a file and disabling all actions", async () => {
    const user = userEvent.setup();
    const onRemove = vi.fn();
    const onRetry = vi.fn();
    render(
      <FileUpload
        disabled
        file={new File(["content"], "failed.txt")}
        onRemove={onRemove}
        onRetry={onRetry}
        removeLabel="Remove file"
        retryLabel="Retry upload"
        status="error"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Remove file" }));
    await user.click(screen.getByRole("button", { name: "Retry upload" }));

    expect(onRemove).not.toHaveBeenCalled();
    expect(onRetry).not.toHaveBeenCalled();
  });

  it("presents a structured item with file iconography, metadata and status icon", () => {
    const file = new File(["content"], "very-long-workspace-agreement.pdf");
    const { container } = render(
      <FileUpload
        file={file}
        onRemove={() => undefined}
        removeLabel="Remove long agreement"
        sizeLabel="12 KB"
        status="success"
        statusLabel="Uploaded"
      />,
    );

    expect(
      screen.getByRole("article", { name: file.name }),
    ).toBeInTheDocument();
    expect(screen.getByText("12 KB")).toBeInTheDocument();
    const status = screen.getByRole("status");
    expect(status).toHaveTextContent("Uploaded");
    expect(status.querySelector("svg")).not.toBeNull();
    expect(container.querySelectorAll("svg").length).toBeGreaterThanOrEqual(2);
  });

  it("renders idle and successful file rows without invented actions", () => {
    const file = new File(["content"], "completed.pdf");
    render(
      <>
        <FileUpload
          file={file}
          removeLabel="Remove idle file"
          status="idle"
          statusLabel="Ready"
        />
        <FileUpload
          file={file}
          removeLabel="Remove completed file"
          status="success"
          statusLabel="Uploaded"
        />
      </>,
    );

    expect(screen.getByText("Ready")).toBeInTheDocument();
    expect(screen.getByText("Uploaded")).toBeInTheDocument();
  });
});
