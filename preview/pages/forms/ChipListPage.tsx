import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Button,
  ChipList,
  type ChipListItem,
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
  type UiSeverity,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const TOPIC_ITEMS: ChipListItem<string>[] = [
  { value: "react", label: "React", icon: "code" },
  { value: "ts", label: "TypeScript", icon: "data_object" },
  { value: "css", label: "CSS Layers", icon: "palette" },
  { value: "a11y", label: "Accessibility", icon: "accessibility_new" },
  { value: "testing", label: "Testing", icon: "verified" },
];

const PRIORITY_ITEMS: ChipListItem<string>[] = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "critical", label: "Critical" },
];

const INITIAL_FILTERS: ChipListItem<string>[] = [
  { value: "in-stock", label: "In Stock", icon: "inventory_2" },
  { value: "free-shipping", label: "Free Shipping", icon: "local_shipping" },
  { value: "on-sale", label: "On Sale", icon: "sell" },
  { value: "top-rated", label: "4+ Stars", icon: "star" },
];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus into or out of the ChipList." },
  { key: "ArrowRight / ArrowDown", action: "Move focus to the next enabled chip." },
  { key: "ArrowLeft / ArrowUp", action: "Move focus to the previous enabled chip." },
  { key: "Home / End", action: "Move focus to the first or last enabled chip." },
  { key: "Space / Enter", action: "Toggle selection of the focused chip." },
  { key: "Delete / Backspace", action: "Remove the focused chip when removable is enabled." },
];

export function ChipListPage() {
  const [topics, setTopics] = useState<string[]>(["react", "ts"]);
  const [variant, setVariant] = useState<UiVariant>("filled");
  const [severity, setSeverity] = useState<UiSeverity>("base");
  const [priority, setPriority] = useState<string[]>(["medium"]);
  const [filters, setFilters] = useState<ChipListItem<string>[]>(INITIAL_FILTERS);
  const [selectedFilters, setSelectedFilters] = useState<string[]>(["in-stock"]);
  const [templateSel, setTemplateSel] = useState<string[]>(["react"]);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "ChipList", icon: "style" },
              ]}
            />
            <Text as="h1" variant="h2">
              ChipList
            </Text>
            <Text variant="body2" muted>
              Accessible listbox container for single- or multi-select chips with roving arrow-key navigation, removal, and custom item templates.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="multiple-selection"
              title="Multiple Selection"
              description="Default multiple={true} allows selecting any combination of chips and forwards variant, severity, shade, and size."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} wrap align="center">
                  <SelectBar
                    size="sm"
                    value={variant}
                    onChange={(v) => setVariant(v as UiVariant)}
                    options={[
                      { value: "filled", label: "Filled" },
                      { value: "flat", label: "Flat" },
                      { value: "outlined", label: "Outlined" },
                      { value: "text", label: "Text" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={severity}
                    onChange={(v) => setSeverity(v as UiSeverity)}
                    options={[
                      { value: "base", label: "Base" },
                      { value: "primary", label: "Primary" },
                      { value: "success", label: "Success" },
                      { value: "info", label: "Info" },
                    ]}
                  />
                </Stack>
                <ChipList
                  items={TOPIC_ITEMS}
                  selectedValues={topics}
                  onSelectChange={setTopics}
                  variant={variant}
                  severity={severity}
                />
                <Text variant="caption" muted>
                  Selected: <code>{topics.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="single-selection"
              title="Single Selection"
              description="Set multiple={false} for single-choice chip selection."
            >
              <Stack gap={10}>
                <ChipList
                  items={PRIORITY_ITEMS}
                  selectedValues={priority}
                  multiple={false}
                  onSelectChange={setPriority}
                  variant="outlined"
                />
                <Text variant="caption" muted>
                  Selected priority: <code>{priority[0] ?? "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="removable-chips"
              title="Removable Chips"
              description="Enable removable to let users dismiss chips via click or Delete/Backspace."
            >
              <Stack gap={10}>
                <ChipList
                  items={filters}
                  selectedValues={selectedFilters}
                  removable
                  onSelectChange={setSelectedFilters}
                  onRemove={(val) => {
                    setFilters((prev) => prev.filter((f) => f.value !== val));
                    setSelectedFilters((prev) => prev.filter((v) => v !== val));
                  }}
                />
                {filters.length < INITIAL_FILTERS.length ? (
                  <div>
                    <Button
                      size="xs"
                      variant="outlined"
                      onClick={() => {
                        setFilters(INITIAL_FILTERS);
                        setSelectedFilters(["in-stock"]);
                      }}
                    >
                      Restore all chips
                    </Button>
                  </div>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="custom-template"
              title="Custom Template & Disabled State"
              description="Provide renderItem for custom chip contents, and disable individual items or the entire list."
            >
              <Stack gap={12}>
                <ChipList
                  items={[
                    { value: "react", label: "React" },
                    { value: "ts", label: "TypeScript" },
                    { value: "legacy", label: "Legacy (disabled)", disabled: true },
                  ]}
                  selectedValues={templateSel}
                  onSelectChange={setTemplateSel}
                  renderItem={(item, selected) => (
                    <Stack orientation="horizontal" gap={6} align="center">
                      <span>{item.label}</span>
                      {selected ? (
                        <Badge severity="success" size="xs">
                          on
                        </Badge>
                      ) : null}
                    </Stack>
                  )}
                />
                <ChipList
                  items={PRIORITY_ITEMS}
                  selectedValues={["high"]}
                  disabled
                  onSelectChange={() => {}}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="ChipList implements roving tabindex with arrow, Home, End, Space/Enter, and Delete/Backspace keys."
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
            { id: "multiple-selection", label: "Multiple Selection" },
            { id: "single-selection", label: "Single Selection" },
            { id: "removable-chips", label: "Removable Chips" },
            { id: "custom-template", label: "Custom Template & Disabled" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
