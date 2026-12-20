import { Fragment, useMemo, type HTMLAttributes } from "react";

export interface HighlighterProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  search: string | string[];
  caseSensitive?: boolean;
  wholeWord?: boolean;
  highlightClassName?: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function Highlighter({
  text,
  search,
  caseSensitive = false,
  wholeWord = false,
  highlightClassName = "",
  className = "",
  style,
  ...rest
}: HighlighterProps) {
  const searchKey = Array.isArray(search) ? search.join("\0") : search;

  const parts = useMemo(() => {
    const terms = searchKey
      .split("\0")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    if (terms.length === 0) return [{ text, match: false }];

    const sorted = [...terms].sort((a, b) => b.length - a.length);
    const pattern = sorted.map(escapeRegExp).join("|");
    const wrapped = wholeWord ? `\\b(?:${pattern})\\b` : `(?:${pattern})`;
    const regex = new RegExp(`(${wrapped})`, caseSensitive ? "g" : "gi");

    const chunks: Array<{ text: string; match: boolean }> = [];
    let lastIndex = 0;
    for (const m of text.matchAll(regex)) {
      const idx = m.index ?? 0;
      if (idx > lastIndex) {
        chunks.push({ text: text.slice(lastIndex, idx), match: false });
      }
      chunks.push({ text: m[0], match: true });
      lastIndex = idx + m[0].length;
    }
    if (lastIndex < text.length) {
      chunks.push({ text: text.slice(lastIndex), match: false });
    }
    return chunks;
  }, [text, searchKey, caseSensitive, wholeWord]);

  return (
    <span className={`ui-highlighter ${className}`.trim()} style={style} {...rest}>
      {parts.map((part, idx) =>
        part.match ? (
          <mark
            key={idx}
            className={`ui-highlighter__mark ${highlightClassName}`.trim()}
          >
            {part.text}
          </mark>
        ) : (
          <Fragment key={idx}>{part.text}</Fragment>
        ),
      )}
    </span>
  );
}
