import {
  Badge,
  Breadcrumb,
  Button,
  Icon,
  Stack,
  StatusPill,
  Text,
  Toc,
  type UiSeverity,
  type UiShade,
  type UiSize,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const SHADED_SEVERITIES: Array<{ id: UiSeverity; label: string }> = [
  { id: "primary", label: "Primary" },
  { id: "secondary", label: "Secondary" },
  { id: "base", label: "Base" },
  { id: "info", label: "Info" },
  { id: "success", label: "Success" },
  { id: "warning", label: "Warning" },
  { id: "danger", label: "Danger" },
];

const ALL_SEVERITIES: Array<{ id: UiSeverity; label: string }> = [
  ...SHADED_SEVERITIES,
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
];

const SHADES: Array<{ id: UiShade; label: string }> = [
  { id: "lighter", label: "Lighter" },
  { id: "light", label: "Light" },
  { id: "default", label: "Default" },
  { id: "dark", label: "Dark" },
  { id: "darker", label: "Darker" },
];

const VARIANTS: Array<{ id: UiVariant; label: string }> = [
  { id: "filled", label: "Filled" },
  { id: "flat", label: "Flat" },
  { id: "outlined", label: "Outlined" },
  { id: "text", label: "Text" },
];

const SIZES: Array<{ id: UiSize; label: string }> = [
  { id: "xs", label: "XS" },
  { id: "sm", label: "SM" },
  { id: "md", label: "MD" },
  { id: "lg", label: "LG" },
  { id: "xl", label: "XL" },
];

export function BadgesPage() {
  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "Badge", icon: "sell" },
              ]}
            />
            <Text as="h1" variant="h2">
              Badge
            </Text>
            <Text variant="body1" muted>
              Compact labels, counts, and status indicators supporting 9 severities, 5 shades, 4
              variants, 5 sizes, pill shapes, and custom child content.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="usage" title="Usage in Buttons">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Button variant="filled" severity="primary">
                  Notifications
                  <Badge variant="outlined" severity="light" text="15" />
                </Button>
                <Button variant="flat" severity="secondary" shade="lighter">
                  Messages
                  <Badge severity="secondary" pill text="15" />
                </Button>
                <Button variant="filled" severity="dark">
                  Events
                  <Badge severity="warning" shade="lighter" pill text="15" />
                </Button>
              </Stack>
            </DemoSection>

            <DemoSection id="severities" title="Badge Severities">
              <Stack orientation="horizontal" gap={8} wrap>
                {ALL_SEVERITIES.map((s) => (
                  <Badge key={s.id} severity={s.id} text={s.label} />
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="shades" title="Badge Shades">
              <Stack gap={8}>
                <Text variant="caption" muted>
                  Light and Dark severities are unshaded.
                </Text>
                {SHADES.map((sh) => (
                  <Stack key={sh.id} orientation="horizontal" gap={8} wrap align="center">
                    <Text variant="caption" muted style={{ minWidth: 52 }}>
                      {sh.label}
                    </Text>
                    {SHADED_SEVERITIES.map((s) => (
                      <Badge key={`${sh.id}-${s.id}`} severity={s.id} shade={sh.id} text={s.label} />
                    ))}
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="variants" title="Badge Variants">
              <Stack gap={10}>
                {VARIANTS.map((v) => (
                  <Stack key={v.id} orientation="horizontal" gap={8} wrap align="center">
                    <Text variant="caption" muted style={{ minWidth: 60 }}>
                      {v.label}
                    </Text>
                    {SHADED_SEVERITIES.map((s) => (
                      <Badge key={`${v.id}-${s.id}`} variant={v.id} severity={s.id} text={s.label} />
                    ))}
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="pill-sizes" title="Pill & Sizes">
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap>
                  {SHADED_SEVERITIES.map((s) => (
                    <Badge key={`pill-${s.id}`} severity={s.id} pill text={s.label} />
                  ))}
                </Stack>
                <Stack orientation="horizontal" gap={8} wrap align="center">
                  {SIZES.map((sz) => (
                    <Badge key={sz.id} severity="primary" size={sz.id} pill text={`Size ${sz.label}`} />
                  ))}
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="content-statuspill" title="Custom Content & StatusPill">
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={8} wrap align="center">
                  <Badge severity="success" shade="lighter" pill>
                    <Icon name="check_circle" size={14} />
                    Verified
                  </Badge>
                  <Badge severity="info" variant="outlined" pill>
                    <Icon name="rocket_launch" size={14} />
                    v0.1.1
                  </Badge>
                </Stack>
                <Stack orientation="horizontal" gap={8} wrap align="center">
                  <StatusPill severity="success">Online</StatusPill>
                  <StatusPill severity="warning">Degraded</StatusPill>
                  <StatusPill severity="danger">Offline</StatusPill>
                  <StatusPill severity="info" variant="outlined">
                    Syncing
                  </StatusPill>
                </Stack>
              </Stack>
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
            { id: "usage", label: "Usage in Buttons" },
            { id: "severities", label: "Badge Severities" },
            { id: "shades", label: "Badge Shades" },
            { id: "variants", label: "Badge Variants" },
            { id: "pill-sizes", label: "Pill & Sizes" },
            { id: "content-statuspill", label: "Custom Content & StatusPill" },
          ]}
        />
      </aside>
    </div>
  );
}
