import type { HTMLAttributes } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface PagerProps extends HTMLAttributes<HTMLDivElement> {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  showSummary?: boolean;
}

export function Pager({
  total,
  page,
  pageSize,
  onPageChange,
  pageSizeOptions,
  onPageSizeChange,
  showSummary = true,
  className = "",
  style,
  ...rest
}: PagerProps) {
  const totalPages = Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
  const current = Math.min(Math.max(1, page), totalPages);
  const start = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(total, current * pageSize);

  const windowStart = Math.max(1, current - 2);
  const windowEnd = Math.min(totalPages, windowStart + 4);
  const pages: number[] = [];
  for (let p = Math.max(1, windowEnd - 4); p <= windowEnd; p += 1) {
    pages.push(p);
  }

  return (
    <div className={`ui-pager ${className}`.trim()} style={style} {...rest}>
      <div className="ui-pager__nav">
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-btn--icon"
          disabled={current <= 1}
          onClick={() => onPageChange(1)}
          aria-label="First page"
          title="First page"
        >
          <Icon name="first_page" size={16} />
        </button>
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-btn--icon"
          disabled={current <= 1}
          onClick={() => onPageChange(current - 1)}
          aria-label="Previous page"
          title="Previous page"
        >
          <Icon name="chevron_left" size={16} />
        </button>
        {pages.map((p) => (
          <button
            key={p}
            type="button"
            className={`ui-btn ui-btn--sm ui-pager__page ${p === current ? "ui-variant--filled ui-tone--primary" : ""}`.trim()}
            aria-current={p === current ? "page" : undefined}
            onClick={() => onPageChange(p)}
          >
            {p}
          </button>
        ))}
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-btn--icon"
          disabled={current >= totalPages}
          onClick={() => onPageChange(current + 1)}
          aria-label="Next page"
          title="Next page"
        >
          <Icon name="chevron_right" size={16} />
        </button>
        <button
          type="button"
          className="ui-btn ui-btn--sm ui-btn--icon"
          disabled={current >= totalPages}
          onClick={() => onPageChange(totalPages)}
          aria-label="Last page"
          title="Last page"
        >
          <Icon name="last_page" size={16} />
        </button>
      </div>

      <div className="ui-pager__meta">
        {pageSizeOptions && onPageSizeChange ? (
          <label className="ui-pager__size">
            <span>Rows</span>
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
            {start}–{end} of {total}
          </span>
        ) : null}
      </div>
    </div>
  );
}
