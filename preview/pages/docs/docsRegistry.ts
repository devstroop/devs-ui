import type { PanelMenuItemData } from "../../../src";

export interface DocEntry {
  key: string;
  docPath: string;
  title: string;
  section: string;
}

const rawDocModules = import.meta.glob<string>("../../../docs/**/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

export const DOC_ENTRIES: DocEntry[] = [
  { key: "docs/index", docPath: "README.md", title: "Documentation Index", section: "Docs" },
  { key: "docs/tutorials/quickstart", docPath: "tutorials/quickstart.md", title: "Quickstart", section: "Tutorials" },
  { key: "docs/tutorials/build-a-crud-view", docPath: "tutorials/build-a-crud-view.md", title: "Build a CRUD view", section: "Tutorials" },
  { key: "docs/tutorials/build-a-kanban-board", docPath: "tutorials/build-a-kanban-board.md", title: "Build a Kanban board", section: "Tutorials" },
  { key: "docs/how-to/theming-and-dark-mode", docPath: "how-to/theming-and-dark-mode.md", title: "Theming & dark mode", section: "How-to guides" },
  { key: "docs/how-to/forms-and-validation", docPath: "how-to/forms-and-validation.md", title: "Forms & validation", section: "How-to guides" },
  { key: "docs/how-to/data-tables-and-filtering", docPath: "how-to/data-tables-and-filtering.md", title: "Data tables & filtering", section: "How-to guides" },
  { key: "docs/how-to/overlays-and-feedback", docPath: "how-to/overlays-and-feedback.md", title: "Overlays & feedback", section: "How-to guides" },
  { key: "docs/how-to/navigation-and-toc", docPath: "how-to/navigation-and-toc.md", title: "Navigation & ToC", section: "How-to guides" },
  { key: "docs/how-to/preview-catalog", docPath: "how-to/preview-catalog.md", title: "Preview catalog", section: "How-to guides" },
  { key: "docs/reference/exports-and-stylesheets", docPath: "reference/exports-and-stylesheets.md", title: "Exports & stylesheets", section: "Reference" },
  { key: "docs/reference/tokens", docPath: "reference/tokens.md", title: "Design tokens (--ui-*)", section: "Reference" },
  { key: "docs/reference/scripts-and-audit", docPath: "reference/scripts-and-audit.md", title: "Scripts & token audit", section: "Reference" },
  { key: "docs/reference/components/index", docPath: "reference/components/index.md", title: "Components index", section: "Components" },
  { key: "docs/reference/components/fundamentals", docPath: "reference/components/fundamentals.md", title: "Fundamentals API", section: "Components" },
  { key: "docs/reference/components/images", docPath: "reference/components/images.md", title: "Images API", section: "Components" },
  { key: "docs/reference/components/layout", docPath: "reference/components/layout.md", title: "Layout API", section: "Components" },
  { key: "docs/reference/components/forms", docPath: "reference/components/forms.md", title: "Forms API", section: "Components" },
  { key: "docs/reference/components/validators", docPath: "reference/components/validators.md", title: "Validators API", section: "Components" },
  { key: "docs/reference/components/data", docPath: "reference/components/data.md", title: "Data API", section: "Components" },
  { key: "docs/reference/components/navigation", docPath: "reference/components/navigation.md", title: "Navigation API", section: "Components" },
  { key: "docs/reference/components/feedback", docPath: "reference/components/feedback.md", title: "Feedback API", section: "Components" },
  { key: "docs/reference/components/visualization", docPath: "reference/components/visualization.md", title: "Visualization API", section: "Components" },
  { key: "docs/reference/components/ai", docPath: "reference/components/ai.md", title: "AI API", section: "Components" },
  { key: "docs/explanation/token-and-css-architecture", docPath: "explanation/token-and-css-architecture.md", title: "Token & CSS architecture", section: "Explanation" },
  { key: "docs/explanation/layout-and-scroll-model", docPath: "explanation/layout-and-scroll-model.md", title: "Layout & scroll model", section: "Explanation" },
  { key: "docs/explanation/z-index-and-overlay-stacking", docPath: "explanation/z-index-and-overlay-stacking.md", title: "Z-index & overlays", section: "Explanation" },
  { key: "docs/explanation/component-contract-and-passthrough", docPath: "explanation/component-contract-and-passthrough.md", title: "Component contract", section: "Explanation" },
  { key: "docs/contributing/index", docPath: "contributing/index.md", title: "Contributing", section: "Contributing" },
];

const DOC_BY_PATH = new Map<string, DocEntry>(DOC_ENTRIES.map((e) => [e.docPath, e]));

export function getDocContent(docPath: string): string {
  return rawDocModules[`../../../docs/${docPath}`] ?? "# Not found\n\nThis documentation page could not be loaded.";
}

function normalizeRelativePath(fromDocPath: string, relativeHref: string): string {
  const baseParts = fromDocPath.split("/").slice(0, -1);
  for (const part of relativeHref.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") baseParts.pop();
    else baseParts.push(part);
  }
  return baseParts.join("/");
}

export function rewriteDocLinks(markdown: string, fromDocPath: string, baseUrl: string): string {
  const normalizedBase = baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`;
  return markdown.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, label: string, rawHref: string) => {
    const trimmed = rawHref.trim();
    if (/^(?:https?:\/\/|\/|#|mailto:)/i.test(trimmed)) return match;
    const [filePart] = trimmed.split("#");
    if (!filePart.endsWith(".md")) return match;
    const resolved = normalizeRelativePath(fromDocPath, filePart);
    const entry = DOC_BY_PATH.get(resolved);
    if (!entry) return match;
    return `[${label}](${normalizedBase}${entry.key})`;
  });
}

export const DOCS_MENU_GROUP: PanelMenuItemData = {
  key: "group-docs",
  label: "Docs",
  icon: "menu_book",
  items: [
    { key: "docs/index", label: "Documentation Index", icon: "description" },
    {
      key: "group-docs-tutorials",
      label: "Tutorials",
      icon: "school",
      items: DOC_ENTRIES.filter((e) => e.section === "Tutorials").map((e) => ({ key: e.key, label: e.title })),
    },
    {
      key: "group-docs-how-to",
      label: "How-to Guides",
      icon: "build",
      items: DOC_ENTRIES.filter((e) => e.section === "How-to guides").map((e) => ({ key: e.key, label: e.title })),
    },
    {
      key: "group-docs-reference",
      label: "Reference",
      icon: "library_books",
      items: [
        ...DOC_ENTRIES.filter((e) => e.section === "Reference").map((e) => ({ key: e.key, label: e.title })),
        ...DOC_ENTRIES.filter((e) => e.section === "Components").map((e) => ({ key: e.key, label: e.title })),
      ],
    },
    {
      key: "group-docs-explanation",
      label: "Explanation",
      icon: "lightbulb",
      items: DOC_ENTRIES.filter((e) => e.section === "Explanation").map((e) => ({ key: e.key, label: e.title })),
    },
    { key: "docs/contributing/index", label: "Contributing", icon: "handshake" },
  ],
};
