import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Body } from "./Body.js";

describe("Body", () => {
  it("applies contentClassName/contentStyle to content wrapper when footer present", () => {
    const { container } = render(
      <Body footer={<span>footer</span>} contentClassName="dx-px-4" contentStyle={{ color: "red" }}>
        hello
      </Body>,
    );
    const content = container.querySelector(".dx-body__content") as HTMLElement;
    expect(content.className).toContain("dx-px-4");
    expect(content.style.color).toBe("red");
  });

  it("applies contentClassName/contentStyle on footerless pages", () => {
    const { container } = render(
      <Body contentClassName="dx-px-2" contentStyle={{ color: "blue" }}>
        hello
      </Body>,
    );
    const body = container.querySelector(".dx-body") as HTMLElement;
    expect(body.className).toContain("dx-px-2");
    expect(body.style.color).toBe("blue");
  });
});
