import { useEffect, useRef, useState, type HTMLAttributes } from "react";

export interface TocItem {
  id: string;
  label: string;
  href?: string;
  level?: number;
}

export interface TocProps extends HTMLAttributes<HTMLElement> {
  items: TocItem[];
  activeId?: string;
  orientation?: "vertical" | "horizontal";
  scrollContainer?: string;
  onSelectItem?: (id: string) => void;
}

export function Toc({
  items,
  activeId,
  orientation = "vertical",
  scrollContainer,
  onSelectItem,
  className = "",
  style,
  ...rest
}: TocProps) {
  const isHorizontal = orientation === "horizontal";
  const isControlled = activeId !== undefined;
  const navRef = useRef<HTMLElement>(null);
  const itemsRef = useRef(items);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  const itemKey = items.map((item) => item.id).join("\0");
  const [internalActiveId, setInternalActiveId] = useState<string | undefined>(items[0]?.id);
  const currentActiveId = isControlled ? activeId : internalActiveId;

  useEffect(() => {
    if (isControlled) return;
    const list = itemsRef.current;
    if (list.length === 0 || typeof document === "undefined") {
      setInternalActiveId(undefined);
      return;
    }

    const scrollRoot = scrollContainer
      ? ((navRef.current?.closest(scrollContainer) ??
          document.querySelector(scrollContainer)) as HTMLElement | null)
      : null;

    const handleScroll = () => {
      const currentItems = itemsRef.current;
      if (currentItems.length === 0) return;

      const atBottom = scrollRoot
        ? scrollRoot.scrollTop > 0 &&
          scrollRoot.scrollTop + scrollRoot.clientHeight >= scrollRoot.scrollHeight - 2
        : window.scrollY > 0 &&
          window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

      if (atBottom) {
        setInternalActiveId(currentItems[currentItems.length - 1]?.id);
        return;
      }

      const rootTop = scrollRoot ? scrollRoot.getBoundingClientRect().top : 0;
      let current = currentItems[0]?.id;
      for (const item of currentItems) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top - rootTop <= 64) {
          current = item.id;
        } else {
          break;
        }
      }
      setInternalActiveId(current);
    };

    handleScroll();
    const target: EventTarget = scrollRoot ?? window;
    target.addEventListener("scroll", handleScroll, { passive: true });
    return () => target.removeEventListener("scroll", handleScroll);
  }, [isControlled, itemKey, scrollContainer]);

  return (
    <nav
      ref={navRef}
      aria-label="Table of contents"
      className={`ui-toc ui-toc--${orientation} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {items.map((item) => {
        const active = item.id === currentActiveId;
        const indent = !isHorizontal && item.level && item.level > 1 ? (item.level - 1) * 12 : 0;
        return (
          <a
            key={item.id}
            href={item.href ?? `#${item.id}`}
            aria-current={active ? "location" : undefined}
            onClick={(e) => {
              if (onSelectItem) {
                e.preventDefault();
                onSelectItem(item.id);
                return;
              }
              const targetEl = document.getElementById(item.id);
              if (targetEl) {
                e.preventDefault();
                targetEl.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
                if (!isControlled) setInternalActiveId(item.id);
              }
            }}
            className={`ui-toc__link ${active ? "ui-toc__link--active" : ""}`.trim()}
            style={indent ? { paddingLeft: 10 + indent } : undefined}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
