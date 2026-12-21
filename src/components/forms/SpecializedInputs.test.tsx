import { createRef } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Rating } from "./Rating.js";
import { SecurityCode } from "./SecurityCode.js";
import { SignaturePad, type SignaturePadHandle } from "./SignaturePad.js";
import { Slider } from "./Slider.js";
import { VirtualKeyboard } from "./VirtualKeyboard.js";

describe("Pass 3 — Specialized Inputs", () => {
  it("Slider forwards handleLabel, minHandleLabel, maxHandleLabel, and aria-label", () => {
    const { rerender } = render(
      <Slider value={50} handleLabel="Brightness" aria-label="Ignored when handleLabel set" />,
    );
    expect(screen.getByRole("slider", { name: "Brightness" })).toBeInTheDocument();

    rerender(
      <Slider
        range
        rangeValue={[10, 90]}
        aria-label="Budget"
        minHandleLabel="Min budget"
        maxHandleLabel="Max budget"
      />,
    );
    expect(screen.getByRole("group", { name: "Budget" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Min budget" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Max budget" })).toBeInTheDocument();

    const ref = createRef<HTMLInputElement>();
    rerender(<Slider ref={ref} value={40} handleLabel="Volume" />);
    ref.current?.focus();
    expect(screen.getByRole("slider", { name: "Volume" })).toHaveFocus();

    rerender(<Slider value={40} handleLabel="Hidden slider" visible={false} />);
    expect(screen.queryByRole("slider", { name: "Hidden slider" })).not.toBeInTheDocument();
  });

  it("Rating supports custom ariaLabel, clearAriaLabel, and rateAriaLabel", () => {
    const onChange = vi.fn();
    render(
      <Rating
        value={3}
        stars={5}
        cancel
        ariaLabel="Product rating"
        clearAriaLabel="Reset rating"
        rateAriaLabel={(s, t) => `Score ${s} of ${t}`}
        onChange={onChange}
      />,
    );

    expect(screen.getByRole("radiogroup", { name: "Product rating" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Score 4 of 5" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset rating" }));
    expect(onChange).toHaveBeenCalledWith(0);

    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <Rating ref={ref} value={2} ariaLabel="Ref rating" onChange={onChange} />,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);

    rerender(<Rating value={2} ariaLabel="Hidden rating" visible={false} />);
    expect(screen.queryByRole("radiogroup", { name: "Hidden rating" })).not.toBeInTheDocument();
  });

  it("SecurityCode supports password type, gap, readOnly, and inputAriaLabelFormat", () => {
    const onChange = vi.fn();
    render(
      <SecurityCode
        value="12"
        count={4}
        type="password"
        gap={12}
        readOnly
        ariaLabel="PIN code"
        inputAriaLabelFormat={(i, total) => `PIN ${i + 1}/${total}`}
        onChange={onChange}
      />,
    );

    const group = screen.getByRole("group", { name: "PIN code" });
    expect(group).toHaveStyle({ gap: "12px" });
    const first = screen.getByLabelText("PIN 1/4") as HTMLInputElement;
    expect(first.type).toBe("password");
    expect(first.readOnly).toBe(true);
    fireEvent.change(first, { target: { value: "9" } });
    expect(onChange).not.toHaveBeenCalled();

    const ref = createRef<HTMLInputElement>();
    const { rerender } = render(<SecurityCode ref={ref} value="1234" count={4} onChange={onChange} />);
    expect(screen.getByRole("group", { name: "Security code" })).toBeInTheDocument();
    ref.current?.focus();
    expect(screen.getByLabelText("Code character 1")).toHaveFocus();

    rerender(<SecurityCode value="1234" count={4} visible={false} ariaLabel="Hidden code" onChange={onChange} />);
    expect(screen.queryByRole("group", { name: "Hidden code" })).not.toBeInTheDocument();
  });

  it("SignaturePad supports placeholder, invalid, readOnly, allowClear, clearLabel, and imperative ref", () => {
    const onChange = vi.fn();
    const ref = createRef<SignaturePadHandle>();
    const { rerender } = render(
      <SignaturePad
        ref={ref}
        placeholder="Sign here"
        invalid
        allowClear
        clearLabel="Wipe"
        clearAriaLabel="Wipe signature"
        onChange={onChange}
      />,
    );

    expect(screen.getByText("Sign here")).toBeInTheDocument();
    expect(screen.getByRole("application", { name: "Signature pad" })).toHaveAttribute(
      "aria-invalid",
      "true",
    );
    expect(screen.getByRole("button", { name: "Wipe signature" })).toHaveTextContent("Wipe");
    ref.current?.clear();
    expect(onChange).toHaveBeenCalledWith(null);

    rerender(<SignaturePad allowClear={false} readOnly ariaLabel="Read-only pad" />);
    expect(screen.getByRole("application", { name: "Read-only pad" })).toBeInTheDocument();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();

    rerender(<SignaturePad visible={false} ariaLabel="Hidden pad" />);
    expect(screen.queryByRole("application", { name: "Hidden pad" })).not.toBeInTheDocument();
  });

  it("VirtualKeyboard supports popup mode, decimalSeparator, customLayout, and callbacks", () => {
    const onKey = vi.fn();
    const onClear = vi.fn();
    const onClose = vi.fn();
    const onTab = vi.fn();

    render(
      <VirtualKeyboard
        type="popup"
        placement="top"
        layout="numeric"
        decimalSeparator=","
        ariaLabel="Num pad"
        clearAriaLabel="Clear input"
        closeAriaLabel="Dismiss pad"
        tabAriaLabel="Next field"
        onKey={onKey}
        onClear={onClear}
        onClose={onClose}
        onTab={onTab}
      />,
    );

    const kb = screen.getByRole("group", { name: "Num pad" });
    expect(kb).toHaveClass("ui-virtual-keyboard--popup", "ui-virtual-keyboard--top");
    const commaBtn = screen.getByRole("button", { name: "," });
    expect(commaBtn).toHaveAttribute("tabindex", "-1");
    fireEvent.click(commaBtn);
    expect(onKey).toHaveBeenCalledWith(",");
    fireEvent.click(screen.getByRole("button", { name: "-" }));
    expect(onKey).toHaveBeenCalledWith("-");
    fireEvent.click(screen.getByRole("button", { name: "Clear input" }));
    expect(onClear).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Next field" }));
    expect(onTab).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Dismiss pad" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    const ref = createRef<HTMLDivElement>();
    const { rerender } = render(
      <VirtualKeyboard ref={ref} layout="qwertz" ariaLabel="German pad" onKey={onKey} />,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByRole("button", { name: "ü" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ß" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Shift" }));
    expect(screen.getByRole("button", { name: "§" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Ü" })).toBeInTheDocument();

    rerender(<VirtualKeyboard layout="azerty" defaultShifted ariaLabel="French pad" onKey={onKey} />);
    expect(screen.getByRole("button", { name: "A" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "&" })).toBeInTheDocument();

    rerender(<VirtualKeyboard layout="all" ariaLabel="Combined pad" onKey={onKey} />);
    expect(
      screen.getByRole("group", { name: "Combined pad" }).querySelectorAll(".ui-virtual-keyboard__section"),
    ).toHaveLength(2);

    const onEnter = vi.fn();
    const onBackspace = vi.fn();
    rerender(
      <VirtualKeyboard
        customLayout={[["7", "{decimal}", "{backspace}", "{enter}"]]}
        decimalSeparator=","
        ariaLabel="Token pad"
        onKey={onKey}
        onBackspace={onBackspace}
        onEnter={onEnter}
      />,
    );
    const tokenPad = within(screen.getByRole("group", { name: "Token pad" }));
    fireEvent.click(tokenPad.getByRole("button", { name: "," }));
    expect(onKey).toHaveBeenLastCalledWith(",");
    fireEvent.click(tokenPad.getByRole("button", { name: "Backspace" }));
    expect(onBackspace).toHaveBeenCalledTimes(1);
    fireEvent.click(tokenPad.getByRole("button", { name: "Enter" }));
    expect(onEnter).toHaveBeenCalledTimes(1);

    rerender(<VirtualKeyboard visible={false} ariaLabel="Hidden pad" onKey={onKey} />);
    expect(screen.queryByRole("group", { name: "Hidden pad" })).not.toBeInTheDocument();
  });

  it("VirtualKeyboard wraps inputs with auto-attach popup, auto placement, dual caps, and inline default target", () => {
    const { container } = render(
      <VirtualKeyboard type="popup" placement="auto" layout="numeric" ariaLabel="Popup pad">
        <input aria-label="Operator" defaultValue="" />
      </VirtualKeyboard>,
    );

    expect(screen.queryByRole("group", { name: "Popup pad" })).not.toBeInTheDocument();
    const input = screen.getByLabelText("Operator") as HTMLInputElement;
    fireEvent.focus(input);
    const pad = screen.getByRole("group", { name: "Popup pad" });
    expect(pad).toHaveClass("ui-virtual-keyboard--popup", "ui-virtual-keyboard--auto");
    fireEvent.click(within(pad).getByRole("button", { name: "7" }));
    expect(input.value).toBe("7");
    fireEvent.click(within(pad).getByRole("button", { name: "Backspace" }));
    expect(input.value).toBe("");
    fireEvent.click(within(pad).getByRole("button", { name: "Close keyboard" }));
    expect(screen.queryByRole("group", { name: "Popup pad" })).not.toBeInTheDocument();
    expect(container.querySelector(".ui-virtual-keyboard-host")).toBeInTheDocument();

    render(
      <VirtualKeyboard type="inline" layout="qwerty" ariaLabel="Inline alpha">
        <input aria-label="PIN" defaultValue="" />
      </VirtualKeyboard>,
    );
    const alpha = screen.getByRole("group", { name: "Inline alpha" });
    expect(alpha.querySelectorAll(".ui-virtual-keyboard__cap-shift").length).toBeGreaterThan(0);
    fireEvent.click(within(alpha).getByRole("button", { name: "q" }));
    expect((screen.getByLabelText("PIN") as HTMLInputElement).value).toBe("q");
  });
});
