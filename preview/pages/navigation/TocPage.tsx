import { useState } from "react";
import { Breadcrumb, Stack, Text, Toc } from "../../../src";
import { DemoSection } from "../../components/DemoSection";

const ITEMS = [
  { id: "intro", label: "Introduction" },
  { id: "routing", label: "Routing" },
  { id: "tls", label: "TLS & ACME" },
];

export function TocPage({ onAction }: { onAction: (msg: string) => void }) {
  const [tocId, setTocId] = useState("intro");

  const handleSelect = (id: string) => {
    setTocId(id);
    onAction(`Toc: ${id}`);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content">
        <Stack gap={16}>
          <Stack gap={4}>
            <Breadcrumb
              items={[
                { label: "Navigation", icon: "alt_route" },
                { label: "Toc", icon: "toc" },
              ]}
            />
            <Text as="h1" variant="h2">
              Toc
            </Text>
          </Stack>

          <Stack gap={24}>
            <DemoSection id="toc-horizontal" title="Toc (Horizontal)">
              <Toc
                orientation="horizontal"
                activeId={tocId}
                onSelectItem={handleSelect}
                items={ITEMS}
              />
            </DemoSection>

            <DemoSection id="toc-vertical" title="Toc (Vertical)">
              <Toc
                orientation="vertical"
                activeId={tocId}
                onSelectItem={handleSelect}
                items={ITEMS}
              />
            </DemoSection>

            <DemoSection id="toc-autodetect-sticky" title="Auto-Detect Headings & Sticky Container">
              <div
                id="toc-demo-scroll"
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 180px",
                  gap: 16,
                  height: 220,
                  overflow: "auto",
                  padding: 12,
                  border: "1px solid var(--dx-border-hairline)",
                  borderRadius: "var(--dx-radius-md)",
                }}
              >
                <Stack gap={16}>
                  <section>
                    <h3>Overview</h3>
                    <Text variant="body2" muted>
                      Scroll this container to watch the sticky Toc highlight the active heading automatically.
                    </Text>
                  </section>
                  <section>
                    <h4>Architecture</h4>
                    <Text variant="body2" muted>
                      Subheadings are automatically indented based on heading level.
                    </Text>
                  </section>
                  <section>
                    <h3>Deployment</h3>
                    <Text variant="body2" muted>
                      Edge snapshots propagate across PoPs in under a second.
                    </Text>
                  </section>
                  <section>
                    <h3>Troubleshooting</h3>
                    <Text variant="body2" muted>
                      Inspect logs and verify DNS reconciliation status.
                    </Text>
                  </section>
                </Stack>
                <Toc
                  autoDetect
                  sticky
                  scrollContainer="#toc-demo-scroll"
                  headingSelector="h3, h4"
                  ariaLabel="Demo sections"
                />
              </div>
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
            { id: "toc-horizontal", label: "Toc (Horizontal)" },
            { id: "toc-vertical", label: "Toc (Vertical)" },
            { id: "toc-autodetect-sticky", label: "Auto-Detect & Sticky" },
          ]}
        />
      </aside>
    </div>
  );
}
