import { useState, type HTMLAttributes, type ReactNode } from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { ProgressBarCircular } from "../feedback/ProgressBarCircular.js";
import { Pager } from "./Pager.js";

export interface DataListProps<T> extends HTMLAttributes<HTMLDivElement> {
  items: T[];
  getItemKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  pageSize?: number;
  page?: number;
  defaultPage?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  loading?: boolean;
  columns?: number;
  gap?: number;
  emptyLabel?: string;
}

export function DataList<T>({
  items,
  getItemKey,
  renderItem,
  pageSize,
  page: controlledPage,
  defaultPage = 1,
  totalCount,
  onPageChange,
  loading = false,
  columns = 1,
  gap = 12,
  emptyLabel = "No items",
  className = "",
  style,
  ...rest
}: DataListProps<T>) {
  const [internalPage, setInternalPage] = useState(defaultPage);
  const currentPage = controlledPage ?? internalPage;

  const handlePageChange = (nextPage: number) => {
    if (controlledPage === undefined) setInternalPage(nextPage);
    onPageChange?.(nextPage);
  };

  const isServerPaged = totalCount !== undefined;
  const effectiveTotal = totalCount ?? items.length;

  if (items.length === 0 && !loading) {
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  const effectiveSize = pageSize ?? Math.max(1, items.length);
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / Math.max(1, effectiveSize)));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const visible =
    pageSize && !isServerPaged
      ? items.slice((safePage - 1) * pageSize, safePage * pageSize)
      : items;

  return (
    <div
      className={`ui-datalist ${className}`.trim()}
      style={style}
      aria-busy={loading || undefined}
      {...rest}
    >
      <div
        className="ui-datalist__grid"
        style={{
          gridTemplateColumns:
            columns > 1 ? `repeat(${columns}, minmax(0, 1fr))` : "1fr",
          gap,
        }}
      >
        {visible.map((item, idx) => (
          <div key={getItemKey(item, (safePage - 1) * effectiveSize + idx)}>
            {renderItem(item, (safePage - 1) * effectiveSize + idx)}
          </div>
        ))}
      </div>
      {pageSize && effectiveTotal > pageSize ? (
        <Pager
          total={effectiveTotal}
          page={safePage}
          pageSize={pageSize}
          onPageChange={handlePageChange}
        />
      ) : null}
      {loading ? (
        <div className="ui-datalist__loading" role="status" aria-label="Loading">
          <ProgressBarCircular indeterminate size={24} strokeWidth={3} showValue={false} />
        </div>
      ) : null}
    </div>
  );
}
