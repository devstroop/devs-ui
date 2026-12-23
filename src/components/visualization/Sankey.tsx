import { useMemo, useState, type HTMLAttributes, type ReactNode } from "react";

export interface SankeyNode {
  id: string;
  label: string;
  color?: string;
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export type SankeyColorScheme = "default" | "cool" | "monochrome";

export interface SankeyTooltipInfo {
  kind: "link" | "node";
  sourceLabel?: string;
  targetLabel?: string;
  nodeLabel?: string;
  value: number;
}

export interface SankeyProps extends HTMLAttributes<HTMLDivElement> {
  nodes: SankeyNode[];
  /** Directed flow links; expects a DAG (self-loops are ignored and cycles use best-effort depth-capped placement). */
  links: SankeyLink[];
  width?: number;
  height?: number;
  nodeWidth?: number;
  nodePadding?: number;
  showNodeValues?: boolean;
  colorScheme?: SankeyColorScheme;
  animated?: boolean;
  onNodeClick?: (node: SankeyNode, value: number) => void;
  onLinkClick?: (link: SankeyLink) => void;
  renderTooltip?: (info: SankeyTooltipInfo) => ReactNode;
}

const SCHEMES: Record<SankeyColorScheme, string[]> = {
  default: [
    "var(--dx-series-1)",
    "var(--dx-series-2)",
    "var(--dx-series-3)",
    "var(--dx-series-4)",
    "var(--dx-series-5)",
    "var(--dx-series-6)",
    "var(--dx-series-7)",
    "var(--dx-series-8)",
  ],
  cool: [
    "var(--dx-series-2)",
    "var(--dx-series-4)",
    "var(--dx-series-6)",
    "var(--dx-series-8)",
    "var(--dx-series-10)",
    "var(--dx-series-12)",
  ],
  monochrome: [
    "var(--dx-ink-primary)",
    "var(--dx-ink-secondary)",
    "var(--dx-ink-muted)",
    "var(--dx-brand)",
  ],
};

export function Sankey({
  nodes,
  links,
  width = 620,
  height = 280,
  nodeWidth = 14,
  nodePadding = 14,
  showNodeValues = false,
  colorScheme = "default",
  animated = false,
  onNodeClick,
  onLinkClick,
  renderTooltip,
  className = "",
  style,
  ...rest
}: SankeyProps) {
  const [hoverLink, setHoverLink] = useState<number | null>(null);
  const [hoverNode, setHoverNode] = useState<string | null>(null);
  const palette = SCHEMES[colorScheme];

  const layout = useMemo(() => {
    const incoming = new Map<string, number>();
    const outgoing = new Map<string, number>();
    const depth = new Map<string, number>();
    for (const n of nodes) {
      incoming.set(n.id, 0);
      outgoing.set(n.id, 0);
      depth.set(n.id, 0);
    }
    const validLinks = links.filter((l) => l.source !== l.target);
    for (const l of validLinks) {
      outgoing.set(l.source, (outgoing.get(l.source) ?? 0) + l.value);
      incoming.set(l.target, (incoming.get(l.target) ?? 0) + l.value);
    }
    // Topological relaxation for column depth (expects a DAG; capped for cyclic inputs)
    const maxAllowedDepth = Math.max(0, nodes.length - 1);
    for (let iter = 0; iter < nodes.length; iter += 1) {
      let changed = false;
      for (const l of validLinks) {
        const sd = depth.get(l.source) ?? 0;
        const td = depth.get(l.target) ?? 0;
        if (td <= sd && sd < maxAllowedDepth) {
          depth.set(l.target, sd + 1);
          changed = true;
        }
      }
      if (!changed) break;
    }

    const maxDepth = Math.max(1, ...Array.from(depth.values()));
    const padX = 16;
    const padY = 16;
    const usableW = Math.max(100, width - padX * 2 - nodeWidth);
    const usableH = Math.max(80, height - padY * 2);

    const cols = new Map<number, Array<{ node: SankeyNode; idx: number }>>();
    nodes.forEach((node, idx) => {
      const d = depth.get(node.id) ?? 0;
      const arr = cols.get(d);
      if (arr) arr.push({ node, idx });
      else cols.set(d, [{ node, idx }]);
    });

    const nodeRects = new Map<
      string,
      { node: SankeyNode; x: number; y: number; h: number; color: string; label: string; value: number }
    >();

    const maxColTotal = Math.max(
      1,
      ...[...cols.values()].map((colNodes) =>
        colNodes.reduce(
          (sum, { node }) =>
            sum + Math.max(1, incoming.get(node.id) ?? 0, outgoing.get(node.id) ?? 0),
          0,
        ),
      ),
    );
    for (const [d, colNodes] of cols) {
      const padding = colNodes.length > 12 ? 4 : nodePadding;
      const scale = Math.max(
        0.1,
        (usableH - padding * Math.max(0, colNodes.length - 1)) / maxColTotal,
      );
      const x = padX + (d / maxDepth) * usableW;
      let yCursor = padY;
      for (const { node, idx } of colNodes) {
        const rawVal = Math.max(incoming.get(node.id) ?? 0, outgoing.get(node.id) ?? 0);
        const h = Math.max(8, Math.max(1, rawVal) * scale);
        nodeRects.set(node.id, {
          node,
          x,
          y: yCursor,
          h,
          color: node.color ?? palette[idx % palette.length],
          label: node.label,
          value: rawVal,
        });
        yCursor += h + padding;
      }
    }

    const srcOffsets = new Map<string, number>();
    const tgtOffsets = new Map<string, number>();

    const orderedLinks = [...validLinks].sort((a, b) => {
      const sa = nodeRects.get(a.source);
      const sb = nodeRects.get(b.source);
      const ta = nodeRects.get(a.target);
      const tb = nodeRects.get(b.target);
      return (sa?.y ?? 0) - (sb?.y ?? 0) || (ta?.y ?? 0) - (tb?.y ?? 0);
    });

    const computedLinks = orderedLinks
      .map((l, idx) => {
        const s = nodeRects.get(l.source);
        const t = nodeRects.get(l.target);
        if (!s || !t) return null;
        const sTotal = Math.max(1, outgoing.get(l.source) ?? l.value);
        const tTotal = Math.max(1, incoming.get(l.target) ?? l.value);
        const sThick = Math.max(2, (l.value / sTotal) * s.h);
        const tThick = Math.max(2, (l.value / tTotal) * t.h);
        const strokeW = Math.max(2, (sThick + tThick) / 2);

        const sOff = srcOffsets.get(l.source) ?? 0;
        const tOff = tgtOffsets.get(l.target) ?? 0;
        srcOffsets.set(l.source, sOff + sThick);
        tgtOffsets.set(l.target, tOff + tThick);

        const x0 = s.x + nodeWidth;
        const y0 = s.y + sOff + sThick / 2;
        const x1 = t.x;
        const y1 = t.y + tOff + tThick / 2;
        const mx = (x0 + x1) / 2;

        return {
          idx,
          link: l,
          d: `M${x0.toFixed(1)},${y0.toFixed(1)} C${mx.toFixed(1)},${y0.toFixed(1)} ${mx.toFixed(1)},${y1.toFixed(1)} ${x1.toFixed(1)},${y1.toFixed(1)}`,
          strokeW,
          color: s.color,
          sourceLabel: s.label,
          targetLabel: t.label,
          value: l.value,
        };
      })
      .filter((x): x is NonNullable<typeof x> => Boolean(x));

    return { nodeRects, computedLinks };
  }, [nodes, links, width, height, nodeWidth, nodePadding, palette]);

  const activeLink =
    hoverLink !== null ? layout.computedLinks.find((l) => l.idx === hoverLink) ?? null : null;
  const activeNode = hoverNode !== null ? layout.nodeRects.get(hoverNode) ?? null : null;

  return (
    <div
      className={`dx-sankey ${animated ? "dx-sankey--animated" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="dx-sankey__svg"
        style={{ height }}
        role="img"
        aria-label="Sankey flow diagram"
        onMouseLeave={() => {
          setHoverLink(null);
          setHoverNode(null);
        }}
      >
        {layout.computedLinks.map((l) => (
          <path
            key={l.idx}
            d={l.d}
            fill="none"
            stroke={l.color}
            strokeWidth={l.strokeW}
            strokeOpacity={
              hoverLink === null && hoverNode === null
                ? 0.36
                : hoverLink === l.idx ||
                    (hoverNode !== null && (l.link.source === hoverNode || l.link.target === hoverNode))
                  ? 0.62
                  : 0.1
            }
            className="dx-sankey__link"
            role="button"
            tabIndex={0}
            aria-label={`${l.sourceLabel} to ${l.targetLabel}: ${l.value}`}
            onMouseEnter={() => {
              setHoverNode(null);
              setHoverLink(l.idx);
            }}
            onFocus={() => setHoverLink(l.idx)}
            onBlur={() => setHoverLink(null)}
            onClick={() => onLinkClick?.(l.link)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onLinkClick?.(l.link);
              }
            }}
          />
        ))}
        {Array.from(layout.nodeRects.entries()).map(([id, n]) => {
          const isRightSide = n.x > width / 2;
          return (
            <g
              key={id}
              className={onNodeClick ? "dx-sankey__node--interactive" : undefined}
              role={onNodeClick ? "button" : undefined}
              tabIndex={onNodeClick ? 0 : undefined}
              aria-label={onNodeClick ? `${n.label}: ${n.value}` : undefined}
              onMouseEnter={() => {
                setHoverLink(null);
                setHoverNode(id);
              }}
              onClick={() => onNodeClick?.(n.node, n.value)}
              onKeyDown={(e) => {
                if (onNodeClick && (e.key === "Enter" || e.key === " ")) {
                  e.preventDefault();
                  onNodeClick(n.node, n.value);
                }
              }}
            >
              <rect x={n.x} y={n.y} width={nodeWidth} height={n.h} rx={2} fill={n.color} />
              <text
                x={isRightSide ? n.x - 6 : n.x + nodeWidth + 6}
                y={n.y + n.h / 2 + 4}
                textAnchor={isRightSide ? "end" : "start"}
                fill="var(--dx-ink-primary)"
                stroke="var(--dx-surface-card)"
                strokeWidth={3}
                strokeLinejoin="round"
                paintOrder="stroke"
                fontSize={11}
                fontFamily="var(--dx-font)"
              >
                {showNodeValues ? `${n.label} (${n.value})` : n.label}
              </text>
            </g>
          );
        })}
      </svg>
      {activeLink ? (
        <div className="dx-sankey__status">
          {renderTooltip ? (
            renderTooltip({
              kind: "link",
              sourceLabel: activeLink.sourceLabel,
              targetLabel: activeLink.targetLabel,
              value: activeLink.value,
            })
          ) : (
            <>
              {activeLink.sourceLabel} → {activeLink.targetLabel}: <strong>{activeLink.value}</strong>
            </>
          )}
        </div>
      ) : activeNode ? (
        <div className="dx-sankey__status">
          {renderTooltip ? (
            renderTooltip({
              kind: "node",
              nodeLabel: activeNode.label,
              value: activeNode.value,
            })
          ) : (
            <>
              {activeNode.label}: <strong>{activeNode.value}</strong>
            </>
          )}
        </div>
      ) : null}
    </div>
  );
}
