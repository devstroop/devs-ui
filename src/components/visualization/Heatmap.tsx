import { useEffect, useLayoutEffect, useMemo, useRef, useState, type HTMLAttributes } from "react";

const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface HeatmapCellClickEvent {
  rowIndex: number;
  colIndex: number;
  yLabel: string;
  xLabel: string;
  value: number;
}

export interface HeatmapProps extends HTMLAttributes<HTMLDivElement> {
  xLabels: string[];
  yLabels: string[];
  data: number[][];
  min?: number;
  max?: number;
  width?: number;
  height?: number;
  color?: string;
  showValues?: boolean;
  formatValue?: (value: number) => string;
  onCellClick?: (event: HeatmapCellClickEvent) => void;
}

type Rgb = [number, number, number];

const FALLBACK_COLORS: { bgRgb: Rgb; cellRgb: Rgb; inkRgb: Rgb; pageRgb: Rgb } = {
  bgRgb: [255, 255, 255],
  cellRgb: [59, 130, 246],
  inkRgb: [17, 24, 39],
  pageRgb: [255, 255, 255],
};

function parseRgb(input: string): Rgb | null {
  const s = input.trim();
  if (s.startsWith("#")) {
    const hex = s.slice(1);
    if (!/^[0-9a-f]+$/i.test(hex)) return null;
    let rgb: Rgb | null = null;
    if (hex.length === 3 || hex.length === 4) {
      rgb = [
        parseInt(hex[0] + hex[0], 16),
        parseInt(hex[1] + hex[1], 16),
        parseInt(hex[2] + hex[2], 16),
      ];
    } else if (hex.length === 6 || hex.length === 8) {
      rgb = [
        parseInt(hex.slice(0, 2), 16),
        parseInt(hex.slice(2, 4), 16),
        parseInt(hex.slice(4, 6), 16),
      ];
    }
    return rgb && rgb.every(Number.isFinite) ? rgb : null;
  }
  const m = s.match(/rgba?\(\s*([\d.]+)\s*[,\s]\s*([\d.]+)\s*[,\s]\s*([\d.]+)/i);
  if (m) {
    const rgb: Rgb = [Number(m[1]), Number(m[2]), Number(m[3])];
    return rgb.every(Number.isFinite) ? rgb : null;
  }
  return null;
}

function resolveColorRgb(color: string, el: Element | null, fallback: Rgb): Rgb {
  const direct = parseRgb(color);
  if (direct) return direct;
  if (typeof window !== "undefined" && typeof getComputedStyle === "function") {
    const varMatch = color.trim().match(/^var\(\s*(--[^,\s)]+)/);
    const scope = el ?? document.documentElement;
    if (varMatch) {
      const resolved = getComputedStyle(scope).getPropertyValue(varMatch[1]);
      const parsed = parseRgb(resolved);
      if (parsed) return parsed;
    }
  }
  return fallback;
}

function relativeLuminance([r, g, b]: Rgb): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(l1: number, l2: number): number {
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export function Heatmap({
  xLabels,
  yLabels,
  data,
  min,
  max,
  width = 560,
  height = 240,
  color = "var(--ui-brand)",
  showValues = false,
  formatValue,
  onCellClick,
  className = "",
  style,
  ...rest
}: HeatmapProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState<{ r: number; c: number; val: number } | null>(null);
  const [palette, setPalette] = useState(() => ({
    ...FALLBACK_COLORS,
    cellRgb: parseRgb(color) ?? FALLBACK_COLORS.cellRgb,
  }));

  useIsomorphicLayoutEffect(() => {
    const updatePalette = () => {
      const el = rootRef.current;
      setPalette({
        bgRgb: resolveColorRgb("var(--ui-surface-card)", el, FALLBACK_COLORS.bgRgb),
        cellRgb: resolveColorRgb(color, el, FALLBACK_COLORS.cellRgb),
        inkRgb: resolveColorRgb("var(--ui-ink-primary)", el, FALLBACK_COLORS.inkRgb),
        pageRgb: resolveColorRgb("var(--ui-surface-page)", el, FALLBACK_COLORS.pageRgb),
      });
    };

    updatePalette();

    if (typeof MutationObserver === "undefined" || typeof document === "undefined") return;
    const observer = new MutationObserver(updatePalette);
    const observeOpts = {
      attributes: true,
      attributeFilter: [
        "class",
        "style",
        "data-theme",
        "data-resolved-theme",
        "data-mode",
        "data-contrast",
        "data-ui-theme",
      ],
    };
    let node: Element | null = rootRef.current;
    const observed = new Set<Element>();
    while (node) {
      if (!observed.has(node)) {
        observer.observe(node, observeOpts);
        observed.add(node);
      }
      node = node.parentElement;
    }
    if (!observed.has(document.documentElement)) {
      observer.observe(document.documentElement, observeOpts);
    }
    return () => observer.disconnect();
  }, [color]);

  const { lo, span } = useMemo(() => {
    const vals: number[] = [];
    for (const row of data) {
      for (const v of row) {
        if (Number.isFinite(v)) vals.push(v);
      }
    }
    const rawMin = min ?? (vals.length > 0 ? Math.min(...vals) : 0);
    const rawMax = max ?? (vals.length > 0 ? Math.max(...vals) : 1);
    return { lo: rawMin, span: rawMax > rawMin ? rawMax - rawMin : 1 };
  }, [data, min, max]);

  const { bgRgb, cellRgb, inkRgb, pageRgb } = palette;
  const inkLum = relativeLuminance(inkRgb);
  const pageLum = relativeLuminance(pageRgb);

  const pickTextColor = (opacity: number): string => {
    const blended: Rgb = [
      cellRgb[0] * opacity + bgRgb[0] * (1 - opacity),
      cellRgb[1] * opacity + bgRgb[1] * (1 - opacity),
      cellRgb[2] * opacity + bgRgb[2] * (1 - opacity),
    ];
    const cellLum = relativeLuminance(blended);
    return contrastRatio(cellLum, pageLum) > contrastRatio(cellLum, inkLum)
      ? "var(--ui-surface-page)"
      : "var(--ui-ink-primary)";
  };

  const padLeft = 64;
  const padTop = 12;
  const padRight = 12;
  const padBottom = 28;
  const rows = Math.max(1, yLabels.length);
  const cols = Math.max(1, xLabels.length);
  const cellW = Math.max(4, (width - padLeft - padRight) / cols);
  const cellH = Math.max(4, (height - padTop - padBottom) / rows);

  return (
    <div
      ref={rootRef}
      className={`ui-heatmap ${className}`.trim()}
      style={{ position: "relative", ...style }}
      {...rest}
    >
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ui-heatmap__svg"
        style={{ height }}
        role="img"
        aria-label={`Heatmap (${yLabels.length} by ${xLabels.length})`}
        onMouseLeave={() => setHovered(null)}
      >
        {yLabels.map((yl, r) => (
          <g key={`${yl}-${r}`}>
            <text
              x={padLeft - 8}
              y={padTop + r * cellH + cellH / 2 + 4}
              textAnchor="end"
              fill="var(--ui-ink-muted)"
              fontSize={10}
              fontFamily="var(--ui-font)"
            >
              {yl}
            </text>
            {xLabels.map((xl, c) => {
              const val = data[r]?.[c] ?? 0;
              const ratio = Math.max(0, Math.min(1, (val - lo) / span));
              const fillOpacity = 0.1 + ratio * 0.85;
              const isHov = hovered !== null && hovered.r === r && hovered.c === c;
              const x = padLeft + c * cellW;
              const y = padTop + r * cellH;
              return (
                <g key={`${xl}-${c}`}>
                  <rect
                    x={x + 1}
                    y={y + 1}
                    width={Math.max(1, cellW - 2)}
                    height={Math.max(1, cellH - 2)}
                    rx={2}
                    fill={color}
                    fillOpacity={fillOpacity}
                    stroke={isHov ? "var(--ui-ink-primary)" : "transparent"}
                    strokeWidth={isHov ? 1.5 : 0}
                    className="ui-heatmap__cell"
                    role={onCellClick ? "button" : undefined}
                    tabIndex={onCellClick ? 0 : undefined}
                    aria-label={`${yl}, ${xl}: ${formatValue ? formatValue(val) : val}`}
                    onMouseEnter={() => setHovered({ r, c, val })}
                    onClick={() =>
                      onCellClick?.({
                        rowIndex: r,
                        colIndex: c,
                        yLabel: yl,
                        xLabel: xl,
                        value: val,
                      })
                    }
                    onKeyDown={(e) => {
                      if (onCellClick && (e.key === "Enter" || e.key === " ")) {
                        e.preventDefault();
                        onCellClick({
                          rowIndex: r,
                          colIndex: c,
                          yLabel: yl,
                          xLabel: xl,
                          value: val,
                        });
                      }
                    }}
                  />
                  {showValues && cellW >= 24 && cellH >= 16 ? (
                    <text
                      x={x + cellW / 2}
                      y={y + cellH / 2 + 3.5}
                      textAnchor="middle"
                      fill={pickTextColor(fillOpacity)}
                      fontSize={9}
                      fontFamily="var(--ui-mono)"
                      pointerEvents="none"
                    >
                      {formatValue ? formatValue(val) : Math.round(val * 10) / 10}
                    </text>
                  ) : null}
                </g>
              );
            })}
          </g>
        ))}

        {xLabels.map((xl, c) => (
          <text
            key={`${xl}-${c}`}
            x={padLeft + c * cellW + cellW / 2}
            y={height - 10}
            textAnchor="middle"
            fill="var(--ui-ink-muted)"
            fontSize={10}
            fontFamily="var(--ui-font)"
          >
            {xl}
          </text>
        ))}
      </svg>

      {hovered ? (
        <div className="ui-chart__tooltip" role="tooltip">
          <div className="ui-chart__tooltip-title">
            {yLabels[hovered.r]} · {xLabels[hovered.c]}
          </div>
          <div className="ui-chart__tooltip-row">
            <span className="ui-chart__tooltip-dot" style={{ background: color }} />
            <strong className="ui-chart__tooltip-val">
              {formatValue ? formatValue(hovered.val) : hovered.val}
            </strong>
          </div>
        </div>
      ) : null}
    </div>
  );
}
