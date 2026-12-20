import { useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { Close, Plus } from "../fundamentals/Icons.js";
import { Fab } from "./Fab.js";

export interface FabMenuItem {
  key: string;
  label: string;
  icon: ReactNode;
  onClick: () => void;
}

export interface FabMenuProps extends HTMLAttributes<HTMLDivElement> {
  items: FabMenuItem[];
  icon?: ReactNode;
  direction?: "up" | "down" | "left" | "right";
}

export function FabMenu({
  items,
  icon,
  direction = "up",
  className = "",
  style,
  ...rest
}: FabMenuProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("mousedown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousedown", onDown);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`ui-fab-menu ui-fab-menu--${direction} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <Fab
        icon={open ? <Close size={18} /> : (icon ?? <Plus size={18} />)}
        aria-expanded={open}
        aria-label={open ? "Close menu" : "Open actions"}
        onClick={() => setOpen((v) => !v)}
      />
      {open
        ? items.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => {
                setOpen(false);
                item.onClick();
              }}
              className="ui-btn ui-btn--sm ui-fab-menu__item"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))
        : null}
    </div>
  );
}
