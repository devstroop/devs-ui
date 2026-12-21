import type { HTMLAttributes, ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export type PagerHorizontalAlign = "left" | "center" | "right" | "justify";
export type PagerDensity = "default" | "compact";
export type PagerSize = "sm" | "md" | "lg";

export interface PagingSummaryInfo {
  page: number;
  totalPages: number;
  total: number;
  start: number;
  end: number;
}

export interface PagerProps extends HTMLAttributes<HTMLDivElement> {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeText?: string;
  showSummary?: boolean;
  pagingSummaryFormat?: string;
  pagingSummaryTemplate?: (info: PagingSummaryInfo) => ReactNode;
  horizontalAlign?: PagerHorizontalAlign;
  density?: PagerDensity;
  size?: PagerSize;
  alwaysVisible?: boolean;
  pageNumbersCount?: number;
  allowReload?: boolean;
  onReload?: () => void;
  reloadTitle?: string;
  firstPageTitle?: string;
  prevPageTitle?: string;
  nextPageTitle?: string;
  lastPageTitle?: string;
  firstPageAriaLabel?: string;
  prevPageAriaLabel?: string;
  nextPageAriaLabel?: string;
  lastPageAriaLabel?: string;
}

function formatSummary(format: string, info: PagingSummaryInfo): string {
  return format
    .replace(/\{0\}/g, String(info.page))
    .replace(/\{1\}/g, String(info.totalPages))
    .replace(/\{2\}/g, String(info.total))
    .replace(/\{start\}/g, String(info.start))
    .replace(/\{end\}/g, String(info.end));
}

export function Pager({
  total,
  page,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  pageSizeText = "Rows",
  showSummary = true,
  pagingSummaryFormat,
  pagingSummaryTemplate,
  horizontalAlign = "justify",
  density = "default",
  size = "sm",
  alwaysVisible = true,
  pageNumbersCount = 5,
  allowReload = false,
  onReload,
  reloadTitle = "Reload",
  firstPageTitle = "First page",
  prevPageTitle = "Previous page",
  nextPageTitle = "Next page",
  lastPageTitle = "Last page",
  firstPageAriaLabel,
  prevPageAriaLabel,
  nextPageAriaLabel,
  lastPageAriaLabel,
  className = "",
  style,
  ...rest
}: PagerProps) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  if (!alwaysVisible && totalPages <= 1) return null;

  const current = Math.min(Math.max(1, page), totalPages);
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(total, current * pageSize);

  const count = Math.max(1, pageNumbersCount);
  const half = Math.floor(count / 2);
  const windowStart = Math.max(1, current - half);
  const windowEnd = Math.min(totalPages, windowStart + count - 1);
  const pages: number[] = [];
  for (let p = Math.max(1, windowEnd - count + 1); p <= windowEnd; p += 1) {
    pages.push(p);
  }

  const btnSizeClass = size === "md" ? "ui-btn--md" : size === "lg" ? "ui-btn--lg" : "ui-btn--sm";
  const summaryInfo: PagingSummaryInfo = { page: current, totalPages, total, start, end };

  const pagerClasses = [
    "ui-pager",
    horizontalAlign !== "justify" ? `ui-pager--align-${horizontalAlign}` : "",
    density === "compact" ? "ui-pager--compact" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={pagerClasses} style={style} {...rest}>
      <div className="ui-pager__nav">
        <button
          type="button"
          className={`ui-btn ${btnSizeClass} ui-btn--icon`}
          disabled={current <= 1}
          onClick={() => onPageChange(1)}
          aria-label={firstPageAriaLabel ?? firstPageTitle}
          title={firstPageTitle}
        >
          <Icon name="first_page" size={16} />
        </button>
        <button
          type="button"
          className={`ui-btn ${btnSizeClass} ui-btn--icon`}
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          aria-label={prevPageAriaLabel ?? prevPageTitle}
          title={prevPageTitle}
        >
          <Icon name="chevron_left" size={16} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`ui-btn ${btnSizeClass} ui-pager__page ${
              p === current ? "ui-variant--filled ui-tone--primary" : ""
            }`.trim()}
            aria-current={p === current ? "page" : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className={`ui-btn ${btnSizeClass} ui-btn--icon`}
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          aria-label={nextPageAriaLabel ?? nextPageTitle}
          title={nextPageTitle}
        >
          <Icon name="chevron_right" size={16} />
        </button>
        <button
          type="button"
          className={`ui-btn ${btnSizeClass} ui-btn--icon`}
          disabled={current >= totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label={lastPageAriaLabel ?? lastPageTitle}
          title={lastPageTitle}
        >
          <Icon name="last_page" size={16} />
        </button>
        {allowReload ? (
          <button
            type="button"
            className={`ui-btn ${btnSizeClass} ui-btn--icon`}
            onClick={() => onReload?.()}
            aria-label={reloadTitle}
            title={reloadTitle}
          >
            <Icon name="refresh" size={16} />
          </button>
        ) : null}
      </div>

      <div className="ui-pager__meta">
        {pageSizeOptions && onPageSizeChange ? (
          <label className="ui-pager__size">
            <span>{pageSizeText}</span>
            <select
              className="ui-pager__select"
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
            >
              {pageSizeOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        {showSummary ? (
          <span className="ui-pager__summary">
            {pagingSummaryTemplate
              ? pagingSummaryTemplate(summaryInfo)
              : pagingSummaryFormat
                ? formatSummary(pagingSummaryFormat, summaryInfo)
                : `${start}–${end} of ${total}`}
          </span>
        ) : null}
      </div>
    </div>
  );
}
