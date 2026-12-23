import { describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PanelMenu } from "./PanelMenu.js";
import { PanelMenuItem } from "./PanelMenuItem.js";

describe("PanelMenu declarative children", () => {
  it("supports declarative <PanelMenuItem> children", () => {
    render(
      <PanelMenu ariaLabel="Nav">
        <PanelMenuItem itemKey="g" label="Group" icon="folder">
          <PanelMenuItem itemKey="c1" label="Child 1" />
        </PanelMenuItem>
        <PanelMenuItem itemKey="settings" label="Settings" />
      </PanelMenu>,
    );
    expect(screen.getByRole("button", { name: /Group/ })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Settings/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Group/ }));
    expect(screen.getByRole("button", { name: "Child 1" })).toBeInTheDocument();
  });

  it("falls back to React element key when itemKey is omitted", () => {
    render(
      <PanelMenu ariaLabel="Nav" activeKey="settings" defaultExpandedKeys={["group"]}>
        <PanelMenuItem key="group" label="Group">
          <PanelMenuItem key="child" label="Child" />
        </PanelMenuItem>
        <PanelMenuItem key="settings" label="Settings" />
      </PanelMenu>,
    );
    expect(screen.getByRole("button", { name: "Child" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Settings" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("typechecks declarative usage without expandedKeys/onToggle", () => {
    const el = <PanelMenuItem label="Masters" />;
    expect(el).toBeTruthy();
  });
});
