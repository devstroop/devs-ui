import { useMemo, type MouseEvent } from "react";
import { Breadcrumb, Markdown, Stack } from "../../../src";
import { BASE_URL, extractDocRouteKey } from "../../basePath";
import { getDocContent, rewriteDocLinks, type DocEntry } from "./docsRegistry";

export interface DocPageProps {
  entry: DocEntry;
  onNavigate: (key: string) => void;
}

export function DocPage({ entry, onNavigate }: DocPageProps) {
  const renderedMarkdown = useMemo(() => {
    const raw = getDocContent(entry.docPath);
    return rewriteDocLinks(raw, entry.docPath, BASE_URL);
  }, [entry.docPath]);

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
    <div className="ui-preview-grid">
      <div className="ui-preview-content" onClick={handleLinkClick}>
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
    </div>
  );
}
