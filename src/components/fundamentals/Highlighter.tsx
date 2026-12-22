import { Fragment, useMemo, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

export type HighlighterFilterOperator = "contains" | "startsWith" | "endsWith";

export interface HighlighterProps extends HTMLAttributes<HTMLSpanElement> {
  text: string;
  search?: string | string[];
  highlights?: string[];
  /** Split string search terms using one or more delimiter strings (e.g. `" "` or `[",", " "]`). */
  delimiters?: string | string[];
  /** Match semantics aligned with filter controls. Defaults to `"contains"`. */
  filterOperator?: HighlighterFilterOperator;
  /** Extend each match forward through remaining word characters to the next word boundary. */
  untilNextBoundary?: boolean;
  caseSensitive?: boolean;
  wholeWord?: boolean;
  ignoreDiacritics?: boolean;
  maxMatches?: number;
  highlightClassName?: string;
  /** Custom inline style applied to each highlighted `<mark>` element. */
  matchStyle?: CSSProperties;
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

function splitByDelimiterList(terms: string[], delimList: string[]): string[] {
  const active = delimList.filter((d) => d.length > 0);
  if (active.length === 0) return terms;
  const splitRegex = new RegExp(active.map(escapeRegExp).join("|"), "g");
  return terms.flatMap((term) => term.split(splitRegex));
}

export function Highlighter({
  text,
  search,
  highlights,
  delimiters,
  filterOperator = "contains",
  untilNextBoundary = false,
  caseSensitive = false,
  wholeWord = false,
  ignoreDiacritics = false,
  maxMatches,
  highlightClassName = "",
  matchStyle,
  matchRender,
  className = "",
  style,
  ...rest
}: HighlighterProps) {
  const searchList = Array.isArray(search) ? search : search ? [search] : [];
  const delimKey = Array.isArray(delimiters) ? delimiters.join("\0") : (delimiters ?? "");
  const allTermsKey = [...searchList, ...(highlights ?? [])].join("\0");

  const parts = useMemo(() => {
    const initialTerms = allTermsKey
      .split("\0")
      .filter((t) => t.length > 0);
    const delimList = delimKey ? delimKey.split("\0") : [];
    const splitTerms = splitByDelimiterList(initialTerms, delimList);
    const rawTerms = splitTerms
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
    const boundaryExt = untilNextBoundary ? "[\\p{L}\\p{N}_]*" : "";
    const usesUnicode = wholeWord || untilNextBoundary;
    let wrapped = wholeWord
      ? `(?<![\\p{L}\\p{N}_])(?:${pattern})${boundaryExt}(?![\\p{L}\\p{N}_])`
      : `(?:${pattern})${boundaryExt}`;

    if (filterOperator === "startsWith") {
      wrapped = `^(?:${wrapped})`;
    } else if (filterOperator === "endsWith") {
      wrapped = `(?:${wrapped})$`;
    }

    const flags = `${caseSensitive ? "g" : "gi"}${usesUnicode ? "u" : ""}`;
    const regex = new RegExp(`(${wrapped})`, flags);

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
  }, [
    text,
    allTermsKey,
    delimKey,
    filterOperator,
    untilNextBoundary,
    caseSensitive,
    wholeWord,
    ignoreDiacritics,
    maxMatches,
  ]);

  return (
    <span className={`dx-highlighter ${className}`.trim()} style={style} {...rest}>
      {parts.map((part, idx) =>
        part.match ? (
          matchRender ? (
            <Fragment key={idx}>{matchRender(part.text, part.matchIndex)}</Fragment>
          ) : (
            <mark
              key={idx}
              className={`dx-highlighter__mark ${highlightClassName}`.trim()}
              style={matchStyle}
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
