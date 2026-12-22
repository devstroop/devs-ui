import {
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Icon,
  Stack,
  Text,
  Toc,
  type AvatarShape,
  type AvatarSize,
  type AvatarStatus,
  type UiSeverity,
  type UiShade,
  type UiVariant,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const AVATAR_SVG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%230051c3'/%3E%3Ccircle cx='40' cy='31' r='14' fill='%23ffffff'/%3E%3Cpath d='M16 70c4-14 14-20 24-20s20 6 24 20' fill='%23ffffff'/%3E%3C/svg%3E";

const SIZES: AvatarSize[] = ["xs", "sm", "md", "lg", "xl"];
const SHAPES: AvatarShape[] = ["circle", "rounded", "square"];
const SEVERITIES: UiSeverity[] = [
  "primary",
  "secondary",
  "base",
  "info",
  "success",
  "warning",
  "danger",
  "light",
  "dark",
];
const VARIANTS: UiVariant[] = ["filled", "flat", "outlined", "text"];
const SHADES: UiShade[] = ["lighter", "light", "default", "dark", "darker"];
const STATUSES: AvatarStatus[] = ["online", "away", "busy", "offline"];
const PEOPLE = [
  "Ada Lovelace",
  "Grace Hopper",
  "Alan Turing",
  "Margaret Hamilton",
  "Ken Thompson",
  "Barbara Liskov",
];

export function AvatarPage({ onAction }: { onAction?: (msg: string) => void }) {
  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "Avatar", icon: "account_circle" },
              ]}
            />
            <Text as="h1" variant="h2">
              Avatar
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="usage"
              title="Usage & Fallback Chain"
              description="Renders an image, explicit initials, auto-derived initials from name, a custom icon, or the default person icon."
            >
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Avatar src={AVATAR_SVG} name="Ada Lovelace" />
                <Avatar initials="GH" severity="primary" />
                <Avatar name="Alan Turing" severity="info" />
                <Avatar icon={<Icon name="smart_toy" />} severity="success" />
                <Avatar />
              </Stack>
            </DemoSection>

            <DemoSection
              id="image-fallback"
              title="Image Fallback on Error"
              description="When src fails to load, Avatar falls back to initials/name/icon and invokes onImageError."
            >
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Avatar
                  src="/non-existent-avatar.png"
                  name="Grace Hopper"
                  colorFromName
                  onImageError={() => onAction?.("Avatar image failed — fell back to initials")}
                />
                <Avatar
                  src="/non-existent-avatar-2.png"
                  icon={<Icon name="person_off" />}
                  severity="warning"
                  shade="lighter"
                />
                <Text variant="caption" muted>
                  Both avatars above point to missing URLs and automatically fall back.
                </Text>
              </Stack>
            </DemoSection>

            <DemoSection id="sizes" title="Sizes">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                {SIZES.map((size) => (
                  <Stack key={size} gap={4} align="center">
                    <Avatar name="Ada Lovelace" size={size} severity="primary" />
                    <Text variant="caption" muted>
                      {size}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="shapes" title="Shapes">
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                {SHAPES.map((shape) => (
                  <Stack key={shape} gap={4} align="center">
                    <Avatar name="Grace Hopper" size="lg" shape={shape} severity="info" />
                    <Text variant="caption" muted>
                      {shape}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="severities" title="Semantic Severities">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                {SEVERITIES.map((sev) => (
                  <Stack key={sev} gap={4} align="center">
                    <Avatar initials={sev.slice(0, 2)} severity={sev} />
                    <Text variant="caption" muted>
                      {sev}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="variants-shades" title="Variants & Shades">
              <Stack gap={12}>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  {VARIANTS.map((variant) => (
                    <Stack key={variant} gap={4} align="center">
                      <Avatar name="Ada Lovelace" severity="primary" variant={variant} />
                      <Text variant="caption" muted>
                        {variant}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
                <Stack orientation="horizontal" gap={12} align="center" wrap>
                  {SHADES.map((shade) => (
                    <Stack key={shade} gap={4} align="center">
                      <Avatar name="Ada Lovelace" severity="primary" shade={shade} />
                      <Text variant="caption" muted>
                        {shade}
                      </Text>
                    </Stack>
                  ))}
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection
              id="color-from-name"
              title="Color From Name"
              description="Deterministic series palette assignment derived from the user's name."
            >
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                {PEOPLE.map((person) => (
                  <Avatar key={person} name={person} colorFromName title={person} />
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="status" title="Status Presence">
              <Stack orientation="horizontal" gap={16} align="center" wrap>
                {STATUSES.map((status) => (
                  <Stack key={status} gap={4} align="center">
                    <Avatar name={`User ${status}`} status={status} severity="secondary" />
                    <Text variant="caption" muted>
                      {status}
                    </Text>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="badge-click" title="Badge Overlay, Clickable & Custom Content">
              <Stack orientation="horizontal" gap={20} align="center" wrap>
                <Avatar
                  name="Ada Lovelace"
                  size="lg"
                  severity="primary"
                  badge={
                    <Badge severity="danger" pill>
                      3
                    </Badge>
                  }
                />
                <Avatar
                  name="Linus Torvalds"
                  size="lg"
                  status="online"
                  severity="info"
                  onClick={() => onAction?.("Avatar activated: Linus Torvalds")}
                />
                <Avatar size="lg" shape="rounded" severity="warning" shade="lighter">
                  <Icon name="verified" />
                </Avatar>
              </Stack>
            </DemoSection>

            <DemoSection
              id="avatar-group"
              title="AvatarGroup (Cascading Size/Shape, Surplus Popup & Custom Surplus)"
            >
              <Stack gap={16}>
                <Stack gap={6}>
                  <Text variant="caption" muted>
                    Default interactive +N surplus popup (click +3 to inspect hidden avatars)
                  </Text>
                  <AvatarGroup max={3} size="md" shape="rounded">
                    {PEOPLE.map((person) => (
                      <Avatar key={person} name={person} colorFromName />
                    ))}
                  </AvatarGroup>
                </Stack>
                <Stack gap={6}>
                  <Text variant="caption" muted>
                    Custom surplusRender callback
                  </Text>
                  <AvatarGroup
                    max={4}
                    size="md"
                    surplusRender={(count) => (
                      <Avatar
                        initials={`+${count}`}
                        severity="primary"
                        shade="lighter"
                        onClick={() => onAction?.(`Showing ${count} more team members`)}
                      />
                    )}
                  >
                    {PEOPLE.map((person) => (
                      <Avatar key={person} name={person} colorFromName />
                    ))}
                  </AvatarGroup>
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
            { id: "usage", label: "Usage & Fallback Chain" },
            { id: "image-fallback", label: "Image Fallback on Error" },
            { id: "sizes", label: "Sizes" },
            { id: "shapes", label: "Shapes" },
            { id: "severities", label: "Semantic Severities" },
            { id: "variants-shades", label: "Variants & Shades" },
            { id: "color-from-name", label: "Color From Name" },
            { id: "status", label: "Status Presence" },
            { id: "badge-click", label: "Badge, Clickable & Custom" },
            { id: "avatar-group", label: "AvatarGroup" },
          ]}
        />
      </aside>
    </div>
  );
}
