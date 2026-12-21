import { Fragment, type HTMLAttributes, type ReactNode } from "react";

export interface MarkdownProps extends HTMLAttributes<HTMLDivElement> {
  content?: string;
  text?: string;
  autoLinkHeadings?: boolean;
  autoLinkHeadingDepth?: number;
}

function isSafeUrl(rawHref: string, allowDataImage = false): string | null {
  const href = rawHref.trim();
  if (/^(?:https?:\/\/|\/(?!\/)|#|mailto:)/i.test(href)) return href;
  if (allowDataImage && /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(href)) {
    return href;
  }
  return null;
}

function renderInline(text: string): ReactNode[] {
  const tokenRe =
    /(!\[[^\]]*\]\([^)]+\)|\[[^\]]+\]\([^)]+\)|~~[^~]+~~|\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(tokenRe);
  return parts.map((part, i) => {
    const imgMatch = /^!\[([^\]]*)\]\(([^)]+)\)$/.exec(part);
    if (imgMatch) {
      const [, alt, rawSrc] = imgMatch;
      const safeSrc = isSafeUrl(rawSrc, true);
      if (!safeSrc) return <Fragment key={i}>{alt}</Fragment>;
      return (
        <img
          key={i}
          src={safeSrc}
          alt={alt}
          className="ui-markdown__image"
          loading="lazy"
        />
      );
    }
    if (part.startsWith("~~") && part.endsWith("~~")) {
      return <del key={i}>{part.slice(2, -2)}</del>;
    }
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code key={i} className="ui-markdown__inline-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (linkMatch) {
      const [, label, rawHref] = linkMatch;
      const safeHref = isSafeUrl(rawHref) ?? "#";
      const isExternal = /^https?:\/\//i.test(safeHref);
      return (
        <a
          key={i}
          href={safeHref}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noopener noreferrer" : undefined}
        >
          {label}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

function parseTableCells(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  const cells = parseTableCells(trimmed);
  return cells.length > 0 && cells.every((c) => /^:?-{3,}:?$/.test(c));
}

export function createHeadingSlugger(): (raw: string) => string {
  const slugCounts = new Map<string, number>();
  return (raw: string): string => {
    const base =
      raw
        .replace(/[`*_[\]()]/g, "")
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "section";
    const count = slugCounts.get(base) ?? 0;
    slugCounts.set(base, count + 1);
    return count === 0 ? base : `${base}-${count + 1}`;
  };
}

export function Markdown({
  content,
  text,
  autoLinkHeadings = false,
  autoLinkHeadingDepth = 6,
  className = "",
  style,
  ...rest
}: MarkdownProps) {
  const source = content ?? text ?? "";
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  const makeHeadingId = createHeadingSlugger();
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") {
      i += 1;
      continue;
    }

    if (/^\s*(?:---+|___+|\*\*\*+)\s*$/.test(line)) {
      blocks.push(<hr key={`hr-${i}`} className="ui-markdown__hr" />);
      i += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      blocks.push(
        <pre key={`code-${i}`} className="ui-logs ui-markdown__code-block">
          <code>{codeLines.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = /^(#{1,6})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const HeadingTag = `h${level}` as "h1" | "h2" | "h3" | "h4" | "h5" | "h6";
      const id = makeHeadingId(heading[2]);
      const showAnchor = autoLinkHeadings && level <= autoLinkHeadingDepth;
      blocks.push(
        <HeadingTag key={`h-${i}`} id={id} className={`ui-markdown__h${level}`}>
          {renderInline(heading[2])}
          {showAnchor ? (
            <a href={`#${id}`} className="ui-markdown__heading-anchor" aria-label={`Link to ${heading[2]}`}>
              #
            </a>
          ) : null}
        </HeadingTag>,
      );
      i += 1;
      continue;
    }

    if (line.startsWith("> ")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].startsWith("> ")) {
        quoteLines.push(lines[i].slice(2));
        i += 1;
      }
      blocks.push(
        <blockquote key={`q-${i}`} className="ui-markdown__quote">
          {renderInline(quoteLines.join(" "))}
        </blockquote>,
      );
      continue;
    }

    if (line.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = parseTableCells(line);
      const alignments = parseTableCells(lines[i + 1]).map((cell) => {
        if (cell.startsWith(":") && cell.endsWith(":")) return "center" as const;
        if (cell.endsWith(":")) return "right" as const;
        return "left" as const;
      });
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && lines[i].trim() !== "" && lines[i].includes("|")) {
        bodyRows.push(parseTableCells(lines[i]));
        i += 1;
      }
      blocks.push(
        <div key={`tbl-${i}`} className="ui-table-wrap ui-markdown__table-wrap">
          <table className="ui-table ui-markdown__table">
            <thead>
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} style={{ textAlign: alignments[idx] }}>
                    {renderInline(h)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} style={{ textAlign: alignments[cIdx] }}>
                      {renderInline(row[cIdx] ?? "")}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    // Task lists (- [x] or - [ ])
    if (/^\s*[-*]\s+\[[ xX]\]\s+/.test(line)) {
      const taskItems: Array<{ checked: boolean; text: string; indent: number }> = [];
      while (i < lines.length && /^\s*[-*]\s+\[[ xX]\]\s+/.test(lines[i])) {
        const m = /^(\s*)[-*]\s+\[([ xX])\]\s+(.*)$/.exec(lines[i]);
        if (m) {
          taskItems.push({
            indent: Math.floor(m[1].length / 2),
            checked: m[2].toLowerCase() === "x",
            text: m[3],
          });
        }
        i += 1;
      }
      blocks.push(
        <ul key={`task-${i}`} className="ui-markdown__task-list">
          {taskItems.map((item, idx) => (
            <li
              key={idx}
              className="ui-markdown__task-item"
              style={item.indent > 0 ? { paddingInlineStart: `${item.indent * 18}px` } : undefined}
            >
              <input
                type="checkbox"
                checked={item.checked}
                readOnly
                tabIndex={-1}
                className="ui-markdown__task-checkbox"
              />
              <span>{renderInline(item.text)}</span>
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    // Unordered lists (with indentation support)
    if (/^\s*[-*]\s+/.test(line)) {
      const items: Array<{ text: string; indent: number }> = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i]) && !/^\s*[-*]\s+\[[ xX]\]\s+/.test(lines[i])) {
        const m = /^(\s*)[-*]\s+(.*)$/.exec(lines[i]);
        if (m) {
          items.push({ indent: Math.floor(m[1].length / 2), text: m[2] });
        }
        i += 1;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="ui-markdown__list">
          {items.map((item, idx) => (
            <li
              key={idx}
              style={item.indent > 0 ? { marginInlineStart: `${item.indent * 18}px` } : undefined}
            >
              {renderInline(item.text)}
            </li>
          ))}
        </ul>,
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: Array<{ text: string; indent: number }> = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const m = /^(\s*)\d+\.\s+(.*)$/.exec(lines[i]);
        if (m) {
          items.push({ indent: Math.floor(m[1].length / 2), text: m[2] });
        }
        i += 1;
      }
      blocks.push(
        <ol key={`ol-${i}`} className="ui-markdown__list ui-markdown__list--ordered">
          {items.map((item, idx) => (
            <li
              key={idx}
              style={item.indent > 0 ? { marginInlineStart: `${item.indent * 18}px` } : undefined}
            >
              {renderInline(item.text)}
            </li>
          ))}
        </ol>,
      );
      continue;
    }

    blocks.push(
      <p key={`p-${i}`} className="ui-markdown__p">
        {renderInline(line)}
      </p>,
    );
    i += 1;
  }

  return (
    <div className={`ui-markdown ${className}`.trim()} style={style} {...rest}>
      {blocks}
    </div>
  );
}
