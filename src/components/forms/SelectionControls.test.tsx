import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CheckBox } from "./CheckBox.js";
import { CheckBoxList } from "./CheckBoxList.js";
import { Chip } from "./Chip.js";
import { ChipList } from "./ChipList.js";
import { RadioButtonList } from "./RadioButtonList.js";
import { SelectBar } from "./SelectBar.js";
import { Switch } from "./Switch.js";

describe("Chip & ChipList", () => {
  it("applies orthogonal variant, severity, shade, size, and icon classes on Chip", () => {
    const onRemove = vi.fn();
    const { container } = render(
      <Chip
        label="TypeScript"
        variant="outlined"
        severity="primary"
        shade="light"
        size="sm"
        icon="code"
        removable
        removeChipTitle="Delete tag"
        onClick={() => {}}
        onRemove={onRemove}
      />,
    );

    const chip = container.querySelector(".ui-chip") as HTMLElement;
    expect(chip).toHaveClass(
      "ui-chip",
      "ui-tone--primary",
      "ui-variant--outlined",
      "ui-shade--light",
      "ui-chip--sm",
      "ui-chip--clickable",
    );
    expect(chip).toHaveAttribute("aria-pressed", "false");
    expect(chip.querySelector("button")).toBeNull();
    expect(screen.getByTitle("Delete tag")).toBeInTheDocument();

    fireEvent.keyDown(chip, { key: "Delete" });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("makes standalone removable Chip without onClick keyboard-focusable and infers removable from onRemove", () => {
    const onRemove = vi.fn();
    const { container } = render(
      <Chip label="Removable Only" onRemove={onRemove} />,
    );

    const chip = container.querySelector(".ui-chip") as HTMLElement;
    expect(chip).toHaveAttribute("tabindex", "0");
    expect(chip).toHaveAttribute("aria-description", "Remove with Delete or Backspace");
    expect(chip.querySelector(".ui-chip__remove")).not.toBeNull();

    chip.focus();
    fireEvent.keyDown(chip, { key: "Backspace" });
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("omits remove affordance and tabIndex when removable is set without onRemove", () => {
    const { container } = render(<Chip label="Static Tag" removable />);
    const chip = container.querySelector(".ui-chip") as HTMLElement;
    expect(chip).not.toHaveAttribute("tabindex");
    expect(chip.querySelector(".ui-chip__remove")).toBeNull();
  });

  it("uses list/listitem roles without aria-selected when ChipList is non-selectable", () => {
    const onRemove = vi.fn();
    render(
      <ChipList
        items={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
        removable
        onRemove={onRemove}
      />,
    );

    expect(screen.getByRole("list")).toBeInTheDocument();
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    const items = screen.getAllByRole("listitem");
    expect(items).toHaveLength(2);
    expect(items[0]).not.toHaveAttribute("aria-selected");
  });

  it("supports listbox ARIA, selection, and roving arrow keys in ChipList", () => {
    const onSelectChange = vi.fn();
    render(
      <ChipList
        items={[
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta", disabled: true },
          { value: "c", label: "Gamma" },
          { value: "d", label: "Hidden", visible: false },
        ]}
        selectedValues={["a"]}
        multiple={false}
        onSelectChange={onSelectChange}
      />,
    );

    expect(screen.getByRole("listbox")).toBeInTheDocument();
    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();

    const options = screen.getAllByRole("option");
    expect(options).toHaveLength(3);
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    options[0].focus();
    fireEvent.keyDown(options[0], { key: "ArrowRight" });
    expect(document.activeElement).toBe(options[2]);

    fireEvent.click(options[2]);
    expect(onSelectChange).toHaveBeenCalledWith(["c"]);
  });
});

describe("SelectBar", () => {
  it("uses radiogroup/radio ARIA in single mode, focuses initially selected item, and supports roving arrow-key selection", () => {
    const onChange = vi.fn();
    render(
      <SelectBar
        size="sm"
        orientation="vertical"
        value="month"
        onChange={onChange}
        options={[
          { value: "day", label: "Day", icon: "today" },
          { value: "week", label: "Week", disabled: true },
          { value: "month", label: "Month" },
          { value: "hidden", label: "Hidden", visible: false },
        ]}
      />,
    );

    const group = screen.getByRole("radiogroup");
    expect(group).toHaveClass("ui-selectbar", "ui-selectbar--vertical", "ui-selectbar--sm");
    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();

    const dayBtn = screen.getByRole("radio", { name: "Day" });
    const monthBtn = screen.getByRole("radio", { name: "Month" });
    expect(monthBtn).toHaveAttribute("aria-checked", "true");
    expect(monthBtn).toHaveAttribute("tabindex", "0");
    expect(dayBtn).toHaveAttribute("tabindex", "-1");

    monthBtn.focus();
    fireEvent.keyDown(monthBtn, { key: "End" });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(monthBtn, { key: "ArrowDown" });
    expect(document.activeElement).toBe(dayBtn);
    expect(onChange).toHaveBeenCalledWith("day");
  });

  it("uses toolbar/aria-pressed ARIA in multiple mode and supports icon-only ariaLabel", () => {
    const onChange = vi.fn();
    render(
      <SelectBar
        multiple
        value={["bold"]}
        onChange={onChange}
        options={[
          { value: "bold", icon: "format_bold", ariaLabel: "Bold" },
          { value: "italic", icon: "format_italic" },
        ]}
      />,
    );

    expect(screen.getByRole("toolbar")).toBeInTheDocument();
    const boldBtn = screen.getByRole("button", { name: "Bold" });
    const italicBtn = screen.getByRole("button", { name: "italic" });
    expect(boldBtn).toHaveAttribute("aria-pressed", "true");
    expect(italicBtn).toHaveAttribute("aria-pressed", "false");

    fireEvent.click(italicBtn);
    expect(onChange).toHaveBeenCalledWith(["bold", "italic"]);
  });
});

describe("Switch", () => {
  it("supports uncontrolled defaultChecked and respects readOnly and visible", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Switch defaultChecked={false} onChange={onChange} label="Notifications" />,
    );

    const btn = screen.getByRole("switch");
    expect(btn).toHaveAttribute("aria-checked", "false");
    fireEvent.click(btn);
    expect(btn).toHaveAttribute("aria-checked", "true");
    expect(onChange).toHaveBeenCalledWith(true);

    rerender(<Switch checked readOnly onChange={onChange} label="Locked" />);
    fireEvent.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledTimes(1);

    rerender(<Switch checked visible={false} onChange={onChange} />);
    expect(screen.queryByRole("switch")).not.toBeInTheDocument();
  });
});

describe("RadioButtonList", () => {
  it("supports Home/End keyboard navigation, hidden options, and custom templates", () => {
    const onChange = vi.fn();
    render(
      <RadioButtonList
        orientation="horizontal"
        gap={16}
        value="a"
        onChange={onChange}
        options={[
          { value: "a", label: "First" },
          { value: "b", label: "Second" },
          { value: "c", label: "Disabled", disabled: true },
          { value: "d", label: "Hidden", visible: false },
        ]}
        renderOption={(opt, checked) => `${String(opt.label)}${checked ? " *" : ""}`}
      />,
    );

    expect(screen.queryByText("Hidden")).not.toBeInTheDocument();
    expect(screen.getByText("First *")).toBeInTheDocument();

    const group = screen.getByRole("radiogroup");
    fireEvent.keyDown(group, { key: "End" });
    expect(onChange).toHaveBeenCalledWith("b");

    fireEvent.keyDown(group, { key: "Home" });
    expect(onChange).toHaveBeenCalledWith("a");
  });
});

describe("CheckBox & CheckBoxList", () => {
  it("cycles triState CheckBox through false -> null -> true -> false", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <CheckBox triState checked={false} onChange={onChange} label="Tri" />,
    );

    const input = screen.getByRole("checkbox") as HTMLInputElement;
    expect(input.checked).toBe(false);
    expect(input.indeterminate).toBe(false);

    fireEvent.click(input);
    expect(onChange).toHaveBeenLastCalledWith(null);

    rerender(<CheckBox triState checked={null} onChange={onChange} label="Tri" />);
    expect(input.indeterminate).toBe(true);
    expect(input).toHaveAttribute("aria-checked", "mixed");

    fireEvent.click(input);
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<CheckBox triState checked={true} onChange={onChange} label="Tri" />);
    expect(input.checked).toBe(true);
    expect(input.indeterminate).toBe(false);

    fireEvent.click(input);
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("supports allowSelectAll in CheckBoxList while preserving disabled selections", () => {
    const onChange = vi.fn();
    render(
      <CheckBoxList
        allowSelectAll
        selectAllText="All items"
        value={["locked", "a"]}
        onChange={onChange}
        options={[
          { value: "locked", label: "Locked", disabled: true },
          { value: "a", label: "Alpha" },
          { value: "b", label: "Beta" },
        ]}
      />,
    );

    const selectAll = screen.getByLabelText("All items") as HTMLInputElement;
    expect(selectAll.indeterminate).toBe(true);

    fireEvent.click(selectAll);
    expect(onChange).toHaveBeenCalledWith(["locked", "a", "b"]);
  });
});
