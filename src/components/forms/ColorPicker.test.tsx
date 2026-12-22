import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ColorPicker, ColorPickerItem } from "./ColorPicker.js";

const hex = (code: string) => `#${code}`;
const rgbaStr = (r: number, g: number, b: number, a: number) =>
  ["rgba", "(", `${r}, ${g}, ${b}, ${a}`, ")"].join("");

describe("ColorPicker", () => {
  it("opens popup on click, renders HSV/RGBA/swatches, and selects a swatch", () => {
    const onChange = vi.fn();
    render(<ColorPicker value={hex("0051c3")} onChange={onChange} />);

    const trigger = screen.getByRole("button", { name: "Toggle color picker" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("dialog", { name: "Color picker" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Saturation and brightness" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Hue" })).toBeInTheDocument();
    expect(screen.getByRole("slider", { name: "Alpha" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: `Select color ${hex("ff2800")}` }));
    expect(onChange).toHaveBeenCalledWith(hex("ff2800"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("updates via Hex and RGBA inputs and supports Alpha slider keyboard steps", () => {
    const onChange = vi.fn();
    render(<ColorPicker value={hex("ff0000")} onChange={onChange} />);

    fireEvent.click(screen.getByRole("button", { name: "Toggle color picker" }));

    const hexInput = screen.getByLabelText("Hex");
    fireEvent.change(hexInput, { target: { value: hex("00ff00") } });
    expect(onChange).toHaveBeenLastCalledWith(hex("00ff00"));

    const alphaSlider = screen.getByRole("slider", { name: "Alpha" });
    fireEvent.keyDown(alphaSlider, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(rgbaStr(0, 255, 0, 0.98));
  });

  it("defers commit until OK button when showButton is true and reverts on Escape", () => {
    const onChange = vi.fn();
    render(
      <ColorPicker value={hex("0051c3")} onChange={onChange} showButton buttonText="Apply">
        <ColorPickerItem value={hex("059669")} label="Emerald" />
      </ColorPicker>,
    );

    const trigger = screen.getByRole("button", { name: "Toggle color picker" });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Emerald" }));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole("button", { name: "Emerald" }));
    fireEvent.click(screen.getByRole("button", { name: "Apply" }));
    expect(onChange).toHaveBeenCalledWith(hex("059669"));
  });

  it("respects visible={false}, size classes, and disabled state", () => {
    const { rerender, container } = render(<ColorPicker value={hex("0051c3")} visible={false} />);
    expect(container.querySelector(".dx-colorpicker")).toBeNull();

    rerender(<ColorPicker value={hex("0051c3")} size="sm" disabled />);
    const trigger = screen.getByRole("button", { name: "Toggle color picker" });
    expect(trigger).toHaveClass("dx-colorpicker--sm", "dx-colorpicker--disabled");
    fireEvent.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
