import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  SelectBar,
  type SelectBarSize,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  Toc,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SIZES: { label: string; size: SelectBarSize }[] = [
  { label: "Large (lg)", size: "lg" },
  { label: "Medium (md)", size: "md" },
  { label: "Small (sm)", size: "sm" },
  { label: "Extra Small (xs)", size: "xs" },
];

const REGION_BADGE_IMAGES = {
  us: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='%232563eb'/><text x='12' y='16' font-size='10' font-family='sans-serif' font-weight='700' text-anchor='middle' fill='white'>US</text></svg>",
  eu: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='%23059669'/><text x='12' y='16' font-size='10' font-family='sans-serif' font-weight='700' text-anchor='middle' fill='white'>EU</text></svg>",
  ap: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='10' fill='%23d97706'/><text x='12' y='16' font-size='10' font-family='sans-serif' font-weight='700' text-anchor='middle' fill='white'>AP</text></svg>",
};

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus into or out of the SelectBar (landing on the selected option)." },
  {
    key: "ArrowRight / ArrowDown",
    action: "Focus the next enabled option (wrapping to the first); auto-selects in single mode.",
  },
  {
    key: "ArrowLeft / ArrowUp",
    action: "Focus the previous enabled option (wrapping to the last); auto-selects in single mode.",
  },
  {
    key: "Home / End",
    action: "Focus the first or last enabled option; auto-selects in single mode.",
  },
  {
    key: "Space / Enter (single)",
    action: "Select the focused option.",
  },
  {
    key: "Space / Enter (multiple)",
    action: "Toggle selection of the focused option.",
  },
];

