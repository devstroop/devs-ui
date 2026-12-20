import {
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type MouseEvent as ReactMouseEvent,
  type ReactElement,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";

export type OverlayPanelPlacement =
  | "bottom-start"
  | "bottom-end"
  | "top-start"
  | "top-end";

export interface OverlayPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, "title"> {
  trigger: ReactNode;
  header?: ReactNode;
  footer?: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  placement?: OverlayPanelPlacement;
  dismissible?: boolean;
  closeOnEscape?: boolean;
  showCloseButton?: boolean;
  children: ReactNode;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function OverlayPanel({
  trigger,
  header,
  footer,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  dismissible = true,
  closeOnEscape = true,
  showCloseButton = false,
  children,
  className = "",
  style,
  ...rest
}: OverlayPanelProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isOpen = controlledOpen ?? internalOpen;
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const panelId = useId();

  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };

  useIsomorphicLayoutEffect(() => {
    if (!isOpen || typeof window === "undefined") {
      setPos(null);
      return;
    }
    const update = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const panelWidth = panelRef.current?.offsetWidth ?? 280;
      const panelHeight = panelRef.current?.offsetHeight ?? 160;
      const isTop = placement.startsWith("top");
      const isEnd = placement.endsWith("end");

      const rawTop = isTop ? rect.top - panelHeight - 6 : rect.bottom + 6;
      const rawLeft = isEnd ? rect.right - panelWidth : rect.left;
      const clampedTop = Math.max(8, Math.min(rawTop, window.innerHeight - panelHeight - 8));
      const clampedLeft = Math.max(8, Math.min(rawLeft, window.innerWidth - panelWidth - 8));
      setPos({ top: clampedTop, left: clampedLeft });
    };
    update();
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [isOpen, placement]);

  useEffect(() => {
    if (!isOpen) return;
    const previouslyFocused =
      typeof document !== "undefined" ? (document.activeElement as HTMLElement | null) : null;
    const panel = panelRef.current;
    if (panel) {
      const focusable = panel.querySelector<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])',
      );
      (focusable ?? panel).focus();
    }
    let restoreFocus = true;
    const onMouseDown = (e: MouseEvent) => {
      if (!dismissible) return;
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        panelRef.current &&
        !panelRef.current.contains(target)
      ) {
        restoreFocus = false;
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (closeOnEscape && e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("keydown", onKeyDown);
      if (
        restoreFocus &&
        previouslyFocused &&
        previouslyFocused.isConnected &&
        (!document.activeElement ||
          document.activeElement === document.body ||
          panel?.contains(document.activeElement))
      ) {
        previouslyFocused.focus();
      }
    };
  }, [isOpen, dismissible, closeOnEscape]);

  const panelNode = (
    <div
      ref={panelRef}
      id={panelId}
      role="dialog"
      tabIndex={-1}
      className={`ui-overlay-panel ${className}`.trim()}
      style={{
        ...(pos
          ? { top: pos.top, left: pos.left }
          : { top: -9999, left: -9999, visibility: "hidden" }),
        ...style,
      }}
      {...rest}
    >
      {header || showCloseButton ? (
        <div className="ui-overlay-panel__header">
          <div className="ui-overlay-panel__title">{header}</div>
          {showCloseButton ? (
            <button
              type="button"
              className="ui-overlay-panel__close"
              aria-label="Close panel"
              onClick={() => setOpen(false)}
            >
              <Icon name="close" size={14} />
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="ui-overlay-panel__body">{children}</div>
      {footer ? <div className="ui-overlay-panel__footer">{footer}</div> : null}
    </div>
  );

  const triggerEl = isValidElement<Record<string, unknown>>(trigger)
    ? (() => {
        const existingProps = trigger.props;
        const existingOnClick = existingProps.onClick as
          | ((e: ReactMouseEvent) => void)
          | undefined;
        return cloneElement(trigger as ReactElement<Record<string, unknown>>, {
          "aria-haspopup": existingProps["aria-haspopup"] ?? "dialog",
          "aria-expanded": existingProps["aria-expanded"] ?? isOpen,
          "aria-controls": existingProps["aria-controls"] ?? (isOpen ? panelId : undefined),
          onClick: (e: ReactMouseEvent) => {
            existingOnClick?.(e);
            if (!e.defaultPrevented) setOpen(!isOpen);
          },
        });
      })()
    : null;

  return (
    <span className="ui-overlay-panel-anchor">
      {triggerEl ? (
        <span ref={triggerRef} className="ui-overlay-panel-anchor__trigger">
          {triggerEl}
        </span>
      ) : (
        <span
          ref={triggerRef}
          role="button"
          tabIndex={0}
          className="ui-overlay-panel-anchor__trigger"
          aria-haspopup="dialog"
          aria-expanded={isOpen}
          aria-controls={isOpen ? panelId : undefined}
          onClick={() => setOpen(!isOpen)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setOpen(!isOpen);
            }
          }}
        >
          {trigger}
        </span>
      )}
      {isOpen && typeof document !== "undefined" && document.body
        ? createPortal(panelNode, document.body)
        : null}
    </span>
  );
}
