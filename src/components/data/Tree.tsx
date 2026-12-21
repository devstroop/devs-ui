import { useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: ReactNode;
  disabled?: boolean;
  hasChildren?: boolean;
  children?: TreeNode[];
}

export interface TreeProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect"> {
  nodes: TreeNode[];
  selectedId?: string;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  onExpand?: (node: TreeNode) => void | Promise<void>;
  checkable?: boolean;
  checkedIds?: string[];
  defaultCheckedIds?: string[];
  onCheckedIdsChange?: (ids: string[]) => void;
  onSelect?: (node: TreeNode) => void;
  renderLabel?: (node: TreeNode) => ReactNode;
}

function TreeBranch({
  node,
  depth,
  selectedId,
  tabStopId,
  expanded,
  loadingIds,
  checkable,
  checked,
  onToggle,
  onToggleCheck,
  onSelect,
  onNavigate,
  renderLabel,
}: {
  node: TreeNode;
  depth: number;
  selectedId?: string;
  tabStopId?: string;
  expanded: Set<string>;
  loadingIds: Set<string>;
  checkable: boolean;
  checked: Set<string>;
  onToggle: (node: TreeNode) => void;
  onToggleCheck: (node: TreeNode) => void;
  onSelect?: (node: TreeNode) => void;
  onNavigate: (e: KeyboardEvent<HTMLButtonElement>, node: TreeNode, hasChildren: boolean, isOpen: boolean) => void;
  renderLabel?: (node: TreeNode) => ReactNode;
}) {
  const hasChildren = Boolean(node.hasChildren || (node.children && node.children.length > 0));
  const isOpen = expanded.has(node.id);
  const isLoading = loadingIds.has(node.id);
  const isSelected = selectedId === node.id;
  const isChecked = checked.has(node.id);

  return (
    <div
      role="treeitem"
      aria-expanded={hasChildren ? isOpen : undefined}
      aria-selected={isSelected}
      aria-checked={checkable ? isChecked : undefined}
      aria-disabled={node.disabled || undefined}
    >
      <div
        className={`ui-tree__row ${isSelected ? "ui-tree__row--selected" : ""} ${
          node.disabled ? "ui-tree__row--disabled" : ""
        }`.trim()}
        style={{ paddingInlineStart: 6 + depth * 18 }}
      >
        {hasChildren ? (
          <button
            type="button"
            disabled={node.disabled || isLoading}
            aria-label={isOpen ? "Collapse" : "Expand"}
            onClick={() => onToggle(node)}
            className="ui-tree__toggle"
          >
            {isLoading ? (
              <span className="ui-tree__spinner" aria-hidden="true" />
            ) : isOpen ? (
              <Icon name="keyboard_arrow_down" size={13} />
            ) : (
              <Icon name="chevron_right" size={13} />
            )}
          </button>
        ) : (
          <span className="ui-tree__spacer" />
        )}
        {checkable ? (
          <button
            type="button"
            disabled={node.disabled}
            aria-label={`Select ${node.label}`}
            aria-pressed={isChecked}
            onClick={() => onToggleCheck(node)}
            className={`ui-tree__checkbox ${isChecked ? "ui-tree__checkbox--checked" : ""}`.trim()}
          >
            <span className="ui-tree__checkbox-box" aria-hidden="true">
              {isChecked ? <Icon name="check" size={10} /> : null}
            </span>
          </button>
        ) : null}
        <button
          type="button"
          disabled={node.disabled}
          tabIndex={!node.disabled && node.id === tabStopId ? 0 : -1}
          onClick={() => onSelect?.(node)}
          onKeyDown={(e) => onNavigate(e, node, hasChildren, isOpen)}
          className="ui-tree__label"
        >
          {node.icon}
          <span>{renderLabel ? renderLabel(node) : node.label}</span>
        </button>
      </div>
      {hasChildren && isOpen && node.children && node.children.length > 0 ? (
        <div role="group">
          {node.children.map((child) => (
            <TreeBranch
              key={child.id}
              node={child}
              depth={depth + 1}
              selectedId={selectedId}
              tabStopId={tabStopId}
              expanded={expanded}
              loadingIds={loadingIds}
              checkable={checkable}
              checked={checked}
              onToggle={onToggle}
              onToggleCheck={onToggleCheck}
              onSelect={onSelect}
              onNavigate={onNavigate}
              renderLabel={renderLabel}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

function resolveTabStopId(
  nodes: TreeNode[],
  expanded: Set<string>,
  selectedId?: string,
): string | undefined {
  let firstEnabled: string | undefined;
  let selectedRendered = false;

  const walk = (list: TreeNode[]) => {
    for (const node of list) {
      if (!node.disabled) {
        if (firstEnabled === undefined) firstEnabled = node.id;
        if (node.id === selectedId) selectedRendered = true;
      }
      if (expanded.has(node.id) && node.children && node.children.length > 0) {
        walk(node.children);
      }
    }
  };

  walk(nodes);
  return selectedRendered ? selectedId : firstEnabled;
}

export function Tree({
  nodes,
  selectedId,
  expandedIds,
  defaultExpandedIds = [],
  onExpandedIdsChange,
  onExpand,
  checkable = false,
  checkedIds,
  defaultCheckedIds = [],
  onCheckedIdsChange,
  onSelect,
  renderLabel,
  className = "",
  style,
  ...rest
}: TreeProps) {
  const [internalExpanded, setInternalExpanded] = useState<string[]>(defaultExpandedIds);
  const [internalChecked, setInternalChecked] = useState<string[]>(defaultCheckedIds);
  const [loadingIds, setLoadingIds] = useState<Set<string>>(() => new Set());
  const treeRef = useRef<HTMLDivElement>(null);

  const activeExpandedIds = expandedIds ?? internalExpanded;
  const expanded = new Set(activeExpandedIds);
  const expandedRef = useRef(activeExpandedIds);
  expandedRef.current = activeExpandedIds;
  const activeCheckedIds = checkedIds ?? internalChecked;
  const checked = new Set(activeCheckedIds);
  const tabStopId = resolveTabStopId(nodes, expanded, selectedId);

  const setExpandedIds = (next: string[]) => {
    if (expandedIds === undefined) setInternalExpanded(next);
    onExpandedIdsChange?.(next);
  };

  const toggle = async (node: TreeNode) => {
    const isCurrentlyOpen = expanded.has(node.id);
    if (isCurrentlyOpen) {
      setExpandedIds(expandedRef.current.filter((id) => id !== node.id));
      return;
    }

    if (onExpand) {
      const res = onExpand(node);
      if (res && typeof (res as Promise<void>).then === "function") {
        setLoadingIds((prev) => new Set(prev).add(node.id));
        try {
          await res;
        } finally {
          setLoadingIds((prev) => {
            const next = new Set(prev);
            next.delete(node.id);
            return next;
          });
        }
      }
    }

    if (!expandedRef.current.includes(node.id)) {
      setExpandedIds([...expandedRef.current, node.id]);
    }
  };

  const toggleCheck = (node: TreeNode) => {
    if (node.disabled) return;
    const next = checked.has(node.id)
      ? activeCheckedIds.filter((id) => id !== node.id)
      : [...activeCheckedIds, node.id];
    if (checkedIds === undefined) setInternalChecked(next);
    onCheckedIdsChange?.(next);
  };

  const handleNavigate = (
    e: KeyboardEvent<HTMLButtonElement>,
    node: TreeNode,
    hasChildren: boolean,
    isOpen: boolean,
  ) => {
    const labels = Array.from(
      treeRef.current?.querySelectorAll<HTMLButtonElement>(".ui-tree__label:not(:disabled)") ?? [],
    );
    const idx = labels.indexOf(e.currentTarget);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (idx >= 0 && idx + 1 < labels.length) labels[idx + 1].focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (idx > 0) labels[idx - 1].focus();
    } else if (e.key === "Home") {
      e.preventDefault();
      labels[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      labels[labels.length - 1]?.focus();
    } else if (e.key === "ArrowRight" && hasChildren && !node.disabled) {
      e.preventDefault();
      if (!isOpen) void toggle(node);
      else if (idx >= 0 && idx + 1 < labels.length) labels[idx + 1].focus();
    } else if (e.key === "ArrowLeft" && hasChildren && isOpen && !node.disabled) {
      e.preventDefault();
      void toggle(node);
    }
  };

  return (
    <div ref={treeRef} role="tree" className={`ui-tree ${className}`.trim()} style={style} {...rest}>
      {nodes.map((node) => (
        <TreeBranch
          key={node.id}
          node={node}
          depth={0}
          selectedId={selectedId}
          tabStopId={tabStopId}
          expanded={expanded}
          loadingIds={loadingIds}
          checkable={checkable}
          checked={checked}
          onToggle={(n) => void toggle(n)}
          onToggleCheck={toggleCheck}
          onSelect={onSelect}
          onNavigate={handleNavigate}
          renderLabel={renderLabel}
        />
      ))}
    </div>
  );
}
