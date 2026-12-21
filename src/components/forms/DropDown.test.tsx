import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { DropDown, type DropDownOption } from "./DropDown.js";

const OPTIONS: DropDownOption<string>[] = [
  { value: "us", label: "US East" },
  { value: "eu", label: "EU Central" },
  { value: "ap", label: "AP South", disabled: true },
  { value: "jp", label: "AP Northeast" },
];

describe("DropDown", () => {
  it("opens, filters via search, selects an option, and clears selection", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <DropDown options={OPTIONS} value={null} searchable clearable onChange={onChange} />,
    );

    const trigger = screen.getByRole("button", { name: "Select…" });
    fireEvent.click(trigger);
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Filter options"), { target: { value: "EU" } });
    expect(screen.getByRole("option", { name: "EU Central" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "US East" })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("option", { name: "EU Central" }));
    expect(onChange).toHaveBeenCalledWith("eu");

    rerender(<DropDown options={OPTIONS} value="eu" searchable clearable onChange={onChange} />);
    fireEvent.click(screen.getByRole("button", { name: "Clear selection" }));
    expect(onChange).toHaveBeenCalledWith(null);
  });

  it("supports keyboard navigation skipping disabled options and closes on Escape", () => {
    render(<DropDown options={OPTIONS} value={null} onChange={() => {}} />);

    const trigger = screen.getByRole("button", { name: "Select…" });
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    const optEu = screen.getByRole("option", { name: "EU Central" });
    const optJp = screen.getByRole("option", { name: "AP Northeast" });
    optEu.focus();
    // Next option ("AP South") is disabled, so ArrowDown should skip to "AP Northeast"
    fireEvent.keyDown(optEu, { key: "ArrowDown" });
    expect(document.activeElement).toBe(optJp);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("supports multiple selection with removable chips", () => {
    const onValuesChange = vi.fn();
    render(
      <DropDown
        options={OPTIONS}
        multiple
        values={["us"]}
        onValuesChange={onValuesChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "1 selected" }));
    fireEvent.click(screen.getByRole("option", { name: "EU Central" }));
    expect(onValuesChange).toHaveBeenCalledWith(["us", "eu"]);

    fireEvent.click(screen.getByRole("button", { name: "Remove US East" }));
    expect(onValuesChange).toHaveBeenCalledWith([]);
  });
});
