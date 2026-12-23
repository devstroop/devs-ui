import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { PanelMenuItem, type PanelMenuItemData } from "./PanelMenuItem.js";
import { panelMenuItemDataListFromChildren } from "./PanelMenuItem.js";

export type PanelMenuDisplayStyle = "default" | "icon" | "stacked";
export type PanelMenuRenderMode = "lazy" | "keepMounted";

export interface PanelMenuProps extends HTMLAttributes<HTMLElement> {
  items?: PanelMenuItemData[];
  children?: ReactNode;
  activeKey?: string;
  multiple?: boolean;
  displayStyle?: PanelMenuDisplayStyle;
  showArrow?: boolean;
  renderMode?: PanelMenuRenderMode;
  ariaLabel?: string;
  defaultExpandedKeys?: string[];
  expandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
  onSelectItem?: (item: PanelMenuItemData) => void;
}

interface FlatPanelNode {
  key: string;
  item: PanelMenuItemData;
  parentKey: string | null;
  hasChildren: boolean;
  isExpanded: boolean;
}

function flattenVisibleNodes(
  list: readonly PanelMenuItemData[],
  expandedKeys: readonly string[],
  parentKey: string | null = null,
  out: FlatPanelNode[] = [],
): FlatPanelNode[] {
  for (const item of list) {
    const hasChildren = Boolean(item.items && item.items.length > 0);
    const isExpanded = hasChildren && expandedKeys.includes(item.key);
    out.push({ key: item.key, item, parentKey, hasChildren, isExpanded });
    if (hasChildren && isExpanded && item.items) {
      flattenVisibleNodes(item.items, expandedKeys, item.key, out);
    }
  }
  return out;
}

export function PanelMenu({
  items,
  children,
  activeKey,
  multiple = true,
  displayStyle = "default",
  showArrow = true,
  renderMode = "lazy",
  ariaLabel,
  defaultExpandedKeys = [],
  expandedKeys: controlledExpandedKeys,
  onExpandedKeysChange,
  onSelectItem,
  className = "",
  style,
  "aria-label": htmlAriaLabel,
  ...rest
}: PanelMenuProps) {
  const [internalExpandedKeys, setInternalExpandedKeys] =
    useState<string[]>(defaultExpandedKeys);
  const expandedKeys = controlledExpandedKeys ?? internalExpandedKeys;
  const [focusedKey, setFocusedKey] = useState<string | null>(activeKey ?? null);
  const itemRefs = useRef<Record<string, HTMLElement | null>>({});

  const resolvedItems = useMemo(
    () =>
      items && items.length
        ? items
        : panelMenuItemDataListFromChildren(children),
    [items, children],
  );

  const visibleNodes = useMemo(
    () => flattenVisibleNodes(resolvedItems, expandedKeys),
    [resolvedItems, expandedKeys],
  );

  const enabledNodes = useMemo(
    () => visibleNodes.filter((n) => !n.item.disabled),
    [visibleNodes],
  );

  const effectiveFocusedKey = enabledNodes.some((n) => n.key === focusedKey)
    ? focusedKey
    : enabledNodes.some((n) => n.key === activeKey)
      ? (activeKey ?? null)
      : (enabledNodes[0]?.key ?? null);

  const handleToggle = useCallback(
    (key: string) => {
      const exists = expandedKeys.includes(key);
      const next = exists
        ? expandedKeys.filter((k) => k !== key)
        : multiple
          ? [...expandedKeys, key]
          : [key];
      if (controlledExpandedKeys === undefined) {
        setInternalExpandedKeys(next);
      }
      onExpandedKeysChange?.(next);
    },
    [expandedKeys, multiple, controlledExpandedKeys, onExpandedKeysChange],
  );

  const focusNodeByKey = useCallback((key: string) => {
    setFocusedKey(key);
    const el = itemRefs.current[key];
    if (el) {
      el.focus();
      el.scrollIntoView?.({ block: "nearest" });
    }
  }, []);

  const handleItemKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLElement>, key: string) => {
      const pos = enabledNodes.findIndex((n) => n.key === key);
      if (pos < 0) return;
      const node = enabledNodes[pos];

      if (e.key === "ArrowDown") {
        e.preventDefault();
        const next = enabledNodes[(pos + 1) % enabledNodes.length];
        if (next) focusNodeByKey(next.key);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        const prev =
          enabledNodes[(pos - 1 + enabledNodes.length) % enabledNodes.length];
        if (prev) focusNodeByKey(prev.key);
      } else if (e.key === "Home") {
        e.preventDefault();
        if (enabledNodes[0]) focusNodeByKey(enabledNodes[0].key);
      } else if (e.key === "End") {
        e.preventDefault();
        const last = enabledNodes[enabledNodes.length - 1];
        if (last) focusNodeByKey(last.key);
      } else if (e.key === "ArrowRight") {
        if (node.hasChildren && !node.isExpanded) {
          e.preventDefault();
          handleToggle(node.key);
        } else if (node.hasChildren && node.isExpanded && node.item.items) {
          const firstChild = node.item.items.find((c) => !c.disabled);
          if (firstChild) {
            e.preventDefault();
            focusNodeByKey(firstChild.key);
          }
        }
      } else if (e.key === "ArrowLeft") {
        if (node.hasChildren && node.isExpanded) {
          e.preventDefault();
          handleToggle(node.key);
        } else if (node.parentKey) {
          e.preventDefault();
          focusNodeByKey(node.parentKey);
        }
      } else if (e.key === "Escape") {
        if (node.hasChildren && node.isExpanded) {
          e.preventDefault();
          handleToggle(node.key);
        } else if (node.parentKey) {
          e.preventDefault();
          if (expandedKeys.includes(node.parentKey)) {
            handleToggle(node.parentKey);
          }
          focusNodeByKey(node.parentKey);
        }
      }
    },
    [enabledNodes, expandedKeys, focusNodeByKey, handleToggle],
  );

  const rootClasses = [
    "dx-panel-menu",
    displayStyle === "icon" ? "dx-panel-menu--icon" : "",
    displayStyle === "stacked" ? "dx-panel-menu--stacked" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <nav
      aria-label={ariaLabel ?? htmlAriaLabel}
      className={rootClasses}
      style={style}
      {...rest}
    >
      {resolvedItems.map((item) => (
        <PanelMenuItem
          key={item.key}
          item={item}
          compact={displayStyle === "icon"}
          stacked={displayStyle === "stacked"}
          showArrow={showArrow}
          renderMode={renderMode}
          activeKey={activeKey}
          focusedKey={effectiveFocusedKey}
          expandedKeys={expandedKeys}
          onToggle={handleToggle}
          onSelect={onSelectItem}
          onFocusKey={setFocusedKey}
          onKeyDown={handleItemKeyDown}
          registerRef={(key, el) => {
            itemRefs.current[key] = el;
          }}
        />
      ))}
    </nav>
  );
}
