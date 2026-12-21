import { useState } from "react";
import {
  Breadcrumb,
  CheckBox,
  Sankey,
  SelectBar,
  Stack,
  Text,
  type SankeyColorScheme,
} from "../../../src";

const NODES = [
  { id: "web", label: "Web Traffic" },
  { id: "api", label: "API Traffic" },
  { id: "edge", label: "Edge Cache" },
  { id: "origin", label: "Origin" },
  { id: "ok", label: "2xx OK" },
  { id: "err", label: "4xx / 5xx" },
];

const LINKS = [
  { source: "web", target: "edge", value: 620 },
  { source: "api", target: "edge", value: 380 },
  { source: "edge", target: "ok", value: 720 },
  { source: "edge", target: "origin", value: 280 },
  { source: "origin", target: "ok", value: 230 },
  { source: "origin", target: "err", value: 50 },
];

export function SankeyPage() {
  const [scheme, setScheme] = useState<SankeyColorScheme>("default");
  const [showNodeValues, setShowNodeValues] = useState(true);
  const [animated, setAnimated] = useState(false);
  const [lastClick, setLastClick] = useState<string>("Click a node or link to inspect");

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Visualization", icon: "monitoring" },
            { label: "Sankey", icon: "schema" },
          ]}
        />
        <Text as="h1" variant="h2">
          Sankey
        </Text>
      </Stack>

      <div className="ui-preview-toolbar" style={{ flexWrap: "wrap", gap: 12 }}>
        <SelectBar
          value={scheme}
          onChange={(v) => setScheme(v as SankeyColorScheme)}
          options={[
            { value: "default", label: "Default" },
            { value: "cool", label: "Cool" },
            { value: "monochrome", label: "Monochrome" },
          ]}
        />
        <CheckBox checked={showNodeValues} onChange={setShowNodeValues} label="Node values" />
        <CheckBox checked={animated} onChange={setAnimated} label="Animated flow" />
      </div>

      <div className="ui-preview-stage">
        <Stack gap={8}>
          <Sankey
            nodes={NODES}
            links={LINKS}
            colorScheme={scheme}
            showNodeValues={showNodeValues}
            animated={animated}
            onNodeClick={(node, val) => setLastClick(`Node: ${node.label} (${val})`)}
            onLinkClick={(link) =>
              setLastClick(`Link: ${link.source} → ${link.target} (${link.value})`)
            }
          />
          <Text variant="caption" muted>
            {lastClick}
          </Text>
        </Stack>
      </div>
    </Stack>
  );
}
