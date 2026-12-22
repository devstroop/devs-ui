import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { UiVariant } from "../../types.js";
import { Button } from "./Button.js";

export type ToolbarOverflowMode = "wrap" | "scroll" | "menu";
export type ToolbarOrientation = "horizontal" | "vertical";
export type ToolbarItemOverflow = "auto" | "always" | "never";

interface ToolbarContextValue {
  orientation: ToolbarOrientation;
}

const ToolbarContext = createContext<ToolbarContextValue>({
  orientation: "horizontal",
});

export interface ToolbarProps extends HTMLAttributes<HTMLDivElement> {
  orientation?: ToolbarOrientation;
  variant?: UiVariant;
  overflowMode?: ToolbarOverflowMode;
  overflowButtonAriaLabel?: string;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export interface ToolbarItemProps extends HTMLAttributes<HTMLDivElement> {
  overflow?: ToolbarItemOverflow;
  overflowOrder?: number;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
  children: ReactNode;
}

export interface ToolbarSeparatorProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

export interface ToolbarSpacerProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

const FOCUSABLE_SELECTOR =
  'button:not(:disabled), [href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as { current: T | null }).current = node;
    }
  };
}

function getFocusableControls(
  root: HTMLElement,
  includeOverflowPopup: boolean,
): HTMLElement[] {
  const all = Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return all.filter((el) => {
    const overflowAncestor = el.closest<HTMLElement>("[data-ui-overflowed='true']");
    if (overflowAncestor && !includeOverflowPopup) return false;
    return true;
  });
}

function isTextInputAtEdge(el: EventTarget | null, direction: "prev" | "next"): boolean {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    if (el instanceof HTMLInputElement && el.type !== "text" && el.type !== "search" && el.type !== "url" && el.type !== "email" && el.type !== "password") {
      return true;
    }
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    if (start !== end) return false;
    return direction === "prev" ? start === 0 : end === el.value.length;
  }
  return true;
}

