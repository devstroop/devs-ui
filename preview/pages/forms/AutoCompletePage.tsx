import { useCallback, useRef, useState } from "react";
import {
  AutoComplete,
  Badge,
  Breadcrumb,
  Button,
  Card,
  CheckBox,
  FormField,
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
  type AutoCompleteHandle,
  type AutoCompleteSize,
  type FilterCaseSensitivity,
  type StringFilterOperator,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

interface ServiceItem {
  id: string;
  name: string;
  region: string;
  tier: "core" | "edge" | "data";
}

const REGIONS = [
  "ap-south (Mumbai)",
  "ap-northeast (Tokyo)",
  "eu-central (Frankfurt)",
  "eu-west (Ireland)",
  "us-east (Virginia)",
  "us-west (Oregon)",
];

const SERVICES: ServiceItem[] = [
  { id: "svc-auth", name: "Auth Gateway", region: "us-east", tier: "core" },
  { id: "svc-billing", name: "Billing Engine", region: "eu-central", tier: "core" },
  { id: "svc-cdn", name: "Edge CDN Router", region: "ap-south", tier: "edge" },
  { id: "svc-search", name: "Search Indexer", region: "us-west", tier: "data" },
  { id: "svc-stream", name: "Event Streamer", region: "eu-west", tier: "data" },
  { id: "svc-waf", name: "WAF Shield", region: "ap-northeast", tier: "edge" },
];

const SIZES: { label: string; size: AutoCompleteSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to the input. When open, commits the active suggestion and closes the popup." },
  { key: "ArrowDown", action: "Open the popup or move to the next suggestion." },
  { key: "ArrowUp", action: "Open the popup or move to the previous suggestion." },
  { key: "Home / End", action: "Jump to the first or last suggestion when the popup is open." },
  { key: "Enter", action: "Select the active suggestion and close the popup." },
  { key: "Escape", action: "Close the suggestion popup." },
];

export function AutoCompletePage() {
  const [basic, setBasic] = useState("ap-south (Mumbai)");
  const [sizeVal, setSizeVal] = useState("Auth Gateway");
  const [objectText, setObjectText] = useState("Edge CDN Router");
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(SERVICES[2]);
  const [templateVal, setTemplateVal] = useState("");
  const [filterOp, setFilterOp] = useState<StringFilterOperator>("startsWith");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [filterVal, setFilterVal] = useState("");
  const [remoteVal, setRemoteVal] = useState("");
  const [manualLoading, setManualLoading] = useState(false);
  const [openOnFocus, setOpenOnFocus] = useState(true);
  const [comboVal, setComboVal] = useState("us-east (Virginia)");
  const [comboError, setComboError] = useState<string | undefined>(undefined);
  const [multilineVal, setMultilineVal] = useState("");
  const [eventVal, setEventVal] = useState("");
  const [events, setEvents] = useState<string[]>([]);
  const imperativeRef = useRef<AutoCompleteHandle>(null);

  const logEvent = (msg: string) => {
    setEvents((prev) => [msg, ...prev].slice(0, 6));
  };

  const loadRemote = useCallback(async (query: string) => {
    await new Promise((r) => setTimeout(r, 350));
    const q = query.trim().toLowerCase();
    return q ? REGIONS.filter((r) => r.toLowerCase().includes(q)) : REGIONS;
  }, []);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "AutoComplete", icon: "search" },
              ]}
            />
            <Text as="h1" variant="h2">
              AutoComplete
            </Text>
            <Text variant="body2" muted>
              Free-text input with live suggestion filtering, object item selection, configurable filter operators, async LoadData, custom templates, multiline support, and full keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-and-clearable"
              title="Basic & Clearable"
              description="Bind value and onChange against a string array, with clearable to reset the input in one click."
            >
              <Stack gap={10}>
                <FormField label="Target Region">
                  <AutoComplete
                    clearable
                    options={REGIONS}
                    value={basic}
                    onChange={setBasic}
                    placeholder="Type a region…"
                    emptyTemplate="No matching region"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Current value: <code>{basic || '""'}</code>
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
                    <div style={{ flex: 1, maxWidth: 360 }}>
                      <AutoComplete
                        size={size}
                        options={SERVICES.map((s) => s.name)}
                        value={sizeVal}
                        onChange={setSizeVal}
                      />
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="selected-item"
              title="Object Data & Selected Item"
              description="Pass typed objects with getOptionLabel and onSelectedItemChange to track the selected record (resets to null when free text is edited)."
            >
              <Stack gap={10}>
                <FormField label="Service">
                  <AutoComplete
                    clearable
                    options={SERVICES}
                    value={objectText}
                    selectedItem={selectedService}
                    getOptionLabel={(s) => s.name}
                    onChange={setObjectText}
                    onSelectedItemChange={setSelectedService}
                    placeholder="Search services…"
                  />
                </FormField>
                <Text variant="caption" muted>
                  Selected object:{" "}
                  <code>
                    {selectedService
                      ? `${selectedService.id} (${selectedService.region} · ${selectedService.tier})`
                      : "null (free text)"}
                  </code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="templates"
              title="Custom Option, Header & Footer Templates"
              description="Customize each suggestion row with renderOption and add popup chrome with headerTemplate and footerTemplate."
            >
              <FormField label="Service Directory">
                <AutoComplete
                  clearable
                  options={SERVICES}
                  value={templateVal}
                  onChange={setTemplateVal}
                  getOptionLabel={(s) => s.name}
                  headerTemplate={<strong>Available Services</strong>}
                  footerTemplate={<span>{SERVICES.length} services registered</span>}
                  emptyTemplate="No services match your query"
                  renderOption={(svc) => (
                    <Stack orientation="horizontal" gap={8} align="center" justify="space-between" style={{ width: "100%" }}>
                      <span>{svc.name}</span>
                      <Badge
                        size="xs"
                        severity={svc.tier === "core" ? "primary" : svc.tier === "edge" ? "info" : "success"}
                      >
                        {svc.tier}
                      </Badge>
                    </Stack>
                  )}
                  placeholder="Pick a service…"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="filter-operator"
              title="Filter Operator, Case Sensitivity & MinLength"
              description="Switch between contains, startsWith, and endsWith with optional case sensitivity and minimum character threshold."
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
                <FormField label="Filtered Region (minLength=1)">
                  <AutoComplete
                    clearable
                    minLength={1}
                    openOnFocus={false}
                    filterOperator={filterOp}
                    filterCaseSensitivity={
                      (caseSensitive ? "caseSensitive" : "caseInsensitive") as FilterCaseSensitivity
                    }
                    options={REGIONS}
                    value={filterVal}
                    onChange={setFilterVal}
                    placeholder="Type at least 1 character…"
                    emptyTemplate="No matches for current filter"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="load-data-and-templates"
              title="Async LoadData, Loading & Empty Templates"
              description="Use loadData with filterDelay for debounced remote lookups, or control loading state directly via isLoading."
            >
              <Stack gap={12}>
                <CheckBox
                  checked={manualLoading}
                  onChange={setManualLoading}
                  label="Simulate external isLoading state"
                />
                <FormField label="Remote Region Lookup (350ms simulated latency)">
                  <AutoComplete
                    clearable
                    filterDelay={250}
                    isLoading={manualLoading}
                    loadData={loadRemote}
                    loadingTemplate="Fetching matching regions…"
                    emptyTemplate="No remote regions found"
                    value={remoteVal}
                    onChange={setRemoteVal}
                    placeholder="Focus or type to fetch…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="open-on-focus-and-combobox"
              title="Open on Focus & ComboBox Pattern"
              description="Toggle openOnFocus or validate on change to restrict free text to known entries."
            >
              <Stack gap={12}>
                <CheckBox
                  checked={openOnFocus}
                  onChange={setOpenOnFocus}
                  label="openOnFocus enabled"
                />
                <FormField label="Restricted Region (must match list)" error={comboError}>
                  <AutoComplete
                    clearable
                    openOnFocus={openOnFocus}
                    options={REGIONS}
                    value={comboVal}
                    onChange={(next) => {
                      setComboVal(next);
                      setComboError(
                        next && !REGIONS.includes(next)
                          ? "Please choose a valid region from the list."
                          : undefined,
                      );
                    }}
                    placeholder="Select or type a valid region…"
                  />
                </FormField>
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiline"
              title="Multiline & MaxLength"
              description="Set multiline to render a textarea with configurable rows and maxLength."
            >
              <FormField label="Deployment Notes (maxLength=120)">
                <AutoComplete
                  multiline
                  rows={3}
                  maxLength={120}
                  clearable
                  options={REGIONS}
                  value={multilineVal}
                  onChange={setMultilineVal}
                  placeholder="Type a region or multiline note…"
                />
              </FormField>
            </DemoSection>

            <DemoSection
              id="events-and-states"
              title="Disabled, Read-Only, Imperative Ref & Events"
              description="Control the popup programmatically with AutoCompleteHandle ref, log onOpen/onClose/onSelectOption events, and test disabled/readOnly states."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap>
                  <Button size="sm" onClick={() => imperativeRef.current?.focus()}>
                    Focus
                  </Button>
                  <Button size="sm" onClick={() => imperativeRef.current?.open()}>
                    Open via Ref
                  </Button>
                  <Button size="sm" onClick={() => imperativeRef.current?.close()}>
                    Close via Ref
                  </Button>
                </Stack>
                <AutoComplete
                  ref={imperativeRef}
                  clearable
                  options={REGIONS}
                  value={eventVal}
                  onChange={(v) => {
                    setEventVal(v);
                    logEvent(`onChange -> ${v || '""'}`);
                  }}
                  onSelectOption={(opt) => logEvent(`onSelectOption -> ${opt}`)}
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
                      <AutoComplete disabled options={REGIONS} value="us-east (Virginia)" onChange={() => {}} />
                    </FormField>
                  </div>
                  <div style={{ flex: 1, minWidth: 200 }}>
                    <FormField label="Read-only">
                      <AutoComplete readOnly options={REGIONS} value="eu-west (Ireland)" onChange={() => {}} />
                    </FormField>
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard navigation, filtering, and suggestion selection shortcuts."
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
            { id: "selected-item", label: "Object Data & Selected Item" },
            { id: "templates", label: "Templates" },
            { id: "filter-operator", label: "Filter Operator & MinLength" },
            { id: "load-data-and-templates", label: "Async LoadData & Loading" },
            { id: "open-on-focus-and-combobox", label: "Open on Focus & ComboBox" },
            { id: "multiline", label: "Multiline & MaxLength" },
            { id: "events-and-states", label: "Events, Ref & States" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
