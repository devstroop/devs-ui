import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Menu } from "./Menu.js";
import type { MenuItemData } from "./MenuItem.js";

describe("Menu", () => {
  it("supports 3-level nested submenus with keyboard ArrowRight/ArrowLeft navigation", () => {
    const onSelect = vi.fn();
    const items: MenuItemData[] = [
      {
        key: "file",
        label: "File",
        icon: "folder",
        items: [
          {
            key: "export",
            label: "Export",
            items: [
              { key: "csv", label: "CSV" },
              { key: "pdf", label: "PDF" },
            ],
          },
          { key: "sep", divider: true },
          { key: "quit", label: "Quit" },
        ],
      },
      { key: "help", label: "Help", href: "https://example.com", target: "_blank" },
    ];

    render(<Menu items={items} onSelectItem={onSelect} />);

    const fileBtn = screen.getByRole("menuitem", { name: /File/ });
    fileBtn.focus();
    fireEvent.keyDown(fileBtn, { key: "ArrowDown" });

    const exportBtn = screen.getByRole("menuitem", { name: /Export/ });
    expect(document.activeElement).toBe(exportBtn);
    expect(screen.getByRole("separator")).toBeInTheDocument();

    fireEvent.keyDown(exportBtn, { key: "ArrowRight" });
    const csvBtn = screen.getByRole("menuitem", { name: "CSV" });
    expect(document.activeElement).toBe(csvBtn);

    fireEvent.keyDown(csvBtn, { key: "ArrowDown" });
    const pdfBtn = screen.getByRole("menuitem", { name: "PDF" });
    expect(document.activeElement).toBe(pdfBtn);

    // ArrowLeft closes level-3 submenu and returns focus to Export
    fireEvent.keyDown(pdfBtn, { key: "ArrowLeft" });
    expect(screen.queryByRole("menuitem", { name: "PDF" })).toBeNull();
    expect(document.activeElement).toBe(exportBtn);

    // Re-open and select leaf
    fireEvent.keyDown(exportBtn, { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("menuitem", { name: "CSV" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "csv" }));
    expect(screen.queryByRole("menuitem", { name: "Export" })).toBeNull();
  });

  it("supports flyout mode, isContextMenu role, custom template, and type-ahead search", () => {
    const items: MenuItemData[] = [
      { key: "alpha", label: "Alpha" },
      { key: "beta", label: "Beta", template: <span data-testid="tpl-beta">Custom Beta</span> },
      { key: "gamma", label: "Gamma" },
    ];

    render(<Menu items={items} flyout isContextMenu aria-label="Flyout" />);

    const nav = screen.getByRole("menu", { name: "Flyout" });
    expect(nav.className).toContain("dx-menu--flyout");
    expect(screen.getByTestId("tpl-beta")).toBeInTheDocument();

    const alpha = screen.getByRole("menuitem", { name: "Alpha" });
    const gamma = screen.getByRole("menuitem", { name: "Gamma" });
    alpha.focus();
    fireEvent.keyDown(alpha, { key: "g" });
    expect(document.activeElement).toBe(gamma);
  });

  it("respects closeOnNavigate=false", () => {
    const items: MenuItemData[] = [
      {
        key: "tools",
        label: "Tools",
        items: [{ key: "lint", label: "Lint" }],
      },
    ];

    render(<Menu items={items} closeOnNavigate={false} />);
    fireEvent.click(screen.getByRole("menuitem", { name: "Tools" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Lint" }));
    expect(screen.getByRole("menuitem", { name: "Lint" })).toBeInTheDocument();
  });

  it("steps up one submenu level on Escape without collapsing the entire menu", () => {
    const items: MenuItemData[] = [
      {
        key: "file",
        label: "File",
        items: [
          {
            key: "export",
            label: "Export",
            items: [
              { key: "csv", label: "CSV" },
              { key: "pdf", label: "PDF" },
            ],
          },
        ],
      },
    ];

    render(<Menu items={items} />);

    const fileBtn = screen.getByRole("menuitem", { name: "File" });
    fileBtn.focus();
    fireEvent.keyDown(fileBtn, { key: "ArrowDown" });

    const exportBtn = screen.getByRole("menuitem", { name: "Export" });
    fireEvent.keyDown(exportBtn, { key: "ArrowRight" });

    const csvBtn = screen.getByRole("menuitem", { name: "CSV" });
    expect(document.activeElement).toBe(csvBtn);

    // First Escape closes only level-3 submenu and returns focus to Export
    fireEvent.keyDown(csvBtn, { key: "Escape" });
    expect(screen.queryByRole("menuitem", { name: "CSV" })).toBeNull();
    expect(screen.getByRole("menuitem", { name: "Export" })).toBeInTheDocument();
    expect(document.activeElement).toBe(exportBtn);

    // Second Escape closes level-2 submenu and returns focus to File
    fireEvent.keyDown(exportBtn, { key: "Escape" });
    expect(screen.queryByRole("menuitem", { name: "Export" })).toBeNull();
    expect(document.activeElement).toBe(fileBtn);
  });

  it("closes responsive mobile menu on Escape and outside click", () => {
    const items: MenuItemData[] = [{ key: "home", label: "Home" }];
    render(
      <div>
        <div data-testid="outside">Outside</div>
        <Menu items={items} responsive menuLabel="Nav" />
      </div>,
    );

    const toggle = screen.getByRole("button", { name: "Nav" });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    fireEvent.mouseDown(screen.getByTestId("outside"));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });
});
