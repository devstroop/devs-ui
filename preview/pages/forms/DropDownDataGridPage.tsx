import { useCallback, useRef, useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  CheckBox,
  DropDownDataGrid,
  FormField,
  Icon,
  SelectBar,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type DropDownDataGridColumn,
  type DropDownDataGridHandle,
  type DropDownDataGridLoadArgs,
  type DropDownDataGridSize,
  type FilterCaseSensitivity,
  type StringFilterOperator,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface EdgePop {
  id: string;
  name: string;
  region: string;
  latency: number;
  status: "healthy" | "degraded";
}

const POPS: EdgePop[] = [
  { id: "pop-1", name: "edge-alpha", region: "ap-south", latency: 12, status: "healthy" },
  { id: "pop-2", name: "edge-beta", region: "eu-west", latency: 48, status: "healthy" },
  { id: "pop-3", name: "edge-gamma", region: "us-east", latency: 92, status: "degraded" },
  { id: "pop-4", name: "edge-delta", region: "ap-northeast", latency: 35, status: "healthy" },
  { id: "pop-5", name: "edge-epsilon", region: "eu-central", latency: 54, status: "healthy" },
  { id: "pop-6", name: "edge-zeta", region: "us-west", latency: 71, status: "healthy" },
];

const POP_COLUMNS: DropDownDataGridColumn<EdgePop>[] = [
  { key: "name", header: "PoP", render: (r) => r.name, width: "35%" },
  { key: "region", header: "Region", render: (r) => r.region },
  {
    key: "latency",
    header: "Latency",
    align: "right",
    sortValue: (r) => r.latency,
    render: (r) => `${r.latency} ms`,
  },
  {
    key: "status",
    header: "Status",
    align: "center",
    render: (r) => (
      <Badge size="xs" severity={r.status === "healthy" ? "success" : "warning"}>
        {r.status}
      </Badge>
    ),
  },
];

const SIZES: { label: string; size: DropDownDataGridSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Alt + ArrowDown", action: "Open the DropDownDataGrid popup." },
  { key: "Alt + ArrowUp", action: "Close the DropDownDataGrid popup." },
  { key: "Enter / Space (closed)", action: "Toggle the popup." },
  { key: "ArrowDown / ArrowUp", action: "Move focus between grid rows." },
  { key: "Home / End", action: "Jump to the first or last row on the current page." },
  { key: "PageDown / ArrowRight", action: "Go to the next page when paged." },
  { key: "PageUp / ArrowLeft", action: "Go to the previous page when paged." },
  { key: "Enter / Space (row)", action: "Select (single) or toggle (multiple) the focused row." },
  { key: "Delete / Backspace", action: "Clear selection when clearable is enabled." },
  { key: "Ctrl/Cmd + A", action: "Toggle Select All when multiple and allowSelectAll are enabled." },
  { key: "Escape / Tab", action: "Close the popup." },
];

export function DropDownDataGridPage() {
  const [basicKey, setBasicKey] = useState<string | null>("pop-1");
  const [sizeKey, setSizeKey] = useState<string | null>("pop-2");
  const [chipsKeys, setChipsKeys] = useState<string[]>(["pop-1", "pop-2"]);
  const [summaryKeys, setSummaryKeys] = useState<string[]>(["pop-1", "pop-4", "pop-5"]);
  const [density, setDensity] = useState<"default" | "compact">("compact");
  const [gridLines, setGridLines] = useState<"default" | "both" | "horizontal" | "vertical" | "none">("horizontal");
  const [densityKey, setDensityKey] = useState<string | null>("pop-4");
  const [filterOp, setFilterOp] = useState<StringFilterOperator>("contains");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [filterKey, setFilterKey] = useState<string | null>(null);
  const [remoteKey, setRemoteKey] = useState<string | null>(null);
  const [templateKey, setTemplateKey] = useState<string | null>("pop-1");
  const [eventKey, setEventKey] = useState<string | null>("pop-3");
  const [events, setEvents] = useState<string[]>([]);
  const imperativeRef = useRef<DropDownDataGridHandle>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const loadRemote = useCallback(async (args: DropDownDataGridLoadArgs) => {
    await new Promise((r) => setTimeout(r, 350));
    const q = args.query.trim().toLowerCase();
    const list = q
      ? POPS.filter(
          (p) => p.name.toLowerCase().includes(q) || p.region.toLowerCase().includes(q),
        )
      : POPS;
    const size = args.pageSize ?? 3;
    const start = (args.page - 1) * size;
    return { rows: list.slice(start, start + size), total: list.length };
  }, []);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "DropDownDataGrid", icon: "table_view" },
              ]}
            />
            <Text as="h1" variant="h2">
              DropDownDataGrid
            </Text>
            <Text variant="body2" muted>
              Tabular dropdown selector combining multi-column sorting, client or async paging, single or multi-select with inline chips and select-all checkboxes, density controls, and keyboard row navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-and-clearable"
              title="Basic, Sortable & Paged"
              description="Multi-column selection with sorting, paging summary, configurable page size options, and clearable trigger."
            >
              <Stack gap={10}>
                <FormField label="Edge PoP">
                  <DropDownDataGrid
                    rows={POPS}
                    columns={POP_COLUMNS}
                    getRowKey={(r) => r.id}
                    getRowLabel={(r) => `${r.name} (${r.region})`}
                    value={basicKey}
                    onChange={(k) => setBasicKey(k)}
                    clearable
                    allowSorting
                    pageSize={3}
                    pageSizeOptions={[3, 6]}
                    showPagingSummary
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected key: <code>{basicKey ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to match standard forms or compact toolbars."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, maxWidth: 380 }}>
                      <DropDownDataGrid
                        size={size}
                        rows={POPS}
                        columns={POP_COLUMNS.slice(0, 2)}
                        getRowKey={(r) => r.id}
                        getRowLabel={(r) => r.name}
                        value={sizeKey}
                        onChange={(k) => setSizeKey(k)}
                      />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-chips"
              title="Multiple Selection with Inline Chips & Select All"
              description="Enable multiple, chips, and allowSelectAll to display row checkboxes, header select-all, and removable inline chips inside the trigger."
            >
              <Stack gap={10}>
                <FormField label="Active PoPs (maxSelectedLabels=3)">
                  <DropDownDataGrid
                    multiple
                    chips
                    clearable
                    allowSelectAll
                    allowSorting
                    maxSelectedLabels={3}
                    selectedItemsText="{0} PoPs selected"
                    rows={POPS}
                    columns={POP_COLUMNS.slice(0, 3)}
                    getRowKey={(r) => r.id}
                    getRowLabel={(r) => r.name}
                    values={chipsKeys}
                    onValuesChange={(keys) => setChipsKeys(keys)}
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected keys: <code>{chipsKeys.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-summary"
              title="Multiple Selection Summary"
              description="Disable chips to show separator-joined labels up to maxSelectedLabels before collapsing to selectedItemsText."
            >
              <FormField label="Failover PoPs (chips=false, maxSelectedLabels=2)">
                <DropDownDataGrid
                  multiple
                  chips={false}
                  clearable
                  allowSelectAll
                  maxSelectedLabels={2}
                  separator=" · "
                  selectedItemsText="{0} PoPs selected"
                  rows={POPS}
                  columns={POP_COLUMNS.slice(0, 2)}
                  getRowKey={(r) => r.id}
                  getRowLabel={(r) => r.name}
                  values={summaryKeys}
                  onValuesChange={(keys) => setSummaryKeys(keys)}
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="density-and-gridlines"
              title="Density & GridLines"
              description="Tune table compactness with density and borders with gridLines."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <SelectBar
                    size="sm"
                    value={density}
                    onChange={(v) => setDensity(v as "default" | "compact")}
                    options={[
                      { value: "default", label: "Default" },
                      { value: "compact", label: "Compact" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={gridLines}
                    onChange={(v) =>
                      setGridLines(v as "default" | "both" | "horizontal" | "vertical" | "none")
                    }
                    options={[
                      { value: "default", label: "Default" },
                      { value: "horizontal", label: "Horizontal" },
                      { value: "both", label: "Both" },
                      { value: "none", label: "None" },
                    ]}
                  />
                </Stack>
                <FormField label="Configured Grid">
                  <DropDownDataGrid
                    density={density}
                    gridLines={gridLines}
                    rows={POPS}
                    columns={POP_COLUMNS}
                    getRowKey={(r) => r.id}
                    getRowLabel={(r) => `${r.name} (${r.region})`}
                    value={densityKey}
                    onChange={(k) => setDensityKey(k)}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="filtering-and-loaddata"
              title="Filtering Operators & Async LoadData"
              description="Configure client-side filterOperator and filterCaseSensitivity, or supply loadData with filterDelay and loadingTemplate for server-side paging and filtering."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <SelectBar
                    size="sm"
                    value={filterOp}
                    onChange={(v) => setFilterOp(v as StringFilterOperator)}
                    options={[
                      { value: "contains", label: "Contains" },
                      { value: "startsWith", label: "StartsWith" },
                      { value: "endsWith", label: "EndsWith" },
                    ]}
                  />
                  <CheckBox
                    checked={caseSensitive}
                    onChange={setCaseSensitive}
                    label="Case sensitive"
                  />
                </Stack>
                <FormField label="Client-Side Filtered Grid">
                  <DropDownDataGrid
                    clearable
                    filterOperator={filterOp}
                    filterCaseSensitivity={
                      (caseSensitive ? "caseSensitive" : "caseInsensitive") as FilterCaseSensitivity
                    }
                    emptyTemplate="No PoPs match that filter"
                    rows={POPS}
                    columns={POP_COLUMNS.slice(0, 3)}
                    getRowKey={(r) => r.id}
                    getRowLabel={(r) => r.name}
                    value={filterKey}
                    onChange={(k) => setFilterKey(k)}
                  />
                </FormField>
                <FormField label="Async LoadData (350ms simulated latency)">
                  <DropDownDataGrid
                    clearable
                    pageSize={3}
                    showPagingSummary
                    filterDelay={250}
                    loadData={loadRemote}
                    loadingTemplate="Fetching PoPs…"
                    emptyTemplate="No remote PoPs found"
                    rows={POPS}
                    columns={POP_COLUMNS.slice(0, 3)}
                    getRowKey={(r) => r.id}
                    getRowLabel={(r) => r.name}
                    value={remoteKey}
                    onChange={(k) => setRemoteKey(k)}
                    placeholder="Open to fetch PoPs…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="templates"
              title="Header, Footer & Custom Value Templates"
              description="Customize the selected trigger display with renderValue and add popup header/footer sections."
            >
              <FormField label="Primary Ingress">
                <DropDownDataGrid
                  clearable
                  rows={POPS}
                  columns={POP_COLUMNS}
                  getRowKey={(r) => r.id}
                  getRowLabel={(r) => r.name}
                  value={templateKey}
                  onChange={(k) => setTemplateKey(k)}
                  headerTemplate={<strong>Select an edge location</strong>}
                  footerTemplate={<span>Latency measured from origin</span>}
                  renderValue={(sel) =>
                    !Array.isArray(sel) ? (
                      <Stack orientation="horizontal" gap={6} align="center">
                        <Icon name="dns" size={14} />
                        <span>{sel.name}</span>
                        <Badge size="xs" severity="info">
                          {sel.latency} ms
                        </Badge>
                      </Stack>
                    ) : null
                  }
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="events-and-states"
              title="Disabled, Read-Only, Imperative Ref & Events"
              description="Open/close programmatically via DropDownDataGridHandle ref, log lifecycle events, and test disabled/readOnly states."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button size="sm" onClick={() => imperativeRef.current?.open()}>
                    Open via Ref
                  </Button>
                  <Button size="sm" onClick={() => imperativeRef.current?.close()}>
                    Close via Ref
                  </Button>
                  <Button size="sm" onClick={() => imperativeRef.current?.toggle()}>
                    Toggle via Ref
                  </Button>
                </Stack>
                <DropDownDataGrid
                  ref={imperativeRef}
                  clearable
                  rows={POPS}
                  columns={POP_COLUMNS.slice(0, 3)}
                  getRowKey={(r) => r.id}
                  getRowLabel={(r) => r.name}
                  value={eventKey}
                  onChange={(k) => {
                    setEventKey(k);
                    logEvent(`onChange -> ${k ?? "null"}`);
                  }}
                  onOpen={() => logEvent("onOpen")}
                  onClose={() => logEvent("onClose")}
                />
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Event Log
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Disabled">
                      <DropDownDataGrid
                        disabled
                        rows={POPS}
                        columns={POP_COLUMNS.slice(0, 2)}
                        getRowKey={(r) => r.id}
                        getRowLabel={(r) => r.name}
                        value="pop-1"
                        onChange={() => {}}
                      />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <DropDownDataGrid
                        readOnly
                        rows={POPS}
                        columns={POP_COLUMNS.slice(0, 2)}
                        getRowKey={(r) => r.id}
                        getRowLabel={(r) => r.name}
                        value="pop-2"
                        onChange={() => {}}
                      />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard shortcuts matching Radzen Blazor DropDownDataGrid behavior."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row) => (
                    <TableRow key={row.key}>
                      <TableCell>
                        <code>{row.key}</code>
                      </TableCell>
                      <TableCell>{row.action}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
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
            { id: "basic-and-clearable", label: "Basic, Sortable & Paged" },
            { id: "sizes", label: "Sizes" },
            { id: "multiple-chips", label: "Multiple Chips & Select All" },
            { id: "multiple-summary", label: "Multiple Summary" },
            { id: "density-and-gridlines", label: "Density & GridLines" },
            { id: "filtering-and-loaddata", label: "Filtering & LoadData" },
            { id: "templates", label: "Templates" },
            { id: "events-and-states", label: "Events, Ref & States" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
