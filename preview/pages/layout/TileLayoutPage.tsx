import { useState } from "react";
import { Badge, Breadcrumb, Stack, Text, TileLayout, type TileLayoutItem } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const INITIAL_TILES: TileLayoutItem[] = [
  {
    id: "traffic",
    title: "Ingress Traffic",
    colSpan: 2,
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
    content: (
      <Stack gap={4}>
        <Text variant="h2">18 ms</Text>
        <Badge severity="success" shade="lighter" pill>Within SLA</Badge>
      </Stack>
    ),
  },
  {
    id: "errors",
    title: "5xx Rate",
    content: (
      <Stack gap={4}>
        <Text variant="h2">0.02%</Text>
        <Badge severity="info" shade="lighter" pill>Nominal</Badge>
      </Stack>
    ),
  },
  {
    id: "regions",
    title: "Active PoPs",
    colSpan: 2,
    content: (
      <Text variant="body2" muted>
        Drag any tile header or card onto another tile to reorder the dashboard layout.
      </Text>
    ),
  },
  {
    id: "certs",
    title: "Certificates",
    colSpan: 2,
    content: (
      <Text variant="body2" muted>
        42 managed TLS certificates healthy · next renewal in 19 days.
      </Text>
    ),
  },
];

export function TileLayoutPage() {
  const [tiles, setTiles] = useState<TileLayoutItem[]>(INITIAL_TILES);

  return (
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
      </Stack>

      <DemoSection title="Reorderable Dashboard Grid" bare>
        <TileLayout items={tiles} columns={4} rowHeight={132} reorderable onReorder={setTiles} />
      </DemoSection>
    </Stack>
  );
}
