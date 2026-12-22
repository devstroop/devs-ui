import { useState, type CSSProperties } from "react";
import {
  Breadcrumb,
  Button,
  FabMenu,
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
  type FabMenuDirection,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const DIRECTION_OPTIONS: Array<{ label: string; value: FabMenuDirection }> = [
  { label: "Top", value: "top" },
  { label: "Bottom", value: "bottom" },
  { label: "Left", value: "left" },
  { label: "Right", value: "right" },
  { label: "Start", value: "start" },
  { label: "End", value: "end" },
];

const STAGE_STYLE: CSSProperties = {
  position: "relative",
  height: 260,
  borderRadius: "var(--dx-radius-md)",
  border: "1px solid var(--dx-border-hairline)",
  background: "var(--dx-surface-subtle)",
  padding: 16,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Navigate to the FAB Menu trigger." },
  { key: "Enter / Space", action: "Toggle the FAB Menu open or closed." },
  { key: "Arrow keys", action: "Open the menu from the trigger and move focus between menu items." },
  { key: "Home / End", action: "Move focus to the first or last menu item." },
  { key: "Escape", action: "Close the menu and return focus to the trigger." },
];

export function FabMenuPage({ onAction }: { onAction: (msg: string) => void }) {
  const [direction, setDirection] = useState<FabMenuDirection>("top");
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "FabMenu", icon: "expand_circle_up" },
              ]}
            />
            <Text as="h1" variant="h2">
              FabMenu
            </Text>
            <Text variant="body2" muted>
              Expands a Floating Action Button into 2–6 closely related quick actions with staggered animation, 6 expand directions (including RTL start/end), and WAI-ARIA menu keyboard navigation.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-usage"
              title="Basic Usage"
              description="Group 2–6 related quick actions under a single primary floating trigger."
            >
              <div style={{ ...STAGE_STYLE, display: "block" }}>
                <Text variant="caption" muted>
                  Click the bottom-right FAB to expand actions
                </Text>
                <FabMenu
                  floating
                  direction="top"
                  ariaLabel="Create"
                  items={[
                    { key: "folder", label: "Folder", icon: "folder", onClick: () => onAction("New Folder") },
                    { key: "chat", label: "Message", icon: "chat", onClick: () => onAction("New Message") },
                    { key: "article", label: "Article", icon: "article", onClick: () => onAction("New Article") },
                  ]}
                />
              </div>
            </DemoSection>

            <DemoSection
              id="icon-only"
              title="Icon-Only FAB Menu"
              description="Omit label and provide ariaLabel on each item for compact icon-only speed dials."
            >
              <div style={{ ...STAGE_STYLE, display: "block" }}>
                <Text variant="caption" muted>
                  Compact icon-only menu items
                </Text>
                <FabMenu
                  floating
                  direction="top"
                  severity="secondary"
                  ariaLabel="Quick tools"
                  items={[
                    { key: "photo", icon: "photo_camera", ariaLabel: "Take photo", onClick: () => onAction("Take photo") },
                    { key: "mic", icon: "mic", ariaLabel: "Record audio", onClick: () => onAction("Record audio") },
                    { key: "attach", icon: "attach_file", ariaLabel: "Attach file", onClick: () => onAction("Attach file") },
                  ]}
                />
              </div>
            </DemoSection>

            <DemoSection
              id="expand-direction"
              title="Expand Direction"
              description="Choose top, bottom, left, right, or RTL-aware start and end."
            >
              <Stack gap={12}>
                <SelectBar
                  options={DIRECTION_OPTIONS}
                  value={direction}
                  onChange={(v) => setDirection(v as FabMenuDirection)}
                />
                <div style={STAGE_STYLE}>
                  <FabMenu
                    direction={direction}
                    ariaLabel={`Expand ${direction}`}
                    items={[
                      { key: "edit", label: "Edit", icon: "edit", onClick: () => onAction("Edit") },
                      { key: "share", label: "Share", icon: "share", onClick: () => onAction("Share") },
                      { key: "delete", label: "Delete", icon: "delete", severity: "danger", onClick: () => onAction("Delete") },
                    ]}
                  />
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="controlled-and-a11y"
              title="Controlled Open & Accessibility"
              description="Control open state programmatically via open / onOpenChange and provide a descriptive ariaLabel."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center">
                  <Button
                    size="sm"
                    variant="outlined"
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => setControlledOpen((v) => !v)}
                  >
                    {controlledOpen ? "Close Menu" : "Open Menu"}
                  </Button>
                  <Text variant="caption" muted>
                    open = {String(controlledOpen)}
                  </Text>
                </Stack>
                <div style={{ ...STAGE_STYLE, height: 180 }}>
                  <FabMenu
                    open={controlledOpen}
                    onOpenChange={setControlledOpen}
                    direction="right"
                    ariaLabel="Document actions"
                    items={[
                      { key: "print", label: "Print", icon: "print", onClick: () => onAction("Print") },
                      { key: "download", label: "Download", icon: "download", onClick: () => onAction("Download") },
                      { key: "lock", label: "Archive", icon: "archive", disabled: true, onClick: () => onAction("Archive") },
                    ]}
                  />
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="FabMenu uses role='menu' and role='menuitem' with arrow-key navigation."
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
            { id: "basic-usage", label: "Basic Usage" },
            { id: "icon-only", label: "Icon-Only FAB Menu" },
            { id: "expand-direction", label: "Expand Direction" },
            { id: "controlled-and-a11y", label: "Controlled & Accessibility" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
