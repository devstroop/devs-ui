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
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { Avatar } from "../images/Avatar.js";

export interface ProfileMenuItem {
  key: string;
  label?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  href?: string;
  target?: string;
  divider?: boolean;
  danger?: boolean;
  disabled?: boolean;
  onClick?: () => void;
}

export interface ProfileMenuProps extends HTMLAttributes<HTMLDivElement> {
  name: string;
  subtitle?: string;
  avatarSrc?: string;
  initials?: string;
  template?: ReactNode;
  showIcon?: boolean;
  toggleAriaLabel?: string;
  items: ProfileMenuItem[];
}

function isActionable(item?: ProfileMenuItem): boolean {
  return Boolean(item && !item.divider && !item.disabled);
}

export function ProfileMenu({
  name,
  subtitle,
  avatarSrc,
  initials,
  template,
  showIcon = true,
  toggleAriaLabel,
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
  const itemRefs = useRef<Array<HTMLElement | null>>([]);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const openEdgeRef = useRef<"first" | "last">("first");
  const typeAheadRef = useRef<{ buffer: string; timer: ReturnType<typeof setTimeout> | null }>({
    buffer: "",
    timer: null,
  });

  useEffect(() => {
    itemRefs.current.length = items.length;
  }, [items.length]);

  useEffect(() => {
    return () => {
      if (typeAheadRef.current.timer) clearTimeout(typeAheadRef.current.timer);
    };
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const panelHeight = panelRef.current?.getBoundingClientRect().height || 0;
      const fitsBelow = rect.bottom + 6 + panelHeight <= window.innerHeight - 8;
      const fitsAbove = rect.top - 6 - panelHeight >= 8;
      const top =
        !fitsBelow && fitsAbove
          ? Math.max(8, rect.top - panelHeight - 6)
          : rect.bottom + 6;
      setPos({
        top,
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
    const currentItems = itemsRef.current;
    const edge = openEdgeRef.current;
    openEdgeRef.current = "first";
    let targetIdx = -1;
    if (edge === "last") {
      for (let i = currentItems.length - 1; i >= 0; i -= 1) {
        if (isActionable(currentItems[i])) {
          targetIdx = i;
          break;
        }
      }
    } else {
      targetIdx = currentItems.findIndex(isActionable);
    }
    if (targetIdx >= 0) {
      itemRefs.current[targetIdx]?.focus();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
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
  }, [open]);

  const handleTriggerKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown" || e.key === "Home") {
      e.preventDefault();
      openEdgeRef.current = "first";
      setOpen(true);
    } else if (e.key === "ArrowUp" || e.key === "End") {
      e.preventDefault();
      openEdgeRef.current = "last";
      setOpen(true);
    }
  };

  const handleItemKeyDown = (e: ReactKeyboardEvent<HTMLElement>, idx: number) => {
    const len = items.length;
    if (len === 0) return;

    if (e.key === "Tab") {
      setOpen(false);
      return;
    }

    const findNext = (step: 1 | -1) => {
      for (let offset = 1; offset <= len; offset += 1) {
        const next = (idx + step * offset + len) % len;
        if (isActionable(items[next])) return next;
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
      const first = items.findIndex(isActionable);
      if (first >= 0) itemRefs.current[first]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      for (let i = len - 1; i >= 0; i -= 1) {
        if (isActionable(items[i])) {
          itemRefs.current[i]?.focus();
          break;
        }
      }
    } else if (
      e.key.length === 1 &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      e.key !== " "
    ) {
      const ta = typeAheadRef.current;
      if (ta.timer) clearTimeout(ta.timer);
      ta.buffer += e.key.toLowerCase();
      ta.timer = setTimeout(() => {
        ta.buffer = "";
        ta.timer = null;
      }, 500);
      for (let offset = 1; offset <= len; offset += 1) {
        const candidateIdx = (idx + offset) % len;
        const candidate = items[candidateIdx];
        if (
          isActionable(candidate) &&
          candidate.label?.toLowerCase().startsWith(ta.buffer)
        ) {
          e.preventDefault();
          itemRefs.current[candidateIdx]?.focus();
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
      {items.map((item, idx) => {
        if (item.divider) {
          return (
            <div
              key={item.key}
              role="separator"
              className="ui-profile-menu__divider"
            />
          );
        }

        const itemClass = `ui-profile-menu__item ${
          item.danger ? "ui-profile-menu__item--danger" : ""
        }`.trim();

        const inner = (
          <>
            {renderIcon(item.icon, { size: 16, color: item.iconColor })}
            {item.label ? <span>{item.label}</span> : null}
          </>
        );

        if (item.href && !item.disabled) {
          return (
            <a
              key={item.key}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              href={item.href}
              target={item.target}
              rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
              role="menuitem"
              onKeyDown={(e) => handleItemKeyDown(e, idx)}
              className={itemClass}
              onClick={(e) => {
                if (item.onClick) {
                  e.preventDefault();
                  item.onClick();
                }
                setOpen(false);
                triggerRef.current?.focus();
              }}
            >
              {inner}
            </a>
          );
        }

        return (
          <button
            key={item.key}
            ref={(el) => {
              itemRefs.current[idx] = el;
            }}
            type="button"
            role="menuitem"
            disabled={item.disabled}
            onKeyDown={(e) => handleItemKeyDown(e, idx)}
            className={itemClass}
            onClick={() => {
              setOpen(false);
              item.onClick?.();
              triggerRef.current?.focus();
            }}
          >
            {inner}
          </button>
        );
      })}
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
        aria-label={toggleAriaLabel}
        onKeyDown={handleTriggerKeyDown}
        onClick={() => setOpen((v) => !v)}
        className="ui-btn ui-profile-menu__trigger"
      >
        {template !== undefined ? (
          template
        ) : (
          <>
            <Avatar src={avatarSrc} initials={fallbackInitials} size="sm" />
            <span className="ui-profile-menu__meta">
              <span className="ui-profile-menu__name">{name}</span>
              {subtitle ? (
                <span className="ui-profile-menu__subtitle">{subtitle}</span>
              ) : null}
            </span>
          </>
        )}
        {showIcon ? <Icon name="keyboard_arrow_down" size={13} /> : null}
      </button>
      {open && typeof document !== "undefined" && document.body
        ? createPortal(panel, document.body)
        : null}
    </div>
  );
}
