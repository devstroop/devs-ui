import {
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";

export interface TreeNode {
  id: string;
  label: string;
  icon?: string | ReactNode;
  disabled?: boolean;
  hasChildren?: boolean;
  children?: TreeNode[];
}

export type TreeDropPosition = "before" | "inside" | "after";

export interface TreeProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "onDrop"> {
  nodes: TreeNode[];
  selectedId?: string;
  expandedIds?: string[];
  defaultExpandedIds?: string[];
  onExpandedIdsChange?: (ids: string[]) => void;
  onExpand?: (node: TreeNode) => void | Promise<void>;
  onCollapse?: (node: TreeNode) => void;
  singleExpand?: boolean;
  checkable?: boolean;
  checkedIds?: string[];
  defaultCheckedIds?: string[];
  onCheckedIdsChange?: (ids: string[]) => void;
  allowCheckChildren?: boolean;
  allowCheckParents?: boolean;
  onSelect?: (node: TreeNode) => void;
  onNodeContextMenu?: (node: TreeNode, event: MouseEvent<HTMLDivElement>) => void;
  draggable?: boolean;
  onDrop?: (draggedNode: TreeNode, targetNode: TreeNode, position: TreeDropPosition) => void;
  searchable?: boolean;
  filterText?: string;
  onFilterTextChange?: (text: string) => void;
  searchPlaceholder?: string;
  renderLabel?: (node: TreeNode) => ReactNode;
  ariaLabel?: string;
}

function collectDescendantIds(node: TreeNode): string[] {
  const out: string[] = [];
  const walk = (list?: TreeNode[]) => {
    if (!list) return;
    for (const child of list) {
      if (!child.disabled) out.push(child.id);
      walk(child.children);
    }
  };
  walk(node.children);
  return out;
}

function buildParentMap(nodes: TreeNode[]): Map<string, TreeNode | null> {
  const map = new Map<string, TreeNode | null>();
  const walk = (list: TreeNode[], parent: TreeNode | null) => {
    for (const node of list) {
      map.set(node.id, parent);
      if (node.children) walk(node.children, node);
    }
  };
  walk(nodes, null);
  return map;
}

function buildNodeMap(nodes: TreeNode[]): Map<string, TreeNode> {
  const map = new Map<string, TreeNode>();
  const walk = (list: TreeNode[]) => {
    for (const node of list) {
      map.set(node.id, node);
      if (node.children) walk(node.children);
    }
  };
  walk(nodes);
  return map;
}

function filterTreeNodes(
  nodes: TreeNode[],
  query: string,
): { filtered: TreeNode[]; autoExpandIds: string[] } {
  const q = query.trim().toLowerCase();
  if (!q) return { filtered: nodes, autoExpandIds: [] };
  const autoExpandIds: string[] = [];

  const filterList = (list: TreeNode[]): TreeNode[] => {
    const out: TreeNode[] = [];
    for (const node of list) {
      const selfMatches = node.label.toLowerCase().includes(q);
      const matchedChildren = node.children ? filterList(node.children) : [];
      if (selfMatches || matchedChildren.length > 0) {
        if (matchedChildren.length > 0) {
          autoExpandIds.push(node.id);
        }
        out.push({
          ...node,
          children: matchedChildren.length > 0 ? matchedChildren : node.children,
        });
      }
    }
    return out;
  };

  return { filtered: filterList(nodes), autoExpandIds };
}

function getIndeterminateIds(nodes: TreeNode[], checked: Set<string>): Set<string> {
  const indeterminate = new Set<string>();
  const walk = (node: TreeNode): { total: number; checkedCount: number } => {
    if (!node.children || node.children.length === 0) {
      return { total: 1, checkedCount: checked.has(node.id) ? 1 : 0 };
    }
    let total = 0;
    let checkedCount = 0;
    for (const child of node.children) {
      const sub = walk(child);
      total += sub.total;
      checkedCount += sub.checkedCount;
    }
    if (checkedCount > 0 && checkedCount < total) {
      indeterminate.add(node.id);
    }
    return { total, checkedCount };
  };
  for (const n of nodes) walk(n);
  return indeterminate;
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
  indeterminate,
  draggable,
  dragOverInfo,
  onToggle,
  onToggleCheck,
  onSelect,
  onNodeContextMenu,
  onDragStartNode,
  onDragOverNode,
  onDropNode,
  onDragEndNode,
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
  indeterminate: Set<string>;
  draggable: boolean;
  dragOverInfo: { id: string; pos: TreeDropPosition } | null;
  onToggle: (node: TreeNode) => void;
  onToggleCheck: (node: TreeNode) => void;
  onSelect?: (node: TreeNode) => void;
  onNodeContextMenu?: (node: TreeNode, event: MouseEvent<HTMLDivElement>) => void;
  onDragStartNode: (node: TreeNode) => void;
  onDragOverNode: (e: DragEvent<HTMLDivElement>, node: TreeNode) => void;
  onDropNode: (e: DragEvent<HTMLDivElement>, node: TreeNode) => void;
  onDragEndNode: () => void;
  onNavigate: (
    e: KeyboardEvent<HTMLButtonElement>,
    node: TreeNode,
    hasChildren: boolean,
    isOpen: boolean,
  ) => void;
  renderLabel?: (node: TreeNode) => ReactNode;
}) {
  const hasChildren = Boolean(node.hasChildren || (node.children && node.children.length > 0));
  const isOpen = expanded.has(node.id);
  const isLoading = loadingIds.has(node.id);
  const isSelected = selectedId === node.id;
  const isChecked = checked.has(node.id);
  const isIndeterminate = !isChecked && indeterminate.has(node.id);
  const dropPos = dragOverInfo?.id === node.id ? dragOverInfo.pos : null;

  return (
    <div
      role="treeitem"
      aria-expanded={hasChildren ? isOpen : undefined}
      aria-selected={isSelected}
      aria-checked={checkable ? (isIndeterminate ? "mixed" : isChecked) : undefined}
      aria-disabled={node.disabled || undefined}
    >
      <div
        draggable={draggable && !node.disabled}
        onDragStart={
          draggable && !node.disabled
            ? (e) => {
                e.stopPropagation();
                onDragStartNode(node);
              }
            : undefined
        }
        onDragOver={draggable ? (e) => onDragOverNode(e, node) : undefined}
        onDrop={draggable ? (e) => onDropNode(e, node) : undefined}
        onDragEnd={draggable ? onDragEndNode : undefined}
        onContextMenu={onNodeContextMenu ? (e) => onNodeContextMenu(node, e) : undefined}
        className={`dx-tree__row ${isSelected ? "dx-tree__row--selected" : ""} ${
          node.disabled ? "dx-tree__row--disabled" : ""
        } ${dropPos ? `dx-tree__row--drop-${dropPos}` : ""}`.trim()}
        style={{ paddingInlineStart: 6 + depth * 18 }}
      >
        {hasChildren ? (
          <button
            type="button"
            disabled={node.disabled || isLoading}
            aria-label={isOpen ? "Collapse" : "Expand"}
            onClick={() => onToggle(node)}
            className="dx-tree__toggle"
          >
            {isLoading ? (
              <span className="dx-tree__spinner" aria-hidden="true" />
            ) : isOpen ? (
              <Icon name="keyboard_arrow_down" size={13} />
            ) : (
              <Icon name="chevron_right" size={13} />
            )}
          </button>
        ) : (
          <span className="dx-tree__spacer" />
        )}
        {checkable ? (
          <button
            type="button"
            disabled={node.disabled}
            aria-label={`Select ${node.label}`}
            aria-pressed={isIndeterminate ? "mixed" : isChecked}
            onClick={() => onToggleCheck(node)}
            className={`dx-tree__checkbox ${
              isChecked || isIndeterminate ? "dx-tree__checkbox--checked" : ""
            }`.trim()}
          >
            <span className="dx-tree__checkbox-box" aria-hidden="true">
              {isChecked ? (
                <Icon name="check" size={10} />
              ) : isIndeterminate ? (
                <Icon name="remove" size={10} />
              ) : null}
            </span>
          </button>
        ) : null}
        <button
          type="button"
          disabled={node.disabled}
          data-node-id={node.id}
          tabIndex={!node.disabled && node.id === tabStopId ? 0 : -1}
          onClick={() => onSelect?.(node)}
          onKeyDown={(e) => onNavigate(e, node, hasChildren, isOpen)}
          className="dx-tree__label"
        >
          {renderIcon(node.icon, { size: 15 })}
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
              indeterminate={indeterminate}
              draggable={draggable}
              dragOverInfo={dragOverInfo}
              onToggle={onToggle}
              onToggleCheck={onToggleCheck}
              onSelect={onSelect}
              onNodeContextMenu={onNodeContextMenu}
              onDragStartNode={onDragStartNode}
              onDragOverNode={onDragOverNode}
              onDropNode={onDropNode}
              onDragEndNode={onDragEndNode}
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
  onCollapse,
  singleExpand = false,
  checkable = false,
  checkedIds,
  defaultCheckedIds = [],
  onCheckedIdsChange,
  allowCheckChildren = false,
  allowCheckParents = false,
  onSelect,
  onNodeContextMenu,
  draggable = false,
  onDrop,
  searchable = false,
  filterText,
  onFilterTextChange,
  searchPlaceholder = "Filter tree…",
  renderLabel,
  ariaLabel,
  className = "",
  style,
  ...rest
}: TreeProps) {
  const [internalExpanded, setInternalExpanded] = useState<string[]>(defaultExpandedIds);
  const [internalChecked, setInternalChecked] = useState<string[]>(defaultCheckedIds);
  const [internalFilter, setInternalFilter] = useState("");
  const [loadingIds, setLoadingIds] = useState<Set<string>>(() => new Set());
  const [draggedNode, setDraggedNode] = useState<TreeNode | null>(null);
  const [dragOverInfo, setDragOverInfo] = useState<{ id: string; pos: TreeDropPosition } | null>(
    null,
  );
  const treeRef = useRef<HTMLDivElement>(null);

  const activeFilter = filterText ?? internalFilter;
  const { filtered: displayNodes, autoExpandIds } = useMemo(
    () => filterTreeNodes(nodes, activeFilter),
    [nodes, activeFilter],
  );

  const activeExpandedIds = expandedIds ?? internalExpanded;
  const expanded = useMemo(() => {
    const set = new Set(activeExpandedIds);
    for (const id of autoExpandIds) set.add(id);
    return set;
  }, [activeExpandedIds, autoExpandIds]);

  const expandedRef = useRef(activeExpandedIds);
  expandedRef.current = activeExpandedIds;
  const activeCheckedIds = checkedIds ?? internalChecked;
  const checked = useMemo(() => new Set(activeCheckedIds), [activeCheckedIds]);
  const indeterminate = useMemo(
    () => (checkable && (allowCheckParents || allowCheckChildren) ? getIndeterminateIds(nodes, checked) : new Set<string>()),
    [checkable, allowCheckParents, allowCheckChildren, nodes, checked],
  );
  const parentMap = useMemo(() => buildParentMap(nodes), [nodes]);
  const nodeMap = useMemo(() => buildNodeMap(nodes), [nodes]);
  const tabStopId = resolveTabStopId(displayNodes, expanded, selectedId);

  const setExpandedIds = (next: string[]) => {
    if (expandedIds === undefined) setInternalExpanded(next);
    onExpandedIdsChange?.(next);
  };

  const toggle = async (node: TreeNode) => {
    const isCurrentlyOpen = expanded.has(node.id);
    if (isCurrentlyOpen) {
      setExpandedIds(expandedRef.current.filter((id) => id !== node.id));
      onCollapse?.(node);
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

    let nextExpanded = [...expandedRef.current];
    if (singleExpand) {
      const parent = parentMap.get(node.id) ?? null;
      const siblings = parent ? parent.children ?? [] : nodes;
      const siblingIds = new Set(siblings.map((s) => s.id));
      nextExpanded = nextExpanded.filter((id) => !siblingIds.has(id));
    }
    if (!nextExpanded.includes(node.id)) {
      nextExpanded.push(node.id);
    }
    setExpandedIds(nextExpanded);
  };

  const toggleCheck = (node: TreeNode) => {
    if (node.disabled) return;
    const nextSet = new Set(activeCheckedIds);
    const willCheck = !nextSet.has(node.id);

    if (willCheck) nextSet.add(node.id);
    else nextSet.delete(node.id);

    if (allowCheckChildren) {
      const origNode = nodeMap.get(node.id) ?? node;
      for (const descId of collectDescendantIds(origNode)) {
        if (willCheck) nextSet.add(descId);
        else nextSet.delete(descId);
      }
    }

    if (allowCheckParents) {
      let currentParent = parentMap.get(node.id) ?? null;
      while (currentParent) {
        const enabledChildren = (currentParent.children ?? []).filter((c) => !c.disabled);
        const allChecked =
          enabledChildren.length > 0 && enabledChildren.every((c) => nextSet.has(c.id));
        if (allChecked) nextSet.add(currentParent.id);
        else nextSet.delete(currentParent.id);
        currentParent = parentMap.get(currentParent.id) ?? null;
      }
    }

    const next = Array.from(nextSet);
    if (checkedIds === undefined) setInternalChecked(next);
    onCheckedIdsChange?.(next);
  };

  const handleDragOverNode = (e: DragEvent<HTMLDivElement>, targetNode: TreeNode) => {
    if (!draggedNode || draggedNode.id === targetNode.id) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = rect.height > 0 ? (e.clientY - rect.top) / rect.height : 0.5;
    const pos: TreeDropPosition = ratio < 0.25 ? "before" : ratio > 0.75 ? "after" : "inside";
    setDragOverInfo({ id: targetNode.id, pos });
  };

  const handleDropNode = (e: DragEvent<HTMLDivElement>, targetNode: TreeNode) => {
    e.preventDefault();
    if (draggedNode && draggedNode.id !== targetNode.id) {
      onDrop?.(draggedNode, targetNode, dragOverInfo?.pos ?? "inside");
    }
    setDraggedNode(null);
    setDragOverInfo(null);
  };

  const handleNavigate = (
    e: KeyboardEvent<HTMLButtonElement>,
    node: TreeNode,
    hasChildren: boolean,
    isOpen: boolean,
  ) => {
    const labels = Array.from(
      treeRef.current?.querySelectorAll<HTMLButtonElement>(".dx-tree__label:not(:disabled)") ?? [],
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
    } else if (e.key === "ArrowLeft" && !node.disabled) {
      e.preventDefault();
      if (hasChildren && isOpen) {
        void toggle(node);
      } else {
        const parent = parentMap.get(node.id);
        if (parent) {
          const parentBtn = treeRef.current?.querySelector<HTMLButtonElement>(
            `.dx-tree__label[data-node-id="${CSS.escape(parent.id)}"]`,
          );
          parentBtn?.focus();
        }
      }
    } else if (e.key === " " && checkable && !node.disabled) {
      e.preventDefault();
      toggleCheck(node);
    }
  };

  return (
    <div
      ref={treeRef}
      role="tree"
      aria-label={rest["aria-label"] ?? ariaLabel}
      className={`dx-tree ${className}`.trim()}
      style={style}
      {...rest}
    >
      {searchable ? (
        <div className="dx-tree__search">
          <div className="dx-search-field">
            <Icon name="search" size={15} />
            <input
              type="search"
              value={activeFilter}
              onChange={(e) => {
                if (filterText === undefined) setInternalFilter(e.target.value);
                onFilterTextChange?.(e.target.value);
              }}
              placeholder={searchPlaceholder}
              aria-label={searchPlaceholder}
              className="dx-search-field__input"
            />
          </div>
        </div>
      ) : null}
      {displayNodes.map((node) => (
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
          indeterminate={indeterminate}
          draggable={draggable}
          dragOverInfo={dragOverInfo}
          onToggle={(n) => void toggle(n)}
          onToggleCheck={toggleCheck}
          onSelect={onSelect}
          onNodeContextMenu={onNodeContextMenu}
          onDragStartNode={setDraggedNode}
          onDragOverNode={handleDragOverNode}
          onDropNode={handleDropNode}
          onDragEndNode={() => {
            setDraggedNode(null);
            setDragOverInfo(null);
          }}
          onNavigate={handleNavigate}
          renderLabel={renderLabel}
        />
      ))}
    </div>
  );
}
