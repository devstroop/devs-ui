import { useState, type HTMLAttributes } from "react";
import { PanelMenuItem, type PanelMenuItemData } from "./PanelMenuItem.js";

export type PanelMenuDisplayStyle = "default" | "icon";

export interface PanelMenuProps extends HTMLAttributes<HTMLElement> {
  items: PanelMenuItemData[];
  activeKey?: string;
  multiple?: boolean;
  displayStyle?: PanelMenuDisplayStyle;
  defaultExpandedKeys?: string[];
  expandedKeys?: string[];
  onExpandedKeysChange?: (keys: string[]) => void;
  onSelectItem?: (item: PanelMenuItemData) => void;
}

export function PanelMenu({
  items,
  activeKey,
  multiple = true,
  displayStyle = "default",
  defaultExpandedKeys = [],
  expandedKeys: controlledExpandedKeys,
  onExpandedKeysChange,
  onSelectItem,
  className = "",
  style,
  ...rest
}: PanelMenuProps) {
  const [internalExpandedKeys, setInternalExpandedKeys] = useState<string[]>(defaultExpandedKeys);
  const expandedKeys = controlledExpandedKeys ?? internalExpandedKeys;

  const handleToggle = (key: string) => {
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
  };

  return (
    <nav
      className={`ui-panel-menu ${displayStyle === "icon" ? "ui-panel-menu--icon" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {items.map((item) => (
        <PanelMenuItem
          key={item.key}
          item={item}
          compact={displayStyle === "icon"}
          activeKey={activeKey}
          expandedKeys={expandedKeys}
          onToggle={handleToggle}
          onSelect={onSelectItem}
        />
      ))}
    </nav>
  );
}
