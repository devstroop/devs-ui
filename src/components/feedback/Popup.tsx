import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

export interface PopupControls {
  close: () => void;
}

export interface PopupProps extends Omit<HTMLAttributes<HTMLDivElement>, "content"> {
  trigger: ReactNode;
  content: ReactNode | ((controls: PopupControls) => ReactNode);
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: "bottom" | "top";
  align?: "left" | "right";
  closeOnOutsideClick?: boolean;
  /** Close the popup when Escape is pressed. Defaults to `true`. */
  closeOnEscape?: boolean;
  autoFocus?: boolean;
  /** Synchronize popup panel width with the trigger element's offsetWidth. */
  syncWidth?: boolean;
  /** Disable automatic bottom ↔ top viewport collision flipping. */
  disableSmartPosition?: boolean;
  /** Call `preventDefault()` on trigger mousedown to avoid stealing focus. */
  preventDefault?: boolean;
  /** When `false`, keep the popup panel mounted in the DOM while closed. Defaults to `true`. */
  lazy?: boolean;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function Popup({
  trigger,
  content,
  open: controlledOpen,
  onOpenChange,
  placement = "bottom",
  align = "left",
  closeOnOutsideClick = true,
  closeOnEscape = true,
  autoFocus = true,
  syncWidth = false,
  disableSmartPosition = false,
  preventDefault = false,
  lazy = true,
  className = "",
  style,
  ...rest
}: PopupProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const [syncedWidth, setSyncedWidth] = useState<number | undefined>(undefined);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const onOpenChangeRef = useRef(onOpenChange);
  useEffect(() => {
    onOpenChangeRef.current = onOpenChange;
  }, [onOpenChange]);

  const setOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) setUncontrolledOpen(next);
      onOpenChangeRef.current?.(next);
    },
    [controlledOpen],
  );

  const updatePosition = () => {
    if (typeof window === "undefined") return;
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const triggerW = triggerEl.offsetWidth || rect.width;
    if (syncWidth) {
      setSyncedWidth(triggerW);
    }

    const panelW = syncWidth ? triggerW : panelEl ? panelEl.offsetWidth : 200;
    const panelH = panelEl ? panelEl.offsetHeight : 0;
    const gap = 6;
    const margin = 12;

    let top =
      placement === "top"
        ? rect.top - panelH - gap
        : rect.bottom + gap;

    if (!disableSmartPosition) {
      if (placement === "bottom" && panelH > 0 && top + panelH > window.innerHeight - margin) {
        const flipped = rect.top - panelH - gap;
        if (flipped >= margin) top = flipped;
      } else if (placement === "top" && top < margin) {
        top = rect.bottom + gap;
      }
    }

    let left = align === "right" ? rect.right - panelW : rect.left;
    left = Math.max(margin, Math.min(left, window.innerWidth - panelW - margin));

    setCoords({ top, left });
  };

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      setCoords(null);
      return;
    }
    updatePosition();
    const raf = requestAnimationFrame(updatePosition);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    let ro: ResizeObserver | undefined;
    if (syncWidth && typeof ResizeObserver !== "undefined" && triggerRef.current) {
      ro = new ResizeObserver(updatePosition);
      ro.observe(triggerRef.current);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
      ro?.disconnect();
    };
  }, [isOpen, placement, align, syncWidth, disableSmartPosition]);

  useEffect(() => {
    if (!isOpen) return;
    if (autoFocus && panelRef.current && !panelRef.current.contains(document.activeElement)) {
      panelRef.current.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === "Escape") {
        setOpen(false);
        const focusTarget = triggerRef.current?.querySelector<HTMLElement>(
          'button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        focusTarget?.focus();
      }
    };
    const onDown = (e: MouseEvent) => {
      if (!closeOnOutsideClick) return;
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [isOpen, closeOnOutsideClick, closeOnEscape, autoFocus, setOpen]);

  const renderedContent =
    typeof content === "function"
      ? content({ close: () => setOpen(false) })
      : content;

  const triggerNode = isValidElement<Record<string, unknown>>(trigger)
    ? cloneElement(trigger, {
        "aria-haspopup": trigger.props["aria-haspopup"] ?? "dialog",
        "aria-expanded": trigger.props["aria-expanded"] ?? isOpen,
        "aria-controls": trigger.props["aria-controls"] ?? (isOpen ? panelId : undefined),
      })
    : trigger;

  const widthStyle =
    syncWidth && syncedWidth !== undefined
      ? { width: syncedWidth, minWidth: syncedWidth }
      : undefined;

  const panelStyle = !isOpen
    ? { display: "none", ...widthStyle, ...style }
    : coords
      ? { top: coords.top, left: coords.left, ...widthStyle, ...style }
      : { top: -9999, left: -9999, visibility: "hidden" as const, ...widthStyle, ...style };

  const shouldMountPanel = isOpen || !lazy;

  const panel = (
    <div
      ref={panelRef}
      id={panelId}
      tabIndex={-1}
      className={`ui-popup-panel ${className}`.trim()}
      role="dialog"
      hidden={!isOpen}
      aria-hidden={!isOpen || undefined}
      style={panelStyle}
      {...rest}
    >
      {renderedContent}
    </div>
  );

  return (
    <div ref={triggerRef} className="ui-popup">
      <div
        className="ui-popup__trigger"
        onMouseDown={preventDefault ? (e) => e.preventDefault() : undefined}
        onClick={() => setOpen(!isOpen)}
      >
        {triggerNode}
      </div>
      {shouldMountPanel && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
