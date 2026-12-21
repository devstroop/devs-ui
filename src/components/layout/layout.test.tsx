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
import { Stack } from "./Stack.js";
import { TileLayout } from "./TileLayout.js";
import { TraceFooter } from "./TraceFooter.js";

describe("Structural layout primitives", () => {
  it("renders Layout, Header, Body, Footer, and Sidebar", () => {
    const onExpandedChange = vi.fn();
    const { container } = render(
      <Layout>
        <Header>Top Bar</Header>
        <Sidebar expanded header="Nav" footer="v1" position="start" fullHeight onExpandedChange={onExpandedChange}>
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
    expect(container.querySelector(".ui-layout-sidebar--fullheight")).toBeInTheDocument();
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
          <Column span={6} offset={2}>
            Col A
          </Column>
        </Row>
        <Stack orientation="horizontal" reverse wrap gap={10} align="center" justify="space-between">
          <span>One</span>
          <span>Two</span>
        </Stack>
        <Divider />
        <Divider text="OR" lineType="dashed" alignment="start" inset />
      </div>,
    );
    expect(screen.getByText("Metrics")).toBeInTheDocument();
    expect(screen.getByText("Default Filled")).toBeInTheDocument();
    expect(screen.queryByText("Hidden Card")).not.toBeInTheDocument();
    expect(screen.queryByText("Hidden Group")).not.toBeInTheDocument();
    expect(container.querySelector(".ui-card--filled")).toBeInTheDocument();
    expect(container.querySelector(".ui-card--flat.ui-card--pad-sm")).toBeInTheDocument();
    expect(container.querySelector(".ui-card--outlined")).toBeInTheDocument();
    expect(container.querySelector(".ui-card--text")).toBeInTheDocument();
    expect(container.querySelectorAll(".ui-card-group").length).toBe(2);
    expect(container.querySelectorAll(".ui-card-group--responsive").length).toBe(1);
    expect(screen.getByText("Col A")).toBeInTheDocument();
    expect(screen.getByText("OR")).toBeInTheDocument();
    expect(container.querySelectorAll('[role="separator"]').length).toBe(2);
  });

  it("renders TileLayout and reorders tiles on drag-and-drop", () => {
    const onReorder = vi.fn();
    const items = [
      { id: "t1", title: "Tile 1", content: "Body 1" },
      { id: "t2", title: "Tile 2", content: "Body 2" },
    ];
    render(<TileLayout reorderable onReorder={onReorder} items={items} />);
    const tile1 = screen.getByText("Tile 1").closest<HTMLElement>(".ui-tile-layout__tile");
    const tile2 = screen.getByText("Tile 2").closest<HTMLElement>(".ui-tile-layout__tile");
    expect(tile1).not.toBeNull();
    expect(tile2).not.toBeNull();
    if (!tile1 || !tile2) throw new Error("Expected tile elements");
    fireEvent.dragStart(tile1, { dataTransfer: { effectAllowed: "move", setData: vi.fn() } });
    fireEvent.dragOver(tile2);
    fireEvent.drop(tile2);
    expect(onReorder).toHaveBeenCalledWith([items[1], items[0]]);
  });
});
