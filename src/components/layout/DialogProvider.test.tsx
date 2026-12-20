import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog.js";
import { DialogProvider, useDialog } from "./DialogProvider.js";

describe("Dialog accessibility & dismissible guard", () => {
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

  it("opens imperative confirm and custom dialogs and resolves their promises", async () => {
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

    // Custom dialog -> resolves payload
    fireEvent.click(screen.getByRole("button", { name: "Trigger Custom" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit Value" }));
    await waitFor(() => expect(screen.getByTestId("result")).toHaveTextContent("my-node"));
  });
});
