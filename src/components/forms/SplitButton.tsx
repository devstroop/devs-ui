import { useEffect, useRef, useState, type HTMLAttributes, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "../fundamentals/Icons.js";
import type { ButtonVariant } from "./Button.js";

export interface SplitButtonItem {
  key: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  variant?: "default" | "danger";
}

export interface SplitButtonProps extends Omit<HTMLAttributes<HTMLDivElement>, "onClick"> {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  isBusy?: boolean;
  busyText?: string;
  variant?: ButtonVariant;
  size?: "md" | "sm";
  items: SplitButtonItem[];
  menuLabel?: string;
}

export function SplitButton({
  label,
  onClick,
  disabled = false,
  isBusy = false,
  busyText,
  variant = "default",
  size = "sm",
  items,
  menuLabel = "More actions",
  className = "",
  style,
  ...rest
}: SplitButtonProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isDisabled = disabled || isBusy;

  useEffect(() => {
    itemRefs.current.length = items.length;
  }, [items]);

  useEffect(() => {
    if (!open) return;
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({
        top: rect.bottom + 4,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    };
    updatePos();

    const raf = requestAnimationFrame(() => {
      const firstEnabled = items.findIndex((i) => !i.disabled);
      if (firstEnabled >= 0) itemRefs.current[firstEnabled]?.focus();
    });

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      const target = e.target as Node | null;
      if (
        target &&
        !rootRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const onScroll = () => setOpen(false);

    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onPointerDown);
    window.addEventListener("scroll", onScroll, true);
    window.addEventListener("resize", updatePos);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("scroll", onScroll, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open, items]);

  const handleItemKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const len = items.length;
    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        if (!items[next].disabled) return next;
      }
      return -1;
    };
    if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = findNext(1);
      if (next >= 0) itemRefs.current[next]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const prev = findNext(-1);
      if (prev >= 0) itemRefs.current[prev]?.focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = items.findIndex((i) => !i.disabled);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = len - 1; i >= 0; i -= 1) {
        if (!items[i].disabled) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const variantCls = variant !== "default" ? `ui-btn--${variant}` : "";
  const sizeCls = size === "sm" ? "ui-btn--sm" : "";

  return (
    <div ref={rootRef} className={`ui-split ${className}`.trim()} style={style} {...rest}>
      <button
        type="button"
        className={`ui-btn ${variantCls} ${sizeCls} ui-split__main`.trim()}
        disabled={isDisabled}
        aria-busy={isBusy || undefined}
        onClick={onClick}
      >
        {isBusy ? <span className="ui-btn__spinner ui-spinner" aria-hidden="true" /> : null}
        {isBusy && busyText !== undefined ? busyText : label}
      </button>
      {items.length > 0 ? (
        <button
          ref={toggleRef}
          type="button"
          className={`ui-btn ${variantCls} ${sizeCls} ui-split__toggle`.trim()}
          disabled={isDisabled}
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            if (!isDisabled) setOpen((prev) => !prev);
          }}
        >
          <ChevronDown size={12} />
        </button>
      ) : null}
      {open && !isDisabled && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              className="ui-split__menu"
              style={{ top: pos.top, right: pos.right }}
            >
              {items.map((item, idx) => (
                <button
                  key={item.key}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  type="button"
                  role="menuitem"
                  disabled={item.disabled}
                  onKeyDown={(e) => handleItemKeyDown(e, idx)}
                  className={`ui-split__item ${
                    item.variant === "danger" ? "ui-split__item--danger" : ""
                  }`.trim()}
                  onClick={() => {
                    setOpen(false);
                    item.onClick();
                    toggleRef.current?.focus();
                  }}
                >
                  {item.label}
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
