import { useState } from "react";
import {
  Alert,
  Breadcrumb,
  Button,
  DropDown,
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  type UiSeverity,
  type UiShade,
  type UiSize,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const ALL_SEVERITIES: Array<{ value: UiSeverity; label: string }> = [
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

const VARIANTS: Array<{ value: UiVariant; label: string }> = [
  { value: "filled", label: "Filled" },
  { value: "flat", label: "Flat" },
  { value: "outlined", label: "Outlined" },
  { value: "text", label: "Text" },
];

const SIZES: Array<{ value: UiSize; label: string }> = [
  { value: "xs", label: "XS" },
  { value: "sm", label: "SM" },
  { value: "md", label: "MD" },
  { value: "lg", label: "LG" },
  { value: "xl", label: "XL" },
];

const SHADES: Array<{ id: UiShade; label: string }> = [
  { id: "lighter", label: "Lighter" },
  { id: "light", label: "Light" },
  { id: "default", label: "Default" },
  { id: "dark", label: "Dark" },
  { id: "darker", label: "Darker" },
];

export function AlertsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [visible, setVisible] = useState(true);
  const [severity, setSeverity] = useState<UiSeverity>("primary");
  const [variant, setVariant] = useState<UiVariant>("filled");
  const [size, setSize] = useState<UiSize>("md");
  const [showIcon, setShowIcon] = useState(true);
  const [allowClose, setAllowClose] = useState(false);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "Alert", icon: "warning" },
              ]}
            />
            <Text as="h1" variant="h2">
              Alert
            </Text>
            <Text variant="body1" muted>
              Contextual feedback banners composing orthogonal variants, 9 severities, 5 shades, 5
              sizes, automatic or custom icons, and controlled visibility.
            </Text>
          </Stack>

          <DemoSection id="configuration" title="Alert Configuration">
            <Stack gap={10}>
              <Alert
                severity="warning"
                variant="flat"
                shade="lighter"
                allowClose
                onClose={() => onAction("Closed warning alert")}
              >
                Alert with close button
              </Alert>
              <Alert severity="success" variant="flat" shade="lighter">
                Alert without close button
              </Alert>
              <Alert
                severity="info"
                variant="flat"
                shade="lighter"
                title="Alert with Title"
                text="Snapshot v42 propagated to 3 edge nodes."
              />
              <Alert severity="danger" variant="flat" shade="lighter" showIcon={false}>
                Alert without message icon
              </Alert>
              <Alert
                severity="base"
                variant="filled"
                visible={visible}
                allowClose
                onClose={() => {
                  setVisible(false);
                  onAction("Alert dismissed via Close");
                }}
              >
                Toggle alert visibility and handle the <code>onClose</code> callback.
              </Alert>
              <Stack orientation="horizontal" gap={8}>
                <Button
                  variant="filled"
                  severity="primary"
                  size="sm"
                  onClick={() => setVisible((v) => !v)}
                >
                  {visible ? "Hide alert" : "Show alert"}
                </Button>
              </Stack>
            </Stack>
          </DemoSection>

          <DemoSection id="styling" title="Alert Styling Configurator">
            <Stack gap={12}>
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Stack gap={4}>
                  <Text variant="caption" muted>
                    Severity
                  </Text>
                  <DropDown
                    value={severity}
                    onChange={(v) => setSeverity(v as UiSeverity)}
                    options={ALL_SEVERITIES}
                    style={{ minWidth: 140 }}
                  />
                </Stack>
                <Stack gap={4}>
                  <Text variant="caption" muted>
                    Variant
                  </Text>
                  <SelectBar
                    aria-label="Variant"
                    value={variant}
                    onChange={(v) => setVariant(v as UiVariant)}
                    options={VARIANTS}
                  />
                </Stack>
                <Stack gap={4}>
                  <Text variant="caption" muted>
                    Size
                  </Text>
                  <SelectBar
                    aria-label="Size"
                    value={size}
                    onChange={(v) => setSize(v as UiSize)}
                    options={SIZES}
                  />
                </Stack>
                <Switch checked={showIcon} onChange={setShowIcon} label="Show icon" />
                <Switch checked={allowClose} onChange={setAllowClose} label="Allow close" />
              </Stack>

              <Alert
                severity="warning"
                variant="flat"
                shade="lighter"
                size="sm"
                icon="info"
              >
                Light and Dark severities don&apos;t have shades. Filled elevation is controlled by
                the active theme.
              </Alert>

              <Stack gap={8}>
                {SHADES.map((sh) => (
                  <Alert
                    key={sh.id}
                    severity={severity}
                    variant={variant}
                    shade={sh.id}
                    size={size}
                    showIcon={showIcon}
                    allowClose={allowClose}
                    onClose={() => onAction(`Closed ${variant} / ${severity} / ${sh.id}`)}
                  >
                    Alert Shade {sh.label}
                  </Alert>
                ))}
              </Stack>
            </Stack>
          </DemoSection>

          <DemoSection id="variants" title="Variants Side by Side">
            <Stack gap={10}>
              <Alert severity="info" variant="filled" title="Filled">
                Solid surface with theme-controlled elevation shadow.
              </Alert>
              <Alert severity="info" variant="flat" title="Flat">
                Solid surface with elevation shadow explicitly removed.
              </Alert>
              <Alert severity="info" variant="outlined" title="Outlined">
                Transparent surface with semantic border and text.
              </Alert>
              <Alert severity="info" variant="text" title="Text:">
                Minimal inline alert without box padding or background.
              </Alert>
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
            { id: "configuration", label: "Alert Configuration" },
            { id: "styling", label: "Styling Configurator" },
            { id: "variants", label: "Variants Side by Side" },
          ]}
        />
      </aside>
    </div>
  );
}
