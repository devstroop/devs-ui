import { Fragment, useMemo, type HTMLAttributes, type ReactNode } from "react";

export interface HighlighterProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  search?: string | string[];
  highlights?: string[];
  caseSensitive?: boolean;
  wholeWord?: boolean;
  ignoreDiacritics?: boolean;
  maxMatches?: number;
  highlightClassName?: string;
  matchRender?: (match: string, index: number) => ReactNode;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripDiacritics(str: string): string {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

function buildNormalizedMap(text: string): {
  normalized: string;
  starts: number[];
  ends: number[];
} {
  let normalized = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let i = 0;
  for (const ch of text) {
    const clean = stripDiacritics(ch);
    const nextI = i + ch.length;
    for (let j = 0; j < clean.length; j += 1) {
      normalized += clean[j];
      starts.push(i);
      ends.push(nextI);
    }
    i = nextI;
  }
  return { normalized, starts, ends };
}

export function Highlighter({
  text,
  search,
  highlights,
  caseSensitive = false,
  wholeWord = false,
  ignoreDiacritics = false,
  maxMatches,
  highlightClassName = "",
  matchRender,
  className = "",
  style,
  ...rest
}: HighlighterProps) {
  const searchList = Array.isArray(search) ? search : search ? [search] : [];
  const allTermsKey = [...searchList, ...(highlights ?? [])].join("\0");

  const parts = useMemo(() => {
    const rawTerms = allTermsKey
      .split("\0")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    if (rawTerms.length === 0 || (maxMatches !== undefined && maxMatches <= 0)) {
      return [{ text, match: false, matchIndex: -1 }];
    }

    const terms = ignoreDiacritics
      ? rawTerms.map(stripDiacritics).filter((t) => t.length > 0)
      : rawTerms;
    if (terms.length === 0) return [{ text, match: false, matchIndex: -1 }];

    const sorted = [...terms].sort((a, b) => b.length - a.length);
    const pattern = sorted.map(escapeRegExp).join("|");
    const wrapped = wholeWord ? `\\b(?:${pattern})\\b` : `(?:${pattern})`;
    const regex = new RegExp(`(${wrapped})`, caseSensitive ? "g" : "gi");

    const { normalized, starts, ends } = ignoreDiacritics
      ? buildNormalizedMap(text)
      : { normalized: text, starts: null, ends: null };

    const chunks: Array<{ text: string; match: boolean; matchIndex: number }> = [];
    let lastOrigIndex = 0;
    let matchCount = 0;

    for (const m of normalized.matchAll(regex)) {
      if (maxMatches !== undefined && matchCount >= maxMatches) break;
      if (m[0].length === 0) continue;
      const normStart = m.index ?? 0;
      const normEnd = normStart + m[0].length;
      const origStart = Math.max(lastOrigIndex, starts ? starts[normStart] : normStart);
      const origEnd = ends ? ends[normEnd - 1] : normEnd;
      if (origEnd <= origStart) continue;

      if (origStart > lastOrigIndex) {
        chunks.push({ text: text.slice(lastOrigIndex, origStart), match: false, matchIndex: -1 });
      }
      chunks.push({ text: text.slice(origStart, origEnd), match: true, matchIndex: matchCount });
      matchCount += 1;
      lastOrigIndex = origEnd;
    }

    if (lastOrigIndex < text.length) {
      chunks.push({ text: text.slice(lastOrigIndex), match: false, matchIndex: -1 });
    }
    return chunks;
  }, [text, allTermsKey, caseSensitive, wholeWord, ignoreDiacritics, maxMatches]);

  return (
    <span className={`ui-highlighter ${className}`.trim()} style={style} {...rest}>
      {parts.map((part, idx) =>
        part.match ? (
          matchRender ? (
            <Fragment key={idx}>{matchRender(part.text, part.matchIndex)}</Fragment>
          ) : (
            <mark
              key={idx}
              className={`ui-highlighter__mark ${highlightClassName}`.trim()}
            >
              {part.text}
            </mark>
          )
        ) : (
          <Fragment key={idx}>{part.text}</Fragment>
        ),
      )}
    </span>
  );
}
