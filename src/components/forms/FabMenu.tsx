import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { UiSeverity, UiShade, UiSize, UiVariant } from "../../types.js";
import { Button } from "./Button.js";
import { Fab } from "./Fab.js";

export type FabMenuDirection = "top" | "bottom" | "left" | "right" | "start" | "end";

export interface FabMenuItem {
  key: string;
  label?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  variant?: UiVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  disabled?: boolean;
  ariaLabel?: string;
  onClick?: () => void;
}

export interface FabMenuProps extends HTMLAttributes<HTMLDivElement> {
  items: FabMenuItem[];
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  icon?: string | ReactNode;
  toggleIcon?: string | ReactNode;
  variant?: UiVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  toggleSeverity?: UiSeverity;
  toggleShade?: UiShade;
  size?: UiSize;
  direction?: FabMenuDirection;
  gap?: number | string;
  floating?: boolean;
  disabled?: boolean;
  ariaLabel?: string;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
}

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue;
      if (typeof ref === "function") ref(node);
      else (ref as { current: T | null }).current = node;
    }
  };
}

export function FabMenu({
  items,
  open,
  defaultOpen = false,
  onOpenChange,
  icon = "add",
  toggleIcon = "close",
  variant = "filled",
  severity = "primary",
  shade = "default",
  toggleSeverity = "base",
  toggleShade = "default",
  size = "lg",
  direction = "top",
  gap,
  floating = false,
  disabled = false,
  ariaLabel = "Open actions",
  visible = true,
  ref,
  className = "",
  style,
  ...rest
}: FabMenuProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isControlled = open !== undefined;
  const isOpen = isControlled ? open : uncontrolledOpen;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolledOpen(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const getMenuButtons = useCallback((): HTMLButtonElement[] => {
    if (!menuRef.current) return [];
    return Array.from(
      menuRef.current.querySelectorAll<HTMLButtonElement>(
        'button[role="menuitem"]:not(:disabled)',
      ),
    );
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [isOpen, setOpen]);

  if (!visible) return null;

  const isHorizontal =
    direction === "left" ||
    direction === "right" ||
    direction === "start" ||
    direction === "end";

  const focusItemAt = (index: number) => {
    requestAnimationFrame(() => {
      const buttons = getMenuButtons();
      if (buttons.length === 0) return;
      const clamped = ((index % buttons.length) + buttons.length) % buttons.length;
      buttons[clamped].focus();
    });
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const openKeys = isHorizontal
      ? ["ArrowLeft", "ArrowRight"]
      : ["ArrowUp", "ArrowDown"];

    if (openKeys.includes(e.key)) {
      e.preventDefault();
      if (!isOpen) {
        setOpen(true);
      }
      focusItemAt(0);
    } else if (e.key === "Escape" && isOpen) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const handleMenuKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const buttons = getMenuButtons();
    const activeIndex = buttons.indexOf(document.activeElement as HTMLButtonElement);

    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (buttons.length === 0) return;

    const nextKey = isHorizontal ? "ArrowRight" : "ArrowDown";
    const prevKey = isHorizontal ? "ArrowLeft" : "ArrowUp";

    if (e.key === nextKey) {
      e.preventDefault();
      const next = activeIndex < 0 ? 0 : (activeIndex + 1) % buttons.length;
      buttons[next].focus();
    } else if (e.key === prevKey) {
      e.preventDefault();
      const prev =
        activeIndex < 0
          ? buttons.length - 1
          : (activeIndex - 1 + buttons.length) % buttons.length;
      buttons[prev].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      buttons[0].focus();
    } else if (e.key === "End") {
      e.preventDefault();
      buttons[buttons.length - 1].focus();
    }
  };

  const classes = [
    "dx-fab-menu",
    `dx-fab-menu--${direction}`,
    floating ? "dx-fab-menu--floating" : "",
    isOpen ? "dx-fab-menu--open" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={mergeRefs(rootRef, ref)}
      className={classes}
      style={style}
      {...rest}
    >
      <Fab
        ref={triggerRef}
        icon={isOpen ? toggleIcon : icon}
        variant={variant}
        severity={isOpen ? toggleSeverity : severity}
        shade={isOpen ? toggleShade : shade}
        size={size}
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={rest["aria-label"] ?? ariaLabel}
        onClick={(e) => {
          if (disabled) return;
          const next = !isOpen;
          setOpen(next);
          if (next && e.detail === 0) {
            focusItemAt(0);
          }
        }}
        onKeyDown={handleTriggerKeyDown}
      />
      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          className="dx-fab-menu__items"
          style={gap !== undefined ? { gap } : undefined}
          onKeyDown={handleMenuKeyDown}
        >
          {items.map((item) => (
            <Button
              key={item.key}
              role="menuitem"
              tabIndex={-1}
              icon={item.icon}
              iconColor={item.iconColor}
              variant={item.variant ?? "flat"}
              severity={item.severity ?? "primary"}
              shade={item.shade ?? "light"}
              size="md"
              disabled={item.disabled}
              aria-label={item.ariaLabel ?? item.label}
              className="dx-fab-menu__item"
              onClick={() => {
                setOpen(false);
                item.onClick?.();
                triggerRef.current?.focus();
              }}
            >
              {item.label}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
