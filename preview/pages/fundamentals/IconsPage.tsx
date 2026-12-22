import { useState } from "react";
import {
  Breadcrumb,
  Button,
  Icon,
  SelectBar,
  Stack,
  Switch,
  Text,
  TextBox,
  Toc,
  type IconSize,
  type IconVariant,
  type IconWeight,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const CURATED_SYMBOLS: { category: string; names: string[] }[] = [
  {
    category: "Navigation & Layout",
    names: [
      "home",
      "menu",
      "close",
      "chevron_left",
      "chevron_right",
      "keyboard_arrow_down",
      "keyboard_arrow_up",
      "arrow_back",
      "arrow_forward",
      "open_in_new",
      "dock_to_right",
      "grid_view",
      "view_list",
      "splitscreen",
      "fullscreen",
      "more_vert",
      "more_horiz",
    ],
  },
  {
    category: "Actions",
    names: [
      "add",
      "edit",
      "delete",
      "save",
      "refresh",
      "sync",
      "search",
      "filter_list",
      "content_copy",
      "check",
      "download",
      "upload",
      "play_arrow",
      "pause",
      "stop",
      "power_settings_new",
      "tune",
      "settings",
    ],
  },
  {
    category: "Infrastructure & Network",
    names: [
      "dns",
      "hub",
      "router",
      "lan",
      "cloud",
      "cloud_done",
      "cloud_off",
      "language",
      "public",
      "alt_route",
      "link",
      "link_off",
      "wifi",
      "wifi_off",
      "memory",
      "hard_drive",
      "database",
      "storage",
      "terminal",
      "code",
      "radar",
    ],
  },
  {
    category: "Security & Auth",
    names: [
      "shield",
      "verified_user",
      "gpp_maybe",
      "lock",
      "lock_open",
      "key",
      "vpn_key",
      "workspace_premium",
      "passkey",
      "login",
      "logout",
      "group",
      "person",
      "admin_panel_settings",
    ],
  },
  {
    category: "Status & Feedback",
    names: [
      "check_circle",
      "info",
      "warning",
      "error",
      "cancel",
      "block",
      "notifications",
      "bolt",
      "monitoring",
      "schedule",
      "visibility",
      "visibility_off",
      "light_mode",
      "dark_mode",
      "progress_activity",
    ],
  },
  {
    category: "Data & Content",
    names: [
      "table_chart",
      "description",
      "folder",
      "folder_open",
      "sell",
      "calendar_today",
      "timeline",
      "bar_chart",
      "show_chart",
      "speed",
      "swap_vert",
      "first_page",
      "last_page",
      "inventory",
    ],
  },
];

const VARIANTS: IconVariant[] = ["inherit", "primary", "muted", "brand", "ok", "warn", "err"];

export function IconsPage({ onAction }: { onAction: (msg: string) => void }) {
  const [filter, setFilter] = useState("");
  const [filled, setFilled] = useState(false);
  const [weight, setWeight] = useState<IconWeight>(400);
  const [size, setSize] = useState<IconSize>("md");

  const query = filter.trim().toLowerCase();
  const filteredGroups = CURATED_SYMBOLS.map((group) => ({
    ...group,
    names: group.names.filter((n) => n.includes(query)),
  })).filter((g) => g.names.length > 0);

  const totalShown = filteredGroups.reduce((acc, g) => acc + g.names.length, 0);
  const totalAll = CURATED_SYMBOLS.reduce((acc, g) => acc + g.names.length, 0);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Fundamentals", icon: "format_shapes" },
              { label: "Icons", icon: "interests" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Icons
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="variations-styling" title="Variations & Styling">
              <Stack gap={16}>
                <Stack orientation="horizontal" align="center" gap={16} wrap>
                  <Switch checked={filled} onChange={setFilled} label="Filled (FILL = 1)" />
                  <SelectBar
                    value={String(weight)}
                    onChange={(v) => setWeight(Number(v) as IconWeight)}
                    options={[
                      { value: "200", label: "200" },
                      { value: "300", label: "300" },
                      { value: "400", label: "400" },
                      { value: "500", label: "500" },
                      { value: "600", label: "600" },
                      { value: "700", label: "700" },
                    ]}
                  />
                  <SelectBar
                    value={String(size)}
                    onChange={(v) => setSize(v === "28" ? 28 : (v as IconSize))}
                    options={[
                      { value: "sm", label: "sm (16px)" },
                      { value: "md", label: "md (18px)" },
                      { value: "lg", label: "lg (20px)" },
                      { value: "28", label: "28px" },
                    ]}
                  />
                </Stack>

                <Stack orientation="horizontal" align="center" gap={16} wrap>
                  {VARIANTS.map((v) => (
                    <Stack key={v} orientation="horizontal" align="center" gap={6}>
                      <Icon name="shield" variant={v} filled={filled} weight={weight} size={size} />
                      <Text variant="caption" muted>
                        {v}
                      </Text>
                    </Stack>
                  ))}
                  <Stack orientation="horizontal" align="center" gap={6}>
                    <Icon
                      name="palette"
                      color="var(--dx-series-8)"
                      label="Custom token color"
                      filled={filled}
                      weight={weight}
                      size={size}
                    />
                    <Text variant="caption" muted>
                      custom color + label
                    </Text>
                  </Stack>
                </Stack>

                <Stack orientation="horizontal" align="center" gap={8} wrap>
                  <Button variant="filled" severity="primary" icon="save" onClick={() => onAction("Save")}>
                    Save Changes
                  </Button>
                  <Button icon="refresh" onClick={() => onAction("Refresh")}>
                    Sync Edges
                  </Button>
                  <Button variant="filled" severity="danger" icon="delete" onClick={() => onAction("Delete")}>
                    Revoke
                  </Button>
                  <Button endIcon="arrow_forward" onClick={() => onAction("Next")}>
                    Continue
                  </Button>
                  <Button
                    size="sm"
                    icon="settings"
                    aria-label="Settings"
                    onClick={() => onAction("Settings")}
                  />
                </Stack>
              </Stack>
            </DemoSection>

            <DemoSection id="material-symbols-catalog"
              title={`Material Symbols Catalog (${totalShown}/${totalAll})`}
              action={
                <div style={{ width: 220 }}>
                  <TextBox
                    value={filter}
                    onChange={setFilter}
                    placeholder="Filter symbols…"
                    size="sm"
                    aria-label="Filter symbols"
                  />
                </div>
              }
            >
              <Stack gap={16}>
                {filteredGroups.map((group) => (
                  <Stack key={group.category} gap={8}>
                    <Text as="h3" variant="overline" muted>
                      {group.category}
                    </Text>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(124px, 1fr))",
                        gap: 8,
                      }}
                    >
                      {group.names.map((name) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(`<Icon name="${name}" />`).catch(() => {});
                            onAction(`Copied <Icon name="${name}" />`);
                          }}
                          title={`Click to copy <Icon name="${name}" />`}
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 6,
                            padding: "10px 6px",
                            borderRadius: "var(--dx-radius-sm)",
                            border: "1px solid var(--dx-border-hairline)",
                            background: "var(--dx-surface-card)",
                            color: "var(--dx-ink-primary)",
                            cursor: "pointer",
                            fontSize: "var(--dx-text-xs)",
                          }}
                        >
                          <Icon name={name} size={size} filled={filled} weight={weight} />
                          <span className="dx-mono" style={{ fontSize: "var(--dx-text-xs)" }}>
                            {name}
                          </span>
                        </button>
                      ))}
                    </div>
                  </Stack>
                ))}
              </Stack>
            </DemoSection>

            <DemoSection id="custom-icon-fonts" title="Custom Icon Fonts">
              <Text variant="body2" muted>
                Override{" "}
                <code className="dx-mono">--dx-icon-font</code> on <code className="dx-mono">:root</code>{" "}
                or a container to swap to Material Symbols Rounded, Sharp, or another ligature font.
              </Text>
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
          items={
            [
            { id: "variations-styling", label: "Variations & Styling" },
            { id: "material-symbols-catalog", label: "Material Symbols Catalog" },
            { id: "custom-icon-fonts", label: "Custom Icon Fonts" },
            ]
          }
        />
      </aside>
    </div>
  );
}
