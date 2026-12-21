import { useMemo, useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  ListBox,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
  type ListBoxOption,
  type ListBoxSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const REGIONS: ListBoxOption[] = [
  { value: "ap-south", label: "AP South (Mumbai)" },
  { value: "ap-northeast", label: "AP Northeast (Tokyo)" },
  { value: "eu-west", label: "EU West (Ireland)" },
  { value: "eu-central", label: "EU Central (Frankfurt)" },
  { value: "us-east", label: "US East (Virginia)" },
  { value: "us-west", label: "US West (Oregon)" },
];

interface Member {
  id: number;
  name: string;
  role: string;
}

const MEMBERS: ListBoxOption<Member>[] = [
  { value: { id: 1, name: "Asha Rao", role: "Owner" }, label: "Asha Rao" },
  { value: { id: 2, name: "Dev Patel", role: "Admin" }, label: "Dev Patel" },
  { value: { id: 3, name: "Maya Lin", role: "Editor" }, label: "Maya Lin" },
  { value: { id: 4, name: "Samir Khan", role: "Viewer" }, label: "Samir Khan" },
];

const LARGE_ITEMS: ListBoxOption[] = Array.from({ length: 500 }, (_, i) => ({
  value: `item-${i + 1}`,
  label: `Service Node ${String(i + 1).padStart(3, "0")}`,
}));

const SIZES: { label: string; size: ListBoxSize }[] = [
  { label: "Extra Small (xs)", size: "xs" },
  { label: "Small (sm)", size: "sm" },
  { label: "Medium (md)", size: "md" },
  { label: "Large (lg)", size: "lg" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate to the ListBox options." },
  { key: "Space / Enter", action: "Select or toggle the focused option." },
  { key: "ArrowDown / ArrowRight", action: "Focus next option (also selects in single-select mode)." },
  { key: "ArrowUp / ArrowLeft", action: "Focus previous option (also selects in single-select mode)." },
  { key: "Home / End", action: "Jump to first or last enabled option." },
  { key: "Delete", action: "Clear selection when clearable is enabled." },
  { key: "Ctrl + A", action: "Toggle Select All in multiple mode when selectAll is enabled." },
  { key: "Alphanumeric", action: "Jump to next option starting with the typed key." },
];

export function ListBoxPage({ onAction }: { onAction: (msg: string) => void }) {
  const [singleVal, setSingleVal] = useState<string | null>("ap-south");
  const [multiVal, setMultiVal] = useState<string[]>(["ap-south", "eu-west"]);
  const [memberVal, setMemberVal] = useState<Member | null>({ id: 1, name: "Asha Rao", role: "Owner" });
  const [operator, setOperator] = useState<"contains" | "startsWith" | "endsWith">("contains");
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [asyncVal, setAsyncVal] = useState<string | null>(null);
  const [manualLoading, setManualLoading] = useState(false);
  const [virtualVal, setVirtualVal] = useState<string | null>("item-1");
  const [sizeVal, setSizeVal] = useState<string | null>("eu-west");

  const loadRegions = useMemo(
    () => (q: string) =>
      new Promise<ListBoxOption[]>((resolve) => {
        setTimeout(() => {
          const lower = q.trim().toLowerCase();
          resolve(
            lower ? REGIONS.filter((r) => r.label.toLowerCase().includes(lower)) : REGIONS,
          );
        }, 350);
      }),
    [],
  );

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Data", icon: "dataset" },
                { label: "ListBox", icon: "format_list_bulleted" },
              ]}
            />
            <Text as="h1" variant="h2">
              ListBox
            </Text>
            <Text variant="body2" muted>
              Always-visible selectable list supporting single and multiple selection, select-all, filtering operators, async loadData, virtualization, templates, sizes, and full keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic"
              title="Basic & Clearable"
              description="Bind value and onChange for single selection. Enable clearable to support clearing with Delete."
            >
              <Stack gap={8}>
                <ListBox
                  options={REGIONS}
                  value={singleVal}
                  clearable
                  searchable
                  onChange={(v) => {
                    const next = v as string | null;
                    setSingleVal(next);
                    onAction(`ListBox: ${next ?? "null"}`);
                  }}
                />
                <Text variant="caption" muted>
                  Selected: <code>{singleVal ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple"
              title="Multiple Selection & Select All"
              description="Enable multiple and selectAll with an indeterminate checkbox and Ctrl+A shortcut."
            >
              <Stack gap={8}>
                <ListBox
                  multiple
                  selectAll
                  searchable
                  options={REGIONS}
                  value={multiVal}
                  onChange={(v) => setMultiVal((v as string[]) ?? [])}
                />
                <Text variant="caption" muted>
                  Selected ({multiVal.length}): <code>{multiVal.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-objects"
              title="Custom Objects & Template"
              description="Use isOptionEqual for object values and renderOption for rich item layouts."
            >
              <Stack gap={8}>
                <ListBox
                  options={MEMBERS}
                  value={memberVal}
                  isOptionEqual={(a, b) => a.id === b.id}
                  headerTemplate={
                    <Text variant="caption" muted>
                      Project Members ({MEMBERS.length})
                    </Text>
                  }
                  renderOption={(opt) => (
                    <Stack orientation="horizontal" justify="space-between" align="center" style={{ width: "100%" }}>
                      <span>{opt.value.name}</span>
                      <Badge size="xs" variant="outlined">
                        {opt.value.role}
                      </Badge>
                    </Stack>
                  )}
                  onChange={(v) => setMemberVal(v as Member | null)}
                />
                <Text variant="caption" muted>
                  Selected member: <code>{memberVal ? `${memberVal.name} (#${memberVal.id})` : "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="filtering"
              title="Filtering Operator & Case Sensitivity"
              description="Switch between contains, startsWith, and endsWith, or enable case-sensitive matching."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} align="center" wrap>
                  {(["contains", "startsWith", "endsWith"] as const).map((op) => (
                    <Button
                      key={op}
                      size="xs"
                      variant={operator === op ? "filled" : "outlined"}
                      onClick={() => setOperator(op)}
                    >
                      {op}
                    </Button>
                  ))}
                  <Switch
                    checked={caseSensitive}
                    onChange={setCaseSensitive}
                    label="Case sensitive"
                  />
                </Stack>
                <ListBox
                  searchable
                  filterOperator={operator}
                  filterCaseSensitivity={caseSensitive ? "caseSensitive" : "caseInsensitive"}
                  options={REGIONS}
                  value={singleVal}
                  onChange={(v) => setSingleVal(v as string | null)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="loading"
              title="Async loadData & Loading Indicator"
              description="Fetch options asynchronously via loadData or toggle isLoading with a custom loadingTemplate."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8}>
                  <Button
                    size="xs"
                    variant="outlined"
                    onClick={() => setManualLoading((v) => !v)}
                  >
                    {manualLoading ? "Stop Loading" : "Simulate Loading"}
                  </Button>
                </Stack>
                <ListBox
                  searchable
                  loadData={loadRegions}
                  isLoading={manualLoading}
                  loadingTemplate={<Text variant="caption" muted>Fetching regions…</Text>}
                  options={[]}
                  value={asyncVal}
                  onChange={(v) => setAsyncVal(v as string | null)}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="virtualization"
              title="Virtualization (500 items)"
              description="Enable virtualize to render only the visible window of rows for large datasets."
            >
              <Stack gap={8}>
                <ListBox
                  virtualize
                  itemHeight={34}
                  maxHeight={220}
                  searchable
                  options={LARGE_ITEMS}
                  value={virtualVal}
                  onChange={(v) => setVirtualVal(v as string | null)}
                />
                <Text variant="caption" muted>
                  Selected: <code>{virtualVal ?? "null"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="states"
              title="Sizes, Invalid, Read-Only & Disabled"
              description="Adjust option density with size (xs–lg), highlight errors with invalid, and lock interaction with readOnly or disabled."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} wrap>
                  {SIZES.map(({ label, size }) => (
                    <div key={size} style={{ flex: 1, minWidth: 180 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                      <ListBox
                        size={size}
                        maxHeight={130}
                        options={REGIONS.slice(0, 3)}
                        value={sizeVal}
                        onChange={(v) => setSizeVal(v as string | null)}
                      />
                    </div>
                  ))}
                </Stack>
                <Stack orientation="horizontal" gap={12} wrap>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <Text variant="caption" muted>
                      Invalid
                    </Text>
                    <ListBox
                      invalid
                      maxHeight={130}
                      options={REGIONS.slice(0, 3)}
                      value={null}
                      onChange={() => {}}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <Text variant="caption" muted>
                      Read-only
                    </Text>
                    <ListBox
                      readOnly
                      maxHeight={130}
                      options={REGIONS.slice(0, 3)}
                      value="ap-south"
                      onChange={() => {}}
                    />
                  </div>
                  <div style={{ flex: 1, minWidth: 180 }}>
                    <Text variant="caption" muted>
                      Disabled
                    </Text>
                    <ListBox
                      disabled
                      maxHeight={130}
                      options={REGIONS.slice(0, 3)}
                      value="ap-south"
                      onChange={() => {}}
                    />
                  </div>
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Keyboard shortcuts matching Radzen Blazor ListBox."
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
            { id: "basic", label: "Basic & Clearable" },
            { id: "multiple", label: "Multiple & Select All" },
            { id: "custom-objects", label: "Custom Objects & Template" },
            { id: "filtering", label: "Filtering Options" },
            { id: "loading", label: "Async & Loading" },
            { id: "virtualization", label: "Virtualization" },
            { id: "states", label: "Sizes & States" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
