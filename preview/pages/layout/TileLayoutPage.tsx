import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Icon,
  Stack,
  Switch,
  Text,
  TileLayout,
  Toc,
  type TileLayoutItem,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_TILES: TileLayoutItem[] = [
  {
    id: "traffic",
    title: "Ingress Traffic",
    icon: "monitoring",
    col: 1,
    row: 1,
    colSpan: 2,
    rowSpan: 1,
    content: (
      <Stack gap={4}>
        <Text variant="h2">14.2 Gbps</Text>
        <Text variant="caption" muted>
          +12.4% vs previous 24h window
        </Text>
      </Stack>
    ),
  },
  {
    id: "latency",
    title: "p95 Latency",
    icon: "speed",
    col: 3,
    row: 1,
    colSpan: 1,
    rowSpan: 1,
    content: (
      <Stack gap={4}>
        <Text variant="h2">18 ms</Text>
        <Badge severity="success" shade="lighter" pill>
          Within SLA
        </Badge>
      </Stack>
    ),
  },
  {
    id: "errors",
    title: "5xx Rate",
    icon: "error_outline",
    col: 4,
    row: 1,
    colSpan: 1,
    rowSpan: 1,
    content: (
      <Stack gap={4}>
        <Text variant="h2">0.02%</Text>
        <Badge severity="info" shade="lighter" pill>
          Nominal
        </Badge>
      </Stack>
    ),
  },
  {
    id: "regions",
    title: "Active PoPs",
    col: 1,
    row: 2,
    colSpan: 2,
    rowSpan: 1,
    headerTemplate: (
      <Stack orientation="horizontal" align="center" justify="space-between" style={{ width: "100%" }}>
        <Stack orientation="horizontal" align="center" gap={6}>
          <Icon name="public" size={16} />
          <span>Active PoPs</span>
        </Stack>
        <Badge severity="success" shade="lighter" pill>
          12 online
        </Badge>
      </Stack>
    ),
    content: (
      <Text variant="body2" muted>
        Drag tile headers to reposition on the 2D grid or drag the bottom-right corner handle to
        resize.
      </Text>
    ),
  },
  {
    id: "certs",
    title: "Certificates",
    icon: "verified_user",
    col: 3,
    row: 2,
    colSpan: 2,
    rowSpan: 1,
    content: (
      <Text variant="body2" muted>
        42 managed TLS certificates healthy · next renewal in 19 days.
      </Text>
    ),
  },
];

export function TileLayoutPage() {
  const [tiles, setTiles] = useState<TileLayoutItem[]>(INITIAL_TILES);
  const [editMode, setEditMode] = useState(true);
  const [allowMove, setAllowMove] = useState(true);
  const [allowResize, setAllowResize] = useState(true);
  const [allowOverlap, setAllowOverlap] = useState(false);
  const [showGrid, setShowGrid] = useState(true);
  const [lastEvent, setLastEvent] = useState<string>("Ready");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "TileLayout", icon: "dashboard" },
              ]}
            />
            <Text as="h1" variant="h2">
              TileLayout
            </Text>
            <Text variant="body2" muted>
              Configurable 2D dashboard grid with drag-to-move headers, corner resize handles,
              collision prevention, gridline overlay, and keyboard resizing.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="editable-dashboard"
              title="2D Editable Dashboard Grid"
              description="Drag tile headers to move, drag the bottom-right corner to resize, or focus a corner handle and press Arrow keys."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" align="center" gap={12} wrap>
                  <Switch checked={editMode} onChange={setEditMode} label="Edit Mode" />
                  <Switch checked={allowMove} onChange={setAllowMove} label="Allow Move" />
                  <Switch checked={allowResize} onChange={setAllowResize} label="Allow Resize" />
                  <Switch checked={allowOverlap} onChange={setAllowOverlap} label="Allow Overlap" />
                  <Switch checked={showGrid} onChange={setShowGrid} label="Show Grid" />
                  <Button
                    size="sm"
                    variant="outlined"
                    onClick={() => {
                      setTiles(INITIAL_TILES);
                      setLastEvent("Reset layout");
                    }}
                  >
                    Reset
                  </Button>
                  <Text as="span" variant="caption" muted>
                    {lastEvent}
                  </Text>
                </Stack>

                <TileLayout
                  items={tiles}
                  columns={4}
                  rowHeight={132}
                  editMode={editMode}
                  allowMove={allowMove}
                  allowResize={allowResize}
                  allowOverlap={allowOverlap}
                  showGrid={showGrid}
                  onChange={(ev) => {
                    setTiles(ev.items);
                    setLastEvent(
                      `${ev.type}: ${ev.item.id} → col ${ev.item.col}, row ${ev.item.row} (${ev.item.colSpan}×${ev.item.rowSpan})`,
                    );
                  }}
                />
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[{ id: "editable-dashboard", label: "2D Editable Dashboard Grid" }]}
        />
      </aside>
    </div>
  );
}
