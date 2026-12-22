import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface SplitterPaneConfig {
  content: ReactNode;
  size?: string;
  /** Minimum pane size as a percentage number (e.g. `15`) or CSS length string (e.g. `"120px"`, `"20%"`). */
  min?: number | string;
  /** Maximum pane size as a percentage number (e.g. `85`) or CSS length string (e.g. `"400px"`, `"80%"`). */
  max?: number | string;
  collapsible?: boolean;
  defaultCollapsed?: boolean;
  resizable?: boolean;
  /** Show the separator bar after this pane (setting `false` also hides its inline collapse/expand controls). */
  barVisible?: boolean;
  label?: string;
}

export interface SplitterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  orientation?: "horizontal" | "vertical";
  sizes?: [string, string];
  minSize?: number;
  maxSize?: number;
  height?: number | string;
  collapsible?: boolean;
  /** Custom ARIA label for resize bars (defaults to `"Resize <pane.label>"` or `"Resize panes"`). */
  resizeAriaLabel?: string;
  /** Custom ARIA label prefix for collapse buttons (defaults to `"Collapse <pane.label | previous/next pane>"`). */
  collapseAriaLabel?: string;
  /** Custom ARIA label prefix for expand buttons (defaults to `"Expand <pane.label | previous/next pane>"`). */
  expandAriaLabel?: string;
  onResize?: (firstPercent: number) => void;
  onPaneResize?: (percents: number[]) => void;
  onPaneCollapse?: (paneIndex: number, collapsed: boolean) => void;
  first?: ReactNode;
  second?: ReactNode;
  panes?: SplitterPaneConfig[];
}

interface ParsedSizeToken {
  value: number;
  unit: string;
}

function parseSizeToken(raw?: string): ParsedSizeToken | null {
  if (!raw) return null;
  const match = raw.trim().match(/^(-?\d*\.?\d+)\s*(%|px|rem|em|fr)?$/i);
  if (!match) return null;
  const value = Number.parseFloat(match[1]);
  if (!Number.isFinite(value) || value <= 0) return null;
  return { value, unit: (match[2] ?? "").toLowerCase() };
}

function resolveBoundPercent(
  bound: number | string | undefined,
  fallbackPct: number,
  containerSize?: number,
): number {
  if (bound === undefined) return fallbackPct;
  if (typeof bound === "number") return bound;
  const tok = parseSizeToken(bound);
  if (!tok) return fallbackPct;
  if (tok.unit === "%" || !tok.unit) return tok.value;
  if (tok.unit === "px" && containerSize && containerSize > 0) {
    return Math.min(100, Math.max(0, (tok.value / containerSize) * 100));
  }
  return fallbackPct;
}

function parseInitialPercent(sizes?: [string, string], containerSize?: number): number {
  const first = parseSizeToken(sizes?.[0]);
  const second = parseSizeToken(sizes?.[1]);

  if (first && second && first.unit === second.unit && first.value + second.value > 0) {
    return (first.value / (first.value + second.value)) * 100;
  }
  if (first?.unit === "%") {
    return first.value <= 100 ? first.value : 50;
  }
  if (second?.unit === "%") {
    return second.value < 100 ? 100 - second.value : 50;
  }
  if (first?.unit === "px" && containerSize && containerSize > 0) {
    return (first.value / containerSize) * 100;
  }
  if (second?.unit === "px" && containerSize && containerSize > 0) {
    return ((containerSize - second.value) / containerSize) * 100;
  }
  if (first && !first.unit && first.value < 100) {
    return first.value;
  }
  return 50;
}

