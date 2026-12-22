import { useCallback, useRef, useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  CheckBox,
  DropDown,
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
  type DropDownHandle,
  type DropDownOption,
  type DropDownSize,
  type FilterCaseSensitivity,
  type StringFilterOperator,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const REGIONS: DropDownOption<string>[] = [
  { value: "us-east", label: "US East (Virginia)", group: "Americas" },
  { value: "us-west", label: "US West (Oregon)", group: "Americas" },
  { value: "eu-west", label: "EU West (Ireland)", group: "Europe" },
  { value: "eu-central", label: "EU Central (Frankfurt)", group: "Europe" },
  { value: "ap-south", label: "AP South (Mumbai)", group: "Asia Pacific" },
  { value: "ap-northeast", label: "AP Northeast (Tokyo)", group: "Asia Pacific" },
];

const ZONES_BY_REGION: Record<string, DropDownOption<string>[]> = {
  "us-east": [
    { value: "us-east-1a", label: "us-east-1a" },
    { value: "us-east-1b", label: "us-east-1b" },
    { value: "us-east-1c", label: "us-east-1c" },
  ],
  "us-west": [
    { value: "us-west-2a", label: "us-west-2a" },
    { value: "us-west-2b", label: "us-west-2b" },
  ],
  "eu-west": [
    { value: "eu-west-1a", label: "eu-west-1a" },
    { value: "eu-west-1b", label: "eu-west-1b" },
  ],
  "eu-central": [
    { value: "eu-central-1a", label: "eu-central-1a" },
    { value: "eu-central-1b", label: "eu-central-1b" },
  ],
  "ap-south": [
    { value: "ap-south-1a", label: "ap-south-1a" },
    { value: "ap-south-1b", label: "ap-south-1b" },
  ],
  "ap-northeast": [
    { value: "ap-northeast-1a", label: "ap-northeast-1a" },
    { value: "ap-northeast-1c", label: "ap-northeast-1c" },
  ],
};

const PLANS: DropDownOption<string>[] = [
  { value: "starter", label: "Starter" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
  { value: "legacy", label: "Legacy (Unavailable)", disabled: true },
];

interface RegionObj {
  code: string;
  name: string;
}

const REGION_OBJECTS: DropDownOption<RegionObj>[] = [
  { value: { code: "us-east", name: "US East" }, label: "US East (Virginia)" },
  { value: { code: "eu-central", name: "EU Central" }, label: "EU Central (Frankfurt)" },
  { value: { code: "ap-south", name: "AP South" }, label: "AP South (Mumbai)" },
];

const LARGE_ITEMS: DropDownOption<string>[] = Array.from({ length: 500 }, (_, i) => ({
  value: `item-${i + 1}`,
  label: `Item #${String(i + 1).padStart(3, "0")} — Sensor Node`,
}));

const SIZES: { label: string; size: DropDownSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Alt + ArrowDown", action: "Open the DropDown popup." },
  { key: "Alt + ArrowUp", action: "Close the DropDown popup." },
  { key: "Enter / Space (closed)", action: "Toggle the DropDown popup." },
  {
    key: "ArrowDown / ArrowRight (closed)",
    action: "Single selection: select the next enabled option. Multiple: open the popup.",
  },
  {
    key: "ArrowUp / ArrowLeft (closed)",
    action: "Single selection: select the previous enabled option. Multiple: open the popup.",
  },
  { key: "ArrowDown / ArrowRight (open)", action: "Focus the next enabled option." },
  { key: "ArrowUp / ArrowLeft (open)", action: "Focus the previous enabled option." },
  { key: "Home / End", action: "Focus the first or last enabled option." },
  { key: "Enter / Space (open)", action: "Select (single) or toggle (multiple) the focused option." },
  { key: "Escape / Tab", action: "Close the popup and return focus." },
  { key: "Delete / Backspace", action: "Clear the selection when clearable is enabled." },
  { key: "Ctrl/Cmd + A", action: "Toggle Select All when multiple and allowSelectAll are enabled." },
  { key: "Printable character", action: "Jump to the next enabled option starting with that character." },
];

export function DropDownPage() {
  const [basic, setBasic] = useState<string | null>("ap-south");
  const [sizeVal, setSizeVal] = useState<string | null>("pro");
  const [chipsVal, setChipsVal] = useState<string[]>(["us-east", "eu-west"]);
  const [summaryVal, setSummaryVal] = useState<string[]>(["us-east", "eu-west", "ap-south"]);
  const [groupSingle, setGroupSingle] = useState<string | null>("eu-central");
  const [groupMulti, setGroupMulti] = useState<string[]>(["us-east", "ap-northeast"]);
  const [filterOp, setFilterOp] = useState<StringFilterOperator>("contains");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [filterVal, setFilterVal] = useState<string | null>(null);
  const [remoteVal, setRemoteVal] = useState<string | null>(null);
  const [isLoadingDemo, setIsLoadingDemo] = useState(true);
  const [loadingVal, setLoadingVal] = useState<string | null>(null);
  const [virtualVal, setVirtualVal] = useState<string | null>("item-42");
  const [objVal, setObjVal] = useState<RegionObj | null>({ code: "eu-central", name: "EU Central" });
  const [templateVal, setTemplateVal] = useState<string | null>("pro");
  const [editableVal, setEditableVal] = useState<string | null>("us-east");
  const [eventVal, setEventVal] = useState<string | null>("starter");
  const [events, setEvents] = useState<string[]>([]);
  const [cascadeRegion, setCascadeRegion] = useState<string | null>("us-east");
  const [cascadeZone, setCascadeZone] = useState<string | null>("us-east-1a");
  const imperativeRef = useRef<DropDownHandle>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const loadRemote = useCallback(async (query: string) => {
    await new Promise((r) => setTimeout(r, 350));
    const q = query.trim().toLowerCase();
    return q ? REGIONS.filter((r) => r.label.toLowerCase().includes(q)) : REGIONS;
  }, []);

  const availableZones = cascadeRegion ? (ZONES_BY_REGION[cascadeRegion] ?? []) : [];

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "DropDown", icon: "arrow_drop_down" },
              ]}
            />
            <Text as="h1" variant="h2">
              DropDown
            </Text>
            <Text variant="body2" muted>
              Select and combobox control with single or multiple selection, inline removable chips, option grouping, configurable filtering, async LoadData, virtualization, custom object equality, templates, editable input, and full keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-and-clearable"
              title="Basic & Clearable"
              description="Bind value and onChange for single selection, with clearable to allow deselecting via button or Delete/Backspace."
            >
              <Stack gap={10}>
                <FormField label="Target Region">
                  <DropDown
                    clearable
                    options={REGIONS}
                    value={basic}
                    onChange={setBasic}
                    placeholder="Choose a region…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected value: <code>{basic ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to match dense toolbars or standard form layouts."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <div style={{ flex: 1, maxWidth: 360 }}>
                      <DropDown
                        size={size}
                        options={PLANS}
                        value={sizeVal}
                        onChange={setSizeVal}
                      />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-chips"
              title="Multiple Selection with Inline Chips"
              description="Enable multiple and chips (default true) to display removable chips inside the trigger box, collapsing to summary text once maxSelectedLabels is exceeded."
            >
              <Stack gap={10}>
                <FormField label="Primary Regions (maxSelectedLabels=3)">
                  <DropDown
                    multiple
                    searchable
                    clearable
                    allowSelectAll
                    chips
                    maxSelectedLabels={3}
                    selectedItemsText="{0} regions selected"
                    options={REGIONS}
                    values={chipsVal}
                    onValuesChange={setChipsVal}
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected: <code>{chipsVal.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-summary"
              title="Multiple Selection Summary & Select All"
              description="Disable chips to show a separator-joined label list up to maxSelectedLabels, switching to selectedItemsText when exceeded."
            >
              <FormField label="Replication Targets (chips=false, maxSelectedLabels=2)">
                <DropDown
                  multiple
                  searchable
                  clearable
                  allowSelectAll
                  selectAllText="Select all regions"
                  chips={false}
                  maxSelectedLabels={2}
                  separator=" · "
                  selectedItemsText="{0} targets selected"
                  options={REGIONS}
                  values={summaryVal}
                  onValuesChange={setSummaryVal}
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="grouping"
              title="Option Grouping"
              description="Set group on DropDownOption items to cluster options under section headers in single or multiple mode."
            >
              <Stack gap={12}>
                <FormField label="Single-Select Grouped">
                  <DropDown
                    searchable
                    clearable
                    options={REGIONS}
                    value={groupSingle}
                    onChange={setGroupSingle}
                    renderGroupHeader={(group) => (
                      <Stack orientation="horizontal" gap={6} align="center">
                        <Icon name="public" size={13} />
                        <span>{group}</span>
                      </Stack>
                    )}
                  />
                </FormField>
                <FormField label="Multi-Select Grouped">
                  <DropDown
                    multiple
                    searchable
                    allowSelectAll
                    options={REGIONS}
                    values={groupMulti}
                    onValuesChange={setGroupMulti}
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="filtering-and-loaddata"
              title="Filtering Operators & Async LoadData"
              description="Configure filterOperator and filterCaseSensitivity for client-side filtering, or supply loadData with filterDelay and loadingTemplate for remote search."
            >
              <Stack gap={14}>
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
                <FormField label="Client-Side Filtered">
                  <DropDown
                    searchable
                    clearable
                    filterPlaceholder="Type to filter…"
                    filterOperator={filterOp}
                    filterCaseSensitivity={
                      (caseSensitive ? "caseSensitive" : "caseInsensitive") as FilterCaseSensitivity
                    }
                    emptyTemplate="No regions match that filter"
                    options={REGIONS}
                    value={filterVal}
                    onChange={setFilterVal}
                  />
                </FormField>
                <FormField label="Async LoadData (350ms simulated latency)">
                  <DropDown
                    searchable
                    clearable
                    filterDelay={250}
                    loadData={loadRemote}
                    loadingTemplate="Fetching regions…"
                    emptyTemplate="No remote matches"
                    options={REGIONS}
                    value={remoteVal}
                    onChange={setRemoteVal}
                    placeholder="Open to fetch regions…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="loading"
              title="Loading Indicator"
              description="Toggle isLoading with loadingTemplate to show a custom loading state while data is being fetched."
            >
              <Stack gap={10}>
                <CheckBox
                  checked={isLoadingDemo}
                  onChange={setIsLoadingDemo}
                  label="Simulate loading state"
                />
                <FormField label="Regions">
                  <DropDown
                    isLoading={isLoadingDemo}
                    loadingTemplate="Loading available regions…"
                    options={REGIONS}
                    value={loadingVal}
                    onChange={setLoadingVal}
                    placeholder="Open to inspect loading state…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="virtualization"
              title="Virtualization (500 items)"
              description="Enable virtualize to window large flat option lists so only visible rows are mounted in the DOM."
            >
              <Stack gap={8}>
                <FormField label="Sensor Node">
                  <DropDown
                    virtualize
                    searchable
                    clearable
                    options={LARGE_ITEMS}
                    value={virtualVal}
                    onChange={setVirtualVal}
                    placeholder="Select from 500 items…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected: <code>{virtualVal ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-objects"
              title="Custom Objects & isOptionEqual"
              description="Bind object values directly and pass isOptionEqual so newly allocated object instances still match the active option."
            >
              <Stack gap={8}>
                <FormField label="Region Object">
                  <DropDown<RegionObj>
                    clearable
                    options={REGION_OBJECTS}
                    value={objVal}
                    onChange={setObjVal}
                    isOptionEqual={(a, b) => a.code === b.code}
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected code: <code>{objVal?.code ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="templates"
              title="Custom Option, Value, Header & Footer Templates"
              description="Customize list rows with renderOption, selected trigger content with renderValue, and popup chrome with headerTemplate and footerTemplate."
            >
              <FormField label="Subscription Plan">
                <DropDown
                  clearable
                  options={PLANS}
                  value={templateVal}
                  onChange={setTemplateVal}
                  headerTemplate={<strong>Choose a tier</strong>}
                  footerTemplate={<span>Prices billed monthly</span>}
                  renderOption={(opt, selected) => (
                    <Stack orientation="horizontal" gap={8} align="center" justify="space-between">
                      <span>{opt.label}</span>
                      {opt.value === "pro" ? (
                        <Badge severity={selected ? "primary" : "info"} size="xs">
                          Recommended
                        </Badge>
                      ) : null}
                    </Stack>
                  )}
                  renderValue={(sel) =>
                    sel && !Array.isArray(sel) ? (
                      <Stack orientation="horizontal" gap={6} align="center">
                        <Icon name="workspace_premium" size={15} />
                        <span>{sel.label}</span>
                      </Stack>
                    ) : (
                      "Select a plan…"
                    )
                  }
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="editable"
              title="Editable Combobox"
              description="Set editable to let users type custom values directly into the trigger while still choosing from suggested options."
            >
              <Stack gap={8}>
                <FormField label="Custom or Preset Region">
                  <DropDown
                    editable
                    clearable
                    size="md"
                    options={REGIONS}
                    value={editableVal}
                    onChange={setEditableVal}
                    placeholder="Type or select…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Current value: <code>{editableVal ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="events-and-states"
              title="Disabled, Read-Only, Imperative Ref & Open/Close Events"
              description="Inspect onOpen/onClose lifecycle events, control the popup programmatically via ref, and lock interactions with disabled or readOnly."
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
                <DropDown
                  ref={imperativeRef}
                  openOnFocus
                  clearable
                  options={PLANS}
                  value={eventVal}
                  onChange={(v) => {
                    setEventVal(v);
                    logEvent(`onChange -> ${v ?? "null"}`);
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
                      <DropDown disabled options={PLANS} value="pro" onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <DropDown readOnly options={PLANS} value="enterprise" onChange={() => {}} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="cascading"
              title="Cascading DropDowns"
              description="Chain dependent DropDowns so changing the parent resets and updates the child options."
            >
              <Stack orientation="horizontal" gap={12} wrap>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <FormField label="Region">
                    <DropDown
                      options={REGIONS}
                      value={cascadeRegion}
                      onChange={(next) => {
                        setCascadeRegion(next);
                        const firstZone = next ? ZONES_BY_REGION[next]?.[0]?.value ?? null : null;
                        setCascadeZone(firstZone);
                      }}
                    />
                  </FormField>
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <FormField label="Availability Zone">
                    <DropDown
                      disabled={!cascadeRegion}
                      options={availableZones}
                      value={cascadeZone}
                      onChange={setCascadeZone}
                      placeholder="Select a region first…"
                    />
                  </FormField>
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Full keyboard support matching Radzen Blazor DropDown interactions."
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

      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "basic-and-clearable", label: "Basic & Clearable" },
            { id: "sizes", label: "Sizes" },
            { id: "multiple-chips", label: "Multiple Chips" },
            { id: "multiple-summary", label: "Summary & Select All" },
            { id: "grouping", label: "Option Grouping" },
            { id: "filtering-and-loaddata", label: "Filtering & LoadData" },
            { id: "loading", label: "Loading Indicator" },
            { id: "virtualization", label: "Virtualization" },
            { id: "custom-objects", label: "Custom Objects" },
            { id: "templates", label: "Templates" },
            { id: "editable", label: "Editable Combobox" },
            { id: "events-and-states", label: "Events, Ref & States" },
            { id: "cascading", label: "Cascading DropDowns" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
