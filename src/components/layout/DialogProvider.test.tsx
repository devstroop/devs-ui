import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { AlertDialog, Dialog } from "./Dialog.js";
import { DialogProvider, useDialog } from "./DialogProvider.js";
import { Drawer } from "./Drawer.js";

describe("Dialog accessibility, dismiss guards, drag & resize", () => {
  it("ignores Escape and backdrop clicks when dismissible is false", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Locked" dismissible={false}>
        <button type="button">Action</button>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.keyDown(window, { key: "Escape" });
    fireEvent.mouseDown(dialog.parentElement!);
    expect(onClose).not.toHaveBeenCalled();
  });

  it("supports granular closeOnOverlayClick, closeOnEsc, showClose, and showTitle", () => {
    const onClose = vi.fn();
    render(
      <Dialog
        open
        onClose={onClose}
        title="Granular"
        showTitle={false}
        showClose={false}
        closeOnOverlayClick={false}
        closeOnEsc
        ariaLabel="Custom label"
      >
        <p>Body</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog", { name: "Custom label" });
    expect(screen.queryByRole("button", { name: "Close dialog" })).not.toBeInTheDocument();

    // Backdrop click is blocked
    fireEvent.mouseDown(dialog.parentElement!);
    expect(onClose).not.toHaveBeenCalled();

    // Escape still closes
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("respects async canClose guard before closing", async () => {
    const onClose = vi.fn();
    let allow = false;
    render(
      <Dialog open onClose={onClose} title="Guarded" canClose={async () => allow}>
        <p>Form</p>
      </Dialog>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Close dialog" }));
    await waitFor(() => expect(onClose).not.toHaveBeenCalled());

    allow = true;
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("supports dragging by header and resizing via corner handle", () => {
    const onDrag = vi.fn();
    const onResize = vi.fn();
    render(
      <Dialog open onClose={() => {}} title="Window" draggable resizable width={400} height={260} onDrag={onDrag} onResize={onResize}>
        <p>Content</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    const header = dialog.querySelector(".ui-dialog-head")!;
    fireEvent.pointerDown(header, { button: 0, clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(header, { clientX: 140, clientY: 125, pointerId: 1 });
    fireEvent.pointerUp(header, { pointerId: 1 });
    expect(onDrag).toHaveBeenLastCalledWith({ x: 40, y: 25 });
    expect(dialog.style.transform).toMatch(/^translate3d\(40px,\s*25px,\s*0(px)?\)$/);

    const handle = screen.getByRole("separator", { name: "Resize dialog" });
    fireEvent.pointerDown(handle, { button: 0, clientX: 500, clientY: 360, pointerId: 2 });
    fireEvent.pointerMove(handle, { clientX: 560, clientY: 410, pointerId: 2 });
    fireEvent.pointerUp(handle, { pointerId: 2 });
    expect(onResize).toHaveBeenLastCalledWith({ width: 460, height: 310 });
  });

  it("traps Tab focus inside the open Dialog", () => {
    render(
      <Dialog open onClose={() => {}} title="Focus Trap">
        <button type="button">First</button>
        <button type="button">Last</button>
      </Dialog>,
    );
    const closeBtn = screen.getByRole("button", { name: "Close dialog" });
    const lastBtn = screen.getByRole("button", { name: "Last" });

    lastBtn.focus();
    fireEvent.keyDown(window, { key: "Tab" });
    expect(document.activeElement).toBe(closeBtn);

    fireEvent.keyDown(window, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(lastBtn);
  });

  it("renders AlertDialog with alertdialog role and invokes onClose on OK", () => {
    const onClose = vi.fn();
    render(
      <AlertDialog open onClose={onClose} title="Notice" description="Saved." okLabel="Understood" />,
    );
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Understood" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("Drawer resizable & non-modal behavior", () => {
  it("supports showMask={false}, closeOnOverlayClick={false}, and keyboard/pointer resizing", () => {
    const onClose = vi.fn();
    const onResize = vi.fn();
    render(
      <Drawer
        open
        onClose={onClose}
        title="Inspector"
        side="right"
        width={360}
        minWidth={240}
        showMask={false}
        resizable
        onResize={onResize}
      >
        <p>Details</p>
      </Drawer>,
    );
    const drawer = screen.getByRole("dialog", { name: "Inspector" });
    expect(drawer).not.toHaveAttribute("aria-modal");

    // Backdrop click does not close when showMask is false
    fireEvent.mouseDown(drawer.parentElement!);
    expect(onClose).not.toHaveBeenCalled();

    // Keyboard resize grows right-side drawer on ArrowLeft
    const bar = screen.getByRole("separator", { name: "Resize drawer" });
    fireEvent.keyDown(bar, { key: "ArrowLeft" });
    expect(onResize).toHaveBeenLastCalledWith(expect.objectContaining({ width: 376 }));

    // Pointer resize respects minWidth clamp
    fireEvent.pointerDown(bar, { button: 0, clientX: 500, pointerId: 1 });
    fireEvent.pointerMove(bar, { clientX: 800, pointerId: 1 });
    fireEvent.pointerUp(bar, { pointerId: 1 });
    expect(onResize).toHaveBeenLastCalledWith(expect.objectContaining({ width: 240 }));
  });
});

describe("DialogProvider & useDialog", () => {
  it("throws when useDialog is called outside DialogProvider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    function Bad() {
      useDialog();
      return null;
    }
    expect(() => render(<Bad />)).toThrow("useDialog must be used within a <DialogProvider>");
    spy.mockRestore();
  });

  it("opens imperative confirm, alert, custom, and side dialogs and resolves their promises", async () => {
    function Demo() {
      const dialog = useDialog();
      const [result, setResult] = useState("idle");

      return (
        <div>
          <span data-testid="result">{result}</span>
          <button
            type="button"
            onClick={async () => {
              const ok = await dialog.confirm({
                title: "Delete cluster?",
                description: "This cannot be undone.",
                confirmLabel: "Delete",
              });
              setResult(ok ? "confirmed" : "cancelled");
            }}
          >
            Trigger Confirm
          </button>
          <button
            type="button"
            onClick={async () => {
              await dialog.alert({
                title: "Heads up",
                description: "Maintenance at midnight.",
                okLabel: "OK",
              });
              setResult("alerted");
            }}
          >
            Trigger Alert
          </button>
          <button
            type="button"
            onClick={async () => {
              const val = await dialog.open<string>({
                title: "Enter Name",
                content: ({ close }) => (
                  <button type="button" onClick={() => close("my-node")}>
                    Submit Value
                  </button>
                ),
              });
              setResult(val ?? "dismissed");
            }}
          >
            Trigger Custom
          </button>
          <button
            type="button"
            onClick={async () => {
              const val = await dialog.openSide<string>({
                title: "Side Panel",
                side: "right",
                resizable: true,
                content: ({ close }) => (
                  <button type="button" onClick={() => close("saved-side")}>
                    Save Side
                  </button>
                ),
              });
              setResult(val ?? "side-dismissed");
            }}
          >
            Trigger Side
          </button>
        </div>
      );
    }

    render(
      <DialogProvider>
        <Demo />
      </DialogProvider>,
    );

    // Confirm -> true
    fireEvent.click(screen.getByRole("button", { name: "Trigger Confirm" }));
    expect(screen.getByText("Delete cluster?")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("confirmed"));

    // Confirm -> false via Cancel
    fireEvent.click(screen.getByRole("button", { name: "Trigger Confirm" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("cancelled"));

    // Alert -> resolves void
    fireEvent.click(screen.getByRole("button", { name: "Trigger Alert" }));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "OK" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("alerted"));

    // Custom dialog -> resolves payload
    fireEvent.click(screen.getByRole("button", { name: "Trigger Custom" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Value" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("my-node"));

    // Side dialog -> resolves payload
    fireEvent.click(screen.getByRole("button", { name: "Trigger Side" }));
    expect(screen.getByText("Side Panel")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Save Side" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("saved-side"));
  });

  it("deactivates open side dialog while a modal is stacked above it", async () => {
    function StackedDemo() {
      const dialog = useDialog();
      return (
        <div>
          <button
            type="button"
            onClick={() => {
              void dialog.openSide({
                title: "Background Side",
                content: <p>Side body</p>,
              });
            }}
          >
            Open Side
          </button>
          <button
            type="button"
            onClick={() => {
              void dialog.open({
                title: "Top Modal",
                content: <p>Modal body</p>,
              });
            }}
          >
            Open Modal
          </button>
        </div>
      );
    }

    render(
      <DialogProvider>
        <StackedDemo />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Side" }));
    fireEvent.click(screen.getByRole("button", { name: "Open Modal" }));

    expect(screen.getByText("Background Side")).toBeInTheDocument();
    expect(screen.getByText("Top Modal")).toBeInTheDocument();

    // First Escape closes only the top modal, keeping the side dialog open
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByText("Top Modal")).not.toBeInTheDocument());
    expect(screen.getByText("Background Side")).toBeInTheDocument();

    // Second Escape now closes the side dialog
    fireEvent.keyDown(window, { key: "Escape" });
    await waitFor(() => expect(screen.queryByText("Background Side")).not.toBeInTheDocument());
  });

  it("updates open modal and side dialog options dynamically via update()", async () => {
    function DynamicDemo() {
      const dialog = useDialog();
      return (
        <div>
          <button
            type="button"
            onClick={() => {
              void dialog.open({
                title: "Initial Modal",
                width: 420,
                content: ({ update, close }) => (
                  <div>
                    <button
                      type="button"
                      onClick={() => update({ title: "Updated Modal", width: 620 })}
                    >
                      Expand Modal
                    </button>
                    <button type="button" onClick={() => close()}>
                      Close Modal
                    </button>
                  </div>
                ),
              });
            }}
          >
            Open Dynamic Modal
          </button>
          <button
            type="button"
            onClick={() => {
              void dialog.openSide({
                title: "Initial Side",
                content: ({ update }) => (
                  <button type="button" onClick={() => update({ title: "Updated Side" })}>
                    Rename Side
                  </button>
                ),
              });
            }}
          >
            Open Dynamic Side
          </button>
        </div>
      );
    }

    render(
      <DialogProvider>
        <DynamicDemo />
      </DialogProvider>,
    );

    fireEvent.click(screen.getByRole("button", { name: "Open Dynamic Modal" }));
    expect(screen.getByText("Initial Modal")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Expand Modal" }));
    expect(screen.getByText("Updated Modal")).toBeInTheDocument();
    expect(screen.getByRole("dialog").style.width).toBe("620px");
    fireEvent.click(screen.getByRole("button", { name: "Close Modal" }));

    fireEvent.click(screen.getByRole("button", { name: "Open Dynamic Side" }));
    expect(screen.getByText("Initial Side")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Rename Side" }));
    expect(screen.getByText("Updated Side")).toBeInTheDocument();
  });
});
