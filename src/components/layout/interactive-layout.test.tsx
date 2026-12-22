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

  it("supports allowScroll swipe/wheel, animationDuration, and custom nav button props", () => {
    const onChange = vi.fn();
    const onWheel = vi.fn();
    const { container } = render(
      <Carousel
        items={[<span key="1">One</span>, <span key="2">Two</span>, <span key="3">Three</span>]}
        allowScroll
        animationDuration={250}
        prevText="Back"
        nextText="Forward"
        prevIcon="arrow_back"
        nextIcon="arrow_forward"
        buttonVariant="filled"
        onSelectedIndexChange={onChange}
        onWheel={onWheel}
      />,
    );

    const track = container.querySelector<HTMLElement>(".dx-carousel__track");
    expect(track?.style.transitionDuration).toBe("250ms");
    expect(screen.getByRole("button", { name: "Previous slide" })).toHaveTextContent("Back");
    expect(screen.getByRole("button", { name: "Next slide" })).toHaveTextContent("Forward");

    const region = screen.getByRole("region", { name: "Carousel" });
    fireEvent.touchStart(region, { touches: [{ clientX: 200, clientY: 10 }] });
    fireEvent.touchEnd(region, { changedTouches: [{ clientX: 120, clientY: 10 }] });
    expect(onChange).toHaveBeenLastCalledWith(1);
    expect(track?.style.transform).toContain("-100%");

    const wheelEv = new WheelEvent("wheel", { deltaX: 60, deltaY: 0, bubbles: true, cancelable: true });
    region.dispatchEvent(wheelEv);
    expect(wheelEv.defaultPrevented).toBe(true);
    expect(onChange).toHaveBeenLastCalledWith(2);
    expect(onWheel).toHaveBeenCalledTimes(1);
  });

  it("navigates with ArrowLeft/ArrowRight keys and applies buttonSeverity/buttonShade", () => {
    const onChange = vi.fn();
    render(
      <Carousel
        items={[<span key="1">A</span>, <span key="2">B</span>, <span key="3">C</span>]}
        buttonVariant="flat"
        buttonSeverity="secondary"
        buttonShade="lighter"
        onSelectedIndexChange={onChange}
      />,
    );

    const prevBtn = screen.getByRole("button", { name: "Previous slide" });
    expect(prevBtn.className).toContain("dx-tone--secondary");
    expect(prevBtn.className).toContain("dx-shade--lighter");

    const region = screen.getByRole("region", { name: "Carousel" });
    fireEvent.keyDown(region, { key: "ArrowRight" });
    expect(onChange).toHaveBeenLastCalledWith(1);

    fireEvent.keyDown(region, { key: "ArrowLeft" });
    expect(onChange).toHaveBeenLastCalledWith(0);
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

  it("supports Panel iconColor and collapseTitle/expandTitle tooltips", () => {
    const { container } = render(
      <Panel
        header="Alerts"
        icon="notifications"
        iconColor="var(--dx-brand)"
        collapsible
        collapseTitle="Hide alerts"
        expandTitle="Show alerts"
      >
        Content
      </Panel>,
    );
    const iconWrap = container.querySelector<HTMLElement>(".dx-panel__icon");
    expect(iconWrap?.style.color).toBe("var(--dx-brand)");
    const btn = screen.getByRole("button", { name: "Collapse panel" });
    expect(btn).toHaveAttribute("title", "Hide alerts");
    fireEvent.click(btn);
    expect(screen.getByRole("button", { name: "Expand panel" })).toHaveAttribute("title", "Show alerts");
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

  it("accepts px string min/max bounds per pane", () => {
    const onPaneResize = vi.fn();
    const { container } = render(
      <Splitter
        panes={[
          { content: <div>Left</div>, size: "50%", min: "200px", max: "300px" },
          { content: <div>Right</div>, size: "50%" },
        ]}
        onPaneResize={onPaneResize}
      />,
    );
    const root = container.querySelector<HTMLElement>(".dx-splitter")!;
    Object.defineProperty(root, "clientWidth", { configurable: true, value: 1000 });
    const sep = screen.getByRole("separator");
    fireEvent.keyDown(sep, { key: "Home" });
    expect(onPaneResize).toHaveBeenLastCalledWith([20, 80]);
    fireEvent.keyDown(sep, { key: "End" });
    expect(onPaneResize).toHaveBeenLastCalledWith([30, 70]);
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
