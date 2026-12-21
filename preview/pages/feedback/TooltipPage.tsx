import { Breadcrumb, Button, Stack, Text, Toc, Tooltip } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

export function TooltipPage() {
  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Feedback", icon: "notifications" },
              { label: "Tooltip", icon: "chat_bubble" },
            ]
          }
        />
        <Text as="h1" variant="h2">
          Tooltip
        </Text>
      </Stack>
          <Stack gap={24}>
            <DemoSection id="tooltip-positions" title="Tooltip Positions">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Tooltip text="Tooltip on left" position="left">
                  <Button>Left</Button>
                </Tooltip>
                <Tooltip text="Tooltip on top" position="top">
                  <Button>Top</Button>
                </Tooltip>
                <Tooltip text="Tooltip on bottom" position="bottom">
                  <Button>Bottom</Button>
                </Tooltip>
                <Tooltip text="Tooltip on right" position="right">
                  <Button>Right</Button>
                </Tooltip>
              </Stack>
            </DemoSection>

            <DemoSection id="delay-auto-hide-duration-close-on-click" title="Delay, Auto-Hide Duration & Close on Click">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Tooltip
                  text="Shown after 500ms delay; auto-hides after 4s."
                  delay={500}
                  duration={4000}
                >
                  <Button variant="filled" severity="primary">Delay (500ms) &amp; Duration (4s)</Button>
                </Tooltip>
                <Tooltip
                  text="Click this button to dismiss immediately."
                  closeOnClick
                >
                  <Button>Close on Click</Button>
                </Tooltip>
              </Stack>
            </DemoSection>

            <DemoSection id="rich-content-semantic-tones" title="Rich Content & Semantic Tones">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Tooltip
                  tone="info"
                  content={
                    <Stack gap={2}>
                      <Text as="span" variant="caption" style={{ color: "inherit", fontWeight: 600 }}>
                        edge-alpha (ap-south)
                      </Text>
                      <Text as="span" variant="caption" style={{ color: "inherit" }}>
                        TLS 1.3 · 18 ms RTT
                      </Text>
                    </Stack>
                  }
                >
                  <Button>Info Rich Tooltip</Button>
                </Tooltip>
                <Tooltip
                  tone="warn"
                  content={
                    <span>
                      Origin latency exceeded <strong>120 ms</strong> threshold.
                    </span>
                  }
                >
                  <Button>Warning Tooltip</Button>
                </Tooltip>
                <Tooltip tone="err" text="Tunnel heartbeat missed on pop-3.">
                  <Button variant="filled" severity="danger">Error Tooltip</Button>
                </Tooltip>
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
          items={
            [
            { id: "tooltip-positions", label: "Tooltip Positions" },
            { id: "delay-auto-hide-duration-close-on-click", label: "Delay, Auto-Hide Duration & Close on Click" },
            { id: "rich-content-semantic-tones", label: "Rich Content & Semantic Tones" },
            ]
          }
        />
      </aside>
    </div>
  );
}
