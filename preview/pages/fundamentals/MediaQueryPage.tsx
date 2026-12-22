import { useState } from "react";
import {
  Badge,
  Breadcrumb,
  Card,
  Column,
  MediaQuery,
  Row,
  Stack,
  Text,
  Toc,
  useMediaQuery,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function MediaQueryPage() {
  const isCompact = useMediaQuery("(max-width: 768px)");
  const prefersDark = useMediaQuery("(prefers-color-scheme: dark)");
  const prefersReducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  const isXs = useMediaQuery("(max-width: 575px)");
  const isSm = useMediaQuery("(min-width: 576px) and (max-width: 767px)");
  const isMd = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
  const isLg = useMediaQuery("(min-width: 1024px) and (max-width: 1279px)");
  const isXl = useMediaQuery("(min-width: 1280px)");

  const isPortrait = useMediaQuery("(orientation: portrait)");
  const [wideMatched, setWideMatched] = useState(false);

  const breakpoints = [
    { label: "xs (< 576px)", matched: isXs },
    { label: "sm (576–767px)", matched: isSm },
    { label: "md (768–1023px)", matched: isMd },
    { label: "lg (1024–1279px)", matched: isLg },
    { label: "xl (>= 1280px)", matched: isXl },
  ];

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Fundamentals", icon: "format_shapes" },
                { label: "MediaQuery", icon: "devices" },
              ]}
            />
            <Text as="h1" variant="h2">
              MediaQuery
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="hook" title="useMediaQuery Hook">
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Badge severity={isCompact ? "warning" : "success"} shade="lighter" pill>
                  max-width: 768px — {isCompact ? "Matched" : "Unmatched"}
                </Badge>
                <Badge severity="info" shade="lighter" pill>
                  prefers-color-scheme: dark — {prefersDark ? "Dark" : "Light"}
                </Badge>
                <Badge severity="secondary" shade="lighter" pill>
                  prefers-reduced-motion — {prefersReducedMotion ? "Reduced" : "No preference"}
                </Badge>
              </Stack>
            </DemoSection>

            <DemoSection id="component" title="Declarative MediaQuery Component">
              <Stack gap={12}>
                <MediaQuery query="(min-width: 1024px)" onChange={setWideMatched}>
                  {(matches) => (
                    <Text variant="body2">
                      Viewport is currently{" "}
                      <strong>{matches ? "wide (>= 1024px)" : "narrow (< 1024px)"}</strong>{" "}
                      (callback state: {wideMatched ? "true" : "false"}).
                    </Text>
                  )}
                </MediaQuery>
                <MediaQuery
                  query="(max-width: 768px)"
                  fallback={
                    <Badge severity="primary" shade="lighter">
                      Desktop Layout Active
                    </Badge>
                  }
                >
                  <Badge severity="warning" shade="lighter">
                    Mobile Layout Active
                  </Badge>
                </MediaQuery>
              </Stack>
            </DemoSection>

            <DemoSection
              id="breakpoints"
              title="Multiple Breakpoints"
              description="Resize the browser window to watch active breakpoint ranges update live."
            >
              <Row gap={12}>
                {breakpoints.map((bp) => (
                  <Column key={bp.label} span={6} spanSM={4} spanLG={2}>
                    <Card variant={bp.matched ? "outlined" : "flat"}>
                      <Stack gap={6} align="center">
                        <Text variant="caption" muted>
                          {bp.label}
                        </Text>
                        <Badge severity={bp.matched ? "success" : "secondary"} shade="lighter" pill>
                          {bp.matched ? "Active" : "Inactive"}
                        </Badge>
                      </Stack>
                    </Card>
                  </Column>
                ))}
              </Row>
            </DemoSection>

            <DemoSection
              id="orientation"
              title="Device Orientation"
              description="Matches (orientation: portrait) vs. (orientation: landscape)."
            >
              <Stack orientation="horizontal" gap={12} align="center" wrap>
                <Badge severity={isPortrait ? "primary" : "secondary"} shade="lighter" pill>
                  Portrait — {isPortrait ? "Active" : "Inactive"}
                </Badge>
                <Badge severity={!isPortrait ? "primary" : "secondary"} shade="lighter" pill>
                  Landscape — {!isPortrait ? "Active" : "Inactive"}
                </Badge>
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
            { id: "hook", label: "useMediaQuery Hook" },
            { id: "component", label: "Declarative MediaQuery" },
            { id: "breakpoints", label: "Multiple Breakpoints" },
            { id: "orientation", label: "Device Orientation" },
          ]}
        />
      </aside>
    </div>
  );
}
