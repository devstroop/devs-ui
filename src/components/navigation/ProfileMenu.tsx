import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { Avatar } from "../images/Avatar.js";

export interface ProfileMenuItem {
  key: string;
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface ProfileMenuProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  subtitle?: string;
  avatarSrc?: string;
  initials?: string;
  items: ProfileMenuItem[];
}

export function ProfileMenu({
  name,
  subtitle,
  avatarSrc,
  initials,
  items,
  className = "",
  style,
  ...rest
}: ProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    itemRefs.current.length = items.length;
  }, [items]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      setPos({
        top: rect.bottom + 6,
        right: Math.max(8, window.innerWidth - rect.right),
      });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const firstEnabled = items.findIndex((i) => !i.disabled);
    if (firstEnabled >= 0) {
      itemRefs.current[firstEnabled]?.focus();
    }
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, items]);

  const handleItemKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>, idx: number) => {
    const len = items.length;
    if (len === 0) return;
    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        if (!items[next]?.disabled) return next;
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
        if (!items[i]?.disabled) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    }
  };

  const fallbackInitials =
    initials ??
    name
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  const panel = (
    <div
      ref={panelRef}
      role="menu"
      className="ui-profile-menu__panel"
      style={
        pos
          ? { top: pos.top, right: pos.right }
          : { top: -9999, right: -9999, visibility: "hidden" }
      }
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
          className={`ui-profile-menu__item ${
            item.danger ? "ui-profile-menu__item--danger" : ""
          }`.trim()}
          onClick={() => {
            setOpen(false);
            item.onClick?.();
            triggerRef.current?.focus();
          }}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`ui-profile-menu ${className}`.trim()}
      style={style}
      {...rest}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="ui-btn ui-profile-menu__trigger"
      >
        <Avatar src={avatarSrc} initials={fallbackInitials} size="sm" />
        <span className="ui-profile-menu__meta">
          <span className="ui-profile-menu__name">{name}</span>
          {subtitle ? (
            <span className="ui-profile-menu__subtitle">{subtitle}</span>
          ) : null}
        </span>
        <Icon name="keyboard_arrow_down" size={13} />
      </button>
      {open && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
