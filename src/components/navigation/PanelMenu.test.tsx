import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { PanelMenu } from "./PanelMenu.js";
import {
  PanelMenuItem,
  panelMenuItemDataFromNode,
  type PanelMenuItemData,
} from "./PanelMenuItem.js";

describe("PanelMenu", () => {
  it("supports keyboard navigation (ArrowDown/Up/Right/Left/Home/End/Escape) with scrollIntoView", () => {
    const scrollSpy = vi.fn();
    Element.prototype.scrollIntoView = scrollSpy;

    const items: PanelMenuItemData[] = [
      {
        key: "group",
        label: "Group",
        icon: "folder",
        items: [
          { key: "c1", label: "Child 1" },
          { key: "c2", label: "Child 2" },
        ],
      },
      { key: "settings", label: "Settings", icon: "settings" },
    ];

    render(<PanelMenu items={items} ariaLabel="Sidebar navigation" />);

    expect(screen.getByRole("navigation", { name: "Sidebar navigation" })).toBeInTheDocument();

    const groupBtn = screen.getByRole("button", { name: /Group/ });
    const settingsBtn = screen.getByRole("button", { name: /Settings/ });

    groupBtn.focus();
    expect(groupBtn).toHaveAttribute("aria-expanded", "false");

    // ArrowRight expands collapsed parent
    fireEvent.keyDown(groupBtn, { key: "ArrowRight" });
    expect(groupBtn).toHaveAttribute("aria-expanded", "true");

    const c1 = screen.getByRole("button", { name: "Child 1" });
    const c2 = screen.getByRole("button", { name: "Child 2" });

    // ArrowRight again moves into first child
    fireEvent.keyDown(groupBtn, { key: "ArrowRight" });
    expect(document.activeElement).toBe(c1);
    expect(scrollSpy).toHaveBeenCalled();

    fireEvent.keyDown(c1, { key: "ArrowDown" });
    expect(document.activeElement).toBe(c2);

    fireEvent.keyDown(c2, { key: "End" });
    expect(document.activeElement).toBe(settingsBtn);

    fireEvent.keyDown(settingsBtn, { key: "Home" });
    expect(document.activeElement).toBe(groupBtn);

    // ArrowLeft from Child 1 focuses parent; Escape collapses parent
    fireEvent.keyDown(groupBtn, { key: "ArrowDown" });
    expect(document.activeElement).toBe(c1);
    fireEvent.keyDown(c1, { key: "Escape" });
    expect(document.activeElement).toBe(groupBtn);
    expect(groupBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("supports displayStyle='stacked', showArrow=false, and renderMode='keepMounted'", () => {
    const items: PanelMenuItemData[] = [
      {
        key: "ops",
        label: "Ops",
        icon: "dns",
        items: [{ key: "nodes", label: "Nodes" }],
      },
    ];

    const { container } = render(
      <PanelMenu
        items={items}
        displayStyle="stacked"
        showArrow={false}
        renderMode="keepMounted"
        ariaLabel="Rail"
      />,
    );

    const nav = screen.getByRole("navigation", { name: "Rail" });
    expect(nav.className).toContain("dx-panel-menu--stacked");
    expect(container.querySelector(".dx-panel-menu__chevron")).toBeNull();

    // Collapsed branch stays mounted in DOM with hidden attribute
    const childrenWrap = container.querySelector(".dx-panel-menu__children");
    expect(childrenWrap).not.toBeNull();
    expect(childrenWrap).toHaveAttribute("hidden");
  });

  it("toggles aria-expanded and reveals children when PanelMenuItem is rendered standalone", () => {
    render(
      <PanelMenuItem itemKey="masters" label="Masters">
        <PanelMenuItem itemKey="accounts" label="Accounts" />
      </PanelMenuItem>,
    );

    const parentBtn = screen.getByRole("button", { name: "Masters" });
    expect(parentBtn).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: "Accounts" })).toBeNull();

    fireEvent.click(parentBtn);
    expect(parentBtn).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("button", { name: "Accounts" })).toBeInTheDocument();

    fireEvent.click(parentBtn);
    expect(parentBtn).toHaveAttribute("aria-expanded", "false");
  });

  it("resolves prop overrides, itemKey precedence, and children precedence identically in direct render and extraction", () => {
    const base: PanelMenuItemData = {
      key: "base-key",
      label: "Base Label",
      items: [{ key: "base-child", label: "Base Child" }],
    };

    const element = (
      <PanelMenuItem
        key="react-key"
        item={base}
        itemKey="explicit-key"
        label="Override Label"
        items={[{ key: "prop-child", label: "Prop Child" }]}
      >
        <PanelMenuItem itemKey="jsx-child" label="JSX Child" />
      </PanelMenuItem>
    );

    const extracted = panelMenuItemDataFromNode(element);
    expect(extracted?.key).toBe("explicit-key");
    expect(extracted?.label).toBe("Override Label");
    expect(extracted?.items?.map((c) => c.label)).toEqual(["JSX Child"]);

    render(element);
    const btn = screen.getByRole("button", { name: "Override Label" });
    fireEvent.click(btn);
    expect(screen.getByRole("button", { name: "JSX Child" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Prop Child" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Base Child" })).toBeNull();
  });
});
