import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Alert } from "./Alert.js";

describe("Alert — Orthogonal Variant x Severity x Shade x Size", () => {
  it("composes orthogonal variant, severity, shade, and size classes", () => {
    render(
      <Alert variant="outlined" severity="danger" shade="dark" size="lg" title="Outage">
        Primary region unreachable.
      </Alert>,
    );
    const alert = screen.getByRole("alert");
    expect(alert.getAttribute("aria-atomic")).toBe("true");
    expect(alert.className).toContain("dx-variant--outlined");
    expect(alert.className).toContain("dx-tone--danger");
    expect(alert.className).toContain("dx-shade--dark");
    expect(alert.className).toContain("dx-alert--lg");
    expect(screen.getByText("Outage")).toBeInTheDocument();
    expect(screen.getByText("Primary region unreachable.")).toBeInTheDocument();
  });

  it("shows automatic contextual icon by default and hides it when showIcon is false", () => {
    const { container, rerender } = render(<Alert severity="success" text="Saved." />);
    expect(container.querySelector(".dx-icon")?.textContent).toBe("check_circle");
    expect(screen.getByText("Saved.")).toBeInTheDocument();

    rerender(<Alert severity="success" showIcon={false} text="Saved." />);
    expect(container.querySelector(".dx-alert__icon")).toBeNull();
  });

  it("supports custom icon name and ignores shade on light/dark severities", () => {
    const { container } = render(
      <Alert severity="dark" shade="lighter" icon="bolt" text="Fast path" />,
    );
    const alert = screen.getByRole("alert");
    expect(alert.className).not.toContain("dx-shade--");
    expect(container.querySelector(".dx-icon")?.textContent).toBe("bolt");
  });

  it("respects visible={false} and handles controlled vs uncontrolled allowClose", () => {
    const { container } = render(<Alert visible={false} text="Hidden" />);
    expect(container.firstChild).toBeNull();

    const onClose = vi.fn();
    render(
      <Alert allowClose closeAriaLabel="Dismiss notice" onClose={onClose} text="Controlled" />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Dismiss notice" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("alert")).toBeInTheDocument();

    render(<Alert allowClose text="Uncontrolled" />);
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]);
    expect(screen.queryByText("Uncontrolled")).not.toBeInTheDocument();
  });

  it("forwards ref to the alert element", () => {
    const ref = createRef<HTMLDivElement>();
    render(<Alert ref={ref} text="Ref target" />);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(ref.current?.getAttribute("role")).toBe("alert");
  });

  it("supports ReactNode title, calls onVisibleChange, and resets dismissed when visible flips false -> true", () => {
    const onVisibleChange = vi.fn();
    const { rerender } = render(
      <Alert
        visible={true}
        allowClose
        onVisibleChange={onVisibleChange}
        title={<span data-testid="rich-title">Rich Heading</span>}
        text="Body copy"
      />,
    );

    expect(screen.getByTestId("rich-title")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close alert" }));
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(
      <Alert
        visible={false}
        allowClose
        onVisibleChange={onVisibleChange}
        title={<span data-testid="rich-title">Rich Heading</span>}
        text="Body copy"
      />,
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();

    rerender(
      <Alert
        visible={true}
        allowClose
        onVisibleChange={onVisibleChange}
        title={<span data-testid="rich-title">Rich Heading</span>}
        text="Body copy"
      />,
    );
    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByTestId("rich-title")).toBeInTheDocument();
  });
});
