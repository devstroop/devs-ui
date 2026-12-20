import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Mask } from "./Mask.js";

describe("Mask", () => {
  it("removes the character before a deleted mid-string separator without dropping trailing digits", () => {
    const onChange = vi.fn();
    render(<Mask mask="99/99" value="12/34" onChange={onChange} aria-label="Date" />);

    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "1234" } });
    expect(onChange).toHaveBeenCalledWith("13/4");
  });

  it("removes the preceding character when deleting a separator before a single trailing digit", () => {
    const onChange = vi.fn();
    render(<Mask mask="99/99" value="12/3" onChange={onChange} aria-label="Date" />);

    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "123" } });
    expect(onChange).toHaveBeenCalledWith("13");
  });

  it("removes the first alphanumeric character when deleting a leading literal", () => {
    const onChange = vi.fn();
    render(<Mask mask="(999) 999" value="(123) 456" onChange={onChange} aria-label="Phone" />);

    fireEvent.change(screen.getByLabelText("Phone"), { target: { value: "123) 456" } });
    expect(onChange).toHaveBeenCalledWith("(234) 56");
  });

  it("handles normal character deletion without triggering separator fallback", () => {
    const onChange = vi.fn();
    render(<Mask mask="99/99" value="12/34" onChange={onChange} aria-label="Date" />);

    fireEvent.change(screen.getByLabelText("Date"), { target: { value: "12/4" } });
    expect(onChange).toHaveBeenCalledWith("12/4");
  });
});
