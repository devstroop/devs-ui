import { useState } from "react";
import {
  Breadcrumb,
  Button,
  Card,
  DropDown,
  SelectBar,
  Slider,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableRow,
  Text,
  TextBox,
  Toc,
  ToggleButton,
  Toolbar,
  ToolbarItem,
  ToolbarSeparator,
  ToolbarSpacer,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const VARIANT_OPTIONS: Array<{ label: string; value: UiVariant }> = [
  { label: "Filled", value: "filled" },
  { label: "Flat", value: "flat" },
  { label: "Outlined", value: "outlined" },
  { label: "Text", value: "text" },
];

const ALIGN_OPTIONS = [
  { label: "Left", value: "left", icon: "format_align_left" },
  { label: "Center", value: "center", icon: "format_align_center" },
  { label: "Right", value: "right", icon: "format_align_right" },
];

const FONT_OPTIONS = [
  { label: "Inter", value: "Inter, sans-serif" },
  { label: "Georgia", value: "Georgia, serif" },
  { label: "JetBrains Mono", value: "var(--dx-mono)" },
];

const KEYBOARD_SHORTCUTS = [
  {
    key: "Tab",
    action: "Move focus into the Toolbar (to the last focused control) or out of it.",
  },
  {
    key: "RightArrow / LeftArrow",
    action: "Move focus to the next or previous control in a horizontal Toolbar.",
  },
  {
    key: "DownArrow / UpArrow",
    action: "Move focus to the next or previous control in a vertical Toolbar.",
  },
  {
    key: "Home",
    action: "Move focus to the first control.",
  },
  {
    key: "End",
    action: "Move focus to the last control.",
  },
  {
    key: "Enter / Space",
    action: 'Activate the focused control. On the "More" button, toggle the overflow popup.',
  },
  {
    key: "DownArrow",
    action: 'On the "More" button, open the overflow popup and focus the first hidden control.',
  },
  {
    key: "Escape",
    action: 'Close the overflow popup and return focus to the "More" button.',
  },
];

export function ToolbarPage({ onAction }: { onAction: (msg: string) => void }) {
  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [align, setAlign] = useState<"left" | "center" | "right">("left");
  const [font, setFont] = useState<string>("Inter, sans-serif");
  const [variant, setVariant] = useState<UiVariant>("filled");
  const [overflowWidth, setOverflowWidth] = useState(65);
  const [pinned, setPinned] = useState(false);
  const [search, setSearch] = useState("");

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Toolbar", icon: "build" },
              ]}
            />
            <Text as="h1" variant="h2">
              Toolbar
            </Text>
            <Text variant="body2" muted>
              Groups buttons, toggles, selectors, and inputs into a single tab stop with roving arrow-key navigation, container variants, vertical layout, and responsive overflow menus.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="formatting-toolbar"
              title="Toolbar with Buttons, Toggles & Inputs"
              description="Group controls with ToolbarSeparator and push trailing actions to the end with ToolbarSpacer."
            >
              <Stack gap={16}>
                <Toolbar variant="outlined" aria-label="Text formatting">
                  <Button
                    icon="undo"
                    iconOnly
                    variant="text"
                    severity="base"
                    size="sm"
                    aria-label="Undo"
                    onClick={() => onAction("Undo")}
                  />
                  <Button
                    icon="redo"
                    iconOnly
                    variant="text"
                    severity="base"
                    size="sm"
                    aria-label="Redo"
                    onClick={() => onAction("Redo")}
                  />
                  <ToolbarSeparator />
                  <ToggleButton
                    pressed={bold}
                    onPressedChange={setBold}
                    icon="format_bold"
                    variant="text"
                    severity="base"
                    toggleSeverity="primary"
                    size="sm"
                    aria-label="Bold"
                  />
                  <ToggleButton
                    pressed={italic}
                    onPressedChange={setItalic}
                    icon="format_italic"
                    variant="text"
                    severity="base"
                    toggleSeverity="primary"
                    size="sm"
                    aria-label="Italic"
                  />
                  <ToggleButton
                    pressed={underline}
                    onPressedChange={setUnderline}
                    icon="format_underlined"
                    variant="text"
                    severity="base"
                    toggleSeverity="primary"
                    size="sm"
                    aria-label="Underline"
                  />
                  <ToolbarSeparator />
                  <SelectBar
                    options={ALIGN_OPTIONS}
                    value={align}
                    onChange={(v) => setAlign(v as "left" | "center" | "right")}
                  />
                  <ToolbarSeparator />
                  <div style={{ width: 150 }}>
                    <DropDown
                      options={FONT_OPTIONS}
                      value={font}
                      onChange={(v) => setFont(String(v))}
                    />
                  </div>
                  <ToolbarSpacer />
                  <Button
                    icon="save"
                    variant="flat"
                    severity="primary"
                    size="sm"
                    onClick={() => onAction("Save")}
                  >
                    Save
                  </Button>
                </Toolbar>

                <Text
                  variant="body1"
                  style={{
                    textAlign: align,
                    fontFamily: font,
                    fontWeight: bold ? 700 : 400,
                    fontStyle: italic ? "italic" : "normal",
                    textDecoration: underline ? "underline" : "none",
                  }}
                >
                  The quick brown fox jumps over the lazy dog.
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection
              id="toolbar-variants"
              title="Toolbar Variants"
              description="Switch between filled, flat, outlined, and text variants. Use variant='text' inside cards, panels, and dialogs."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <Text variant="caption" muted>Variant</Text>
                  <SelectBar
                    options={VARIANT_OPTIONS}
                    value={variant}
                    onChange={(v) => setVariant(v as UiVariant)}
                  />
                </Stack>

                <Toolbar variant={variant} aria-label="Variant preview">
                  <Button icon="undo" iconOnly variant="text" severity="base" size="sm" aria-label="Undo" />
                  <Button icon="redo" iconOnly variant="text" severity="base" size="sm" aria-label="Redo" />
                  <ToolbarSeparator />
                  <Button icon="format_bold" iconOnly variant="text" severity="base" size="sm" aria-label="Bold" />
                  <Button icon="format_italic" iconOnly variant="text" severity="base" size="sm" aria-label="Italic" />
                  <Button icon="format_underlined" iconOnly variant="text" severity="base" size="sm" aria-label="Underline" />
                  <ToolbarSeparator />
                  <Button icon="format_list_bulleted" iconOnly variant="text" severity="base" size="sm" aria-label="Bulleted list" />
                  <Button icon="format_list_numbered" iconOnly variant="text" severity="base" size="sm" aria-label="Numbered list" />
                  <Button icon="link" iconOnly variant="text" severity="base" size="sm" aria-label="Insert link" />
                </Toolbar>

                <Card style={{ maxWidth: 420 }}>
                  <Stack gap={8}>
                    <Toolbar variant="text" aria-label="Message actions">
                      <Text variant="subtitle1">Message</Text>
                      <ToolbarSpacer />
                      <Button icon="reply" iconOnly variant="text" severity="base" size="sm" aria-label="Reply" onClick={() => onAction("Reply")} />
                      <Button icon="forward" iconOnly variant="text" severity="base" size="sm" aria-label="Forward" onClick={() => onAction("Forward")} />
                      <ToolbarSeparator />
                      <Button icon="archive" iconOnly variant="text" severity="base" size="sm" aria-label="Archive" onClick={() => onAction("Archive")} />
                      <Button icon="delete" iconOnly variant="text" severity="danger" size="sm" aria-label="Delete" onClick={() => onAction("Delete")} />
                    </Toolbar>
                    <Text variant="body2" muted>
                      A text toolbar renders without a container border or background so it blends into cards and dialogs.
                    </Text>
                  </Stack>
                </Card>
              </Stack>
            </DemoSection>

            <DemoSection
              id="overflow-menu"
              title="Overflow Menu & ToolbarItem Priority"
              description="Drag the width slider to see overflowMode='menu' move items into a live popup. Save has overflow='never', Cut/Copy/Paste have overflowOrder={-1}, and Settings has overflow='always'."
            >
              <Stack gap={16}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  <Text variant="caption" muted>Toolbar width</Text>
                  <div style={{ width: 200 }}>
                    <Slider
                      value={overflowWidth}
                      min={25}
                      max={100}
                      onChange={setOverflowWidth}
                    />
                  </div>
                  <Text variant="caption">{overflowWidth}%</Text>
                </Stack>

                <Toolbar
                  overflowMode="menu"
                  aria-label="Document actions"
                  style={{ width: `${overflowWidth}%` }}
                >
                  <Button icon="add" variant="text" severity="base" size="sm" onClick={() => onAction("New")}>
                    New
                  </Button>
                  <Button icon="folder_open" variant="text" severity="base" size="sm" onClick={() => onAction("Open")}>
                    Open
                  </Button>
                  <ToolbarItem overflow="never">
                    <Button icon="save" variant="text" severity="base" size="sm" onClick={() => onAction("Save")}>
                      Save
                    </Button>
                  </ToolbarItem>
                  <ToolbarSeparator />
                  <ToolbarItem overflowOrder={-1}>
                    <Button icon="content_cut" variant="text" severity="base" size="sm" onClick={() => onAction("Cut")}>
                      Cut
                    </Button>
                    <Button icon="content_copy" variant="text" severity="base" size="sm" onClick={() => onAction("Copy")}>
                      Copy
                    </Button>
                    <Button icon="content_paste" variant="text" severity="base" size="sm" onClick={() => onAction("Paste")}>
                      Paste
                    </Button>
                  </ToolbarItem>
                  <ToolbarSeparator />
                  <ToggleButton
                    pressed={pinned}
                    onPressedChange={setPinned}
                    icon="keep"
                    variant="text"
                    severity="base"
                    toggleSeverity="primary"
                    size="sm"
                  >
                    Pin
                  </ToggleButton>
                  <Button icon="print" variant="text" severity="base" size="sm" onClick={() => onAction("Print")}>
                    Print
                  </Button>
                  <Button icon="share" variant="text" severity="base" size="sm" onClick={() => onAction("Share")}>
                    Share
                  </Button>
                  <TextBox
                    size="sm"
                    value={search}
                    onChange={setSearch}
                    placeholder="Search..."
                    aria-label="Search"
                    style={{ width: 130 }}
                  />
                  <ToolbarItem overflow="always">
                    <Button icon="settings" variant="text" severity="base" size="sm" onClick={() => onAction("Settings")}>
                      Settings
                    </Button>
                  </ToolbarItem>
                </Toolbar>
              </Stack>
            </DemoSection>

            <DemoSection
              id="vertical-toolbar"
              title="Vertical Toolbar"
              description="Set orientation='vertical' to stack controls vertically with Up/Down arrow-key navigation and horizontal separators."
            >
              <Toolbar orientation="vertical" aria-label="Drawing tools">
                <Button icon="arrow_selector_tool" iconOnly variant="text" severity="base" size="sm" aria-label="Select" onClick={() => onAction("Select")} />
                <Button icon="pan_tool" iconOnly variant="text" severity="base" size="sm" aria-label="Pan" onClick={() => onAction("Pan")} />
                <ToolbarSeparator />
                <Button icon="edit" iconOnly variant="text" severity="base" size="sm" aria-label="Draw" onClick={() => onAction("Draw")} />
                <Button icon="crop_square" iconOnly variant="text" severity="base" size="sm" aria-label="Rectangle" onClick={() => onAction("Rectangle")} />
                <Button icon="title" iconOnly variant="text" severity="base" size="sm" aria-label="Text" onClick={() => onAction("Text")} />
                <ToolbarSeparator />
                <Button icon="delete" iconOnly variant="text" severity="danger" size="sm" aria-label="Delete" disabled />
              </Toolbar>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Toolbar implements the WAI-ARIA toolbar pattern as a single tab stop."
            >
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHeaderCell>Key</TableHeaderCell>
                    <TableHeaderCell>Action</TableHeaderCell>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {KEYBOARD_SHORTCUTS.map((row, i) => (
                    <TableRow key={`${row.key}-${i}`}>
                      <TableCell><code>{row.key}</code></TableCell>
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
            { id: "formatting-toolbar", label: "Buttons, Toggles & Inputs" },
            { id: "toolbar-variants", label: "Toolbar Variants" },
            { id: "overflow-menu", label: "Overflow Menu" },
            { id: "vertical-toolbar", label: "Vertical Toolbar" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