export function Toolbar({
  orientation = "horizontal",
  variant = "filled",
  overflowMode = "wrap",
  overflowButtonAriaLabel = "More",
  visible = true,
  ref,
  className = "",
  style,
  onKeyDown,
  children,
  ...rest
}: ToolbarProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const itemsRef = useRef<HTMLDivElement | null>(null);
  const moreRef = useRef<HTMLButtonElement | null>(null);
  const [hasOverflow, setHasOverflow] = useState(false);
  const [overflowOpen, setOverflowOpen] = useState(false);

  const useMenuOverflow = overflowMode === "menu" && orientation === "horizontal";

  const syncRovingTabIndex = useCallback(() => {
    const root = rootRef.current;
    if (!root) return;
    const controls = getFocusableControls(root, overflowOpen);
    if (controls.length === 0) return;

    const active = document.activeElement as HTMLElement | null;
    const activeIndex = active ? controls.indexOf(active) : -1;
    const currentZeroIndex = controls.findIndex((c) => c.tabIndex === 0);
    const keepIndex = activeIndex >= 0 ? activeIndex : currentZeroIndex >= 0 ? currentZeroIndex : 0;

    controls.forEach((ctrl, idx) => {
      ctrl.tabIndex = idx === keepIndex ? 0 : -1;
    });
  }, [overflowOpen]);

  const positionOverflowPopup = useCallback(() => {
    const itemsEl = itemsRef.current;
    const moreEl = moreRef.current;
    if (!itemsEl || !moreEl) return;

    const overflowed = Array.from(itemsEl.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement && child.dataset.uiOverflowed === "true",
    );
    if (overflowed.length === 0) return;

    const padding = 6;
    const itemGap = 4;
    const widths = overflowed.map((el) => Math.max(el.offsetWidth, 140));
    const maxItemWidth = Math.max(...widths, 160);
    const heights = overflowed.map((el) => Math.max(el.offsetHeight, 32));
    const popupWidth = maxItemWidth + padding * 2;
    const popupHeight =
      heights.reduce((sum, h) => sum + h, 0) +
      Math.max(0, overflowed.length - 1) * itemGap +
      padding * 2;

    const moreRect = moreEl.getBoundingClientRect();
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;

    let left = moreRect.right - popupWidth;
    if (left < 8) left = Math.max(8, moreRect.left);
    if (left + popupWidth > vw - 8) left = Math.max(8, vw - popupWidth - 8);

    let top = moreRect.bottom + 4;
    if (top + popupHeight > vh - 8 && moreRect.top - popupHeight - 4 >= 8) {
      top = moreRect.top - popupHeight - 4;
    }

    itemsEl.style.setProperty("--_tb-popup-x", `${left}px`);
    itemsEl.style.setProperty("--_tb-popup-y", `${top}px`);
    itemsEl.style.setProperty("--_tb-popup-w", `${popupWidth}px`);
    itemsEl.style.setProperty("--_tb-popup-h", `${popupHeight}px`);

    let currentY = top + padding;
    overflowed.forEach((el, idx) => {
      el.style.setProperty("--_tb-item-x", `${left + padding}px`);
      el.style.setProperty("--_tb-item-y", `${currentY}px`);
      el.style.setProperty("--_tb-item-w", `${maxItemWidth}px`);
      currentY += heights[idx] + itemGap;
    });
  }, []);

  const measureOverflow = useCallback(() => {
    const itemsEl = itemsRef.current;
    if (!useMenuOverflow || !itemsEl) {
      setHasOverflow(false);
      setOverflowOpen(false);
      return;
    }

    const directChildren = Array.from(itemsEl.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement,
    );

    // Clear prior overflow markers before measuring natural widths
    for (const child of directChildren) {
      delete child.dataset.uiOverflowed;
      delete child.dataset.uiSepHidden;
    }

    const overflowSet = new Set<HTMLElement>();
    for (const child of directChildren) {
      if (child.dataset.uiToolbarOverflow === "always") {
        overflowSet.add(child);
      }
    }

    const availableWidth = itemsEl.clientWidth;
    if (availableWidth > 0) {
      const computedGap = parseFloat(getComputedStyle(itemsEl).columnGap || "6") || 6;

      const visibleNonAlways = directChildren.filter((c) => !overflowSet.has(c));
      const widths = new Map<HTMLElement, number>();
      let totalWidth = 0;

      visibleNonAlways.forEach((child, idx) => {
        const w = child.getBoundingClientRect().width || child.offsetWidth || 0;
        widths.set(child, w);
        totalWidth += w + (idx > 0 ? computedGap : 0);
      });

      if (totalWidth > availableWidth + 1) {
        const candidates = visibleNonAlways
          .map((el, domIndex) => ({
            el,
            domIndex,
            mode: el.dataset.uiToolbarOverflow ?? "auto",
            order: Number(el.dataset.uiToolbarOrder ?? "0") || 0,
            isNonItem:
              el.classList.contains("dx-toolbar__sep") ||
              el.classList.contains("dx-toolbar__spacer"),
          }))
          .filter((c) => !c.isNonItem && c.mode !== "never")
          .sort((a, b) => (a.order !== b.order ? a.order - b.order : b.domIndex - a.domIndex));

        for (const candidate of candidates) {
          if (totalWidth <= availableWidth + 1) break;
          overflowSet.add(candidate.el);
          totalWidth -= (widths.get(candidate.el) ?? 0) + computedGap;
        }
      }
    }

    for (const el of overflowSet) {
      el.dataset.uiOverflowed = "true";
    }

    // Hide leading, trailing, or consecutive separators in the visible row
    const visibleRow = directChildren.filter((c) => !overflowSet.has(c));
    let prevWasSepOrStart = true;
    for (const el of visibleRow) {
      if (el.classList.contains("dx-toolbar__sep")) {
        if (prevWasSepOrStart) {
          el.dataset.uiSepHidden = "true";
        }
        prevWasSepOrStart = true;
      } else if (!el.classList.contains("dx-toolbar__spacer")) {
        prevWasSepOrStart = false;
      }
    }
    for (let i = visibleRow.length - 1; i >= 0; i--) {
      const el = visibleRow[i];
      if (el.classList.contains("dx-toolbar__sep")) {
        el.dataset.uiSepHidden = "true";
      } else if (!el.classList.contains("dx-toolbar__spacer")) {
        break;
      }
    }

    const nextHasOverflow = overflowSet.size > 0;
    setHasOverflow(nextHasOverflow);
    if (!nextHasOverflow) {
      setOverflowOpen(false);
    }
  }, [useMenuOverflow]);

  useLayoutEffect(() => {
    measureOverflow();
    syncRovingTabIndex();
  }, [measureOverflow, syncRovingTabIndex, children]);

  useLayoutEffect(() => {
    if (overflowOpen && useMenuOverflow) {
      positionOverflowPopup();
      syncRovingTabIndex();
    }
  }, [overflowOpen, useMenuOverflow, positionOverflowPopup, syncRovingTabIndex]);

  useEffect(() => {
    if (!useMenuOverflow || !rootRef.current) return;
    if (typeof ResizeObserver === "undefined") return;

    const ro = new ResizeObserver(() => {
      measureOverflow();
      if (overflowOpen) positionOverflowPopup();
    });
    ro.observe(rootRef.current);
    return () => ro.disconnect();
  }, [useMenuOverflow, measureOverflow, overflowOpen, positionOverflowPopup]);

  useEffect(() => {
    if (!overflowOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (rootRef.current && target && !rootRef.current.contains(target)) {
        setOverflowOpen(false);
      }
    };
    const onWindowResize = () => positionOverflowPopup();
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("resize", onWindowResize);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("resize", onWindowResize);
    };
  }, [overflowOpen, positionOverflowPopup]);

  if (!visible) return null;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;

    const root = rootRef.current;
    if (!root) return;

    const target = e.target as HTMLElement | null;

    // Escape closes overflow popup and restores focus to the "more" button
    if (e.key === "Escape" && overflowOpen) {
      e.preventDefault();
      setOverflowOpen(false);
      moreRef.current?.focus();
      return;
    }

    // ArrowDown on "more" button opens overflow popup and focuses first overflowed control
    if (
      e.key === "ArrowDown" &&
      useMenuOverflow &&
      hasOverflow &&
      target === moreRef.current
    ) {
      e.preventDefault();
      if (!overflowOpen) {
        setOverflowOpen(true);
      }
      requestAnimationFrame(() => {
        const itemsEl = itemsRef.current;
        if (!itemsEl) return;
        const firstOverflowControl = itemsEl.querySelector<HTMLElement>(
          `[data-ui-overflowed='true'] ${FOCUSABLE_SELECTOR}, [data-ui-overflowed='true']button:not(:disabled), [data-ui-overflowed='true']input:not(:disabled)`,
        );
        const directOverflowBtn = Array.from(itemsEl.children).find(
          (c): c is HTMLElement =>
            c instanceof HTMLElement &&
            c.dataset.uiOverflowed === "true" &&
            c.matches(FOCUSABLE_SELECTOR),
        );
        const focusTarget = directOverflowBtn ?? firstOverflowControl;
        if (focusTarget) {
          focusTarget.tabIndex = 0;
          focusTarget.focus();
        }
      });
      return;
    }

    const nextKey = orientation === "vertical" ? "ArrowDown" : "ArrowRight";
    const prevKey = orientation === "vertical" ? "ArrowUp" : "ArrowLeft";

    if (
      e.key !== nextKey &&
      e.key !== prevKey &&
      e.key !== "Home" &&
      e.key !== "End"
    ) {
      return;
    }

    const controls = getFocusableControls(root, overflowOpen);
    if (controls.length === 0) return;

    const currentIndex = target ? controls.indexOf(target) : -1;
    if (currentIndex === -1) return;

    if (e.key === prevKey && !isTextInputAtEdge(target, "prev")) return;
    if (e.key === nextKey && !isTextInputAtEdge(target, "next")) return;

    let nextIndex = currentIndex;
    if (e.key === nextKey) {
      nextIndex = (currentIndex + 1) % controls.length;
    } else if (e.key === prevKey) {
      nextIndex = (currentIndex - 1 + controls.length) % controls.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = controls.length - 1;
    }

    if (nextIndex !== currentIndex) {
      e.preventDefault();
      controls.forEach((ctrl, idx) => {
        ctrl.tabIndex = idx === nextIndex ? 0 : -1;
      });
      controls[nextIndex].focus();
    }
  };

  const handleFocusCapture = () => {
    syncRovingTabIndex();
  };

  const classes = [
    "dx-toolbar",
    `dx-toolbar--${variant}`,
    `dx-toolbar--${overflowMode}`,
    orientation === "vertical" ? "dx-toolbar--vertical" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <ToolbarContext.Provider value={{ orientation }}>
      <div
        ref={mergeRefs(rootRef, ref)}
        role="toolbar"
        aria-orientation={orientation}
        className={classes}
        style={style}
        onKeyDown={handleKeyDown}
        onFocusCapture={handleFocusCapture}
        {...rest}
      >
        {useMenuOverflow ? (
          <>
            <div
              ref={itemsRef}
              className="dx-toolbar__items"
              data-ui-overflow={hasOverflow ? "true" : undefined}
              data-ui-expanded={overflowOpen ? "true" : undefined}
            >
              {children}
            </div>
            {hasOverflow && (
              <Button
                ref={moreRef}
                className="dx-toolbar__more"
                icon="more_horiz"
                iconOnly
                variant="text"
                severity="base"
                size="sm"
                aria-label={overflowButtonAriaLabel}
                aria-haspopup="true"
                aria-expanded={overflowOpen}
                onClick={() => setOverflowOpen((open) => !open)}
              />
            )}
          </>
        ) : (
          children
        )}
      </div>
    </ToolbarContext.Provider>
  );
}

export function ToolbarItem({
  overflow = "auto",
  overflowOrder = 0,
  visible = true,
  ref,
  className = "",
  children,
  ...rest
}: ToolbarItemProps) {
  if (!visible) return null;
  return (
    <div
      ref={ref}
      className={`dx-toolbar__item ${className}`.trim()}
      data-ui-toolbar-overflow={overflow}
      data-ui-toolbar-order={String(overflowOrder)}
      {...rest}
    >
      {children}
    </div>
  );
}

export function ToolbarSeparator({
  ref,
  className = "",
  ...rest
}: ToolbarSeparatorProps) {
  const { orientation } = useContext(ToolbarContext);
  return (
    <span
      ref={ref}
      role="separator"
      aria-orientation={orientation === "vertical" ? "horizontal" : "vertical"}
      className={`dx-toolbar__sep ${className}`.trim()}
      {...rest}
    />
  );
}

export function ToolbarSpacer({
  ref,
  className = "",
  ...rest
}: ToolbarSpacerProps) {
  return (
    <span
      ref={ref}
      className={`dx-toolbar__spacer ${className}`.trim()}
      {...rest}
    />
  );
}
