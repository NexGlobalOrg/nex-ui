import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { FileInput } from "@/components/inputs/file-input.component.js";

describe("FileInput", () => {
  it("reports selected files and retains native form attributes and ref", async () => {
    const user = userEvent.setup();
    const inputRef = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    const file = new File(["content"], "sample.pdf", {
      type: "application/pdf",
    });

    render(
      <FileInput
        accept="application/pdf"
        label="Choose a PDF"
        multiple
        name="document"
        onChange={onChange}
        ref={inputRef}
      />,
    );

    const input = screen.getByLabelText<HTMLInputElement>("Choose a PDF");
    await user.upload(input, file);

    expect(inputRef.current).toBe(input);
    expect(input).toHaveAttribute("type", "file");
    expect(input).toHaveAttribute("name", "document");
    expect(input).toHaveAttribute("accept", "application/pdf");
    expect(input).toHaveAttribute("multiple");
    expect(input.files?.[0]).toBe(file);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("prevents selection while disabled", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<FileInput disabled label="Choose a file" onChange={onChange} />);
    const input = screen.getByLabelText<HTMLInputElement>("Choose a file");

    await user.upload(input, new File(["content"], "sample.txt"));

    expect(input).toBeDisabled();
    expect(input.files).toHaveLength(0);
    expect(onChange).not.toHaveBeenCalled();
  });
});
