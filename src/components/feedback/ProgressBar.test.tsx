import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProgressBar } from "./ProgressBar.js";
import { ProgressBarCircular } from "./ProgressBarCircular.js";

describe("ProgressBar", () => {
  it("applies semantic severity tone classes and respects visible={false}", () => {
    const { container, rerender } = render(
      <ProgressBar value={65} severity="success" showValue />,
    );
    const root = container.querySelector(".dx-progress");
    expect(root?.className).toContain("dx-tone--success");
    expect(screen.getByText("65%")).toBeInTheDocument();

    rerender(<ProgressBar value={65} severity="danger" visible={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders custom template slot and respects showValue={false}", () => {
    const { rerender } = render(
      <ProgressBar value={3} min={0} max={10} template={<span data-testid="tpl">3 of 10</span>} />,
    );
    expect(screen.getByTestId("tpl")).toHaveTextContent("3 of 10");

    rerender(
      <ProgressBar
        value={3}
        min={0}
        max={10}
        showValue={false}
        template={<span data-testid="tpl">3 of 10</span>}
      />,
    );
    expect(screen.queryByTestId("tpl")).not.toBeInTheDocument();
  });

  it("omits aria-valuemin, aria-valuemax, and aria-valuenow in indeterminate mode", () => {
    render(<ProgressBar mode="indeterminate" aria-label="Loading" />);
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuemin")).toBeNull();
    expect(bar.getAttribute("aria-valuemax")).toBeNull();
    expect(bar.getAttribute("aria-valuenow")).toBeNull();
  });
});

describe("ProgressBarCircular", () => {
  it("supports min, max, bufferValue ring, unit, semantic severity, template, and visible", () => {
    const { container, rerender } = render(
      <ProgressBarCircular
        value={50}
        min={20}
        max={80}
        bufferValue={65}
        unit=" MB"
        severity="warning"
        size="lg"
      />,
    );

    const bar = screen.getByRole("progressbar");
    expect(bar.className).toContain("dx-tone--warning");
    expect(bar.className).toContain("dx-progress-circular--lg");
    expect(bar.getAttribute("aria-valuemin")).toBe("20");
    expect(bar.getAttribute("aria-valuemax")).toBe("80");
    expect(bar.getAttribute("aria-valuenow")).toBe("50");
    expect(bar.style.width).toBe("64px");
    expect(container.querySelector(".dx-progress-circular__buffer")).not.toBeNull();
    expect(screen.getByText("50 MB")).toBeInTheDocument();

    rerender(
      <ProgressBarCircular
        value={75}
        severity="info"
        size="xs"
        template={<em data-testid="circ-tpl">3/4</em>}
      />,
    );
    expect(screen.getByTestId("circ-tpl")).toHaveTextContent("3/4");
    expect(screen.getByRole("progressbar").style.width).toBe("24px");

    rerender(<ProgressBarCircular value={75} visible={false} />);
    expect(container.firstChild).toBeNull();
  });

  it("supports mode='indeterminate' and hides buffer & label", () => {
    const { container } = render(
      <ProgressBarCircular mode="indeterminate" bufferValue={80} severity="danger" size="sm" />,
    );
    const bar = screen.getByRole("progressbar");
    expect(bar.getAttribute("aria-valuenow")).toBeNull();
    expect(container.querySelector("svg.dx-spinner")).not.toBeNull();
    expect(container.querySelector(".dx-progress-circular__buffer")).toBeNull();
    expect(container.querySelector(".dx-progress-circular__label")).toBeNull();
  });
});
