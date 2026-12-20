import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Carousel } from "./Carousel.js";
import { ConfirmDialog, Dialog } from "./Dialog.js";
import { Drawer } from "./Drawer.js";
import { DropZone, DropZoneContainer, DropZoneItem } from "./DropZone.js";
import { Expander } from "./Expander.js";
import { Panel } from "./Panel.js";
import { Splitter } from "./Splitter.js";

describe("Dialog & ConfirmDialog", () => {
  it("opens, closes on Escape, and closes on backdrop click", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Edit Item" subtitle="Sub">
        Dialog body
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(screen.getByText("Dialog body")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);

    const backdrop = dialog.parentElement;
    expect(backdrop).not.toBeNull();
    fireEvent.mouseDown(backdrop!);
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("fires onConfirm and onClose in ConfirmDialog", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(
      <ConfirmDialog
        open
        onClose={onClose}
        onConfirm={onConfirm}
        title="Delete?"
        description="Permanent action"
        confirmLabel="Yes, delete"
        cancelLabel="Keep"
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Yes, delete" }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "Keep" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Drawer", () => {
  it("renders open drawer and closes on close button & Escape", () => {
    const onClose = vi.fn();
    render(
      <Drawer open onClose={onClose} title="Filters" side="left" footer={<span>Done</span>}>
        Drawer body
      </Drawer>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close drawer" }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe("Carousel", () => {
  it("navigates slides via prev/next buttons and dots", () => {
    const onChange = vi.fn();
    render(
      <Carousel
        items={[<span key="1">Slide One</span>, <span key="2">Slide Two</span>, <span key="3">Slide Three</span>]}
        onSelectedIndexChange={onChange}
      />,
    );
    expect(screen.getByText("Slide One")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next slide" }));
    expect(screen.getByText("Slide Two")).toBeInTheDocument();
    expect(onChange).toHaveBeenLastCalledWith(1);

    fireEvent.click(screen.getByRole("button", { name: "Previous slide" }));
    expect(screen.getByText("Slide One")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Go to slide 3" }));
    expect(screen.getByText("Slide Three")).toBeInTheDocument();
  });
});

describe("Panel & Expander", () => {
  it("toggles Panel collapsed state and renders summary", () => {
    const onCollapsedChange = vi.fn();
    render(
      <Panel header="Settings" collapsible summary="Collapsed summary" footer="Panel Footer" onCollapsedChange={onCollapsedChange}>
        Panel Body
      </Panel>,
    );
    expect(screen.getByText("Panel Body")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Collapse panel" }));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);
    expect(screen.getByText("Collapsed summary")).toBeInTheDocument();
    expect(screen.queryByText("Panel Body")).not.toBeInTheDocument();
  });

  it("toggles Expander open and closed", () => {
    render(<Expander header="Details">Hidden info</Expander>);
    expect(screen.queryByText("Hidden info")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Details/i }));
    expect(screen.getByText("Hidden info")).toBeInTheDocument();
  });
});

describe("Splitter", () => {
  it("resizes via keyboard arrows and collapses panes", () => {
    const onResize = vi.fn();
    const onPaneCollapse = vi.fn();
    render(
      <Splitter
        first={<div>Left Pane</div>}
        second={<div>Right Pane</div>}
        collapsible
        onResize={onResize}
        onPaneCollapse={onPaneCollapse}
      />,
    );
    const sep = screen.getByRole("separator");
    fireEvent.keyDown(sep, { key: "ArrowRight" });
    expect(onResize).toHaveBeenCalled();

    fireEvent.click(screen.getByRole("button", { name: "Collapse previous pane" }));
    expect(onPaneCollapse).toHaveBeenCalledWith(0, true);
  });
});

describe("DropZone", () => {
  it("renders items in zones and handles drop between zones", () => {
    interface Task {
      id: string;
      title: string;
      status: string;
    }
    const items: Task[] = [{ id: "1", title: "Ship UI", status: "todo" }];
    const onDrop = vi.fn();

    const { unmount } = render(
      <DropZoneContainer<Task, string>
        data={items}
        itemSelector={(item, zone) => item.status === zone.value}
        getItemKey={(item) => item.id}
        renderItem={(item) => <span>{item.title}</span>}
        onDrop={onDrop}
      >
        <DropZone value="todo" />
        <DropZone value="done" emptyContent="Nothing done" />
      </DropZoneContainer>,
    );

    expect(screen.getByText("Ship UI")).toBeInTheDocument();
    expect(screen.getByText("Nothing done")).toBeInTheDocument();

    const itemEl = screen.getByRole("listitem");
    const [, doneZone] = screen.getAllByRole("list");
    const dataTransfer = {
      effectAllowed: "",
      dropEffect: "",
      setData: vi.fn(),
      files: [],
      types: [],
    };
    fireEvent.dragStart(itemEl, { dataTransfer });
    fireEvent.dragOver(doneZone, { dataTransfer });
    fireEvent.drop(doneZone, { dataTransfer });
    expect(onDrop).toHaveBeenCalledTimes(1);
    expect(onDrop).toHaveBeenCalledWith(
      expect.objectContaining({
        item: items[0],
        fromZone: { value: "todo" },
        toZone: { value: "done" },
      }),
    );

    unmount();

    // Standalone DropZoneItem smoke check
    render(
      <DropZoneItem item={items[0]} zone={{ value: "todo" }}>
        Draggable
      </DropZoneItem>,
    );
    expect(screen.getByText("Draggable")).toBeInTheDocument();
  });
});
