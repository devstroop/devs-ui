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
    <div className="ui-preview-grid">
      <div className="ui-preview-content">
        <Stack gap={16}>
      <Stack gap={4}>
        <Breadcrumb
          items={
            [
              { label: "Navigation", icon: "alt_route" },
              { label: "Toc", icon: "toc" },
            ]
          }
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
            { id: "toc-horizontal", label: "Toc (Horizontal)" },
            { id: "toc-vertical", label: "Toc (Vertical)" },
            ]
          }
        />
      </aside>
    </div>
  );
}
