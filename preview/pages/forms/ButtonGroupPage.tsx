import { useState } from "react";
import {
  Breadcrumb,
  Button,
  ButtonGroup,
  DropDown,
  Label,
  SelectBar,
  SplitButton,
  Stack,
  Switch,
  Text,
  Toc,
  ToggleButton,
  type UiSeverity,
  type UiShade,
  type UiSize,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const VARIANT_OPTIONS: Array<{ value: UiVariant; label: string }> = [
  { value: "filled", label: "Filled" },
  { value: "flat", label: "Flat" },
  { value: "outlined", label: "Outlined" },
  { value: "text", label: "Text" },
];

const SEVERITY_OPTIONS: Array<{ value: UiSeverity; label: string }> = [
  { value: "primary", label: "Primary" },
  { value: "secondary", label: "Secondary" },
  { value: "base", label: "Base" },
  { value: "info", label: "Info" },
  { value: "success", label: "Success" },
  { value: "warning", label: "Warning" },
  { value: "danger", label: "Danger" },
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
];

const SHADE_OPTIONS: Array<{ value: UiShade; label: string }> = [
  { value: "lighter", label: "Lighter" },
  { value: "light", label: "Light" },
  { value: "default", label: "Default" },
  { value: "dark", label: "Dark" },
  { value: "darker", label: "Darker" },
];

const SIZE_OPTIONS: Array<{ value: UiSize; label: string }> = [
  { value: "xs", label: "XS" },
  { value: "sm", label: "SM" },
  { value: "md", label: "MD" },
  { value: "lg", label: "LG" },
];

const ORIENTATION_OPTIONS: Array<{ value: "horizontal" | "vertical"; label: string }> = [
  { value: "horizontal", label: "Horizontal" },
  { value: "vertical", label: "Vertical" },
];

export function ButtonGroupPage({
  onAction,
  onNavigate,
}: {
  onAction: (msg: string) => void;
  onNavigate?: (key: string) => void;
}) {
  const [variant, setVariant] = useState<UiVariant>("outlined");
  const [severity, setSeverity] = useState<UiSeverity>("primary");
  const [shade, setShade] = useState<UiShade>("default");
  const [size, setSize] = useState<UiSize>("md");
  const [orientation, setOrientation] = useState<"horizontal" | "vertical">("horizontal");
  const [disabled, setDisabled] = useState(false);

  const [bold, setBold] = useState(true);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Forms", icon: "tune" },
                { label: "ButtonGroup", icon: "view_column" },
              ]}
            />
            <Text as="h1" variant="h2">
              ButtonGroup
            </Text>
            <Text variant="body1" muted>
              Joins related buttons into a single control and cascades variant, severity, shade, size,
              and disabled state to its children.
            </Text>
          </Stack>

          <DemoSection id="configurator" title="Interactive Configurator">
        <Stack gap={20}>
          <Stack
            orientation="horizontal"
            gap={16}
            wrap
            align="center"
            style={{
              padding: 12,
              border: "1px solid var(--dx-border-hairline)",
              borderRadius: "var(--dx-radius-md)",
              background: "var(--dx-surface-subtle)",
            }}
          >
            <Stack orientation="horizontal" gap={8} align="center">
              <Label>Variant</Label>
              <SelectBar
                options={VARIANT_OPTIONS}
                value={variant}
                onChange={(v) => setVariant(v as UiVariant)}
              />
            </Stack>

            <Stack orientation="horizontal" gap={8} align="center">
              <Label htmlFor="bg-severity">Severity</Label>
              <DropDown
                id="bg-severity"
                options={SEVERITY_OPTIONS}
                value={severity}
                onChange={(v) => {
                  if (v) setSeverity(v);
                }}
                style={{ width: 140 }}
              />
            </Stack>

            <Stack orientation="horizontal" gap={8} align="center">
              <Label htmlFor="bg-shade">Shade</Label>
              <DropDown
                id="bg-shade"
                options={SHADE_OPTIONS}
                value={shade}
                onChange={(v) => {
                  if (v) setShade(v);
                }}
                style={{ width: 124 }}
              />
            </Stack>

            <Stack orientation="horizontal" gap={8} align="center">
              <Label>Size</Label>
              <SelectBar
                options={SIZE_OPTIONS}
                value={size}
                onChange={(v) => setSize(v as UiSize)}
              />
            </Stack>

            <Stack orientation="horizontal" gap={8} align="center">
              <Label>Orientation</Label>
              <SelectBar
                options={ORIENTATION_OPTIONS}
                value={orientation}
                onChange={(v) => setOrientation(v as "horizontal" | "vertical")}
              />
            </Stack>

            <Switch checked={disabled} onChange={setDisabled} label="Disabled" />
          </Stack>

          <Stack align="center" style={{ paddingBlock: 16 }}>
            <ButtonGroup
              variant={variant}
              severity={severity}
              shade={shade}
              size={size}
              orientation={orientation}
              disabled={disabled}
              aria-label="Clipboard"
            >
              <Button icon="content_cut" onClick={() => onAction("Cut")}>
                Cut
              </Button>
              <Button icon="content_copy" onClick={() => onAction("Copy")}>
                Copy
              </Button>
              <Button icon="content_paste" onClick={() => onAction("Paste")}>
                Paste
              </Button>
            </ButtonGroup>
          </Stack>
        </Stack>
      </DemoSection>

      <DemoSection id="combinations" title="Toggle Buttons, Split Buttons & Individual Overrides">
        <Stack gap={20} align="center" style={{ paddingBlock: 8 }}>
          <Stack gap={6} align="center">
            <Text variant="overline" muted>
              Toggle Buttons
            </Text>
            <ButtonGroup variant="outlined" severity="base" aria-label="Text formatting">
              <ToggleButton
                pressed={bold}
                onPressedChange={setBold}
                icon="format_bold"
                iconOnly
                aria-label="Bold"
              />
              <ToggleButton
                pressed={italic}
                onPressedChange={setItalic}
                icon="format_italic"
                iconOnly
                aria-label="Italic"
              />
              <ToggleButton
                pressed={underline}
                onPressedChange={setUnderline}
                icon="format_underlined"
                iconOnly
                aria-label="Underline"
              />
            </ButtonGroup>
          </Stack>

          <Stack gap={6} align="center">
            <Text variant="overline" muted>
              A Button That Keeps Its Own Style
            </Text>
            <ButtonGroup variant="flat" severity="base" aria-label="Review actions">
              <Button onClick={() => onAction("Skip")}>Skip</Button>
              <Button onClick={() => onAction("Request changes")}>Request changes</Button>
              <Button
                icon="check"
                severity="success"
                variant="filled"
                onClick={() => onAction("Approve")}
              >
                Approve
              </Button>
            </ButtonGroup>
          </Stack>

          <Stack gap={6} align="center">
            <Text variant="overline" muted>
              With a SplitButton
            </Text>
            <ButtonGroup severity="secondary" variant="filled" size="md" aria-label="Document">
              <Button icon="visibility" onClick={() => onAction("Preview")}>
                Preview
              </Button>
              <Button icon="share" onClick={() => onAction("Share")}>
                Share
              </Button>
              <SplitButton
                label="Export"
                onClick={() => onAction("Export default")}
                items={[
                  { key: "pdf", label: "Export PDF", onClick: () => onAction("Export PDF") },
                  { key: "csv", label: "Export CSV", onClick: () => onAction("Export CSV") },
                ]}
              />
            </ButtonGroup>
          </Stack>

          <Stack gap={6} style={{ width: "100%", maxWidth: 480 }}>
            <Text variant="overline" muted style={{ textAlign: "center" }}>
              Stretch
            </Text>
            <ButtonGroup stretch variant="outlined" severity="primary" aria-label="Period">
              <Button onClick={() => onAction("Day")}>Day</Button>
              <Button onClick={() => onAction("Week")}>Week</Button>
              <Button onClick={() => onAction("Month")}>Month</Button>
              <Button onClick={() => onAction("Year")}>Year</Button>
            </ButtonGroup>
          </Stack>
        </Stack>
      </DemoSection>

      <DemoSection id="vs-selectbar" title="ButtonGroup or SelectBar?">
        <Stack gap={8}>
          <Text variant="body1" muted>
            Use <strong>ButtonGroup</strong> for a set of related actions (like Cut/Copy/Paste or
            Review actions) and <strong>SelectBar</strong> when the user is picking one or more
            values from a fixed set of options.
          </Text>
          {onNavigate ? (
            <Stack orientation="horizontal" gap={8}>
              <Button
                variant="text"
                severity="primary"
                size="sm"
                onClick={() => onNavigate("forms/select-bar")}
              >
                View SelectBar
              </Button>
              <Button
                variant="text"
                severity="primary"
                size="sm"
                onClick={() => onNavigate("forms/toolbar")}
              >
                View Toolbar
              </Button>
            </Stack>
          ) : null}
        </Stack>
      </DemoSection>
        </Stack>
      </div>
      <aside className="dx-preview-toc" aria-label="On this page">
        <Text variant="overline" muted as="p" className="dx-preview-toc__title">
          On this page
        </Text>
        <Toc
          scrollContainer=".dx-body"
          items={[
            { id: "configurator", label: "Interactive Configurator" },
            { id: "combinations", label: "Toggles, Split & Overrides" },
            { id: "vs-selectbar", label: "ButtonGroup or SelectBar?" },
          ]}
        />
      </aside>
    </div>
  );
}
