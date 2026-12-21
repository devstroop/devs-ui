import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { Tabs, type TabOption } from "./Tabs.js";

function CounterPanel({ name }: { name: string }) {
  const [count, setCount] = useState(0);
  return (
    <div>
      <span>{`${name}:${count}`}</span>
      <button type="button" onClick={() => setCount((c) => c + 1)}>
        {`inc-${name}`}
      </button>
    </div>
  );
}

describe("Tabs", () => {
  it("renders integrated panels in lazy and keepMounted renderMode", () => {
    const tabs: TabOption[] = [
      { id: "a", label: "Tab A", content: <CounterPanel name="A" /> },
      { id: "b", label: "Tab B", content: <CounterPanel name="B" /> },
    ];

    function Harness({ mode }: { mode: "lazy" | "keepMounted" }) {
      const [active, setActive] = useState("a");
      return (
        <Tabs tabs={tabs} activeId={active} onChange={setActive} renderMode={mode} />
      );
    }

    const { rerender } = render(<Harness mode="lazy" />);
    expect(screen.getByText("A:0")).toBeInTheDocument();
    expect(screen.queryByText("B:0")).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "inc-A" }));
    expect(screen.getByText("A:1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    expect(screen.queryByText("A:1")).toBeNull();
    expect(screen.getByText("B:0")).toBeInTheDocument();

    // Switching back remounts in lazy mode (counter resets to 0)
    fireEvent.click(screen.getByRole("tab", { name: "Tab A" }));
    expect(screen.getByText("A:0")).toBeInTheDocument();

    rerender(<Harness mode="keepMounted" />);
    expect(screen.getByText("A:0")).toBeInTheDocument();
    expect(screen.getByText("B:0")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "inc-A" }));
    fireEvent.click(screen.getByRole("tab", { name: "Tab B" }));
    const panels = screen.getAllByRole("tabpanel", { hidden: true });
    expect(panels[0]).toHaveAttribute("hidden");
    expect(panels[1]).not.toHaveAttribute("hidden");

    fireEvent.click(screen.getByRole("tab", { name: "Tab A" }));
    expect(screen.getByText("A:1")).toBeInTheDocument();
  });

  it("renders icon, badge, custom template, and hides visible=false tabs", () => {
    const tabs: TabOption[] = [
      { id: "one", label: "Home", icon: "home", badge: <span>3</span> },
      { id: "two", label: "Custom", template: <strong data-testid="custom-tpl">Custom Header</strong> },
      { id: "three", label: "Hidden", visible: false },
    ];

    render(<Tabs tabs={tabs} activeId="one" onChange={() => {}} />);

    expect(screen.getByText("home")).toBeInTheDocument();
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByTestId("custom-tpl")).toHaveTextContent("Custom Header");
    expect(screen.queryByRole("tab", { name: "Hidden" })).toBeNull();
  });

  it("supports top-right and bottom-right tabPosition alignments", () => {
    const tabs: TabOption[] = [
      { id: "a", label: "A", content: <div>Panel A</div> },
      { id: "b", label: "B", content: <div>Panel B</div> },
    ];

    const { container, rerender } = render(
      <Tabs tabs={tabs} activeId="a" onChange={() => {}} tabPosition="top-right" />,
    );
    expect(container.querySelector(".ui-tabs-container--top-right")).not.toBeNull();
    expect(container.querySelector(".ui-tabs__header--end")).not.toBeNull();

    rerender(
      <Tabs tabs={tabs} activeId="a" onChange={() => {}} tabPosition="bottom-right" />,
    );
    expect(container.querySelector(".ui-tabs-container--bottom-right")).not.toBeNull();
    expect(container.querySelector(".ui-tabs__header--end")).not.toBeNull();
  });

  it("supports Delete key on focused closable tabs and custom closeTitle/closeAriaLabel", () => {
    const onClose = vi.fn();
    const tabs: TabOption[] = [
      { id: "a", label: "Alpha", closable: true, closeTitle: "Dismiss Alpha" },
      { id: "b", label: "Beta", closable: false },
    ];

    render(
      <Tabs
        tabs={tabs}
        activeId="a"
        onChange={() => {}}
        onCloseTab={onClose}
        closeAriaLabel={(t) => `Remove ${t.label}`}
      />,
    );

    const closeBtn = screen.getByRole("button", { name: "Remove Alpha" });
    expect(closeBtn).toHaveAttribute("title", "Dismiss Alpha");

    const alphaTab = screen.getByRole("tab", { name: "Alpha" });
    alphaTab.focus();
    fireEvent.keyDown(alphaTab, { key: "Delete" });
    expect(onClose).toHaveBeenCalledWith("a");

    const betaTab = screen.getByRole("tab", { name: "Beta" });
    betaTab.focus();
    fireEvent.keyDown(betaTab, { key: "Delete" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports async canChange guard", async () => {
    const onChange = vi.fn();
    const canChange = vi.fn(async (nextId: string) => nextId === "allowed");

    const tabs: TabOption[] = [
      { id: "start", label: "Start" },
      { id: "blocked", label: "Blocked" },
      { id: "allowed", label: "Allowed" },
    ];

    render(
      <Tabs tabs={tabs} activeId="start" onChange={onChange} canChange={canChange} />,
    );

    fireEvent.click(screen.getByRole("tab", { name: "Blocked" }));
    await waitFor(() => expect(canChange).toHaveBeenCalledWith("blocked", "start"));
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("tab", { name: "Allowed" }));
    await waitFor(() => expect(onChange).toHaveBeenCalledWith("allowed"));
  });

  it("supports overflow='scroll' with prev/next scroll controls", () => {
    const tabs: TabOption[] = [
      { id: "1", label: "One" },
      { id: "2", label: "Two" },
      { id: "3", label: "Three" },
    ];

    render(
      <Tabs
        tabs={tabs}
        activeId="1"
        onChange={() => {}}
        overflow="scroll"
        scrollPrevAriaLabel="Prev tabs"
        scrollNextAriaLabel="Next tabs"
      />,
    );

    expect(screen.getByRole("button", { name: "Prev tabs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next tabs" })).toBeInTheDocument();
  });

  it("supports overflow='collapse' with More tabs dropdown keeping active tab visible", () => {
    const tabs: TabOption[] = [
      { id: "1", label: "One" },
      { id: "2", label: "Two" },
      { id: "3", label: "Three" },
      { id: "4", label: "Four" },
    ];

    function CollapseHarness() {
      const [active, setActive] = useState("4");
      return (
        <Tabs
          tabs={tabs}
          activeId={active}
          onChange={setActive}
          overflow="collapse"
          maxVisibleTabs={2}
        />
      );
    }

    render(<CollapseHarness />);

    // Active tab "Four" must be visible in the tablist even though it's index 3
    expect(screen.getByRole("tab", { name: "Four" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "One" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Three" })).toBeNull();

    const moreBtn = screen.getByRole("button", { name: "More tabs" });
    fireEvent.click(moreBtn);
    expect(moreBtn).toHaveAttribute("aria-expanded", "true");

    const threeItem = screen.getByRole("menuitem", { name: "Three" });
    fireEvent.click(threeItem);
    expect(screen.getByRole("tab", { name: "Three" })).toBeInTheDocument();
    expect(moreBtn).toHaveAttribute("aria-expanded", "false");
  });
});
