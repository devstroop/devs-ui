import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { Sidebar } from "./Sidebar.js";

describe("Sidebar footerBorder", () => {
  it("renders borderless footer when footerBorder=false", () => {
    const { container } = render(
      <Sidebar footer={<span>foot</span>} footerBorder={false}>
        body
      </Sidebar>,
    );
    const footer = container.querySelector(".dx-layout-sidebar__footer") as HTMLElement;
    expect(footer.className).toContain("dx-layout-sidebar__footer--borderless");
  });

  it("renders bordered footer by default", () => {
    const { container } = render(
      <Sidebar footer={<span>foot</span>}>body</Sidebar>,
    );
    const footer = container.querySelector(".dx-layout-sidebar__footer") as HTMLElement;
    expect(footer.className).not.toContain("dx-layout-sidebar__footer--borderless");
  });
});