function clampPanePercents(
  raw: number[],
  panes: SplitterPaneConfig[],
  containerSize?: number,
): number[] {
  if (raw.length <= 1) return raw;
  const mins = panes.map((p) => resolveBoundPercent(p.min, 0, containerSize));
  const maxs = panes.map((p) => resolveBoundPercent(p.max, 100, containerSize));
  if (raw.length === 2) {
    const min0 = Math.max(mins[0], 100 - maxs[1]);
    const max0 = Math.min(maxs[0], 100 - mins[1]);
    const p0 = Math.round(Math.min(max0, Math.max(min0, raw[0])) * 10) / 10;
    return [p0, Math.round((100 - p0) * 10) / 10];
  }
  const clamped = raw.map((v, i) => Math.min(maxs[i], Math.max(mins[i], v)));
  let diff = 100 - clamped.reduce((a, b) => a + b, 0);
  if (Math.abs(diff) > 0.01) {
    for (let i = 0; i < clamped.length && Math.abs(diff) > 0.01; i += 1) {
      const room = diff > 0 ? maxs[i] - clamped[i] : clamped[i] - mins[i];
      if (room > 0) {
        const step = Math.sign(diff) * Math.min(Math.abs(diff), room);
        clamped[i] = Math.round((clamped[i] + step) * 10) / 10;
        diff -= step;
      }
    }
  }
  return clamped;
}

function computeInitialPanePercents(
  panes: SplitterPaneConfig[],
  fallbackSizes?: [string, string],
  containerSize?: number,
): number[] {
  const count = panes.length;
  if (count === 0) return [];
  if (count === 1) return [100];
  if (count === 2 && !panes[0].size && !panes[1].size && fallbackSizes) {
    const first = parseInitialPercent(fallbackSizes, containerSize);
    return clampPanePercents([first, 100 - first], panes, containerSize);
  }

  const parsed = panes.map((p) => parseSizeToken(p.size));
  const result: Array<number | null> = parsed.map((tok) => {
    if (!tok || tok.value <= 0) return null;
    if (tok.unit === "%" || !tok.unit) return tok.value;
    if (tok.unit === "px" && containerSize && containerSize > 0) {
      return (tok.value / containerSize) * 100;
    }
    return null;
  });

  const assignedSum = result.reduce<number>((sum, v) => sum + (v ?? 0), 0);
  const unassigned = result.filter((v) => v === null).length;
  let raw: number[];
  if (unassigned > 0) {
    const remaining = Math.max(0, 100 - assignedSum);
    const each = remaining / unassigned;
    raw = result.map((v) => v ?? each);
  } else if (assignedSum > 0) {
    raw = result.map((v) => ((v ?? 0) / assignedSum) * 100);
  } else {
    raw = Array.from({ length: count }, () => 100 / count);
  }
  return clampPanePercents(raw, panes, containerSize);
}

function getContentBoxSize(el: HTMLDivElement | null, isHorizontal: boolean): number | undefined {
  if (!el || typeof getComputedStyle === "undefined") return undefined;
  const cs = getComputedStyle(el);
  if (isHorizontal) {
    const padLeft = Number.parseFloat(cs.paddingLeft) || 0;
    const padRight = Number.parseFloat(cs.paddingRight) || 0;
    const w = el.clientWidth - padLeft - padRight;
    return w > 0 ? w : undefined;
  }
  const padTop = Number.parseFloat(cs.paddingTop) || 0;
  const padBottom = Number.parseFloat(cs.paddingBottom) || 0;
  const h = el.clientHeight - padTop - padBottom;
  return h > 0 ? h : undefined;
}

