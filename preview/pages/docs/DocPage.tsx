import { useMemo, type MouseEvent } from "react";
import { Breadcrumb, Markdown, Stack, Text, Toc, createHeadingSlugger, type TocItem } from "../../../src";
import { BASE_URL, extractDocRouteKey } from "../../basePath";
import { getDocContent, rewriteDocLinks, type DocEntry } from "./docsRegistry";

export interface DocPageProps {
  entry: DocEntry;
  onNavigate: (key: string) => void;
}

function extractTocItems(markdown: string): TocItem[] {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const makeHeadingId = createHeadingSlugger();
  const items: TocItem[] = [];
  let inCodeFence = false;

  for (const line of lines) {
    if (line.startsWith("```")) {
      inCodeFence = !inCodeFence;
      continue;
    }
    if (inCodeFence) continue;

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (!heading) continue;

    const level = heading[1].length;
    const raw = heading[2];
    const cleanLabel = raw.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/[`*_]/g, "").trim();
    const id = makeHeadingId(raw);

    if (level === 2 || level === 3) {
      items.push({ id, label: cleanLabel, level: level === 2 ? 2 : 3 });
    }
  }
  return items;
}

export function DocPage({ entry, onNavigate }: DocPageProps) {
  const renderedMarkdown = useMemo(() => {
    const raw = getDocContent(entry.docPath);
    return rewriteDocLinks(raw, entry.docPath, BASE_URL);
  }, [entry.docPath]);

  const tocItems = useMemo(() => extractTocItems(renderedMarkdown), [renderedMarkdown]);

  const handleLinkClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) {
      return;
    }
    const anchor = (event.target as HTMLElement | null)?.closest("a");
    if (!anchor) return;
    const href = anchor.getAttribute("href");
    if (!href) return;
    const routeKey = extractDocRouteKey(href);
    if (!routeKey) return;
    event.preventDefault();
    onNavigate(routeKey);
  };

  return (
    <div className="dx-preview-grid">
      <div className="dx-preview-content" onClick={handleLinkClick}>
        <Stack gap={16}>
          <Breadcrumb
            items={[
              { label: "Docs", icon: "menu_book" },
              ...(entry.section !== "Docs" ? [{ label: entry.section }] : []),
              { label: entry.title },
            ]}
          />
          <Markdown content={renderedMarkdown} />
        </Stack>
      </div>
      {tocItems.length >= 2 ? (
        <aside className="dx-preview-toc" aria-label="On this page">
          <Text variant="overline" muted as="p" className="dx-preview-toc__title">
            On this page
          </Text>
          <Toc scrollContainer=".dx-body" items={tocItems} />
        </aside>
      ) : null}
    </div>
  );
}
