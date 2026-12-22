import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "./Button.js";
import {
  Toolbar,
  ToolbarItem,
  ToolbarSeparator,
  ToolbarSpacer,
} from "./Toolbar.js";

describe("Toolbar", () => {
  it("renders variants, orientation, and orientation-aware separator", () => {
    const { container, rerender } = render(
      <Toolbar variant="outlined" aria-label="Actions">
        <Button>One</Button>
        <ToolbarSeparator />
        <ToolbarSpacer />
        <Button>Two</Button>
      </Toolbar>,
    );

    const toolbar = screen.getByRole("toolbar", { name: "Actions" });
    expect(toolbar.className).toContain("dx-toolbar--outlined");
    expect(toolbar).toHaveAttribute("aria-orientation", "horizontal");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-orientation",
      "vertical",
    );

    rerender(
      <Toolbar orientation="vertical" variant="flat" aria-label="Vertical">
        <Button>Top</Button>
        <ToolbarSeparator />
        <Button>Bottom</Button>
      </Toolbar>,
    );

    const vertical = screen.getByRole("toolbar", { name: "Vertical" });
    expect(vertical.className).toContain("dx-toolbar--vertical");
    expect(vertical.className).toContain("dx-toolbar--flat");
    expect(vertical).toHaveAttribute("aria-orientation", "vertical");
    expect(screen.getByRole("separator")).toHaveAttribute(
      "aria-orientation",
      "horizontal",
    );

    rerender(
      <Toolbar visible={false} aria-label="Hidden">
        <Button>Hidden</Button>
      </Toolbar>,
    );
    expect(container.querySelector("[role='toolbar']")).toBeNull();
  });

  it("supports roving tabindex with Arrow, Home, and End keys", () => {
    render(
      <Toolbar aria-label="Nav">
        <Button>First</Button>
        <Button>Second</Button>
        <Button>Third</Button>
      </Toolbar>,
    );

    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });
    const third = screen.getByRole("button", { name: "Third" });

    expect(first.tabIndex).toBe(0);
    expect(second.tabIndex).toBe(-1);
    expect(third.tabIndex).toBe(-1);

    first.focus();
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(document.activeElement).toBe(second);
    expect(second.tabIndex).toBe(0);
    expect(first.tabIndex).toBe(-1);

    fireEvent.keyDown(second, { key: "End" });
    expect(document.activeElement).toBe(third);

    fireEvent.keyDown(third, { key: "Home" });
    expect(document.activeElement).toBe(first);
  });

  it("renders overflow menu trigger for overflow='always' items and toggles aria-expanded", () => {
    render(
      <Toolbar overflowMode="menu" overflowButtonAriaLabel="More actions" aria-label="Doc">
        <Button>Save</Button>
        <ToolbarItem overflow="always">
          <Button>Settings</Button>
        </ToolbarItem>
      </Toolbar>,
    );

    const more = screen.getByRole("button", { name: "More actions" });
    expect(more).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(more);
    expect(more).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(more, { key: "Escape" });
    expect(more).toHaveAttribute("aria-expanded", "false");
  });
});
