import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  Carousel,
  Icon,
  Pager,
  SelectBar,
  Stack,
  Switch,
  Text,
  Toc,
  type ButtonVariant,
  type CarouselPagerPosition,
  type UiSeverity,
  type UiSize,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const FEATURE_SLIDES = [
  {
    id: "edge",
    icon: "public",
    title: "Global Edge PoPs",
    tag: "Anycast",
    body: "Sub-20ms TLS termination and smart origin routing across distributed regional edge nodes.",
  },
  {
    id: "tunnels",
    icon: "hub",
    title: "Zero-Trust Tunnels",
    tag: "mTLS",
    body: "Outbound-only encrypted tunnels connect private VPC services without opening inbound firewall ports.",
  },
  {
    id: "acme",
    icon: "verified_user",
    title: "Centralized ACME TLS",
    tag: "Auto-Renew",
    body: "Automated certificate issuance, DNS-01 challenges, and zero-downtime rotation across clusters.",
  },
  {
    id: "traces",
    icon: "monitoring",
    title: "Real-Time Observability",
    tag: "OpenTelemetry",
    body: "Per-route latency histograms, structured access logs, and live trace inspection.",
  },
  {
    id: "waf",
    icon: "shield",
    title: "Adaptive Rate Limiting",
    tag: "Security",
    body: "Token-bucket edge rate limits and bot mitigation rules evaluated before traffic hits origin.",
  },
  {
    id: "mesh",
    icon: "device_hub",
    title: "Multi-Region Failover",
    tag: "HA",
    body: "Active health probes drain unhealthy backends automatically with instant cross-region failover.",
  },
];

function SlideCard({ item }: { item: (typeof FEATURE_SLIDES)[number] }) {
  return (
    <Card variant="flat" padding="md">
      <Stack gap={8}>
        <Stack orientation="horizontal" align="center" justify="space-between" gap={8}>
          <Stack orientation="horizontal" align="center" gap={8}>
            <Icon name={item.icon} size={20} />
            <Text variant="subtitle1">{item.title}</Text>
          </Stack>
          <Badge severity="info" variant="flat" pill>
            {item.tag}
          </Badge>
        </Stack>
        <Text variant="body2" muted>
          {item.body}
        </Text>
      </Stack>
    </Card>
  );
}

