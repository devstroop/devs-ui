import {
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import {
  resolveButtonAxes,
  type ButtonVariant,
  type UiSeverity,
  type UiShade,
  type UiSize,
} from "../../types.js";
import { renderIcon } from "../fundamentals/Icon.js";
import { useButtonGroup } from "./ButtonGroupContext.js";

export interface SplitButtonItem {
  key: string;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  icon?: string | ReactNode;
  iconColor?: string;
  severity?: UiSeverity;
}

export interface SplitButtonProps extends Omit<HTMLAttributes<HTMLDivElement>, "onClick" | "ref"> {
  /** Primary button label. Optional when using `children` or icon-only mode. */
  label?: string;
  /** Custom main button content (Radzen `ButtonContent` parity). */
  children?: ReactNode;
  /** Leading icon on the main button. */
  icon?: string | ReactNode;
  /** Optional color override for the main button icon. */
  iconColor?: string;
  /** Dropdown toggle icon (default `"arrow_drop_down"`, Radzen `DropDownIcon` parity). */
  dropDownIcon?: string | ReactNode;
  /** When true, clicking the main button opens the menu instead of invoking `onClick`. */
  alwaysOpenPopup?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  isBusy?: boolean;
  busyText?: string;
  variant?: ButtonVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  size?: UiSize;
  items: SplitButtonItem[];
  menuLabel?: string;
  buttonAriaLabel?: string;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
}

const ICON_SIZES: Record<UiSize, number> = {
  xs: 14,
  sm: 16,
  md: 18,
  lg: 20,
  xl: 22,
};

export function SplitButton({
  label,
  children,
  icon,
  iconColor,
  dropDownIcon = "arrow_drop_down",
  alwaysOpenPopup = false,
  onClick,
  disabled = false,
  isBusy = false,
  busyText,
  variant,
  severity,
  shade,
  size,
  items,
  menuLabel = "More actions",
  buttonAriaLabel,
  visible = true,
  className = "",
  style,
  ref,
  ...rest
}: SplitButtonProps) {
  const group = useButtonGroup();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const focusTargetRef = useRef<"first" | "last">("first");

  const effectiveSize: UiSize = size ?? group?.size ?? "md";
  const isDisabled = Boolean(disabled || isBusy || group?.disabled);
  const axes = resolveButtonAxes(
    variant ?? group?.variant,
    severity ?? group?.severity,
    shade ?? group?.shade,
  );
  const unshaded = axes.severity === "light" || axes.severity === "dark";
  const iconSize = ICON_SIZES[effectiveSize];
  const hasLabelContent = Boolean(children) || Boolean(label) || Boolean(isBusy && busyText);
  const isIconOnlyMain = !hasLabelContent && Boolean(icon);

  const setRootNode = (node: HTMLDivElement | null) => {
    rootRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref && "current" in ref) {
      (ref as { current: HTMLDivElement | null }).current = node;
    }
  };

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
      if (focusTargetRef.current === "last") {
        for (let i = items.length - 1; i >= 0; i -= 1) {
          if (!items[i].disabled) {
            itemRefs.current[i]?.focus();
            break;
          }
        }
      } else {
        const firstEnabled = items.findIndex((i) => !i.disabled);
        if (firstEnabled >= 0) itemRefs.current[firstEnabled]?.focus();
      }
      focusTargetRef.current = "first";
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

  if (!visible) return null;

  const openMenu = (target: "first" | "last" = "first") => {
    if (isDisabled || items.length === 0) return;
    focusTargetRef.current = target;
    setOpen(true);
  };

  const handleToggleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (isDisabled || items.length === 0) return;
    if (!open && e.key === "ArrowDown") {
      e.preventDefault();
      openMenu("first");
    } else if (!open && e.key === "ArrowUp") {
      e.preventDefault();
      openMenu("last");
    } else if (open && e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
    }
  };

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
    } else if (e.key.length === 1 && !e.altKey && !e.ctrlKey && !e.metaKey) {
      const char = e.key.toLowerCase();
      for (let offset = 1; offset <= len; offset += 1) {
        const candidate = (idx + offset) % len;
        const item = items[candidate];
        if (!item.disabled && item.label.toLowerCase().startsWith(char)) {
          e.preventDefault();
          itemRefs.current[candidate]?.focus();
          break;
        }
      }
    }
  };

  const sharedBtnCls = [
    "dx-btn",
    `dx-variant--${axes.variant}`,
    `dx-tone--${axes.severity}`,
    !unshaded && axes.shade !== "default" ? `dx-shade--${axes.shade}` : "",
    effectiveSize !== "md" ? `dx-btn--${effectiveSize}` : "",
  ]
    .filter(Boolean)
    .join(" ");

  const mainBtnCls = [
    sharedBtnCls,
    "dx-split__main",
    isIconOnlyMain ? "dx-btn--icon" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div ref={setRootNode} className={`dx-split ${className}`.trim()} style={style} {...rest}>
      <button
        type="button"
        className={mainBtnCls}
        disabled={isDisabled}
        aria-busy={isBusy || undefined}
        aria-label={buttonAriaLabel ?? label}
        aria-haspopup={alwaysOpenPopup ? "menu" : undefined}
        aria-expanded={alwaysOpenPopup ? open : undefined}
        onClick={() => {
          if (isDisabled) return;
          if (alwaysOpenPopup) {
            if (open) setOpen(false);
            else openMenu("first");
          } else {
            setOpen(false);
            onClick?.();
          }
        }}
      >
        {isBusy ? (
          <span className="dx-btn__spinner dx-spinner" aria-hidden="true" />
        ) : (
          renderIcon(icon, {
            size: iconSize,
            style: iconColor ? { color: iconColor } : undefined,
          })
        )}
        {isBusy && busyText !== undefined ? busyText : children ?? label}
      </button>
      {items.length > 0 ? (
        <button
          ref={toggleRef}
          type="button"
          className={`${sharedBtnCls} dx-split__toggle`.trim()}
          disabled={isDisabled}
          aria-label={menuLabel}
          aria-haspopup="menu"
          aria-expanded={open}
          onKeyDown={handleToggleKeyDown}
          onClick={() => {
            if (isDisabled) return;
            if (open) setOpen(false);
            else openMenu("first");
          }}
        >
          {renderIcon(dropDownIcon, { size: Math.max(14, iconSize - 2) })}
        </button>
      ) : null}
      {open && !isDisabled && pos && typeof document !== "undefined"
        ? createPortal(
            <div
              ref={menuRef}
              role="menu"
              className="dx-split__menu"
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
                  className={[
                    "dx-split__item",
                    item.severity ? `dx-split__item--${item.severity}` : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  onClick={() => {
                    setOpen(false);
                    item.onClick();
                    toggleRef.current?.focus();
                  }}
                >
                  {renderIcon(item.icon, {
                    size: 16,
                    style: item.iconColor ? { color: item.iconColor } : undefined,
                  })}
                  <span>{item.label}</span>
                </button>
              ))}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
