import {
  cloneElement,
  isValidElement,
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
  autoFocus?: boolean;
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
  autoFocus = true,
  className = "",
  style,
  ...rest
}: PopupProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const isOpen = controlledOpen ?? uncontrolledOpen;

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };

  const updatePosition = () => {
    if (typeof window === "undefined") return;
    const triggerEl = triggerRef.current;
    const panelEl = panelRef.current;
    if (!triggerEl) return;

    const rect = triggerEl.getBoundingClientRect();
    const panelW = panelEl ? panelEl.offsetWidth : 200;
    const panelH = panelEl ? panelEl.offsetHeight : 0;
    const gap = 6;
    const margin = 12;

    let top =
      placement === "top"
        ? rect.top - panelH - gap
        : rect.bottom + gap;

    if (placement === "bottom" && panelH > 0 && top + panelH > window.innerHeight - margin) {
      const flipped = rect.top - panelH - gap;
      if (flipped >= margin) top = flipped;
    } else if (placement === "top" && top < margin) {
      top = rect.bottom + gap;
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
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [isOpen, placement, align]);

  useEffect(() => {
    if (!isOpen) return;
    if (autoFocus && panelRef.current && !panelRef.current.contains(document.activeElement)) {
      panelRef.current.focus();
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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
  }, [isOpen, closeOnOutsideClick, autoFocus]);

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

  const panel = (
    <div
      ref={panelRef}
      id={panelId}
      tabIndex={-1}
      className={`ui-popup-panel ${className}`.trim()}
      role="dialog"
      style={
        coords
          ? { top: coords.top, left: coords.left, ...style }
          : { top: -9999, left: -9999, visibility: "hidden", ...style }
      }
      {...rest}
    >
      {renderedContent}
    </div>
  );

  return (
    <div ref={triggerRef} className="ui-popup">
      <div className="ui-popup__trigger" onClick={() => setOpen(!isOpen)}>
        {triggerNode}
      </div>
      {isOpen && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
