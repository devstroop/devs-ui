import { useMemo, useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  DataGrid,
  SelectBar,
  SplitButton,
  Stack,
  StatusPill,
  Switch,
  Tabs,
  Text,
  type DataGridColumn,
  type DataGridSettings,
} from "../../../src";

interface PopRow extends Record<string, unknown> {
  id: string;
  name: string;
  region: string;
  tier: "Core" | "Edge" | "Shield";
  latencyMs: number;
  rps: number;
  status: "online" | "degraded" | "offline";
  notes: string;
}

const INITIAL_ROWS: PopRow[] = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", tier: "Core", latencyMs: 18, rps: 14200, status: "online", notes: "Mumbai primary ingress" },
  { id: "pop-2", name: "edge-beta", region: "eu-west", tier: "Edge", latencyMs: 142, rps: 8100, status: "degraded", notes: "Elevated BGP packet loss" },
  { id: "pop-3", name: "edge-gamma", region: "us-east", tier: "Shield", latencyMs: 0, rps: 0, status: "offline", notes: "Scheduled kernel upgrade" },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", tier: "Core", latencyMs: 26, rps: 19400, status: "online", notes: "Tokyo low-latency hub" },
  { id: "pop-5", name: "edge-epsilon", region: "us-west", tier: "Edge", latencyMs: 34, rps: 11250, status: "online", notes: "San Jose peering" },
  { id: "pop-6", name: "edge-zeta", region: "eu-west", tier: "Core", latencyMs: 22, rps: 16800, status: "online", notes: "Frankfurt shield" },
  { id: "pop-7", name: "edge-eta", region: "ap-south", tier: "Edge", latencyMs: 29, rps: 9300, status: "online", notes: "Singapore failover" },
  { id: "pop-8", name: "edge-theta", region: "us-east", tier: "Edge", latencyMs: 41, rps: 12100, status: "degraded", notes: "Cache warm-up in progress" },
];

const LARGE_ROWS: PopRow[] = Array.from({ length: 1000 }, (_, i) => {
  const regions = ["ap-south", "eu-west", "us-east", "ap-northeast", "us-west"];
  const tiers: PopRow["tier"][] = ["Core", "Edge", "Shield"];
  const statuses: PopRow["status"][] = ["online", "online", "online", "degraded", "offline"];
  return {
    id: `node-${String(i + 1).padStart(4, "0")}`,
    name: `edge-node-${i + 1}`,
    region: regions[i % regions.length],
    tier: tiers[i % tiers.length],
    latencyMs: (i * 7) % 180 + 8,
    rps: ((i * 137) % 25000) + 500,
    status: statuses[i % statuses.length],
    notes: `Auto-generated cluster node #${i + 1}`,
  };
});

