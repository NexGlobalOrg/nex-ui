import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FileDropzone } from "@/components/inputs/file-dropzone.component.js";

describe("FileDropzone", () => {
  it("uses a native labelled file input and reports accepted files", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const onAccepted = vi.fn();
    const onRejected = vi.fn();
    const file = new File(["content"], "sample.pdf", {
      type: "application/pdf",
    });

    render(
      <FileDropzone
        accept="application/pdf"
        description="PDF files only"
        label="Upload a document"
        multiple
        name="document"
        onFilesAccepted={onAccepted}
        onFilesRejected={onRejected}
        onValidate={(files) => ({ accepted: files, rejected: [] })}
        ref={inputRef}
      />,
    );

    const input = screen.getByLabelText<HTMLInputElement>("Upload a document");
    await user.upload(input, file);

    expect(inputRef.current).toBe(input);
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("multiple");
    expect(input).toHaveAccessibleDescription("PDF files only");
    expect(onAccepted).toHaveBeenCalledWith([file]);
    expect(onRejected).not.toHaveBeenCalled();
  });

  it("separates rejected dropped files and tracks drag state", () => {
    const onAccepted = vi.fn();
    const onRejected = vi.fn();
    const file = new File(["text"], "notes.txt", { type: "text/plain" });
    const { container } = render(
      <FileDropzone
        label="Drop files"
        onFilesAccepted={onAccepted}
        onFilesRejected={onRejected}
        onValidate={() => ({ accepted: [], rejected: [file] })}
      />,
    );
    const dropzone = container.querySelector("label");
    expect(dropzone).not.toBeNull();

    fireEvent.dragEnter(dropzone as HTMLLabelElement, {
      dataTransfer: { files: [file] },
    });
    expect(dropzone).toHaveAttribute("data-dragging", "true");

    fireEvent.dragLeave(dropzone as HTMLLabelElement);
    expect(dropzone).not.toHaveAttribute("data-dragging");

    fireEvent.dragEnter(dropzone as HTMLLabelElement);
    fireEvent.dragOver(dropzone as HTMLLabelElement);
    fireEvent.drop(dropzone as HTMLLabelElement, {
      dataTransfer: { files: [file] },
    });

    expect(dropzone).not.toHaveAttribute("data-dragging");
    expect(onAccepted).not.toHaveBeenCalled();
    expect(onRejected).toHaveBeenCalledWith([file]);
  });

  it("renders a decorative upload affordance icon inside the compact label", () => {
    const { container } = render(<FileDropzone label="Drop files" />);
    const label = container.querySelector("label");
    expect(label).not.toBeNull();
    expect(label?.querySelector('svg[aria-hidden="true"]')).not.toBeNull();
  });

  it("does not report selections while disabled", async () => {
    const user = userEvent.setup();
    const onAccepted = vi.fn();
    render(
      <FileDropzone
        disabled
        label="Unavailable upload"
        onFilesAccepted={onAccepted}
      />,
    );

    await user.upload(
      screen.getByLabelText<HTMLInputElement>("Unavailable upload"),
      new File(["content"], "sample.txt"),
    );

    expect(onAccepted).not.toHaveBeenCalled();
  });

  it("ignores drag and drop interactions while disabled", () => {
    const onAccepted = vi.fn();
    const { container } = render(
      <FileDropzone
        disabled
        label="Unavailable dropzone"
        onFilesAccepted={onAccepted}
      />,
    );
    const dropzone = container.querySelector("label");
    expect(dropzone).not.toBeNull();

    fireEvent.dragEnter(dropzone as HTMLLabelElement);
    fireEvent.dragOver(dropzone as HTMLLabelElement);
    fireEvent.dragLeave(dropzone as HTMLLabelElement);
    fireEvent.drop(dropzone as HTMLLabelElement, {
      dataTransfer: { files: [new File(["data"], "disabled.pdf")] },
    });

    expect(dropzone).not.toHaveAttribute("data-dragging");
    expect(onAccepted).not.toHaveBeenCalled();
  });
});
