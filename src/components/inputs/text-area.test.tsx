import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { TextArea } from "@/components/inputs/text-area.component.js";

const inlineMetrics = {
  lineHeight: "20px",
  paddingBottom: "8px",
  paddingTop: "8px",
};

describe("TextArea", () => {
  it("associates label, description, error, and required semantics", () => {
    render(
      <TextArea
        aria-describedby="external-hint"
        description="Explain the change."
        errorMessage="Description is required."
        invalid
        label="Description"
        required
      />,
    );

    const textarea = screen.getByRole("textbox", { name: "Description" });
    const description = screen.getByText("Explain the change.");
    const error = screen.getByRole("alert");

    expect(textarea).toHaveAttribute("required");
    expect(textarea).toHaveAttribute("aria-invalid", "true");
    expect(error).toHaveTextContent("Description is required.");
    expect(textarea).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining(description.id),
    );
    expect(textarea).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining(error.id),
    );
    expect(textarea).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining("external-hint"),
    );
  });

  it("supports uncontrolled editing, placeholders, and native names", () => {
    render(
      <TextArea
        defaultValue="Initial notes"
        label="Notes"
        name="notes"
        placeholder="Write a longer description"
      />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea).toHaveValue("Initial notes");
    expect(textarea).toHaveAttribute(
      "placeholder",
      "Write a longer description",
    );
    expect(textarea).toHaveAttribute("name", "notes");

    fireEvent.change(textarea, { target: { value: "Updated notes" } });
    expect(textarea).toHaveValue("Updated notes");
  });

  it("supports controlled values and reports each change", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <TextArea label="Notes" value="Controlled" onChange={onChange} />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    fireEvent.change(textarea, { target: { value: "Next value" } });

    expect(onChange).toHaveBeenCalledOnce();
    expect(textarea).toHaveValue("Controlled");

    rerender(<TextArea label="Notes" value="Next value" onChange={onChange} />);
    expect(textarea).toHaveValue("Next value");
  });

  it("forwards the native textarea ref and class to the field surface", () => {
    const textAreaRef = createRef<HTMLTextAreaElement>();
    const { container } = render(
      <TextArea className="custom-field" label="Notes" ref={textAreaRef} />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textAreaRef.current).toBe(textarea);
    expect(container.firstElementChild).toHaveClass("custom-field");
  });

  it("preserves disabled and read-only states", () => {
    render(<TextArea disabled label="Disabled notes" readOnly />);

    const textarea = screen.getByRole("textbox", { name: "Disabled notes" });
    expect(textarea).toBeDisabled();
    expect(textarea).toHaveAttribute("readonly");
    expect(textarea.closest("[data-disabled]")).not.toBeNull();
    expect(textarea.closest("[data-read-only]")).not.toBeNull();
  });

  it("normalizes minimum rows and bounds manual resizing with maximum rows", () => {
    const { rerender } = render(
      <TextArea label="Notes" minRows={2} maxRows={4} style={inlineMetrics} />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    expect(textarea).toHaveAttribute("rows", "2");
    expect(textarea.style.maxHeight).toBe("96px");

    rerender(
      <TextArea label="Notes" maxRows={2} minRows={0} style={inlineMetrics} />,
    );
    expect(textarea).toHaveAttribute("rows", "1");
    expect(textarea.style.maxHeight).toBe("56px");
  });

  it("grows automatic height up to the maximum row bound", () => {
    render(
      <TextArea
        autoResize
        label="Auto notes"
        minRows={2}
        maxRows={4}
        style={inlineMetrics}
      />,
    );

    const textarea = screen.getByRole("textbox", { name: "Auto notes" });
    let scrollHeight = 40;
    Object.defineProperty(textarea, "scrollHeight", {
      configurable: true,
      get: () => scrollHeight,
    });

    fireEvent.change(textarea, { target: { value: "Short" } });
    expect(textarea.style.height).toBe("56px");
    expect(textarea.style.overflowY).toBe("hidden");

    scrollHeight = 140;
    fireEvent.change(textarea, { target: { value: "Much longer content" } });
    expect(textarea.style.height).toBe("96px");
    expect(textarea.style.overflowY).toBe("auto");
    expect(textarea.closest("[data-auto-resize]")).not.toBeNull();
  });

  it("renders a localized character counter and marks over-limit values", () => {
    /**
     * Formats the counter text for the character-limit test.
     *
     * @param count - Current character count.
     * @param maxLength - Configured character limit.
     * @returns The formatted counter label.
     */
    const labelFormatter = (count: number, maxLength?: number) =>
      `${count}/${maxLength}`;
    const { rerender } = render(
      <TextArea
        characterCountLabel={labelFormatter}
        defaultValue="Hello"
        label="Notes"
        maxLength={20}
      />,
    );

    const textarea = screen.getByRole("textbox", { name: "Notes" });
    const counter = screen.getByText("5/20");
    expect(textarea).toHaveAttribute(
      "aria-describedby",
      expect.stringContaining(counter.id),
    );

    rerender(
      <TextArea
        characterCountLabel={labelFormatter}
        label="Notes"
        maxLength={20}
        value={"x".repeat(30)}
      />,
    );
    const overLimitCounter = screen.getByText("30/20");
    expect(overLimitCounter).toHaveAttribute("data-over-limit");
  });

  it("submits its value through native form serialization", () => {
    const { container } = render(
      <form noValidate>
        <TextArea
          defaultValue="Long form description"
          label="Notes"
          name="notes"
        />
      </form>,
    );

    const form = container.querySelector("form");
    expect(form).not.toBeNull();
    expect(new FormData(form!).get("notes")).toBe("Long form description");
  });
});