export function DataGridPage({ onAction }: { onAction: (msg: string) => void }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [density, setDensity] = useState<"default" | "compact">("default");
  const [gridLines, setGridLines] = useState<"horizontal" | "vertical" | "both" | "none">("horizontal");
  const [striped, setStriped] = useState(false);
  const [loading, setLoading] = useState(false);

  const [expandAllGroups, setExpandAllGroups] = useState(true);
  const [expandAllRows, setExpandAllRows] = useState(false);

  const [editMode, setEditMode] = useState<"row" | "cell">("row");
  const [editableRows, setEditableRows] = useState<PopRow[]>(INITIAL_ROWS);

  const [reorderRows, setReorderRows] = useState<PopRow[]>(INITIAL_ROWS.slice(0, 5));
  const [savedSettings, setSavedSettings] = useState<DataGridSettings | undefined>(undefined);
  const [liveSettings, setLiveSettings] = useState<DataGridSettings>({});

  const onlineLatencies = INITIAL_ROWS.filter((r) => r.latencyMs > 0).map((r) => r.latencyMs);
  const avgLatency = Math.round(
    onlineLatencies.reduce((sum, n) => sum + n, 0) / Math.max(1, onlineLatencies.length),
  );
  const totalRps = INITIAL_ROWS.reduce((sum, r) => sum + r.rps, 0);

  const overviewColumns = useMemo<DataGridColumn<PopRow>[]>(
    () => [
      {
        key: "id",
        header: "ID",
        width: 82,
        sortable: true,
        footer: `${INITIAL_ROWS.length} POPs`,
        render: (r) => <span className="dx-mono" style={{ whiteSpace: "nowrap" }}>{r.id}</span>,
      },
      {
        key: "name",
        header: "Name",
        width: 112,
        sortable: true,
        filterable: true,
        render: (r) => <span style={{ whiteSpace: "nowrap" }}>{r.name}</span>,
      },
      {
        key: "region",
        header: "Region",
        width: 108,
        sortable: true,
        filterable: true,
        render: (r) => <span style={{ whiteSpace: "nowrap" }}>{r.region}</span>,
      },
      {
        key: "latencyMs",
        header: "Latency",
        width: 88,
        sortable: true,
        align: "right",
        footer: `Avg ${avgLatency}ms`,
        render: (r) => <span className="dx-mono" style={{ whiteSpace: "nowrap" }}>{r.latencyMs}ms</span>,
      },
      {
        key: "rps",
        header: "Req/s",
        width: 104,
        sortable: true,
        align: "right",
        footer: `${totalRps.toLocaleString()} rps`,
        render: (r) => <span className="dx-mono" style={{ whiteSpace: "nowrap" }}>{r.rps.toLocaleString()}</span>,
      },
      {
        key: "status",
        header: "Status",
        filterable: true,
        render: (r) => (
          <StatusPill
            severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"}
            shade="lighter"
            pill
          >
            {r.status}
          </StatusPill>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        align: "right",
        exportable: false,
        render: (r) => (
          <SplitButton
            label="Inspect"
            onClick={() => onAction(`Inspect ${r.name}`)}
            items={[
              { key: "drain", label: "Drain", onClick: () => onAction(`Drain ${r.name}`) },
              { key: "rm", label: "Remove", severity: "danger", onClick: () => onAction(`Remove ${r.name}`) },
            ]}
          />
        ),
      },
    ],
    [onAction, avgLatency, totalRps],
  );

  const bandedFrozenColumns = useMemo<DataGridColumn<PopRow>[]>(
    () => [
      {
        key: "id",
        header: "ID",
        frozen: "left",
        width: 110,
        sortable: true,
        render: (r) => <span className="dx-mono">{r.id}</span>,
      },
      {
        key: "identity",
        header: "Cluster Identity",
        children: [
          { key: "name", header: "Name", sortable: true, filterable: true, width: 160, render: (r) => r.name },
          { key: "region", header: "Region", sortable: true, filterable: true, filterMode: "checkboxList", width: 150, render: (r) => r.region },
          { key: "tier", header: "Tier", sortable: true, filterable: true, filterMode: "checkboxList", width: 130, render: (r) => r.tier },
        ],
      },
      {
        key: "telemetry",
        header: "Telemetry",
        children: [
          { key: "latencyMs", header: "Latency", sortable: true, align: "right", width: 130, render: (r) => `${r.latencyMs}ms` },
          { key: "rps", header: "Throughput", sortable: true, align: "right", width: 150, render: (r) => `${r.rps.toLocaleString()} rps` },
        ],
      },
      {
        key: "status",
        header: "Status",
        frozen: "right",
        width: 130,
        filterable: true,
        filterMode: "checkboxList",
        render: (r) => (
          <StatusPill
            severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"}
            shade="lighter"
            pill
          >
            {r.status}
          </StatusPill>
        ),
      },
    ],
    [],
  );

  const editableColumns = useMemo<DataGridColumn<PopRow>[]>(
    () => [
      { key: "id", header: "ID", editable: false, width: 100, render: (r) => <span className="dx-mono">{r.id}</span> },
      { key: "name", header: "Name", sortable: true, render: (r) => r.name },
      { key: "region", header: "Region", sortable: true, render: (r) => r.region },
      { key: "latencyMs", header: "Latency (ms)", align: "right", render: (r) => `${r.latencyMs}ms` },
      { key: "notes", header: "Notes", render: (r) => r.notes },
    ],
    [],
  );

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Data", icon: "table_chart" },
            { label: "DataGrid", icon: "table_rows" },
          ]}
        />
        <Text as="h1" variant="h2">
          DataGrid
        </Text>
      </Stack>

      <Tabs
        activeId={activeTab}
        onChange={setActiveTab}
        overflow="wrap"
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "grouping", label: "Grouping & Expand" },
          { id: "editing", label: "Inline & In-Cell Edit" },
          { id: "advanced", label: "Advanced Filter" },
          { id: "columns", label: "Frozen, Banded & CheckBoxList" },
          { id: "virtual", label: "Virtualization (1,000 rows)" },
          { id: "reorder-settings", label: "Reorder, Export & Settings" },
        ]}
      />

      {activeTab === "overview" ? (
        <Stack gap={12}>
          <div className="dx-preview-toolbar">
            <Stack orientation="horizontal" gap={12} align="center" wrap>
              <Switch checked={striped} onChange={setStriped} label="Striped" />
              <Switch checked={loading} onChange={setLoading} label="Loading" />
            </Stack>
            <Stack orientation="horizontal" gap={8} align="center" wrap>
              <SelectBar
                value={density}
                onChange={(v) => setDensity(v as "default" | "compact")}
                options={[
                  { value: "default", label: "Default" },
                  { value: "compact", label: "Compact" },
                ]}
              />
              <SelectBar
                value={gridLines}
                onChange={(v) => setGridLines(v as "horizontal" | "vertical" | "both" | "none")}
                options={[
                  { value: "horizontal", label: "Horizontal" },
                  { value: "vertical", label: "Vertical" },
                  { value: "both", label: "Both" },
                  { value: "none", label: "None" },
                ]}
              />
            </Stack>
          </div>
          <DataGrid
            rows={INITIAL_ROWS}
            getRowKey={(r) => r.id}
            allowMultiColumnSorting
            showMultiColumnSortingIndex
            density={density}
            striped={striped}
            gridLines={gridLines}
            loading={loading}
            selectionMode="multiple"
            allowRowSelectOnClick
            pageSize={5}
            ariaLabel="Edge POPs"
            columns={overviewColumns}
            onRowDoubleClick={(r) => onAction(`Double-clicked ${r.name}`)}
          />
        </Stack>
      ) : null}

      {activeTab === "grouping" ? (
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={16} align="center" wrap>
            <Switch checked={expandAllGroups} onChange={setExpandAllGroups} label="Expand all groups" />
            <Switch checked={expandAllRows} onChange={setExpandAllRows} label="Expand all detail rows" />
          </Stack>
          <DataGrid
            rows={INITIAL_ROWS}
            getRowKey={(r) => r.id}
            groupBy="region"
            expandAllGroups={expandAllGroups}
            renderGroupHeader={(groupKey, groupRows) => (
              <span>
                Region: <strong>{groupKey}</strong> ({groupRows.reduce((s, r) => s + r.rps, 0).toLocaleString()} rps)
              </span>
            )}
            expandable
            expandAllRows={expandAllRows}
            renderExpandedRow={(r) => (
              <Stack gap={4}>
                <Text as="p" variant="body1">
                  <strong>{r.name}</strong> ({r.tier} tier) — {r.notes}
                </Text>
                <Text as="p" variant="caption" muted>
                  Current throughput: {r.rps.toLocaleString()} req/s · Latency: {r.latencyMs}ms
                </Text>
              </Stack>
            )}
            paginated={false}
            columns={overviewColumns.slice(0, 6)}
          />
        </Stack>
      ) : null}

      {activeTab === "editing" ? (
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={12} align="center">
            <Text as="span" variant="caption" muted>
              Edit mode:
            </Text>
            <SelectBar
              value={editMode}
              onChange={(v) => setEditMode(v as "row" | "cell")}
              options={[
                { value: "row", label: "Row Edit" },
                { value: "cell", label: "In-Cell Edit (click cell)" },
              ]}
            />
          </Stack>
          <DataGrid
            rows={editableRows}
            getRowKey={(r) => r.id}
            editable
            editMode={editMode}
            paginated={false}
            columns={editableColumns}
            onRowSave={(row, updated) => {
              setEditableRows((prev) =>
                prev.map((r) =>
                  r.id === row.id
                    ? {
                        ...r,
                        ...updated,
                        latencyMs:
                          updated.latencyMs !== undefined
                            ? Number(updated.latencyMs) || r.latencyMs
                            : r.latencyMs,
                      }
                    : r,
                ),
              );
              onAction(`Saved ${row.name}`);
            }}
          />
        </Stack>
      ) : null}

      {activeTab === "advanced" ? (
        <Stack gap={12}>
          <Text as="p" variant="caption" muted>
            Wide data grid with a single header row, inline advanced filter popovers, frozen left/right columns with scroll-edge shadows, and striped rows.
          </Text>
          <DataGrid
            rows={INITIAL_ROWS}
            getRowKey={(r) => r.id}
            filterMode="advanced"
            allowColumnResize
            allowColumnPicking
            striped
            gridLines="horizontal"
            selectionMode="multiple"
            allowRowSelectOnClick
            maxHeight={360}
            pageSize={5}
            ariaLabel="Edge POPs (Wide Advanced Filter)"
            columns={[
              {
                key: "id",
                header: "ID",
                frozen: "left",
                width: 96,
                sortable: true,
                render: (r) => <span className="dx-mono">{r.id}</span>,
              },
              {
                key: "name",
                header: "Name",
                frozen: "left",
                width: 150,
                sortable: true,
                filterable: true,
                render: (r) => r.name,
              },
              {
                key: "region",
                header: "Region",
                width: 140,
                sortable: true,
                filterable: true,
                render: (r) => r.region,
              },
              {
                key: "tier",
                header: "Tier",
                width: 120,
                sortable: true,
                filterable: true,
                render: (r) => r.tier,
              },
              {
                key: "latencyMs",
                header: "Latency",
                width: 130,
                sortable: true,
                filterable: true,
                align: "right",
                render: (r) => <span className="dx-mono">{r.latencyMs}ms</span>,
              },
              {
                key: "rps",
                header: "Req/s",
                width: 140,
                sortable: true,
                filterable: true,
                align: "right",
                render: (r) => <span className="dx-mono">{r.rps.toLocaleString()}</span>,
              },
              {
                key: "notes",
                header: "Notes",
                width: 240,
                filterable: true,
                render: (r) => r.notes,
              },
              {
                key: "status",
                header: "Status",
                frozen: "right",
                width: 130,
                sortable: true,
                filterable: true,
                render: (r) => (
                  <StatusPill
                    severity={r.status === "online" ? "success" : r.status === "degraded" ? "warning" : "danger"}
                    shade="lighter"
                    pill
                  >
                    {r.status}
                  </StatusPill>
                ),
              },
            ]}
          />
        </Stack>
      ) : null}

      {activeTab === "columns" ? (
        <Stack gap={12}>
          <Text as="p" variant="caption" muted>
            Frozen left/right columns, composite banded column headers, column resize, column picker, and CheckBoxList filtering on Region, Tier, and Status.
          </Text>
          <DataGrid
            rows={INITIAL_ROWS}
            getRowKey={(r) => r.id}
            allowColumnResize
            allowColumnPicking
            gridLines="both"
            paginated={false}
            columns={bandedFrozenColumns}
          />
        </Stack>
      ) : null}

      {activeTab === "virtual" ? (
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} align="center">
            <Badge severity="info" shade="lighter" pill>
              {LARGE_ROWS.length.toLocaleString()} rows
            </Badge>
            <Text as="span" variant="caption" muted>
              Windowed DOM rendering with sticky header and instant sorting &amp; column filtering.
            </Text>
          </Stack>
          <DataGrid
            rows={LARGE_ROWS}
            getRowKey={(r) => r.id}
            virtualize
            maxHeight={380}
            rowHeight={38}
            density="compact"
            columns={overviewColumns.slice(0, 6)}
          />
        </Stack>
      ) : null}

      {activeTab === "reorder-settings" ? (
        <Stack gap={12}>
          <Stack orientation="horizontal" gap={8} align="center" wrap>
            <Button
              size="sm"
              onClick={() => {
                setSavedSettings({ ...liveSettings });
                onAction("Saved current grid settings snapshot");
              }}
            >
              Save Settings
            </Button>
            <Button
              size="sm"
              disabled={!savedSettings}
              onClick={() => {
                if (savedSettings) {
                  setSavedSettings({ ...savedSettings });
                  onAction("Restored saved grid settings");
                }
              }}
            >
              Restore Settings
            </Button>
            <Text as="span" variant="caption" muted>
              Drag rows by the handle or drag headers to reorder columns.
            </Text>
          </Stack>
          <DataGrid
            rows={reorderRows}
            getRowKey={(r) => r.id}
            allowRowReorder
            onRowReorder={(from, to, next) => {
              setReorderRows(next);
              onAction(`Moved row from #${from + 1} to #${to + 1}`);
            }}
            allowColumnReorder
            allowColumnResize
            allowColumnPicking
            exportable
            exportFilename="edge-pops.csv"
            onExportCsv={(csv) => onAction(`Exported ${csv.split("\r\n").length - 1} rows to CSV`)}
            settings={savedSettings}
            onSettingsChange={setLiveSettings}
            paginated={false}
            columns={overviewColumns.slice(0, 6)}
          />
        </Stack>
      ) : null}
    </Stack>
  );
}
