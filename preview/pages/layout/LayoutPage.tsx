import { useState } from "react";
import {
  Badge,
  Body,
  Breadcrumb,
  Button,
  Column,
  Footer,
  Header,
  Icon,
  Layout,
  Row,
  SelectBar,
  Sidebar,
  SidebarToggle,
  Stack,
  Switch,
  Text,
  type SidebarMode,
  type SidebarPosition,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const NAV_ITEMS = [
  { id: "dashboard", icon: "dashboard", label: "Dashboard" },
  { id: "tunnels", icon: "hub", label: "Tunnels" },
  { id: "analytics", icon: "monitoring", label: "Analytics" },
  { id: "settings", icon: "settings", label: "Settings" },
];

const FRAME_STYLE = {
  height: 320,
  border: "1px solid var(--dx-border-hairline)",
  borderRadius: "var(--dx-radius-md)",
  overflow: "hidden",
} as const;

function NavButton({
  icon,
  label,
  selected,
  compact,
  onClick,
}: {
  icon: string;
  label: string;
  selected: boolean;
  compact?: boolean;
  onClick: () => void;
}) {
  return (
    <Button
      variant={selected ? "flat" : "text"}
      severity={selected ? "primary" : "base"}
      size="sm"
      fullWidth
      icon={icon}
      iconOnly={compact}
      title={label}
      aria-label={compact ? label : undefined}
      onClick={onClick}
      style={{
        justifyContent: compact ? "center" : "flex-start",
      }}
    >
      {compact ? undefined : label}
    </Button>
  );
}

export function LayoutPage() {
  // 1. Interactive Shell Modes
  const [expanded, setExpanded] = useState(true);
  const [mode, setMode] = useState<SidebarMode>("push");
  const [position, setPosition] = useState<SidebarPosition>("start");
  const [fullHeight, setFullHeight] = useState(false);
  const [showBackdrop, setShowBackdrop] = useState(true);
  const [footerBorder, setFooterBorder] = useState(true);
  const [activeNav, setActiveNav] = useState("dashboard");

  // 2. Overlay vs Full-Height Overlay
  const [belowHeaderOverlayOpen, setBelowHeaderOverlayOpen] = useState(false);
  const [fullHeightOverlayOpen, setFullHeightOverlayOpen] = useState(false);

  // 3. Dual Sidebars (Logical vs Physical + LTR/RTL)
  const [dualLeftOpen, setDualLeftOpen] = useState(true);
  const [dualRightOpen, setDualRightOpen] = useState(true);
  const [dualCoordMode, setDualCoordMode] = useState<"logical" | "physical">("logical");
  const [dualDir, setDualDir] = useState<"ltr" | "rtl">("ltr");
  const [dualStartFullHeight, setDualStartFullHeight] = useState(false);
  const [dualEndFullHeight, setDualEndFullHeight] = useState(false);

  // 4. Icon Rail Sidebar & Body Inner Footer
  const [railExpanded, setRailExpanded] = useState(false);
  const [railActive, setRailActive] = useState("tunnels");

  const startPos: SidebarPosition = dualCoordMode === "logical" ? "start" : "left";
  const endPos: SidebarPosition = dualCoordMode === "logical" ? "end" : "right";

  return (
    <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={[
            { label: "Layout", icon: "grid_view" },
            { label: "Layout & Sidebar", icon: "view_sidebar" },
          ]}
        />
        <Text as="h1" variant="h2">
          Layout, Sidebar & SidebarToggle
        </Text>
      </Stack>

      <DemoSection title="Interactive Shell Modes">
        <Stack gap={12}>
          <Stack orientation="horizontal" align="center" gap={12} wrap>
            <SelectBar
              size="sm"
              value={mode}
              onChange={(v) => setMode((v as SidebarMode) ?? "push")}
              options={[
                { value: "push", label: "Push" },
                { value: "overlay", label: "Overlay" },
                { value: "icon-rail", label: "Icon Rail" },
              ]}
            />
            <SelectBar
              size="sm"
              value={position}
              onChange={(v) => setPosition((v as SidebarPosition) ?? "start")}
              options={[
                { value: "start", label: "start" },
                { value: "end", label: "end" },
                { value: "left", label: "left" },
                { value: "right", label: "right" },
              ]}
            />
            <Switch checked={fullHeight} onChange={setFullHeight} label="Full Height" />
            <Switch checked={footerBorder} onChange={setFooterBorder} label="Footer Border" />
            {mode === "overlay" ? (
              <Switch checked={showBackdrop} onChange={setShowBackdrop} label="Backdrop" />
            ) : null}
          </Stack>

          <div style={{ ...FRAME_STYLE, height: 360 }}>
            <Layout style={{ height: "100%" }}>
              <Header>
                <Stack orientation="horizontal" align="center" gap={8}>
                  <SidebarToggle
                    size="sm"
                    expanded={expanded}
                    controls="demo-layout-sidebar"
                    onClick={() => setExpanded((prev) => !prev)}
                  />
                  <Text as="span" variant="subtitle2">
                    Workspace Console
                  </Text>
                </Stack>
                <Text as="span" variant="caption" muted>
                  mode: {mode} · position: {position}
                </Text>
              </Header>

              <Sidebar
                id="demo-layout-sidebar"
                expanded={expanded}
                onExpandedChange={setExpanded}
                responsive={false}
                mode={mode}
                position={position}
                fullHeight={fullHeight}
                showBackdrop={showBackdrop}
                footerBorder={footerBorder}
                width={210}
                collapsedWidth={56}
                header={
                  expanded ? (
                    <Text as="span" variant="caption" muted>
                      NAVIGATION
                    </Text>
                  ) : (
                    <Icon name="apps" size={18} />
                  )
                }
                footer={
                  expanded ? (
                    <Text as="span" variant="caption" muted>
                      Cluster: us-west-2
                    </Text>
                  ) : (
                    <Icon name="dns" size={18} />
                  )
                }
              >
                <Stack gap={4}>
                  {NAV_ITEMS.map((item) => (
                    <NavButton
                      key={item.id}
                      icon={item.icon}
                      label={item.label}
                      selected={activeNav === item.id}
                      compact={!expanded}
                      onClick={() => setActiveNav(item.id)}
                    />
                  ))}
                </Stack>
              </Sidebar>

              <Body>
                <Stack gap={8}>
                  <Text as="h3" variant="h4">
                    Active view: {activeNav}
                  </Text>
                  <Text variant="body2" muted>
                    Use the SidebarToggle button in the header to toggle between expanded and
                    collapsed states. Switch between push, overlay, and icon-rail modes above.
                  </Text>
                </Stack>
              </Body>

              <Footer>
                <span>Status: Healthy</span>
                <span>v0.1.0</span>
              </Footer>
            </Layout>
          </div>
        </Stack>
      </DemoSection>

      <DemoSection title="Overlay vs Full-Height Overlay">
        <Row gap={12}>
          <Column span={12} spanLG={6}>
            <Stack gap={6}>
              <Text as="span" variant="subtitle2">
                Below-Header Overlay (fullHeight=false)
              </Text>
              <div style={FRAME_STYLE}>
                <Layout style={{ height: "100%" }}>
                  <Header>
                    <Stack orientation="horizontal" align="center" gap={8}>
                      <SidebarToggle
                        size="sm"
                        expanded={belowHeaderOverlayOpen}
                        controls="demo-overlay-below"
                        onClick={() => setBelowHeaderOverlayOpen((prev) => !prev)}
                      />
                      <Text as="span" variant="subtitle2">
                        Header stays clickable
                      </Text>
                    </Stack>
                    <Badge severity={belowHeaderOverlayOpen ? "info" : "base"} variant="flat">
                      {belowHeaderOverlayOpen ? "Open" : "Closed"}
                    </Badge>
                  </Header>
                  <Sidebar
                    id="demo-overlay-below"
                    expanded={belowHeaderOverlayOpen}
                    onExpandedChange={setBelowHeaderOverlayOpen}
                    responsive={false}
                    mode="overlay"
                    fullHeight={false}
                    width={200}
                  >
                    <Stack gap={4}>
                      {NAV_ITEMS.map((item) => (
                        <NavButton
                          key={item.id}
                          icon={item.icon}
                          label={item.label}
                          selected={activeNav === item.id}
                          onClick={() => {
                            setActiveNav(item.id);
                            setBelowHeaderOverlayOpen(false);
                          }}
                        />
                      ))}
                    </Stack>
                  </Sidebar>
                  <Body>
                    <Text variant="body2" muted>
                      The overlay sidebar and its backdrop start right below the header, leaving the
                      header toggle accessible at all times.
                    </Text>
                  </Body>
                  <Footer>
                    <span>Click backdrop or press Esc to close</span>
                  </Footer>
                </Layout>
              </div>
            </Stack>
          </Column>

          <Column span={12} spanLG={6}>
            <Stack gap={6}>
              <Text as="span" variant="subtitle2">
                Full-Height Overlay (fullHeight=true)
              </Text>
              <div style={FRAME_STYLE}>
                <Layout style={{ height: "100%" }}>
                  <Header>
                    <Stack orientation="horizontal" align="center" gap={8}>
                      <SidebarToggle
                        size="sm"
                        expanded={fullHeightOverlayOpen}
                        controls="demo-overlay-full"
                        onClick={() => setFullHeightOverlayOpen((prev) => !prev)}
                      />
                      <Text as="span" variant="subtitle2">
                        Covers header & footer
                      </Text>
                    </Stack>
                    <Badge severity={fullHeightOverlayOpen ? "info" : "base"} variant="flat">
                      {fullHeightOverlayOpen ? "Open" : "Closed"}
                    </Badge>
                  </Header>
                  <Sidebar
                    id="demo-overlay-full"
                    expanded={fullHeightOverlayOpen}
                    onExpandedChange={setFullHeightOverlayOpen}
                    responsive={false}
                    mode="overlay"
                    fullHeight
                    width={210}
                    header={
                      <Stack orientation="horizontal" align="center" justify="space-between">
                        <Text as="span" variant="subtitle2">
                          Drawer Menu
                        </Text>
                        <Button
                          size="sm"
                          variant="text"
                          icon="close"
                          aria-label="Close sidebar"
                          onClick={() => setFullHeightOverlayOpen(false)}
                        />
                      </Stack>
                    }
                  >
                    <Stack gap={4}>
                      {NAV_ITEMS.map((item) => (
                        <NavButton
                          key={item.id}
                          icon={item.icon}
                          label={item.label}
                          selected={activeNav === item.id}
                          onClick={() => {
                            setActiveNav(item.id);
                            setFullHeightOverlayOpen(false);
                          }}
                        />
                      ))}
                    </Stack>
                  </Sidebar>
                  <Body>
                    <Text variant="body2" muted>
                      With fullHeight enabled, the overlay drawer and backdrop span the entire
                      layout height over the header and footer.
                    </Text>
                  </Body>
                  <Footer>
                    <span>Includes inner header close button</span>
                  </Footer>
                </Layout>
              </div>
            </Stack>
          </Column>
        </Row>
      </DemoSection>

      <DemoSection title="Dual Sidebars (Logical Start/End vs Physical Left/Right)">
        <Stack gap={12}>
          <Stack orientation="horizontal" align="center" gap={12} wrap>
            <SelectBar
              size="sm"
              value={dualCoordMode}
              onChange={(v) => setDualCoordMode((v as "logical" | "physical") ?? "logical")}
              options={[
                { value: "logical", label: "Logical (start / end)" },
                { value: "physical", label: "Physical (left / right)" },
              ]}
            />
            <SelectBar
              size="sm"
              value={dualDir}
              onChange={(v) => setDualDir((v as "ltr" | "rtl") ?? "ltr")}
              options={[
                { value: "ltr", label: "dir: ltr" },
                { value: "rtl", label: "dir: rtl" },
              ]}
            />
            <Switch
              checked={dualStartFullHeight}
              onChange={setDualStartFullHeight}
              label={`${startPos} fullHeight`}
            />
            <Switch
              checked={dualEndFullHeight}
              onChange={setDualEndFullHeight}
              label={`${endPos} fullHeight`}
            />
          </Stack>

          <div dir={dualDir} style={FRAME_STYLE}>
            <Layout style={{ height: "100%" }}>
              <Header>
                <Stack orientation="horizontal" align="center" gap={8}>
                  <SidebarToggle
                    size="sm"
                    expanded={dualLeftOpen}
                    controls="demo-dual-primary"
                    ariaLabel={`Toggle ${startPos} sidebar`}
                    onClick={() => setDualLeftOpen((prev) => !prev)}
                  />
                  <Text as="span" variant="subtitle2">
                    Dual Shell ({dualDir.toUpperCase()})
                  </Text>
                </Stack>
                <SidebarToggle
                  size="sm"
                  expanded={dualRightOpen}
                  controls="demo-dual-secondary"
                  icon="dock_to_left"
                  ariaLabel={`Toggle ${endPos} sidebar`}
                  onClick={() => setDualRightOpen((prev) => !prev)}
                />
              </Header>

              <Sidebar
                id="demo-dual-primary"
                expanded={dualLeftOpen}
                onExpandedChange={setDualLeftOpen}
                responsive={false}
                position={startPos}
                fullHeight={dualStartFullHeight}
                width={175}
                header={
                  <Text as="span" variant="caption" muted>
                    {startPos.toUpperCase()} SIDEBAR
                  </Text>
                }
              >
                <Stack gap={4}>
                  {NAV_ITEMS.slice(0, 3).map((item) => (
                    <NavButton
                      key={item.id}
                      icon={item.icon}
                      label={item.label}
                      selected={activeNav === item.id}
                      onClick={() => setActiveNav(item.id)}
                    />
                  ))}
                </Stack>
              </Sidebar>

              <Body>
                <Stack gap={6}>
                  <Text as="h3" variant="h4">
                    {dualCoordMode === "logical"
                      ? "Logical positioning flips in RTL"
                      : "Physical positioning stays pinned in RTL"}
                  </Text>
                  <Text variant="body2" muted>
                    Toggle between LTR and RTL above to compare logical start/end sidebars against
                    physical left/right sidebars, and test independent fullHeight combinations.
                  </Text>
                </Stack>
              </Body>

              <Sidebar
                id="demo-dual-secondary"
                expanded={dualRightOpen}
                onExpandedChange={setDualRightOpen}
                responsive={false}
                position={endPos}
                fullHeight={dualEndFullHeight}
                width={185}
                header={
                  <Text as="span" variant="caption" muted>
                    {endPos.toUpperCase()} INSPECTOR
                  </Text>
                }
              >
                <Stack gap={6}>
                  <Text variant="caption" muted>
                    Selected: {activeNav}
                  </Text>
                  <Text variant="caption" muted>
                    Direction: {dualDir}
                  </Text>
                  <Badge severity="success" variant="flat">Synced</Badge>
                </Stack>
              </Sidebar>

              <Footer>
                <span>Primary: {startPos}</span>
                <span>Inspector: {endPos}</span>
              </Footer>
            </Layout>
          </div>
        </Stack>
      </DemoSection>

      <DemoSection title="Icon Rail Sidebar & Body Inner Footer">
        <div style={FRAME_STYLE}>
          <Layout style={{ height: "100%" }}>
            <Header>
              <Stack orientation="horizontal" align="center" gap={8}>
                <SidebarToggle
                  size="sm"
                  expanded={railExpanded}
                  controls="demo-icon-rail"
                  onClick={() => setRailExpanded((prev) => !prev)}
                />
                <Text as="span" variant="subtitle2">
                  Compact Icon Rail
                </Text>
              </Stack>
              <Badge severity="info" variant="flat">{railExpanded ? "Expanded (210px)" : "Rail (56px)"}</Badge>
            </Header>

            <Sidebar
              id="demo-icon-rail"
              expanded={railExpanded}
              onExpandedChange={setRailExpanded}
              responsive={false}
              mode="icon-rail"
              width={210}
              collapsedWidth={56}
              header={
                railExpanded ? (
                  <Text as="span" variant="caption" muted>
                    SECTIONS
                  </Text>
                ) : (
                  <Stack align="center">
                    <Icon name="apps" size={18} />
                  </Stack>
                )
              }
              footer={
                railExpanded ? (
                  <Text as="span" variant="caption" muted>
                    v0.1.0 · Online
                  </Text>
                ) : (
                  <Stack align="center">
                    <Icon name="check_circle" size={18} />
                  </Stack>
                )
              }
            >
              <Stack gap={4}>
                {NAV_ITEMS.map((item) => (
                  <NavButton
                    key={item.id}
                    icon={item.icon}
                    label={item.label}
                    selected={railActive === item.id}
                    compact={!railExpanded}
                    onClick={() => setRailActive(item.id)}
                  />
                ))}
              </Stack>
            </Sidebar>

            <Body
              contentClassName="dx-p-4"
              footer={
                <Footer className="dx-px-4 dx-py-2">
                  <span>Body inner footer scrolls with content</span>
                  <span>Section: {railActive}</span>
                </Footer>
              }
            >
              <Stack gap={8}>
                <Text as="h3" variant="h4">
                  Section: {railActive}
                </Text>
                <Text variant="body2" muted>
                  In icon-rail mode, collapsing the sidebar shrinks it to collapsedWidth (56px)
                  while keeping every icon button interactive and focusable (never inert). Uses
                  contentClassName=&quot;dx-p-4&quot; and Footer className=&quot;dx-px-4 dx-py-2&quot;
                  from @devstroop/dx-ui/utilities.css.
                </Text>
              </Stack>
            </Body>
          </Layout>
        </div>
      </DemoSection>
    </Stack>
  );
}
