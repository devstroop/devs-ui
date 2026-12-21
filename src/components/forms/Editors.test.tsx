import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { HtmlEditor, type HtmlEditorHandle } from "./HtmlEditor.js";
import { MarkdownEditor, type MarkdownEditorHandle } from "./MarkdownEditor.js";

describe("Pass 5 — Rich Editors", () => {
  it("HtmlEditor supports controlled mode, showToolbar, inline link bar, toolbarExtra, ref, visible, and onExecute", () => {
    const onChange = vi.fn();
    const onModeChange = vi.fn();
    const onExecute = vi.fn();
    const ref = createRef<HtmlEditorHandle>();

    const { rerender, container } = render(
      <HtmlEditor
        ref={ref}
        value="<p>Hello</p>"
        mode="design"
        toolbarExtra={<button type="button">Custom Tool</button>}
        onChange={onChange}
        onModeChange={onModeChange}
        onExecute={onExecute}
      />,
    );

    expect(screen.getByRole("button", { name: "Custom Tool" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Align center" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Justify" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove link" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subscript" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Superscript" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Indent" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outdent" })).toBeInTheDocument();
    ref.current?.focus();

    fireEvent.click(screen.getByRole("button", { name: "Insert link" }));
    const linkInput = screen.getByLabelText("Link URL");
    fireEvent.change(linkInput, { target: { value: "#section-1" } });
    fireEvent.click(screen.getByRole("button", { name: "Insert" }));
    expect(onExecute).toHaveBeenCalledWith("createLink", "#section-1");

    fireEvent.click(screen.getByTitle("Toggle HTML source"));
    expect(onModeChange).toHaveBeenCalledWith("source");

    rerender(
      <HtmlEditor
        ref={ref}
        value="<p>Hello</p>"
        mode="source"
        showToolbar={false}
        onChange={onChange}
      />,
    );
    expect(screen.queryByRole("toolbar")).not.toBeInTheDocument();
    const src = screen.getByLabelText("HTML source");
    ref.current?.focus();
    expect(src).toHaveFocus();

    rerender(<HtmlEditor value="<p>Hidden</p>" visible={false} onChange={onChange} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("MarkdownEditor supports controlled mode, expanded toolbar actions, keyboard shortcuts, undo/redo, ref, visible, and readOnly", () => {
    const onChange = vi.fn();
    const onModeChange = vi.fn();
    const onExecute = vi.fn();
    const ref = createRef<MarkdownEditorHandle>();

    const { rerender, container } = render(
      <MarkdownEditor
        ref={ref}
        value="hello"
        mode="write"
        rows={5}
        toolbarExtra={<button type="button">Extra MD</button>}
        onChange={onChange}
        onModeChange={onModeChange}
        onExecute={onExecute}
      />,
    );

    expect(screen.getByRole("button", { name: "Extra MD" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Task list" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Horizontal rule" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Insert table" })).toBeInTheDocument();
    const ta = screen.getByLabelText("Markdown source") as HTMLTextAreaElement;
    expect(ta).toHaveAttribute("rows", "5");
    ref.current?.focus();
    expect(ta).toHaveFocus();

    ta.setSelectionRange(0, 5);
    fireEvent.keyDown(ta, { key: "b", ctrlKey: true });
    expect(onExecute).toHaveBeenCalledWith("bold");
    expect(onChange).toHaveBeenCalledWith("**hello**");

    fireEvent.keyDown(ta, { key: "z", ctrlKey: true });
    expect(onExecute).toHaveBeenCalledWith("undo");
    expect(onChange).toHaveBeenLastCalledWith("hello");

    fireEvent.click(screen.getByRole("button", { name: "Heading 2" }));
    expect(onExecute).toHaveBeenCalledWith("h2");

    fireEvent.click(screen.getByRole("button", { name: "Split" }));
    expect(onModeChange).toHaveBeenCalledWith("split");

    rerender(<MarkdownEditor value="hidden" visible={false} onChange={onChange} />);
    expect(container).toBeEmptyDOMElement();
  });
});
