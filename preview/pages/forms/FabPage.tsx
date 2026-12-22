import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  Breadcrumb,
  Fab,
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
  type UiSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

type CornerKey = "bottom-right" | "bottom-left" | "top-right" | "top-left";

const CORNER_OPTIONS: Array<{ label: string; value: CornerKey }> = [
  { label: "Bottom Right", value: "bottom-right" },
  { label: "Bottom Left", value: "bottom-left" },
  { label: "Top Right", value: "top-right" },
  { label: "Top Left", value: "top-left" },
];

const CORNER_STYLES: Record<CornerKey, CSSProperties> = {
  "bottom-right": {
    "--dx-fab-inset-block-start": "auto",
    "--dx-fab-inset-block-end": "1rem",
    "--dx-fab-inset-inline-start": "auto",
    "--dx-fab-inset-inline-end": "1rem",
  } as CSSProperties,
  "bottom-left": {
    "--dx-fab-inset-block-start": "auto",
    "--dx-fab-inset-block-end": "1rem",
    "--dx-fab-inset-inline-start": "1rem",
    "--dx-fab-inset-inline-end": "auto",
  } as CSSProperties,
  "top-right": {
    "--dx-fab-inset-block-start": "1rem",
    "--dx-fab-inset-block-end": "auto",
    "--dx-fab-inset-inline-start": "auto",
    "--dx-fab-inset-inline-end": "1rem",
  } as CSSProperties,
  "top-left": {
    "--dx-fab-inset-block-start": "1rem",
    "--dx-fab-inset-block-end": "auto",
    "--dx-fab-inset-inline-start": "1rem",
    "--dx-fab-inset-inline-end": "auto",
  } as CSSProperties,
};

const STAGE_STYLE: CSSProperties = {
  position: "relative",
  height: 220,
  borderRadius: "var(--dx-radius-md)",
  border: "1px solid var(--dx-border-hairline)",
  background: "var(--dx-surface-subtle)",
  padding: 16,
  overflow: "hidden",
};

const SIZES: UiSize[] = ["xs", "sm", "md", "lg", "xl"];

const KEYBOARD_SHORTCUTS = [
  { key: "Tab", action: "Move focus to a FAB." },
  { key: "Enter", action: "Activate the focused FAB." },
  { key: "Space", action: "Activate the focused FAB." },
];

export function FabPage({ onAction }: { onAction: (msg: string) => void }) {
  const [corner, setCorner] = useState<CornerKey>("bottom-right");
  const [busy, setBusy] = useState(false);
  const busyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (busyTimerRef.current !== null) window.clearTimeout(busyTimerRef.current);
    };
  }, []);

  const triggerBusy = () => {
    if (busyTimerRef.current !== null) window.clearTimeout(busyTimerRef.current);
    setBusy(true);
    onAction("FAB busy action started");
    busyTimerRef.current = window.setTimeout(() => {
      setBusy(false);
      busyTimerRef.current = null;
    }, 1800);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "Fab", icon: "add_circle" },
              ]}
            />
            <Text as="h1" variant="h2">
              Fab
            </Text>
            <Text variant="body2" muted>
              Floating Action Button highlighting a screen's primary action, built on Button with full variant, severity, shade, size, busy, and floating inset positioning support.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="basic-usage"
              title="Basic Usage & Variants"
              description="FAB supports icon-only circular and extended pill styles across all 5 sizes and 9 severities."
            >
              <Stack gap={16}>
                <div style={STAGE_STYLE}>
                  <Text variant="caption" muted>
                    Positioned container (floating=true)
                  </Text>
                  <Fab
                    floating
                    icon="add"
                    aria-label="Create item"
                    onClick={() => onAction("Primary FAB clicked")}
                  />
                </div>

                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  {SIZES.map((s) => (
                    <Fab
                      key={s}
                      size={s}
                      icon="add"
                      aria-label={`FAB ${s}`}
                      onClick={() => onAction(`FAB size="${s}" clicked`)}
                    />
                  ))}
                  <Fab
                    icon="edit"
                    label="Compose"
                    severity="secondary"
                    onClick={() => onAction("Compose clicked")}
                  />
                  <Fab
                    icon="bolt"
                    label="Deploy"
                    severity="success"
                    variant="flat"
                    onClick={() => onAction("Deploy clicked")}
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="fab-position"
              title="FAB Position"
              description="Override --dx-fab-inset-* CSS custom properties to anchor a floating FAB to any corner."
            >
              <Stack gap={12}>
                <SelectBar
                  options={CORNER_OPTIONS}
                  value={corner}
                  onChange={(v) => setCorner(v as CornerKey)}
                />
                <div style={STAGE_STYLE}>
                  <Text variant="caption" muted>
                    Corner: {corner}
                  </Text>
                  <Fab
                    floating
                    icon="add"
                    aria-label={`FAB at ${corner}`}
                    style={CORNER_STYLES[corner]}
                    onClick={() => onAction(`FAB (${corner}) clicked`)}
                  />
                </div>
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-fabs"
              title="Multiple FABs"
              description="Pair a primary FAB with a secondary action when two actions are distinct and equally important."
            >
              <div style={STAGE_STYLE}>
                <Text variant="caption" muted>
                  Primary + secondary floating actions
                </Text>
                <Fab
                  floating
                  icon="add"
                  severity="primary"
                  aria-label="Add record"
                  onClick={() => onAction("Add record")}
                />
                <Fab
                  floating
                  icon="chat"
                  severity="secondary"
                  size="md"
                  aria-label="Open chat"
                  style={
                    {
                      "--dx-fab-inset-block-end": "5.25rem",
                      "--dx-fab-inset-inline-end": "1.75rem",
                    } as CSSProperties
                  }
                  onClick={() => onAction("Open chat")}
                />
              </div>
            </DemoSection>

            <DemoSection
              id="busy-fab"
              title="Busy FAB"
              description="Set isBusy to display a loading spinner and disable clicks while an action runs."
            >
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                <Fab
                  icon="cloud_upload"
                  isBusy={busy}
                  aria-label="Upload"
                  onClick={triggerBusy}
                />
                <Fab
                  icon="save"
                  label="Save Changes"
                  isBusy={busy}
                  busyText="Saving..."
                  severity="success"
                  onClick={triggerBusy}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="FAB uses native button keyboard semantics."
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
            { id: "basic-usage", label: "Basic Usage & Variants" },
            { id: "fab-position", label: "FAB Position" },
            { id: "multiple-fabs", label: "Multiple FABs" },
            { id: "busy-fab", label: "Busy FAB" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
