import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { Fab } from "./Fab.js";
import { FabMenu } from "./FabMenu.js";

describe("Fab", () => {
  it("composes Button axes, floating mode, md/lg sizing, busy state, and visible prop", () => {
    const { container, rerender } = render(
      <Fab icon="add" severity="success" variant="flat" floating aria-label="Add" />,
    );

    const btn = screen.getByRole("button", { name: "Add" });
    expect(btn.className).toContain("dx-fab");
    expect(btn.className).toContain("dx-fab--floating");
    expect(btn.className).toContain("dx-tone--success");
    expect(btn.className).toContain("dx-variant--flat");
    expect(btn.className).toContain("dx-btn--lg");


    rerender(<Fab icon="add" size="md" aria-label="Medium FAB" />);
    const mdBtn = screen.getByRole("button", { name: "Medium FAB" });
    expect(mdBtn.className).toContain("dx-fab");
    expect(mdBtn.className).not.toContain("dx-btn--lg");

    rerender(<Fab icon="save" label="Save" isBusy busyText="Saving..." />);
    const busyBtn = screen.getByRole("button", { name: "Saving..." });
    expect(busyBtn).toBeDisabled();
    expect(busyBtn).toHaveAttribute("aria-busy", "true");
    expect(busyBtn.className).toContain("dx-fab--extended");

    rerender(<Fab icon="add" visible={false} aria-label="Hidden" />);
    expect(container.querySelector("button")).toBeNull();
  });
});

describe("FabMenu", () => {
  it("opens, renders menuitem roles, navigates with ArrowDown, handles clicks, and closes on Escape", () => {
    const onFolder = vi.fn();
    render(
      <FabMenu
        direction="top"
        ariaLabel="Create"
        items={[
          { key: "folder", label: "Folder", icon: "folder", onClick: onFolder },
          { key: "chat", label: "Message", icon: "chat" },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Create" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeTruthy();

    const folderItem = screen.getByRole("menuitem", { name: "Folder" });
    const chatItem = screen.getByRole("menuitem", { name: "Message" });
    folderItem.focus();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "ArrowDown" });
    expect(document.activeElement).toBe(chatItem);

    fireEvent.click(folderItem);
    expect(onFolder).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    // Re-open and close with Escape
    fireEvent.click(trigger);
    const menu = screen.getByRole("menu");
    fireEvent.keyDown(menu, { key: "Escape" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("focuses the first menuitem when opened via keyboard Enter/Space (detail === 0)", async () => {
    render(
      <FabMenu
        direction="top"
        ariaLabel="Keyboard Create"
        items={[
          { key: "folder", label: "Folder", icon: "folder" },
          { key: "chat", label: "Message", icon: "chat" },
        ]}
      />,
    );

    const trigger = screen.getByRole("button", { name: "Keyboard Create" });
    fireEvent.click(trigger, { detail: 0 });
    await new Promise((r) => requestAnimationFrame(() => r(undefined)));
    expect(document.activeElement).toBe(
      screen.getByRole("menuitem", { name: "Folder" }),
    );
  });

  it("supports controlled open state and RTL start/end directions", () => {
    const onOpenChange = vi.fn();
    const { container } = render(
      <FabMenu
        open
        onOpenChange={onOpenChange}
        direction="start"
        ariaLabel="RTL Actions"
        items={[{ key: "a", icon: "edit", ariaLabel: "Edit" }]}
      />,
    );

    expect(container.querySelector(".dx-fab-menu--start")).toBeTruthy();
    expect(screen.getByRole("menuitem", { name: "Edit" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "RTL Actions" }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
