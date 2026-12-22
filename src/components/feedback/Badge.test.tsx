import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge, StatusPill } from "./Badge.js";

describe("Badge & StatusPill — Orthogonal Variant x Severity x Shade x Size", () => {
  it("composes orthogonal variant, severity, shade, size, and pill classes", () => {
    render(
      <Badge variant="outlined" severity="success" shade="dark" size="lg" pill text="Active" />,
    );
    const badge = screen.getByText("Active");
    expect(badge.className).toContain("dx-badge");
    expect(badge.className).toContain("dx-variant--outlined");
    expect(badge.className).toContain("dx-tone--success");
    expect(badge.className).toContain("dx-shade--dark");
    expect(badge.className).toContain("dx-badge--lg");
    expect(badge.className).toContain("dx-badge--pill");
  });

  it("ignores shade on light and dark severities and respects visible={false}", () => {
    const { container, rerender } = render(
      <Badge severity="dark" shade="lighter" text="Dark" />,
    );
    expect(screen.getByText("Dark").className).not.toContain("dx-shade--");

    rerender(<Badge visible={false} text="Hidden" />);
    expect(container.firstChild).toBeNull();
  });

  it("renders StatusPill with pill shape and status dot", () => {
    const ref = createRef<HTMLSpanElement>();
    const { container } = render(
      <StatusPill ref={ref} severity="warning">
        Degraded
      </StatusPill>,
    );
    expect(ref.current).toBeInstanceOf(HTMLSpanElement);
    expect(ref.current?.className).toContain("dx-status-pill");
    expect(ref.current?.className).toContain("dx-badge--pill");
    expect(ref.current?.className).toContain("dx-tone--warning");
    expect(container.querySelector(".dx-status-dot")).not.toBeNull();
  });
});
