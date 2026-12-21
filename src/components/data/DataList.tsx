import { useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { EmptyState } from "../feedback/EmptyState.js";
import { ProgressBarCircular } from "../feedback/ProgressBarCircular.js";
import { Pager } from "./Pager.js";

export type DataListPagerPosition = "top" | "bottom" | "both";

export interface DataListProps<T> extends HTMLAttributes<HTMLDivElement> {
  items: T[];
  getItemKey: (item: T, index: number) => string;
  renderItem: (item: T, index: number) => ReactNode;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageSizeChange?: (pageSize: number) => void;
  page?: number;
  defaultPage?: number;
  totalCount?: number;
  onPageChange?: (page: number) => void;
  loadData?: (params: { page: number; pageSize: number }) => void | Promise<void>;
  pagerPosition?: DataListPagerPosition;
  loading?: boolean;
  isLoading?: boolean;
  columns?: number;
  wrapItems?: boolean;
  minItemWidth?: number;
  gap?: number;
  emptyLabel?: string;
  emptyTemplate?: ReactNode;
  showEmptyMessage?: boolean;
  allowVirtualization?: boolean;
}

export function DataList<T>({
  items,
  getItemKey,
  renderItem,
  pageSize: initialPageSize,
  pageSizeOptions,
  onPageSizeChange,
  page: controlledPage,
  defaultPage = 1,
  totalCount,
  onPageChange,
  loadData,
  pagerPosition = "bottom",
  loading = false,
  isLoading = false,
  columns = 1,
  wrapItems = false,
  minItemWidth = 240,
  gap = 12,
  emptyLabel = "No items",
  emptyTemplate,
  showEmptyMessage = true,
  allowVirtualization = false,
  className = "",
  style,
  ...rest
}: DataListProps<T>) {
  const [internalPage, setInternalPage] = useState(defaultPage);
  const [internalPageSize, setInternalPageSize] = useState(initialPageSize);
  const currentPage = controlledPage ?? internalPage;
  const activePageSize = onPageSizeChange ? initialPageSize : (internalPageSize ?? initialPageSize);
  const effectiveLoading = loading || isLoading;

  useEffect(() => {
    if (!loadData) return;
    void loadData({ page: currentPage, pageSize: activePageSize ?? Math.max(1, items.length) });
  }, [currentPage, activePageSize, loadData]);

  const handlePageChange = (nextPage: number) => {
    if (controlledPage === undefined) setInternalPage(nextPage);
    onPageChange?.(nextPage);
  };

  const handlePageSizeChange = (nextSize: number) => {
    setInternalPageSize(nextSize);
    handlePageChange(1);
    onPageSizeChange?.(nextSize);
  };

  const isServerPaged = totalCount !== undefined || Boolean(loadData);
  const effectiveTotal = totalCount ?? items.length;

  if (items.length === 0 && !effectiveLoading) {
    if (!showEmptyMessage) {
      return <div className={`ui-datalist ${className}`.trim()} style={style} {...rest} />;
    }
    if (emptyTemplate) {
      return (
        <div className={`ui-datalist ${className}`.trim()} style={style} {...rest}>
          {emptyTemplate}
        </div>
      );
    }
    return <EmptyState title={emptyLabel} className={className} style={style} />;
  }

  const effectiveSize = activePageSize ?? Math.max(1, items.length);
  const totalPages = Math.max(1, Math.ceil(effectiveTotal / Math.max(1, effectiveSize)));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const visible =
    activePageSize && !isServerPaged && !allowVirtualization
      ? items.slice((safePage - 1) * activePageSize, safePage * activePageSize)
      : items;

  const showPager = Boolean(activePageSize && effectiveTotal > activePageSize && !allowVirtualization);
  const pagerNode = showPager ? (
    <Pager
      total={effectiveTotal}
      page={safePage}
      pageSize={activePageSize!}
      onPageChange={handlePageChange}
      pageSizeOptions={pageSizeOptions}
      onPageSizeChange={pageSizeOptions ? handlePageSizeChange : undefined}
    />
  ) : null;

  const gridTemplateColumns = wrapItems
    ? `repeat(auto-fill, minmax(${minItemWidth}px, 1fr))`
    : columns > 1
      ? `repeat(${columns}, minmax(0, 1fr))`
      : "1fr";

  return (
    <div
      className={`ui-datalist ${className}`.trim()}
      style={style}
      aria-busy={effectiveLoading || undefined}
      {...rest}
    >
      {pagerPosition === "top" || pagerPosition === "both" ? pagerNode : null}
      <div
        className="ui-datalist__grid"
        style={{
          gridTemplateColumns,
          gap,
        }}
      >
        {visible.map((item, idx) => (
          <div key={getItemKey(item, (safePage - 1) * effectiveSize + idx)}>
            {renderItem(item, (safePage - 1) * effectiveSize + idx)}
          </div>
        ))}
      </div>
      {pagerPosition === "bottom" || pagerPosition === "both" ? pagerNode : null}
      {effectiveLoading ? (
        <div className="ui-datalist__loading" role="status" aria-label="Loading">
          <ProgressBarCircular indeterminate size={24} strokeWidth={3} showValue={false} />
        </div>
      ) : null}
    </div>
  );
}
