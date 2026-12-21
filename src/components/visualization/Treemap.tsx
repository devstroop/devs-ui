import { useMemo, useState, type HTMLAttributes } from "react";

export interface TreemapItem {
  id: string;
  label: string;
  value: number;
  color?: string;
}

export interface TreemapProps extends HTMLAttributes<HTMLDivElement> {
  items: TreemapItem[];
  width?: number;
  height?: number;
  showValues?: boolean;
  formatValue?: (value: number) => string;
  onItemClick?: (item: TreemapItem) => void;
}

const PALETTE = [
  "var(--ui-series-1)",
  "var(--ui-series-2)",
  "var(--ui-series-3)",
  "var(--ui-series-4)",
  "var(--ui-series-5)",
  "var(--ui-series-6)",
  "var(--ui-series-7)",
  "var(--ui-series-8)",
];

interface RectNode {
  item: TreemapItem;
  x: number;
  y: number;
  w: number;
  h: number;
  color: string;
}

function layoutSliceDice(
  items: Array<{ item: TreemapItem; color: string; val: number }>,
  x: number,
  y: number,
  w: number,
  h: number,
  total: number,
  out: RectNode[],
) {
  if (items.length === 0 || w <= 0 || h <= 0 || total <= 0) return;
  if (items.length === 1) {
    out.push({ item: items[0].item, x, y, w, h, color: items[0].color });
    return;
  }
  let half = 0;
  let splitIdx = 1;
  for (let i = 0; i < items.length - 1; i += 1) {
    half += items[i].val;
    splitIdx = i + 1;
    if (half >= total / 2) break;
  }
  const leftItems = items.slice(0, splitIdx);
  const rightItems = items.slice(splitIdx);
  const leftTotal = leftItems.reduce((s, it) => s + it.val, 0);
  const rightTotal = total - leftTotal;
  const ratio = leftTotal / total;

  if (w >= h) {
    const lw = w * ratio;
    layoutSliceDice(leftItems, x, y, lw, h, leftTotal, out);
    layoutSliceDice(rightItems, x + lw, y, w - lw, h, rightTotal, out);
  } else {
    const lh = h * ratio;
    layoutSliceDice(leftItems, x, y, w, lh, leftTotal, out);
    layoutSliceDice(rightItems, x, y + lh, w, h - lh, rightTotal, out);
  }
}

export function Treemap({
  items,
  width = 560,
  height = 240,
  showValues = true,
  formatValue,
  onItemClick,
  className = "",
  style,
  ...rest
}: TreemapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);

  const rects = useMemo(() => {
    const valid = items
      .map((item, idx) => ({
        item,
        color: item.color ?? PALETTE[idx % PALETTE.length],
        val: Math.max(0, Number.isFinite(item.value) ? item.value : 0),
      }))
      .filter((x) => x.val > 0)
      .sort((a, b) => b.val - a.val);
    const total = valid.reduce((s, x) => s + x.val, 0);
    const out: RectNode[] = [];
    layoutSliceDice(valid, 2, 2, width - 4, height - 4, total, out);
    return out;
  }, [items, width, height]);

  const active = hoverId !== null ? rects.find((r) => r.item.id === hoverId) ?? null : null;

  return (
    <div
      className={`ui-treemap ${className}`.trim()}
      style={{ position: "relative", ...style }}
      {...rest}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ui-treemap__svg"
        style={{ height }}
        role="img"
        aria-label={`Treemap (${items.length} items)`}
        onMouseLeave={() => setHoverId(null)}
      >
        {rects.map((r) => {
          const isHov = hoverId === r.item.id;
          const showLabel = r.w >= 48 && r.h >= 24;
          const showVal = showValues && r.w >= 54 && r.h >= 40;
          return (
            <g
              key={r.item.id}
              className="ui-treemap__node"
              role={onItemClick ? "button" : undefined}
              tabIndex={onItemClick ? 0 : undefined}
              aria-label={`${r.item.label}: ${formatValue ? formatValue(r.item.value) : r.item.value}`}
              onMouseEnter={() => setHoverId(r.item.id)}
              onClick={() => onItemClick?.(r.item)}
              onKeyDown={(e) => {
                if (onItemClick && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onItemClick(r.item);
                }
              }}
            >
              <rect
                x={r.x + 1}
                y={r.y + 1}
                width={Math.max(1, r.w - 2)}
                height={Math.max(1, r.h - 2)}
                rx={3}
                fill={r.color}
                fillOpacity={hoverId === null || isHov ? 0.86 : 0.45}
                stroke={isHov ? "var(--ui-ink-primary)" : "var(--ui-surface-page)"}
                strokeWidth={isHov ? 1.5 : 1}
              />
              {showLabel ? (
                <text
                  x={r.x + 8}
                  y={r.y + 18}
                  fill="var(--ui-surface-page)"
                  fontSize={11}
                  fontWeight={600}
                  fontFamily="var(--ui-font)"
                  pointerEvents="none"
                >
                  {r.item.label}
                </text>
              ) : null}
              {showVal ? (
                <text
                  x={r.x + 8}
                  y={r.y + 33}
                  fill="var(--ui-surface-page)"
                  fillOpacity={0.9}
                  fontSize={10}
                  fontFamily="var(--ui-mono)"
                  pointerEvents="none"
                >
                  {formatValue ? formatValue(r.item.value) : r.item.value}
                </text>
              ) : null}
            </g>
          );
        })}
      </svg>

      {active ? (
        <div className="ui-chart__tooltip" role="tooltip">
          <div className="ui-chart__tooltip-title">{active.item.label}</div>
          <div className="ui-chart__tooltip-row">
            <span className="ui-chart__tooltip-dot" style={{ background: active.color }} />
            <strong className="ui-chart__tooltip-val">
              {formatValue ? formatValue(active.item.value) : active.item.value}
            </strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}
