import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AppShell } from "./AppShell.js";
import { Body } from "./Body.js";
import { Card } from "./Card.js";
import { CardGroup } from "./CardGroup.js";
import { Column } from "./Column.js";
import { Divider } from "./Divider.js";
import { Footer } from "./Footer.js";
import { Header } from "./Header.js";
import { Layout } from "./Layout.js";
import { Row } from "./Row.js";
import { Sidebar } from "./Sidebar.js";
import { SidebarShell } from "./SidebarShell.js";
import { SidebarToggle } from "./SidebarToggle.js";
import { Stack } from "./Stack.js";
import { TileLayout } from "./TileLayout.js";
import { TraceFooter } from "./TraceFooter.js";

describe("Structural layout primitives", () => {
  it("renders Layout, Header, Body, Footer, Sidebar, and SidebarToggle", () => {
    const onExpandedChange = vi.fn();
    const onToggle = vi.fn();
    const { container } = render(
      <Layout>
        <Header>
          <SidebarToggle expanded controls="app-sidebar" onClick={onToggle} />
          Top Bar
        </Header>
        <Sidebar
          id="app-sidebar"
          expanded
          header="Nav"
          footer="v1"
          position="start"
          fullHeight
          onExpandedChange={onExpandedChange}
        >
          Menu
        </Sidebar>
        <Body footer={<span>Body Footer</span>}>Main Content</Body>
        <Footer>Site Footer</Footer>
      </Layout>,
    );
    expect(screen.getByText("Top Bar")).toBeInTheDocument();
    expect(screen.getByText("Nav")).toBeInTheDocument();
    expect(screen.getByText("Main Content")).toBeInTheDocument();
    expect(screen.getByText("Body Footer")).toBeInTheDocument();
    expect(screen.getByText("Site Footer")).toBeInTheDocument();
    expect(container.querySelector(".dx-layout-sidebar--fullheight")).toBeInTheDocument();

    const toggleBtn = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(toggleBtn).toHaveAttribute("aria-expanded", "true");
    expect(toggleBtn).toHaveAttribute("aria-controls", "app-sidebar");
    fireEvent.click(toggleBtn);
    expect(onToggle).toHaveBeenCalledTimes(1);
  });

  it("supports SidebarToggle custom icon, ariaLabel, size, and visible={false}", () => {
    const { container, rerender } = render(
      <SidebarToggle icon="dock_to_left" ariaLabel="Toggle navigation" size="sm" />,
    );
    const btn = screen.getByRole("button", { name: "Toggle navigation" });
    expect(btn).toHaveClass("dx-sidebar-toggle", "dx-sidebar-toggle--sm");
    expect(container.textContent).toContain("dock_to_left");

    rerender(<SidebarToggle visible={false} />);
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("supports Sidebar position aliases (left and right)", () => {
    const { container } = render(
      <Layout>
        <Sidebar position="left" responsive={false}>
          Left Nav
        </Sidebar>
        <Body>Main</Body>
        <Sidebar position="right" responsive={false}>
          Right Rail
        </Sidebar>
      </Layout>,
    );
    expect(
      container.querySelector(".dx-layout-sidebar--start.dx-layout-sidebar--left"),
    ).toBeInTheDocument();
    expect(
      container.querySelector(".dx-layout-sidebar--end.dx-layout-sidebar--right"),
    ).toBeInTheDocument();
  });

  it("supports Sidebar overlay mode with backdrop click and Escape dismiss", () => {
    const onExpandedChange = vi.fn();
    const { container, rerender } = render(
      <Layout>
        <Sidebar
          mode="overlay"
          expanded
          responsive={false}
          onExpandedChange={onExpandedChange}
        >
          Overlay Nav
        </Sidebar>
        <Body>Main</Body>
      </Layout>,
    );
    expect(container.querySelector(".dx-layout-sidebar--overlay")).toBeInTheDocument();
    const backdrop = container.querySelector(".dx-layout-sidebar-backdrop");
    expect(backdrop).toBeInTheDocument();

    fireEvent.click(backdrop!);
    expect(onExpandedChange).toHaveBeenCalledWith(false);

    onExpandedChange.mockClear();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(onExpandedChange).toHaveBeenCalledWith(false);

    // No backdrop when showBackdrop={false}
    rerender(
      <Layout>
        <Sidebar mode="overlay" expanded showBackdrop={false} responsive={false}>
          Overlay Nav
        </Sidebar>
        <Body>Main</Body>
      </Layout>,
    );
    expect(container.querySelector(".dx-layout-sidebar-backdrop")).not.toBeInTheDocument();
  });

  it("supports Sidebar icon-rail mode remaining visible and non-inert when collapsed", () => {
    const { container } = render(
      <Layout>
        <Sidebar mode="icon-rail" expanded={false} collapsedWidth={60} responsive={false}>
          <button type="button">Home</button>
        </Sidebar>
        <Body>Main</Body>
      </Layout>,
    );
    const aside = container.querySelector<HTMLElement>(".dx-layout-sidebar--icon-rail");
    expect(aside).toBeInTheDocument();
    expect(aside).toHaveClass("dx-layout-sidebar--collapsed");
    expect(aside).not.toHaveAttribute("aria-hidden");
    expect(aside?.inert).toBe(false);
    expect(aside?.style.getPropertyValue("--_sidebar-collapsed-width")).toBe("60px");
    expect(aside).toHaveAttribute("data-collapsed", "true");
    expect(screen.getByRole("button", { name: "Home" })).toBeInTheDocument();
  });

  it("does not fire redundant onExpandedChange(false) on responsive mount when already collapsed", () => {
    const origMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: true,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      const onCollapsedMount = vi.fn();
      render(
        <Layout>
          <Sidebar expanded={false} responsive onExpandedChange={onCollapsedMount}>
            Nav
          </Sidebar>
          <Body>Main</Body>
        </Layout>,
      );
      expect(onCollapsedMount).not.toHaveBeenCalled();

      const onExpandedMount = vi.fn();
      render(
        <Layout>
          <Sidebar expanded responsive onExpandedChange={onExpandedMount}>
            Nav 2
          </Sidebar>
          <Body>Main 2</Body>
        </Layout>,
      );
      expect(onExpandedMount).toHaveBeenCalledWith(false);
    } finally {
      window.matchMedia = origMatchMedia;
    }
  });

  it("renders AppShell, SidebarShell, and TraceFooter", () => {
    const onSelect = vi.fn();
    render(
      <AppShell title="Console" headerRight={<span>Top</span>} footer={<TraceFooter items={["tr-42"]} />}>
        <SidebarShell
          brandTitle="App"
          topbarTitle="Dashboard"
          groups={[{ label: "Main", items: [{ id: "home", label: "Home", count: 2 }] }]}
          activeId="home"
          onSelect={onSelect}
          sidebarFooter="Foot"
        >
          Shell Body
        </SidebarShell>
      </AppShell>,
    );
    expect(screen.getByText("Top")).toBeInTheDocument();
    expect(screen.getByText("Shell Body")).toBeInTheDocument();
    expect(screen.getByText("tr-42")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Home/i }));
    expect(onSelect).toHaveBeenCalledWith("home");
  });

  it("renders Card, CardGroup, Row, Column, Stack, and Divider", () => {
    const { container } = render(
      <div>
        <CardGroup responsive>
          <Card title="Metrics" action={<button type="button">Edit</button>} variant="outlined">
            Card Body
          </Card>
          <Card variant="flat" padding="sm">
            Flat Body
          </Card>
          <Card variant="text">
            Text Body
          </Card>
          <Card visible={false}>Hidden Card</Card>
        </CardGroup>
        <CardGroup responsive={false}>
          <Card>Default Filled</Card>
        </CardGroup>
        <CardGroup visible={false}>
          <Card>Hidden Group</Card>
        </CardGroup>
        <Row columns={12} columnsMD={6} gap={8}>
          <Column span={6} offset={2} order="last" orderMD="first">
            Col A
          </Column>
        </Row>
        <Stack
          orientation="horizontal"
          reverse
          wrap="wrap-reverse"
          gap="1rem"
          align="baseline"
          justify="space-evenly"
        >
          <span>One</span>
          <span>Two</span>
        </Stack>
        <Divider />
        <Divider text="OR" lineType="dashed" alignment="start" inset="24px" gap={16} />
        <Divider>
          <span>Custom Divider Child</span>
        </Divider>
      </div>,
    );
    expect(screen.getByText("Metrics")).toBeInTheDocument();
    expect(screen.getByText("Default Filled")).toBeInTheDocument();
    expect(screen.queryByText("Hidden Card")).not.toBeInTheDocument();
    expect(screen.queryByText("Hidden Group")).not.toBeInTheDocument();
    expect(container.querySelector(".dx-card--filled")).toBeInTheDocument();
    expect(container.querySelector(".dx-card--flat.dx-card--pad-sm")).toBeInTheDocument();
    expect(container.querySelector(".dx-card--outlined")).toBeInTheDocument();
    expect(container.querySelector(".dx-card--text")).toBeInTheDocument();
    expect(container.querySelectorAll(".dx-card-group").length).toBe(2);
    expect(container.querySelectorAll(".dx-card-group--responsive").length).toBe(1);
    const colA = screen.getByText("Col A");
    expect(colA).toBeInTheDocument();
    expect(colA.style.getPropertyValue("--_col-order")).toBe("9999");
    expect(colA.style.getPropertyValue("--_col-order-md")).toBe("-1");
    expect(screen.getByText("OR")).toBeInTheDocument();
    expect(screen.getByText("Custom Divider Child")).toBeInTheDocument();
    expect(container.querySelectorAll('[role="separator"]').length).toBe(3);
  });

  it("renders TileLayout and reorders tiles on drag-and-drop", () => {
    const onReorder = vi.fn();
    const items = [
      { id: "t1", title: "Tile 1", content: "Body 1" },
      { id: "t2", title: "Tile 2", content: "Body 2" },
    ];
    render(<TileLayout reorderable onReorder={onReorder} items={items} />);
    const tile1 = screen.getByText("Tile 1").closest<HTMLElement>(".dx-tile-layout__tile");
    const tile2 = screen.getByText("Tile 2").closest<HTMLElement>(".dx-tile-layout__tile");
    expect(tile1).not.toBeNull();
    expect(tile2).not.toBeNull();
    if (!tile1 || !tile2) throw new Error("Expected tile elements");
    fireEvent.dragStart(tile1, { dataTransfer: { effectAllowed: "move", setData: vi.fn() } });
    fireEvent.dragOver(tile2);
    fireEvent.drop(tile2);
    expect(onReorder).toHaveBeenCalledWith([items[1], items[0]]);
  });

  it("supports TileLayout 2D placement, showGrid, icon, headerTemplate, and keyboard resize", () => {
    const onChange = vi.fn();
    const items = [
      {
        id: "sales",
        title: "Sales",
        icon: "paid",
        col: 1,
        row: 1,
        colSpan: 2,
        rowSpan: 1,
        content: "Sales body",
      },
      {
        id: "custom",
        col: 3,
        row: 1,
        colSpan: 1,
        rowSpan: 1,
        headerTemplate: <span>Custom Header Slot</span>,
        content: "Custom body",
      },
    ];
    const { container } = render(
      <TileLayout
        items={items}
        columns={4}
        rows={2}
        editMode
        showGrid
        allowOverlap={false}
        onChange={onChange}
      />,
    );

    expect(container.querySelectorAll(".dx-tile-layout__grid-cell").length).toBe(8);
    expect(screen.getByText("Custom Header Slot")).toBeInTheDocument();
    expect(container.textContent).toContain("paid");

    const salesTile = container.querySelector<HTMLElement>('[data-tile-id="sales"]');
    expect(salesTile?.style.gridColumn).toBe("1 / span 2");
    expect(salesTile?.style.gridRow).toBe("1 / span 1");

    const resizeHandle = screen.getByRole("separator", { name: "Resize tile: Sales" });
    fireEvent.keyDown(resizeHandle, { key: "ArrowRight" });
    expect(onChange).not.toHaveBeenCalled();

    fireEvent.keyDown(resizeHandle, { key: "ArrowDown" });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].type).toBe("resize");
    expect(onChange.mock.calls[0][0].item).toMatchObject({
      id: "sales",
      col: 1,
      row: 1,
      colSpan: 2,
      rowSpan: 2,
    });
  });

  it("moves tiles via header pointer drag in editMode and respects allowOverlap={false}", () => {
    const onChange = vi.fn();
    const items = [
      { id: "a", title: "Tile A", col: 1, row: 1, colSpan: 1, rowSpan: 1, content: "A" },
      { id: "b", title: "Tile B", col: 2, row: 1, colSpan: 1, rowSpan: 1, content: "B" },
    ];
    const { container } = render(
      <TileLayout
        items={items}
        columns={4}
        rowHeight={100}
        gap={10}
        editMode
        allowOverlap={false}
        onChange={onChange}
      />,
    );

    const headerA = screen.getByText("Tile A").closest<HTMLElement>(".dx-tile-layout__header")!;
    fireEvent.pointerDown(headerA, { button: 0, pointerId: 1, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(headerA, { pointerId: 1, clientX: 0, clientY: 110 });
    fireEvent.pointerUp(headerA, { pointerId: 1, clientX: 0, clientY: 110 });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].type).toBe("move");
    expect(onChange.mock.calls[0][0].item).toMatchObject({ id: "a", col: 1, row: 2 });

    onChange.mockClear();
    expect(container.querySelector('[data-tile-id="a"]')).toBeInTheDocument();
    fireEvent.pointerDown(headerA, { button: 0, pointerId: 2, clientX: 0, clientY: 0 });
    fireEvent.pointerMove(headerA, { pointerId: 2, clientX: 170, clientY: 0 });
    fireEvent.pointerUp(headerA, { pointerId: 2, clientX: 170, clientY: 0 });
    expect(onChange).not.toHaveBeenCalled();
  });
});
