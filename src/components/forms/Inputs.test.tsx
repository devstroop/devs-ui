import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Mask } from "./Mask.js";
import { Numeric } from "./Numeric.js";
import { Password } from "./Password.js";
import { TextArea } from "./TextArea.js";
import { TextBox } from "./TextBox.js";

describe("Pass 2 — Text, Numeric & Masked Inputs", () => {
  it("TextBox supports trim, immediate=false, size='xs', visible=false, and forwardRef", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(
      <TextBox
        ref={ref}
        size="xs"
        value="hello"
        trim
        immediate={false}
        onChange={onChange}
        aria-label="Name"
      />,
    );

    const input = screen.getByLabelText("Name");
    expect(input).toHaveClass("dx-input--xs");
    ref.current?.focus();
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "  world  " } });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(input, { key: "Enter" });
    expect(onChange).toHaveBeenCalledWith("world");

    rerender(<TextBox value="hello" visible={false} onChange={onChange} aria-label="Name" />);
    expect(screen.queryByLabelText("Name")).not.toBeInTheDocument();
  });

  it("TextArea supports size='xs', cols, autoResize, immediate=false, visible=false, and forwardRef", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLTextAreaElement>();
    const { rerender } = render(
      <TextArea
        ref={ref}
        size="xs"
        cols={30}
        autoResize
        immediate={false}
        value="a"
        onChange={onChange}
        aria-label="Notes"
      />,
    );

    const ta = screen.getByLabelText("Notes");
    expect(ta).toHaveClass("dx-input--xs", "dx-textarea--auto");
    expect(ta).toHaveAttribute("cols", "30");
    ref.current?.focus();
    expect(document.activeElement).toBe(ta);

    fireEvent.change(ta, { target: { value: "abc" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(ta);
    expect(onChange).toHaveBeenCalledWith("abc");

    rerender(<TextArea value="a" visible={false} onChange={onChange} aria-label="Notes" />);
    expect(screen.queryByLabelText("Notes")).not.toBeInTheDocument();
  });

  it("Password supports size='xs', default autoComplete, readOnly reveal, custom labels, visible=false, and forwardRef", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(
      <Password
        ref={ref}
        size="xs"
        readOnly
        value="secret"
        showAriaLabel="Reveal key"
        hideAriaLabel="Mask key"
        onChange={onChange}
        aria-label="API Key"
      />,
    );

    const input = screen.getByLabelText("API Key") as HTMLInputElement;
    expect(input).toHaveClass("dx-input--xs");
    expect(input).toHaveAttribute("autocomplete", "new-password");
    expect(input.type).toBe("password");
    expect(input.readOnly).toBe(true);
    ref.current?.focus();
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "hacked" } });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Reveal key" }));
    expect(input.type).toBe("text");
    expect(screen.getByRole("button", { name: "Mask key" })).toBeInTheDocument();

    rerender(<Password value="secret" visible={false} onChange={onChange} aria-label="API Key" />);
    expect(screen.queryByLabelText("API Key")).not.toBeInTheDocument();
  });

  it("Mask supports size='xs', characterPattern precedence over pattern, immediate=false, visible=false, and forwardRef", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(
      <Mask
        ref={ref}
        size="xs"
        mask="**-**"
        pattern="[^0-9]"
        characterPattern="[0-9a-fA-F]"
        immediate={false}
        value=""
        onChange={onChange}
        aria-label="Hex"
      />,
    );

    const input = screen.getByLabelText("Hex");
    expect(input).toHaveClass("dx-input--xs");
    ref.current?.focus();
    expect(document.activeElement).toBe(input);

    fireEvent.change(input, { target: { value: "a1z9b2" } });
    expect(onChange).not.toHaveBeenCalled();
    fireEvent.blur(input);
    expect(onChange).toHaveBeenCalledWith("a1-9b");

    rerender(<Mask mask="**-**" visible={false} value="" onChange={onChange} aria-label="Hex" />);
    expect(screen.queryByLabelText("Hex")).not.toBeInTheDocument();
  });

  it("Numeric supports spinbutton ARIA, Home/End bounds, formatValue, size='xs', visible=false, and forwardRef", () => {
    const onChange = vi.fn();
    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(
      <Numeric
        ref={ref}
        value={10}
        min={0}
        max={20}
        step={2}
        format="currency"
        size="xs"
        textAlign="right"
        upAriaLabel="More"
        downAriaLabel="Less"
        convertValue={(raw) => (raw === "ten" ? 10 : Number(raw))}
        onChange={onChange}
        aria-label="Amount"
      />,
    );

    const input = screen.getByRole("spinbutton", { name: "Amount" });
    expect(input).toHaveClass("dx-input--xs");
    expect(input).toHaveStyle({ textAlign: "right" });
    expect(input).toHaveAttribute("aria-valuenow", "10");
    expect(input).toHaveAttribute("aria-valuemin", "0");
    expect(input).toHaveAttribute("aria-valuemax", "20");
    expect(input).toHaveAttribute("aria-valuetext");
    expect(screen.getByRole("button", { name: "More" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Less" })).toBeInTheDocument();
    ref.current?.focus();
    expect(document.activeElement).toBe(input);

    fireEvent.keyDown(input, { key: "ArrowUp" });
    expect(onChange).toHaveBeenCalledWith(12);

    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledWith(8);

    fireEvent.keyDown(input, { key: "Home" });
    expect(onChange).toHaveBeenCalledWith(0);

    fireEvent.keyDown(input, { key: "End" });
    expect(onChange).toHaveBeenCalledWith(20);

    fireEvent.blur(input);
    rerender(
      <Numeric
        value={25}
        min={0}
        max={20}
        formatValue={(v) => `${v} kg`}
        onChange={onChange}
        aria-label="Weight"
      />,
    );
    const weight = screen.getByRole("spinbutton", { name: "Weight" });
    expect(weight).toHaveAttribute("aria-invalid", "true");
    expect(weight).toHaveValue("25 kg");

    rerender(<Numeric value={10} maxLength={4} onChange={onChange} aria-label="Code" />);
    const code = screen.getByRole("spinbutton", { name: "Code" });
    expect(code).toHaveAttribute("type", "text");
    expect(code).toHaveAttribute("inputmode", "decimal");
    expect(code).toHaveAttribute("maxlength", "4");

    rerender(<Numeric value={10} visible={false} onChange={onChange} aria-label="Weight" />);
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
  });
});
