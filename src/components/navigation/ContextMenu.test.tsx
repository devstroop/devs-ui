import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  ContextMenu,
  ContextMenuProvider,
  useContextMenu,
  type ContextMenuItem,
} from "./ContextMenu.js";

describe("ContextMenu", () => {
  it("supports nested submenus, renderIcon shorthand, onSelect, and closeOnScroll=false", () => {
    const onSelect = vi.fn();
    const items: ContextMenuItem[] = [
      { key: "copy", label: "Copy", icon: "content_copy", shortcut: "⌘C" },
      {
        key: "share",
        label: "Share",
        icon: "share",
        items: [
          { key: "email", label: "Email" },
          { key: "link", label: "Copy Link" },
        ],
      },
    ];

    render(
      <ContextMenu items={items} onSelect={onSelect} closeOnScroll={false}>
        <div data-testid="target">Right-click me</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByTestId("target"), { clientX: 50, clientY: 60 });
    expect(screen.getByText("content_copy")).toBeInTheDocument();

    // Scroll should not close when closeOnScroll=false
    fireEvent.scroll(window);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    const shareBtn = screen.getByRole("menuitem", { name: /Share/ });
    const copyBtn = screen.getByRole("menuitem", { name: /Copy/ });
    // Type-ahead jumps from Copy to Share
    copyBtn.focus();
    fireEvent.keyDown(copyBtn, { key: "s" });
    expect(document.activeElement).toBe(shareBtn);

    fireEvent.keyDown(shareBtn, { key: "ArrowRight" });
    const emailBtn = screen.getByRole("menuitem", { name: "Email" });
    expect(document.activeElement).toBe(emailBtn);

    // First Escape closes only the nested submenu and returns focus to Share
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("menuitem", { name: "Email" })).toBeNull();
    expect(document.activeElement).toBe(shareBtn);

    // Re-open and select
    fireEvent.keyDown(shareBtn, { key: "ArrowRight" });
    fireEvent.click(screen.getByRole("menuitem", { name: "Email" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "email" }));
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("ignores scroll events originating inside the menu when closeOnScroll=true", () => {
    const items: ContextMenuItem[] = [
      { key: "open", label: "Open" },
      { key: "rename", label: "Rename" },
    ];

    render(
      <ContextMenu items={items} closeOnScroll>
        <div data-testid="scroll-target">Right-click</div>
      </ContextMenu>,
    );

    fireEvent.contextMenu(screen.getByTestId("scroll-target"), { clientX: 20, clientY: 20 });
    const menu = screen.getByRole("menu");
    fireEvent.scroll(menu);
    expect(screen.getByRole("menu")).toBeInTheDocument();

    fireEvent.scroll(window);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("supports imperative ContextMenuProvider + useContextMenu() with items and custom content", () => {
    const onSelect = vi.fn();

    function Demo() {
      const ctx = useContextMenu();
      return (
        <div>
          <button
            type="button"
            onClick={() =>
              ctx.open(
                { x: 100, y: 120 },
                [{ key: "delete", label: "Delete", danger: true }],
                { onSelect },
              )
            }
          >
            Open Items
          </button>
          <button
            type="button"
            onClick={() =>
              ctx.open(
                { x: 100, y: 120 },
                <div data-testid="custom-popup">Custom Panel</div>,
              )
            }
          >
            Open Custom
          </button>
          <button type="button" onClick={() => ctx.close()}>
            Close
          </button>
        </div>
      );
    }

    render(
      <ContextMenuProvider>
        <Demo />
      </ContextMenuProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Items" }));
    fireEvent.click(screen.getByRole("menuitem", { name: "Delete" }));
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "delete" }));

    fireEvent.click(screen.getByRole("button", { name: "Open Custom" }));
    expect(screen.getByTestId("custom-popup")).toHaveTextContent("Custom Panel");

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByTestId("custom-popup")).toBeNull();
  });

  it("fires previous onClose and preserves original focus on re-entrant ContextMenuProvider.open()", () => {
    const onCloseFirst = vi.fn();
    const onCloseSecond = vi.fn();

    function Demo() {
      const ctx = useContextMenu();
      return (
        <div>
          <button
            type="button"
            onClick={() =>
              ctx.open(
                { x: 10, y: 10 },
                [{ key: "a", label: "First Action" }],
                { onClose: onCloseFirst },
              )
            }
          >
            Trigger 1
          </button>
          <button
            type="button"
            onClick={() =>
              ctx.open(
                { x: 20, y: 20 },
                [{ key: "b", label: "Second Action" }],
                { onClose: onCloseSecond },
              )
            }
          >
            Trigger 2
          </button>
        </div>
      );
    }

    render(
      <ContextMenuProvider>
        <Demo />
      </ContextMenuProvider>,
    );

    const trigger1 = screen.getByRole("button", { name: "Trigger 1" });
    trigger1.focus();
    fireEvent.click(trigger1);
    expect(screen.getByRole("menuitem", { name: "First Action" })).toBeInTheDocument();

    // Open a second menu while the first is already open
    fireEvent.click(screen.getByRole("button", { name: "Trigger 2" }));
    expect(onCloseFirst).toHaveBeenCalledTimes(1);
    expect(onCloseSecond).not.toHaveBeenCalled();
    expect(screen.getByRole("menuitem", { name: "Second Action" })).toBeInTheDocument();

    // Escape closes second menu and restores focus to trigger1 (the original trigger)
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onCloseSecond).toHaveBeenCalledTimes(1);
    expect(document.activeElement).toBe(trigger1);
  });

  it("does not reset keyboard focus when parent re-renders with an inline items array", () => {
    function Wrapper({ count }: { count: number }) {
      return (
        <ContextMenu
          items={[
            { key: "first", label: `First ${count}` },
            { key: "second", label: "Second" },
          ]}
        >
          <div data-testid="ctx-target">Target</div>
        </ContextMenu>
      );
    }

    const { rerender } = render(<Wrapper count={1} />);
    fireEvent.contextMenu(screen.getByTestId("ctx-target"), { clientX: 30, clientY: 30 });

    const second = screen.getByRole("menuitem", { name: "Second" });
    second.focus();
    expect(document.activeElement).toBe(second);

    rerender(<Wrapper count={2} />);
    expect(document.activeElement).toBe(second);
  });
});