export function SelectBarPage() {
  const [single, setSingle] = useState("day");
  const [multi, setMulti] = useState<string[]>(["bold", "italic"]);
  const [sizeVal, setSizeVal] = useState("list");
  const [verticalVal, setVerticalVal] = useState("overview");
  const [iconVal, setIconVal] = useState("left");
  const [iconOnlyVal, setIconOnlyVal] = useState("grid");
  const [imageVal, setImageVal] = useState("us");
  const [templateVal, setTemplateVal] = useState("pro");
  const [partialDisabledVal, setPartialDisabledVal] = useState("a");
  const [events, setEvents] = useState<string[]>([]);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "SelectBar", icon: "view_week" },
              ]}
            />
            <Text as="h1" variant="h2">
              SelectBar
            </Text>
            <Text variant="body2" muted>
              Connected segmented button selector supporting single and multiple selection, horizontal and vertical orientations, sizes, icons, images, custom templates, and roving keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="single-selection"
              title="Single Selection"
              description="Default single-choice segmented bar using radiogroup/radio semantics with immediate arrow-key selection."
            >
              <Stack gap={10}>
                <SelectBar
                  value={single}
                  onChange={(next) => {
                    setSingle(next);
                    setEvents((prev) => [`Selected: ${next}`, ...prev].slice(0, 5));
                  }}
                  options={[
                    { value: "day", label: "Day" },
                    { value: "week", label: "Week" },
                    { value: "month", label: "Month" },
                    { value: "year", label: "Year" },
                  ]}
                />
                <Text variant="caption" muted>
                  Value: <code>{single}</code>
                </Text>
                {events.length > 0 ? (
                  <Card variant="outlined" padding="sm">
                    <Stack gap={4}>
                      <Text variant="overline" muted>
                        Recent changes
                      </Text>
                      {events.map((msg, i) => (
                        <Text key={`${msg}-${i}`} variant="caption" muted>
                          {msg}
                        </Text>
                      ))}
                    </Stack>
                  </Card>
                ) : null}
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-selection"
              title="Multiple Selection"
              description="Enable multiple to toggle independent segments using toolbar/aria-pressed semantics."
            >
              <Stack gap={10}>
                <SelectBar
                  multiple
                  value={multi}
                  onChange={setMulti}
                  options={[
                    { value: "bold", label: "Bold", icon: "format_bold" },
                    { value: "italic", label: "Italic", icon: "format_italic" },
                    { value: "underline", label: "Underline", icon: "format_underlined" },
                    { value: "strike", label: "Strike", icon: "strikethrough_s" },
                  ]}
                />
                <Text variant="caption" muted>
                  Active formats: <code>{multi.join(", ") || "none"}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="sizes"
              title="Sizes"
              description="Use size (lg, md, sm, xs) to match toolbar or form density."
            >
              <Stack gap={12}>
                {SIZES.map(({ label, size }) => (
                  <Stack key={size} orientation="horizontal" gap={12} align="center" wrap>
                    <div style={{ width: 120 }}>
                      <Text variant="caption" muted>
                        {label}
                      </Text>
                    </div>
                    <SelectBar
                      size={size}
                      value={sizeVal}
                      onChange={setSizeVal}
                      options={[
                        { value: "list", label: "List", icon: "view_list" },
                        { value: "grid", label: "Grid", icon: "grid_view" },
                        { value: "board", label: "Board", icon: "view_kanban" },
                      ]}
                    />
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection
              id="orientation"
              title="Vertical Orientation"
              description="Set orientation='vertical' to stack connected segments vertically."
            >
              <Stack orientation="horizontal" gap={24} align="start" wrap>
                <SelectBar
                  orientation="vertical"
                  value={verticalVal}
                  onChange={setVerticalVal}
                  options={[
                    { value: "overview", label: "Overview", icon: "dashboard" },
                    { value: "metrics", label: "Metrics", icon: "monitoring" },
                    { value: "logs", label: "Logs", icon: "terminal" },
                    { value: "settings", label: "Settings", icon: "settings" },
                  ]}
                />
                <Text variant="caption" muted>
                  Active section: <code>{verticalVal}</code>
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="icons-images-templates"
              title="Icons, Images & Custom Template"
              description="Attach Material Symbol names (with text or icon-only via ariaLabel), images via imageUrl, or custom layouts with renderOption."
            >
              <Stack gap={14}>
                <SelectBar
                  value={iconVal}
                  onChange={setIconVal}
                  options={[
                    { value: "left", label: "Left", icon: "format_align_left" },
                    { value: "center", label: "Center", icon: "format_align_center" },
                    { value: "right", label: "Right", icon: "format_align_right" },
                    { value: "justify", label: "Justify", icon: "format_align_justify" },
                  ]}
                />

                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <SelectBar
                    aria-label="View mode"
                    value={iconOnlyVal}
                    onChange={setIconOnlyVal}
                    options={[
                      { value: "list", icon: "view_list", ariaLabel: "List view" },
                      { value: "grid", icon: "grid_view", ariaLabel: "Grid view" },
                      { value: "table", icon: "table_rows", ariaLabel: "Table view" },
                    ]}
                  />
                  <Text variant="caption" muted>
                    Icon-only: <code>{iconOnlyVal}</code>
                  </Text>
                </Stack>

                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <SelectBar
                    value={imageVal}
                    onChange={setImageVal}
                    options={[
                      {
                        value: "us",
                        label: "US East",
                        imageUrl: REGION_BADGE_IMAGES.us,
                        imageAlt: "US region",
                      },
                      {
                        value: "eu",
                        label: "EU West",
                        imageUrl: REGION_BADGE_IMAGES.eu,
                        imageAlt: "EU region",
                      },
                      {
                        value: "ap",
                        label: "AP South",
                        imageUrl: REGION_BADGE_IMAGES.ap,
                        imageAlt: "AP region",
                      },
                    ]}
                  />
                  <Text variant="caption" muted>
                    Region: <code>{imageVal}</code>
                  </Text>
                </Stack>

                <SelectBar
                  value={templateVal}
                  onChange={setTemplateVal}
                  options={[
                    { value: "free", label: "Free" },
                    { value: "pro", label: "Pro" },
                    { value: "team", label: "Team" },
                  ]}
                  renderOption={(opt, active) => (
                    <Stack orientation="horizontal" gap={6} align="center">
                      <span>{opt.label}</span>
                      {opt.value === "pro" ? (
                        <Badge severity={active ? "primary" : "info"} size="xs">
                          Popular
                        </Badge>
                      ) : null}
                    </Stack>
                  )}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="disabled-and-readonly"
              title="Disabled & Read-Only"
              description="Disable individual options, hide options with visible={false}, disable the whole bar, or lock changes with readOnly."
            >
              <Stack gap={12}>
                <SelectBar
                  value={partialDisabledVal}
                  onChange={setPartialDisabledVal}
                  options={[
                    { value: "a", label: "Available" },
                    { value: "b", label: "Disabled Item", disabled: true },
                    { value: "c", label: "Hidden Item", visible: false },
                    { value: "d", label: "Also Available" },
                  ]}
                />
                <Stack orientation="horizontal" gap={16} wrap>
                  <SelectBar
                    disabled
                    value="a"
                    onChange={() => {}}
                    options={[
                      { value: "a", label: "Disabled" },
                      { value: "b", label: "Control" },
                    ]}
                  />
                  <SelectBar
                    readOnly
                    value="a"
                    onChange={() => {}}
                    options={[
                      { value: "a", label: "Read-only" },
                      { value: "b", label: "Locked" },
                    ]}
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Supports roving tabindex with Arrow (RTL-aware), Home, End, Space, and Enter keys."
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
            { id: "single-selection", label: "Single Selection" },
            { id: "multiple-selection", label: "Multiple Selection" },
            { id: "sizes", label: "Sizes" },
            { id: "orientation", label: "Vertical Orientation" },
            { id: "icons-images-templates", label: "Icons, Images & Template" },
            { id: "disabled-and-readonly", label: "Disabled & Read-Only" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
