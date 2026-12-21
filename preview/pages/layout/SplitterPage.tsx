import { useState } from "react";
import { Badge, Breadcrumb, Splitter, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const PANE_STYLE = {
  padding: 12,
  height: "100%",
  boxSizing: "border-box" as const,
};

export function SplitterPage({ onAction }: { onAction?: (msg: string) => void }) {
  const [sizes, setSizes] = useState<number[]>([25, 50, 25]);
  const [nestedSizes, setNestedSizes] = useState<number[]>([40, 60]);

  return (
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Layout", icon: "grid_view" },
                { label: "Splitter", icon: "vertical_split" },
              ]}
            />
            <Text as="h1" variant="h2">
              Splitter
            </Text>
            <Text variant="body2" muted>
              Divides space into resizable, collapsible panes with keyboard support, min/max
              constraints, locked panes, and nesting.
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="horizontal-splitter" title="Horizontal Splitter" bare>
              <Splitter
                height={180}
                first={
                  <div style={PANE_STYLE}>
                    <Text variant="body2">Left Pane — Routes</Text>
                  </div>
                }
                second={
                  <div style={PANE_STYLE}>
                    <Text variant="body2">Right Pane — Inspector</Text>
                  </div>
                }
              />
            </DemoSection>

            <DemoSection id="vertical-splitter" title="Vertical Splitter" bare>
              <Splitter
                orientation="vertical"
                height={200}
                first={
                  <div style={PANE_STYLE}>
                    <Text variant="body2">Top Pane — Active Tunnels</Text>
                  </div>
                }
                second={
                  <div style={PANE_STYLE}>
                    <Text variant="body2">Bottom Pane — Live Logs</Text>
                  </div>
                }
              />
            </DemoSection>

            <DemoSection
              id="collapsible-splitter"
              title="Collapsible Panes"
              description="Click the bar chevron buttons or press Enter / Space on a focused resize bar to collapse or expand."
              bare
            >
              <Splitter
                height={180}
                collapsible
                sizes={["30%", "70%"]}
                onPaneCollapse={(index, isCollapsed) =>
                  onAction?.(`Pane ${index + 1} ${isCollapsed ? "collapsed" : "expanded"}`)
                }
                first={
                  <div style={PANE_STYLE}>
                    <Stack gap={4}>
                      <Text variant="subtitle2">Navigation</Text>
                      <Text variant="caption" muted>
                        Collapsible sidebar pane.
                      </Text>
                    </Stack>
                  </div>
                }
                second={
                  <div style={PANE_STYLE}>
                    <Stack gap={4}>
                      <Text variant="subtitle2">Workspace</Text>
                      <Text variant="caption" muted>
                        Expands automatically when the left pane collapses.
                      </Text>
                    </Stack>
                  </div>
                }
              />
            </DemoSection>

            <DemoSection
              id="multi-pane-constraints"
              title="3-Pane with Min/Max & Live Readout"
              description="Use the panes prop for multi-pane layouts with per-pane min/max bounds, labels, and defaultCollapsed."
              bare
            >
              <Stack gap={8}>
                <Stack orientation="horizontal" gap={8} align="center" wrap>
                  {sizes.map((pct, i) => (
                    <Badge key={i} severity="info" variant="flat" pill>
                      Pane {i + 1}: {pct.toFixed(1)}%
                    </Badge>
                  ))}
                </Stack>
                <Splitter
                  height={190}
                  onPaneResize={setSizes}
                  panes={[
                    {
                      label: "Explorer",
                      size: "25%",
                      min: "15%",
                      max: "40%",
                      collapsible: true,
                      content: (
                        <div style={PANE_STYLE}>
                          <Text variant="subtitle2">Explorer</Text>
                          <Text variant="caption" muted>
                            min 15% · max 40%
                          </Text>
                        </div>
                      ),
                    },
                    {
                      label: "Editor",
                      size: "50%",
                      min: "30%",
                      content: (
                        <div style={PANE_STYLE}>
                          <Text variant="subtitle2">Editor</Text>
                          <Text variant="caption" muted>
                            min 30% · double-click bar to reset
                          </Text>
                        </div>
                      ),
                    },
                    {
                      label: "Inspector",
                      size: "25%",
                      min: "120px",
                      max: "40%",
                      collapsible: true,
                      content: (
                        <div style={PANE_STYLE}>
                          <Text variant="subtitle2">Inspector</Text>
                          <Text variant="caption" muted>
                            min 120px · max 40%
                          </Text>
                        </div>
                      ),
                    },
                  ]}
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="locked-pane"
              title="Locked Pane (resizable={false})"
              description="Set resizable={false} on a pane to lock adjacent bars, or barVisible={false} to hide the separator."
              bare
            >
              <Splitter
                height={150}
                panes={[
                  {
                    label: "Fixed Rail",
                    size: "180px",
                    resizable: false,
                    content: (
                      <div style={PANE_STYLE}>
                        <Text variant="subtitle2">Locked (180px)</Text>
                        <Text variant="caption" muted>
                          resizable=false
                        </Text>
                      </div>
                    ),
                  },
                  {
                    label: "Content",
                    content: (
                      <div style={PANE_STYLE}>
                        <Text variant="subtitle2">Fluid Content</Text>
                        <Text variant="caption" muted>
                          Fills remaining space
                        </Text>
                      </div>
                    ),
                  },
                ]}
              />
            </DemoSection>

            <DemoSection
              id="nested-splitter"
              title="Nested Splitters"
              description="Compose horizontal and vertical splitters for IDE-style multi-region layouts."
              bare
            >
              <Stack gap={8}>
                <Text variant="caption" muted>
                  Top/Bottom split: {nestedSizes.map((s) => `${s.toFixed(0)}%`).join(" / ")}
                </Text>
                <Splitter
                  height={260}
                  sizes={["30%", "70%"]}
                  first={
                    <div style={PANE_STYLE}>
                      <Text variant="subtitle2">File Tree</Text>
                    </div>
                  }
                  second={
                    <Splitter
                      orientation="vertical"
                      height="100%"
                      sizes={["40%", "60%"]}
                      onPaneResize={setNestedSizes}
                      first={
                        <div style={PANE_STYLE}>
                          <Text variant="subtitle2">Query Editor</Text>
                        </div>
                      }
                      second={
                        <div style={PANE_STYLE}>
                          <Text variant="subtitle2">Results Output</Text>
                        </div>
                      }
                    />
                  }
                />
              </Stack>
            </DemoSection>

            <DemoSection
              id="keyboard-navigation"
              title="Keyboard Navigation"
              description="Focus any resize bar with Tab to adjust panes without a pointer."
            >
              <Stack gap={6}>
                <Text variant="body2">
                  <strong>Arrow keys</strong> — Resize adjacent panes by 2% (hold{" "}
                  <strong>Shift</strong> for 10%).
                </Text>
                <Text variant="body2">
                  <strong>Home / End</strong> — Jump to the minimum or maximum allowed size.
                </Text>
                <Text variant="body2">
                  <strong>Enter / Space</strong> — Collapse or expand an adjacent collapsible pane.
                </Text>
                <Text variant="body2">
                  <strong>Double-click bar</strong> — Reset panes to their initial configured sizes.
                </Text>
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
            { id: "horizontal-splitter", label: "Horizontal Splitter" },
            { id: "vertical-splitter", label: "Vertical Splitter" },
            { id: "collapsible-splitter", label: "Collapsible Panes" },
            { id: "multi-pane-constraints", label: "3-Pane & Min/Max" },
            { id: "locked-pane", label: "Locked Pane" },
            { id: "nested-splitter", label: "Nested Splitters" },
            { id: "keyboard-navigation", label: "Keyboard Navigation" },
          ]}
        />
      </aside>
    </div>
  );
}
