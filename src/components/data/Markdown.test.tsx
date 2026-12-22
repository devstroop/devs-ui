import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { Markdown } from "./Markdown.js";

describe("Markdown", () => {
  it("renders strikethrough, horizontal rules, task lists, images, and autoLinkHeadings", () => {
    const { container } = render(
      <Markdown
        autoLinkHeadings
        text={`## Overview\n\n~~Old~~ **New**\n\n---\n\n- [x] Done\n- [ ] Todo\n\n![Logo](/logo.png)`}
      />,
    );

    expect(container.querySelector("del")?.textContent).toBe("Old");
    expect(container.querySelector("hr.dx-markdown__hr")).toBeTruthy();
    expect(container.querySelectorAll(".dx-markdown__task-checkbox").length).toBe(2);
    expect(screen.getByAltText("Logo")).toBeTruthy();
    expect(container.querySelector("a.dx-markdown__heading-anchor")?.getAttribute("href")).toBe(
      "#overview",
    );
  });
});
