import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Sankey } from "./Sankey.js";

const NODES = [
  { id: "a", label: "Source A" },
  { id: "b", label: "Target B" },
];
const LINKS = [{ source: "a", target: "b", value: 42 }];

describe("Sankey", () => {
  it("renders nodes, links, and hover status tooltip", () => {
    const { container } = render(<Sankey nodes={NODES} links={LINKS} showNodeValues />);
    expect(container.textContent).toContain("Source A (42)");
    const link = screen.getByRole("button", { name: "Source A to Target B: 42" });
    fireEvent.mouseEnter(link);
    expect(container.querySelector(".ui-sankey__status")?.textContent).toContain("42");
  });

  it("handles link and node click callbacks and keyboard Enter", () => {
    const onLinkClick = vi.fn();
    const onNodeClick = vi.fn();
    render(
      <Sankey
        nodes={NODES}
        links={LINKS}
        onLinkClick={onLinkClick}
        onNodeClick={onNodeClick}
      />,
    );
    const link = screen.getByRole("button", { name: "Source A to Target B: 42" });
    fireEvent.click(link);
    fireEvent.keyDown(link, { key: "Enter" });
    expect(onLinkClick).toHaveBeenCalledTimes(2);

    const node = screen.getByRole("button", { name: "Source A: 42" });
    fireEvent.click(node);
    expect(onNodeClick).toHaveBeenCalledWith(NODES[0], 42);
  });

  it("applies ui-sankey--animated class when animated is true", () => {
    const { container } = render(<Sankey nodes={NODES} links={LINKS} animated />);
    expect(container.querySelector(".ui-sankey--animated")).toBeInTheDocument();
  });
});
