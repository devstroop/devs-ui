import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Divider,
  Popup,
  Stack,
  Text,
  TextBox,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const NODES = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", status: "success" as const, latency: "18 ms" },
  { id: "pop-2", name: "edge-beta", region: "eu-west", status: "success" as const, latency: "42 ms" },
  { id: "pop-3", name: "edge-gamma", region: "us-east", status: "warning" as const, latency: "95 ms" },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", status: "success" as const, latency: "26 ms" },
];

export function PopupPage() {
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = NODES.filter(
    (n) =>
      n.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      n.region.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const selected = NODES.find((n) => n.id === selectedId);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Popup", icon: "web_asset" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Popup
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="interactive-selection-popup" title="Interactive Selection Popup">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Popup
                  content={({ close }) => (
                    <Stack gap={10} style={{ maxWidth: 320, width: "100%" }}>
                      <TextBox
                        size="sm"
                        value={query}
                        onChange={setQuery}
                        placeholder="Search edge nodes…"
                        aria-label="Search edge nodes"
                      />
                      <Stack gap={6}>
                        {filtered.map((node) => (
                          <Stack
                            key={node.id}
                            orientation="horizontal"
                            align="center"
                            justify="space-between"
                            gap={8}
                          >
                            <Stack gap={2}>
                              <Text variant="subtitle2">{node.name}</Text>
                              <Text variant="caption" muted mono>
                                {node.region} · {node.latency}
                              </Text>
                            </Stack>
                            <Stack orientation="horizontal" align="center" gap={6}>
                              <Badge severity={node.status} shade="lighter" pill>{node.status.toUpperCase()}</Badge>
                              <Button
                                size="sm"
                                variant={selectedId === node.id ? "filled" : "outlined"}
                                severity={selectedId === node.id ? "primary" : "base"}
                                onClick={() => {
                                  setSelectedId(node.id);
                                  close();
                                }}
                              >
                                {selectedId === node.id ? "Selected" : "Select"}
                              </Button>
                            </Stack>
                          </Stack>
                        ))}
                        {filtered.length === 0 ? (
                          <Text variant="caption" muted>
                            No matching nodes.
                          </Text>
                        ) : null}
                      </Stack>
                    </Stack>
                  )}
                  trigger={
                    <Button variant="filled" severity="primary">
                      {selected ? `Selected node: ${selected.name}` : "Select edge node"}
                    </Button>
                  }
                />
                {selected ? (
                  <Button size="sm" onClick={() => setSelectedId(null)}>
                    Clear
                  </Button>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection id="placement-alignment" title="Placement & Alignment">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Popup
                  placement="bottom"
                  align="left"
                  trigger={<Button>Bottom Left</Button>}
                  content={
                    <Stack gap={4}>
                      <Text variant="subtitle2">edge-alpha</Text>
                      <Text variant="caption" muted>
                        Anchored bottom-left via portal (never clips in overflow: hidden).
                      </Text>
                    </Stack>
                  }
                />
                <Popup
                  placement="bottom"
                  align="right"
                  trigger={<Button>Bottom Right</Button>}
                  content={
                    <Stack gap={4}>
                      <Text variant="subtitle2">Cluster Metadata</Text>
                      <Divider />
                      <Text variant="caption" muted mono>
                        v0.4.2 · ACME active
                      </Text>
                    </Stack>
                  }
                />
                <Popup
                  placement="top"
                  align="left"
                  trigger={<Button>Top Left</Button>}
                  content={
                    <Text variant="caption">
                      Opens above the trigger and flips automatically near viewport edges.
                    </Text>
                  }
                />
              </Stack>
            </DemoSection>
          </Stack>
        </Stack>
      </div>
      <aside className="ui-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="ui-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".ui-body"
          items={
            [
            { id: "interactive-selection-popup", label: "Interactive Selection Popup" },
            { id: "placement-alignment", label: "Placement & Alignment" },
            ]
          }
        />
      </aside>
    </div>
  );
}