export function CarouselPage() {
  // 1. Interactive Configuration
  const [auto, setAuto] = useState(false);
  const [allowScroll, setAllowScroll] = useState(true);
  const [allowNavigation, setAllowNavigation] = useState(true);
  const [showDots, setShowDots] = useState(true);
  const [animationDuration, setAnimationDuration] = useState(320);

  // 2. Multiple Items per Page
  const [itemsPerPage, setItemsPerPage] = useState(2);

  // 3. Navigation Button Styling
  const [btnVariant, setBtnVariant] = useState<ButtonVariant>("filled");
  const [btnSeverity, setBtnSeverity] = useState<UiSeverity>("primary");
  const [btnSize, setBtnSize] = useState<UiSize>("sm");

  // 4. Pager Position & Overlay
  const [pagerPosition, setPagerPosition] = useState<CarouselPagerPosition>("bottom");
  const [pagerOverlay, setPagerOverlay] = useState(true);

  // 5. Controlled with external Pager
  const [pagerIndex, setPagerIndex] = useState(0);

  const slideNodes = FEATURE_SLIDES.map((item) => <SlideCard key={item.id} item={item} />);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Carousel", icon: "view_carousel" },
              ]}
            />
            <Text as="h1" variant="h2">
              Carousel
            </Text>
            <Text variant="body2" muted>
              Cycles through slides or multi-item pages with animated transitions, keyboard arrows,
              touch swipe / wheel scrolling, auto-play, and customizable navigation controls.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection
              id="interactive-carousel"
              title="Interactive Configuration"
              description="Focus the carousel and press Left/Right arrow keys, swipe, or scroll with the mouse wheel."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" align="center" gap={12} wrap>
                  <Switch checked={auto} onChange={setAuto} label="Auto-play (3s)" />
                  <Switch checked={allowScroll} onChange={setAllowScroll} label="Allow Scroll / Swipe" />
                  <Switch checked={allowNavigation} onChange={setAllowNavigation} label="Prev / Next" />
                  <Switch checked={showDots} onChange={setShowDots} label="Dots" />
                  <SelectBar
                    size="sm"
                    value={String(animationDuration)}
                    onChange={(v) => setAnimationDuration(Number(v ?? 320))}
                    options={[
                      { value: "0", label: "0ms" },
                      { value: "320", label: "320ms" },
                      { value: "650", label: "650ms" },
                    ]}
                  />
                </Stack>
                <Carousel
                  items={slideNodes.slice(0, 4)}
                  auto={auto}
                  interval={3000}
                  allowScroll={allowScroll}
                  allowNavigation={allowNavigation}
                  showDots={showDots}
                  animationDuration={animationDuration}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="multiple-items"
              title="Multiple Items per Page"
              description="Set itemsPerPage to group multiple cards per slide."
            >
              <Stack gap={12}>
                <SelectBar
                  size="sm"
                  value={String(itemsPerPage)}
                  onChange={(v) => setItemsPerPage(Number(v ?? 2))}
                  options={[
                    { value: "1", label: "1 / page" },
                    { value: "2", label: "2 / page" },
                    { value: "3", label: "3 / page" },
                  ]}
                />
                <Carousel items={slideNodes} itemsPerPage={itemsPerPage} allowScroll />
              </Stack>
            </DemoSection>

            <DemoSection
              id="navigation-styles"
              title="Navigation Button Styles & Custom Content"
              description="Customize buttonVariant, buttonSeverity, buttonSize, icons, and text labels."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" align="center" gap={12} wrap>
                  <SelectBar
                    size="sm"
                    value={btnVariant}
                    onChange={(v) => setBtnVariant((v as ButtonVariant) ?? "filled")}
                    options={[
                      { value: "filled", label: "Filled" },
                      { value: "flat", label: "Flat" },
                      { value: "outlined", label: "Outlined" },
                      { value: "text", label: "Text" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={btnSeverity}
                    onChange={(v) => setBtnSeverity((v as UiSeverity) ?? "primary")}
                    options={[
                      { value: "primary", label: "Primary" },
                      { value: "secondary", label: "Secondary" },
                      { value: "info", label: "Info" },
                      { value: "success", label: "Success" },
                    ]}
                  />
                  <SelectBar
                    size="sm"
                    value={btnSize}
                    onChange={(v) => setBtnSize((v as UiSize) ?? "sm")}
                    options={[
                      { value: "xs", label: "xs" },
                      { value: "sm", label: "sm" },
                      { value: "md", label: "md" },
                    ]}
                  />
                </Stack>
                <Carousel
                  items={slideNodes.slice(0, 4)}
                  buttonVariant={btnVariant}
                  buttonSeverity={btnSeverity}
                  buttonSize={btnSize}
                  prevText="Prev"
                  nextText="Next"
                  prevIcon="arrow_back"
                  nextIcon="arrow_forward"
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="pager-options"
              title="Pager Position & Overlay"
              description="Position controls at the top or bottom, and overlay them over the slide viewport."
            >
              <Stack gap={12}>
                <Stack orientation="horizontal" align="center" gap={12} wrap>
                  <SelectBar
                    size="sm"
                    value={pagerPosition}
                    onChange={(v) => setPagerPosition((v as CarouselPagerPosition) ?? "bottom")}
                    options={[
                      { value: "bottom", label: "Bottom" },
                      { value: "top", label: "Top" },
                    ]}
                  />
                  <Switch checked={pagerOverlay} onChange={setPagerOverlay} label="Pager Overlay" />
                </Stack>
                <Carousel
                  items={slideNodes.slice(0, 3)}
                  pagerPosition={pagerPosition}
                  pagerOverlay={pagerOverlay}
                  style={{ minHeight: 170 }}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="external-pager"
              title="Controlled Carousel with Pager"
              description="Bind selectedIndex and onSelectedIndexChange to drive Carousel from an external Pager."
            >
              <Stack gap={12}>
                <Carousel
                  items={slideNodes}
                  selectedIndex={pagerIndex}
                  onSelectedIndexChange={setPagerIndex}
                  showDots={false}
                  allowScroll
                />
                <Pager
                  total={slideNodes.length}
                  page={pagerIndex + 1}
                  pageSize={1}
                  onPageChange={(p) => setPagerIndex(p - 1)}
                />
              </Stack>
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
            { id: "interactive-carousel", label: "Interactive Configuration" },
            { id: "multiple-items", label: "Multiple Items per Page" },
            { id: "navigation-styles", label: "Navigation Styles" },
            { id: "pager-options", label: "Pager Position & Overlay" },
            { id: "external-pager", label: "Controlled with Pager" },
          ]}
        />
      </aside>
    </div>
  );
}