export function Splitter({
  orientation = "horizontal",
  sizes = ["50%", "50%"],
  minSize = 10,
  maxSize = 90,
  height,
  collapsible = false,
  resizeAriaLabel,
  collapseAriaLabel,
  expandAriaLabel,
  onResize,
  onPaneResize,
  onPaneCollapse,
  className,
  style,
  first,
  second,
  panes,
  ...rest
}: SplitterProps) {
  const isHorizontal = orientation === "horizontal";

  const resolvedPanes = useMemo<SplitterPaneConfig[]>(() => {
    if (panes && panes.length > 0) return panes;
    return [
      { content: first, size: sizes[0], min: minSize, max: maxSize, collapsible },
      { content: second, size: sizes[1], min: 100 - maxSize, max: 100 - minSize, collapsible },
    ];
  }, [panes, first, second, sizes[0], sizes[1], minSize, maxSize, collapsible]);

  const [percents, setPercents] = useState<number[]>(() =>
    computeInitialPanePercents(resolvedPanes, sizes),
  );
  const [collapsed, setCollapsed] = useState<boolean[]>(() =>
    resolvedPanes.map((p) => Boolean(p.defaultCollapsed)),
  );
  const prevPercentsRef = useRef<number[]>(percents);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const dragStartRef = useRef<{ pos: number; startPercents: number[] } | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const paneKey = resolvedPanes.map((p) => `${p.size ?? ""}:${p.min ?? ""}:${p.max ?? ""}`).join("|");

  const computeResetPercents = useCallback(() => {
    const contentSize = getContentBoxSize(containerRef.current, isHorizontal);
    return computeInitialPanePercents(resolvedPanes, sizes, contentSize);
  }, [paneKey, sizes[0], sizes[1], isHorizontal]);

  useEffect(() => {
    const next = computeResetPercents();
    setPercents(next);
    prevPercentsRef.current = next;
    setCollapsed((prev) =>
      resolvedPanes.map((p, i) => prev[i] ?? Boolean(p.defaultCollapsed)),
    );
  }, [computeResetPercents, resolvedPanes.length]);

  const emitResize = useCallback(
    (next: number[], trackPrev = true) => {
      setPercents(next);
      if (trackPrev) {
        prevPercentsRef.current = next.map((v, i) =>
          v > 0 ? v : (prevPercentsRef.current[i] ?? v),
        );
      }
      onPaneResize?.(next);
      if (next.length >= 2) {
        onResize?.(Math.round(next[0] * 10) / 10);
      }
    },
    [onPaneResize, onResize],
  );

  const resizePair = useCallback(
    (barIndex: number, targetLeftPct: number, basePercents: number[]) => {
      const leftPane = resolvedPanes[barIndex];
      const rightPane = resolvedPanes[barIndex + 1];
      if (!leftPane || !rightPane) return;

      const contentSize = getContentBoxSize(containerRef.current, isHorizontal);
      const pairTotal = basePercents[barIndex] + basePercents[barIndex + 1];
      const leftMin = resolveBoundPercent(leftPane.min, minSize, contentSize);
      const leftMax = resolveBoundPercent(leftPane.max, maxSize, contentSize);
      const rightMin = resolveBoundPercent(rightPane.min, 100 - maxSize, contentSize);
      const rightMax = resolveBoundPercent(rightPane.max, 100 - minSize, contentSize);

      const minAllowed = Math.max(leftMin, pairTotal - rightMax);
      const maxAllowed = Math.min(leftMax, pairTotal - rightMin);
      const clampedLeft = Math.round(Math.min(maxAllowed, Math.max(minAllowed, targetLeftPct)) * 10) / 10;
      const clampedRight = Math.round((pairTotal - clampedLeft) * 10) / 10;

      const next = [...basePercents];
      next[barIndex] = clampedLeft;
      next[barIndex + 1] = clampedRight;
      emitResize(next);
    },
    [resolvedPanes, minSize, maxSize, isHorizontal, emitResize],
  );

  const toggleCollapse = (paneIndex: number, neighborIndex: number) => {
    const isCurrentlyCollapsed = collapsed[paneIndex];
    const nextCollapsed = [...collapsed];
    nextCollapsed[paneIndex] = !isCurrentlyCollapsed;
    setCollapsed(nextCollapsed);

    const nextPercents = [...percents];
    if (!isCurrentlyCollapsed) {
      prevPercentsRef.current[paneIndex] = percents[paneIndex];
      nextPercents[neighborIndex] = Math.round((percents[neighborIndex] + percents[paneIndex]) * 10) / 10;
      nextPercents[paneIndex] = 0;
    } else {
      const contentSize = getContentBoxSize(containerRef.current, isHorizontal);
      const paneMin = resolveBoundPercent(resolvedPanes[paneIndex]?.min, minSize, contentSize);
      const paneMax = resolveBoundPercent(resolvedPanes[paneIndex]?.max, maxSize, contentSize);
      const neighborMin = resolveBoundPercent(resolvedPanes[neighborIndex]?.min, minSize, contentSize);
      const maxRestore = Math.min(paneMax, Math.max(0, percents[neighborIndex] - neighborMin));
      const preferred = prevPercentsRef.current[paneIndex] || 100 / resolvedPanes.length;
      const restore = Math.min(maxRestore, Math.max(Math.min(paneMin, maxRestore), preferred));
      nextPercents[paneIndex] = Math.round(restore * 10) / 10;
      nextPercents[neighborIndex] = Math.round((percents[neighborIndex] - restore) * 10) / 10;
    }
    emitResize(nextPercents, false);
    onPaneCollapse?.(paneIndex, !isCurrentlyCollapsed);
  };

  const handlePointerDown = (barIndex: number, e: PointerEvent<HTMLDivElement>) => {
    if (resolvedPanes[barIndex]?.resizable === false || resolvedPanes[barIndex + 1]?.resizable === false) {
      return;
    }
    if (collapsed[barIndex] || collapsed[barIndex + 1]) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in synthetic environments without pointer capture
    }
    setDraggingIndex(barIndex);
    dragStartRef.current = {
      pos: isHorizontal ? e.clientX : e.clientY,
      startPercents: [...percents],
    };
  };

  const handlePointerMove = (barIndex: number, e: PointerEvent<HTMLDivElement>) => {
    if (draggingIndex !== barIndex || !containerRef.current || !dragStartRef.current) return;
    const contentSize = getContentBoxSize(containerRef.current, isHorizontal);
    if (!contentSize || contentSize <= 0) return;

    const currentPos = isHorizontal ? e.clientX : e.clientY;
    const deltaPct = ((currentPos - dragStartRef.current.pos) / contentSize) * 100;
    const targetLeft = dragStartRef.current.startPercents[barIndex] + deltaPct;
    resizePair(barIndex, targetLeft, dragStartRef.current.startPercents);
  };

  const handlePointerUp = (barIndex: number, e: PointerEvent<HTMLDivElement>) => {
    if (draggingIndex !== barIndex) return;
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore in synthetic environments without pointer capture
    }
    setDraggingIndex(null);
    dragStartRef.current = null;
  };

  const handleKeyDown = (barIndex: number, e: KeyboardEvent<HTMLDivElement>) => {
    const leftPane = resolvedPanes[barIndex];
    const rightPane = resolvedPanes[barIndex + 1];

    if (e.key === "Enter" || e.key === " ") {
      const canCollapseLeft = Boolean(leftPane?.collapsible ?? collapsible);
      const canCollapseRight = Boolean(rightPane?.collapsible ?? collapsible);
      if (canCollapseLeft && collapsed[barIndex]) {
        e.preventDefault();
        toggleCollapse(barIndex, barIndex + 1);
      } else if (canCollapseRight && collapsed[barIndex + 1]) {
        e.preventDefault();
        toggleCollapse(barIndex + 1, barIndex);
      } else if (canCollapseLeft) {
        e.preventDefault();
        toggleCollapse(barIndex, barIndex + 1);
      } else if (canCollapseRight) {
        e.preventDefault();
        toggleCollapse(barIndex + 1, barIndex);
      }
      return;
    }

    if (leftPane?.resizable === false || rightPane?.resizable === false) {
      return;
    }
    if (collapsed[barIndex] || collapsed[barIndex + 1]) return;
    const step = e.shiftKey ? 10 : 2;
    const contentSize = getContentBoxSize(containerRef.current, isHorizontal);
    const leftMin = resolveBoundPercent(leftPane?.min, minSize, contentSize);
    const leftMax = resolveBoundPercent(leftPane?.max, maxSize, contentSize);

    if ((isHorizontal && e.key === "ArrowLeft") || (!isHorizontal && e.key === "ArrowUp")) {
      e.preventDefault();
      resizePair(barIndex, percents[barIndex] - step, percents);
    } else if ((isHorizontal && e.key === "ArrowRight") || (!isHorizontal && e.key === "ArrowDown")) {
      e.preventDefault();
      resizePair(barIndex, percents[barIndex] + step, percents);
    } else if (e.key === "Home") {
      e.preventDefault();
      resizePair(barIndex, leftMin, percents);
    } else if (e.key === "End") {
      e.preventDefault();
      resizePair(barIndex, leftMax, percents);
    }
  };

  const rootClasses = [
    "dx-splitter",
    isHorizontal ? "dx-splitter--horizontal" : "dx-splitter--vertical",
    draggingIndex !== null ? "dx-splitter--dragging" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  const rootStyle: CSSProperties | undefined =
    height !== undefined || style
      ? { ...(height !== undefined ? { height } : {}), ...style }
      : undefined;

  return (
    <div ref={containerRef} className={rootClasses} style={rootStyle} {...rest}>
      {resolvedPanes.map((pane, index) => {
        const isCollapsed = Boolean(collapsed[index]);
        const isLast = index === resolvedPanes.length - 1;
        const pct = percents[index] ?? 100 / resolvedPanes.length;
        const cumulativePct = percents
          .slice(0, index + 1)
          .reduce((sum, v) => sum + v, 0);

        const nextPane = resolvedPanes[index + 1];
        const canCollapsePrev = Boolean(pane.collapsible ?? collapsible);
        const canCollapseNext = Boolean(nextPane?.collapsible ?? collapsible);
        const showBar = !isLast && pane.barVisible !== false;
        const isBarResizable = pane.resizable !== false && nextPane?.resizable !== false;

        return (
          <div key={index} style={{ display: "contents" }}>
            <div
              className={`dx-splitter__pane ${isCollapsed ? "dx-splitter__pane--collapsed" : ""}`.trim()}
              style={{ flex: isCollapsed ? "0 0 0%" : `1 1 ${pct}%` }}
              aria-hidden={isCollapsed || undefined}
            >
              {pane.content}
            </div>
            {showBar ? (
              <div
                role="separator"
                tabIndex={isBarResizable ? 0 : undefined}
                aria-orientation={isHorizontal ? "vertical" : "horizontal"}
                aria-valuenow={Math.round(cumulativePct)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={
                  resizeAriaLabel ?? (pane.label ? `Resize ${pane.label}` : "Resize panes")
                }
                className={`dx-splitter__bar ${!isBarResizable ? "dx-splitter__bar--static" : ""}`.trim()}
                onPointerDown={isBarResizable ? (e) => handlePointerDown(index, e) : undefined}
                onPointerMove={isBarResizable ? (e) => handlePointerMove(index, e) : undefined}
                onPointerUp={isBarResizable ? (e) => handlePointerUp(index, e) : undefined}
                onPointerCancel={isBarResizable ? (e) => handlePointerUp(index, e) : undefined}
                onDoubleClick={
                  isBarResizable ? () => emitResize(computeResetPercents()) : undefined
                }
                onKeyDown={isBarResizable ? (e) => handleKeyDown(index, e) : undefined}
              >
                {canCollapsePrev ? (
                  <button
                    type="button"
                    className="dx-splitter__collapse"
                    aria-label={
                      isCollapsed
                        ? expandAriaLabel
                          ? `${expandAriaLabel} (${pane.label ?? "previous pane"})`
                          : `Expand ${pane.label ?? "previous pane"}`
                        : collapseAriaLabel
                          ? `${collapseAriaLabel} (${pane.label ?? "previous pane"})`
                          : `Collapse ${pane.label ?? "previous pane"}`
                    }
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => toggleCollapse(index, index + 1)}
                  >
                    {isHorizontal ? (
                      isCollapsed ? <Icon name="chevron_right" size={10} /> : <Icon name="chevron_left" size={10} />
                    ) : isCollapsed ? (
                      <Icon name="keyboard_arrow_down" size={10} />
                    ) : (
                      <Icon name="keyboard_arrow_up" size={10} />
                    )}
                  </button>
                ) : null}
                <span aria-hidden="true" className="dx-splitter__grip" />
                {canCollapseNext ? (
                  <button
                    type="button"
                    className="dx-splitter__collapse"
                    aria-label={
                      collapsed[index + 1]
                        ? expandAriaLabel
                          ? `${expandAriaLabel} (${nextPane?.label ?? "next pane"})`
                          : `Expand ${nextPane?.label ?? "next pane"}`
                        : collapseAriaLabel
                          ? `${collapseAriaLabel} (${nextPane?.label ?? "next pane"})`
                          : `Collapse ${nextPane?.label ?? "next pane"}`
                    }
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={() => toggleCollapse(index + 1, index)}
                  >
                    {isHorizontal ? (
                      collapsed[index + 1] ? <Icon name="chevron_left" size={10} /> : <Icon name="chevron_right" size={10} />
                    ) : collapsed[index + 1] ? (
                      <Icon name="keyboard_arrow_up" size={10} />
                    ) : (
                      <Icon name="keyboard_arrow_down" size={10} />
                    )}
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
