import { useEffect, useRef, useState } from "react";
import {
  Breadcrumb,
  Button,
  Stack,
  Text,
  Toc,
  Tooltip,
  TooltipProvider,
  useTooltip,
} from "../../../src";
import { DemoSection } from "../../components/DemoSection";

function ProgrammaticTooltipDemo() {
  const tooltip = useTooltip();
  const rafRef = useRef<number | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <Stack gap={12}>
      <Stack orientation="horizontal" gap={12} wrap align="center">
        <Button
          onClick={(e) =>
            tooltip.open(e.currentTarget, "Opened programmatically on this button", {
              position: "top",
              tone: "info",
              closeOnDocumentClick: true,
            })
          }
        >
          Open on Element
        </Button>
        <Button onClick={() => tooltip.close()}>Close Programmatic Tooltip</Button>
      </Stack>
      <div
        className="dx-preview-stage"
        style={{ cursor: "crosshair" }}
        onMouseMove={(e) => {
          pointerRef.current = { x: e.clientX, y: e.clientY };
          if (rafRef.current !== null) return;
          rafRef.current = requestAnimationFrame(() => {
            rafRef.current = null;
            const { x, y } = pointerRef.current;
            tooltip.open(
              { clientX: x, clientY: y },
              `Pointer: (${Math.round(x)}, ${Math.round(y)})`,
              { position: "right" },
            );
          });
        }}
        onMouseLeave={() => {
          if (rafRef.current !== null) {
            cancelAnimationFrame(rafRef.current);
            rafRef.current = null;
          }
          tooltip.close();
        }}
      >
        <Text variant="body2" muted>
          Move your pointer inside this surface to preview clientX / clientY anchored tooltips.
        </Text>
      </div>
    </Stack>
  );
}

export function TooltipPage() {
  const [controlledOpen, setControlledOpen] = useState(false);

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Feedback", icon: "notifications" },
                { label: "Tooltip", icon: "chat_bubble" },
              ]}
            />
            <Text as="h1" variant="h2">
              Tooltip
            </Text>
          </Stack>
          <Stack gap={24}>
            <DemoSection id="tooltip-positions" title="Tooltip Positions (Auto-Flip on Viewport Edge)">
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

            <DemoSection
              id="delay-auto-hide-duration-close-on-click"
              title="Delay, Auto-Hide, Document Click & Controlled State"
            >
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Tooltip
                  text="Shown after 500ms delay; auto-hides after 4s."
                  delay={500}
                  duration={4000}
                >
                  <Button variant="filled" severity="primary">
                    Delay (500ms) &amp; Duration (4s)
                  </Button>
                </Tooltip>
                <Tooltip text="Click anywhere in the document to dismiss." closeOnDocumentClick>
                  <Button>Close on Document Click</Button>
                </Tooltip>
                <Tooltip text="Never shown while disabled." disabled>
                  <Button>Disabled Tooltip</Button>
                </Tooltip>
                <Tooltip text="Controlled visibility" visible={controlledOpen}>
                  <Button onClick={() => setControlledOpen((v) => !v)}>
                    {controlledOpen ? "Hide Controlled" : "Show Controlled"}
                  </Button>
                </Tooltip>
              </Stack>
            </DemoSection>

            <DemoSection id="rich-content-semantic-tones" title="Rich Content & Semantic Tones">
              <Stack orientation="horizontal" gap={12} wrap align="center">
                <Tooltip
                  tone="info"
                  content={
                    <Stack gap={2}>
                      <Text
                        as="span"
                        variant="caption"
                        style={{ color: "inherit", fontWeight: 600 }}
                      >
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
                  <Button variant="filled" severity="danger">
                    Error Tooltip
                  </Button>
                </Tooltip>
              </Stack>
            </DemoSection>

            <DemoSection
              id="programmatic-tooltip-provider"
              title="Programmatic TooltipProvider & useTooltip"
            >
              <TooltipProvider>
                <ProgrammaticTooltipDemo />
              </TooltipProvider>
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
            { id: "tooltip-positions", label: "Tooltip Positions" },
            {
              id: "delay-auto-hide-duration-close-on-click",
              label: "Delay, Auto-Hide, Document Click & Controlled",
            },
            { id: "rich-content-semantic-tones", label: "Rich Content & Semantic Tones" },
            {
              id: "programmatic-tooltip-provider",
              label: "Programmatic TooltipProvider",
            },
          ]}
        />
      </aside>
    </div>
  );
}
