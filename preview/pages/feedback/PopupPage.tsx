import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  DataGrid,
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
  const [gridQuery, setGridQuery] = useState("");
  const [gridPopupOpen, setGridPopupOpen] = useState(false);

  const filtered = NODES.filter(
    (n) =>
      n.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      n.region.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const gridFiltered = NODES.filter(
    (n) =>
      n.name.toLowerCase().includes(gridQuery.trim().toLowerCase()) ||
      n.region.toLowerCase().includes(gridQuery.trim().toLowerCase()),
  );
  const selected = NODES.find((n) => n.id === selectedId);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "Popup", icon: "web_asset" },
              ]}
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
                              <Badge severity={node.status} shade="lighter" pill>
                                {node.status.toUpperCase()}
                              </Badge>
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

            <DemoSection id="textbox-datagrid-popup" title="TextBox with DataGrid Popup">
              <Popup
                open={gridPopupOpen}
                onOpenChange={setGridPopupOpen}
                autoFocus={false}
                syncWidth
                trigger={
                  <div style={{ width: "100%", maxWidth: 380 }}>
                    <TextBox
                      value={gridQuery}
                      onChange={(val) => {
                        setGridQuery(val);
                        setGridPopupOpen(true);
                      }}
                      placeholder="Type to filter edge nodes in DataGrid…"
                      aria-label="Filter edge nodes"
                    />
                  </div>
                }
                content={({ close }) => (
                  <DataGrid
                    rows={gridFiltered}
                    getRowKey={(r) => r.id}
                    paginated={false}
                    density="compact"
                    onRowClick={(row) => {
                      setGridQuery(row.name);
                      close();
                    }}
                    columns={[
                      { key: "name", header: "Node", render: (r) => r.name },
                      { key: "region", header: "Region", render: (r) => r.region },
                      { key: "latency", header: "Latency", render: (r) => r.latency },
                    ]}
                  />
                )}
              />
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

            <DemoSection
              id="sync-width-keep-mounted-options"
              title="Sync Width, Keep-Mounted (lazy=false) & Options"
            >
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Popup
                  syncWidth
                  trigger={<Button style={{ width: 260 }}>Sync Width Trigger (260px)</Button>}
                  content={
                    <Text variant="caption">
                      Panel width matches the trigger element via ResizeObserver.
                    </Text>
                  }
                />
                <Popup
                  lazy={false}
                  closeOnEscape={false}
                  disableSmartPosition
                  preventDefault
                  trigger={<Button>Keep-Mounted (lazy=false)</Button>}
                  content={({ close }) => (
                    <Stack gap={8}>
                      <Text variant="caption">
                        Stays mounted while closed (closeOnEscape=false, disableSmartPosition).
                      </Text>
                      <Button size="sm" onClick={close}>
                        Close
                      </Button>
                    </Stack>
                  )}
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
          items={[
            { id: "interactive-selection-popup", label: "Interactive Selection Popup" },
            { id: "textbox-datagrid-popup", label: "TextBox with DataGrid Popup" },
            { id: "placement-alignment", label: "Placement & Alignment" },
            { id: "sync-width-keep-mounted-options", label: "Sync Width & Options" },
          ]}
        />
      </aside>
    </div>
  );
}
