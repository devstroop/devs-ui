import { useState, type HTMLAttributes, type ReactNode } from "react";
import {
  Button,
  type ButtonSeverity,
  type ButtonSize,
  type ButtonVariant,
} from "../forms/Button.js";
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { ListBox, type ListBoxOption } from "./ListBox.js";

export type PickListOrientation = "horizontal" | "vertical";

export interface PickListMoveEvent<T = string> {
  direction: "toTarget" | "toSource" | "reorder";
  items: ListBoxOption<T>[];
}

export interface PickListProps<T = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  source: ListBoxOption<T>[];
  target: ListBoxOption<T>[];
  sourceHeader?: string;
  targetHeader?: string;
  showHeader?: boolean;
  searchable?: boolean;
  multiple?: boolean;
  allowSelectAll?: boolean;
  allowMoveAll?: boolean;
  allowMoveAllSourceToTarget?: boolean;
  allowMoveAllTargetToSource?: boolean;
  moveFilteredItemsOnlyOnMoveAll?: boolean;
  orientation?: PickListOrientation;
  disabled?: boolean;
  allowReorder?: boolean;
  sourceTemplate?: (option: ListBoxOption<T>, selected: boolean) => ReactNode;
  targetTemplate?: (option: ListBoxOption<T>, selected: boolean) => ReactNode;
  emptyTemplate?: ReactNode;
  sourceEmptyTemplate?: ReactNode;
  targetEmptyTemplate?: ReactNode;
  buttonVariant?: ButtonVariant;
  buttonSeverity?: ButtonSeverity;
  buttonSize?: ButtonSize;
  moveToTargetIcon?: string | ReactNode;
  moveAllToTargetIcon?: string | ReactNode;
  moveToSourceIcon?: string | ReactNode;
  moveAllToSourceIcon?: string | ReactNode;
  moveToTargetTitle?: string;
  moveAllToTargetTitle?: string;
  moveToSourceTitle?: string;
  moveAllToSourceTitle?: string;
  onMove?: (event: PickListMoveEvent<T>) => void;
  onChange: (nextSource: ListBoxOption<T>[], nextTarget: ListBoxOption<T>[]) => void;
}

export function PickList<T = string>({
  source,
  target,
  sourceHeader = "Available",
  targetHeader = "Selected",
  showHeader = true,
  searchable = false,
  multiple = true,
  allowSelectAll = false,
  allowMoveAll = true,
  allowMoveAllSourceToTarget,
  allowMoveAllTargetToSource,
  moveFilteredItemsOnlyOnMoveAll = false,
  orientation = "horizontal",
  disabled = false,
  allowReorder = false,
  sourceTemplate,
  targetTemplate,
  emptyTemplate,
  sourceEmptyTemplate,
  targetEmptyTemplate,
  buttonVariant,
  buttonSeverity,
  buttonSize = "sm",
  moveToTargetIcon,
  moveAllToTargetIcon,
  moveToSourceIcon,
  moveAllToSourceIcon,
  moveToTargetTitle,
  moveAllToTargetTitle,
  moveToSourceTitle,
  moveAllToSourceTitle,
  onMove,
  onChange,
  className = "",
  style,
  ...rest
}: PickListProps<T>) {
  const [sourceSel, setSourceSel] = useState<T[]>([]);
  const [targetSel, setTargetSel] = useState<T[]>([]);
  const [sourceQuery, setSourceQuery] = useState("");
  const [targetQuery, setTargetQuery] = useState("");

  const canMoveAllToTarget = allowMoveAllSourceToTarget ?? allowMoveAll;
  const canMoveAllToSource = allowMoveAllTargetToSource ?? allowMoveAll;

  const matchesFilter = (opt: ListBoxOption<T>, q: string) => {
    const trimmed = q.trim().toLowerCase();
    return !trimmed || opt.label.toLowerCase().includes(trimmed);
  };

  const moveToTarget = () => {
    if (disabled) return;
    const moving = source.filter((o) => sourceSel.includes(o.value));
    if (moving.length === 0) return;
    onChange(
      source.filter((o) => !sourceSel.includes(o.value)),
      [...target, ...moving],
    );
    onMove?.({ direction: "toTarget", items: moving });
    setSourceSel([]);
  };

  const moveAllToTarget = () => {
    if (disabled) return;
    const movable = source.filter(
      (o) => !o.disabled && (!moveFilteredItemsOnlyOnMoveAll || matchesFilter(o, sourceQuery)),
    );
    if (movable.length === 0) return;
    const movingSet = new Set(movable.map((o) => o.value));
    onChange(
      source.filter((o) => !movingSet.has(o.value)),
      [...target, ...movable],
    );
    onMove?.({ direction: "toTarget", items: movable });
    setSourceSel([]);
  };

  const moveToSource = () => {
    if (disabled) return;
    const moving = target.filter((o) => targetSel.includes(o.value));
    if (moving.length === 0) return;
    onChange(
      [...source, ...moving],
      target.filter((o) => !targetSel.includes(o.value)),
    );
    onMove?.({ direction: "toSource", items: moving });
    setTargetSel([]);
  };

  const moveAllToSource = () => {
    if (disabled) return;
    const movable = target.filter(
      (o) => !o.disabled && (!moveFilteredItemsOnlyOnMoveAll || matchesFilter(o, targetQuery)),
    );
    if (movable.length === 0) return;
    const movingSet = new Set(movable.map((o) => o.value));
    onChange(
      [...source, ...movable],
      target.filter((o) => !movingSet.has(o.value)),
    );
    onMove?.({ direction: "toSource", items: movable });
    setTargetSel([]);
  };

  const reorderTarget = (direction: -1 | 1) => {
    if (disabled || targetSel.length === 0) return;
    const next = [...target];
    if (direction === -1) {
      for (let i = 1; i < next.length; i += 1) {
        if (targetSel.includes(next[i].value) && !targetSel.includes(next[i - 1].value)) {
          [next[i - 1], next[i]] = [next[i], next[i - 1]];
        }
      }
    } else {
      for (let i = next.length - 2; i >= 0; i -= 1) {
        if (targetSel.includes(next[i].value) && !targetSel.includes(next[i + 1].value)) {
          [next[i + 1], next[i]] = [next[i], next[i + 1]];
        }
      }
    }
    const movedItems = next.filter((o) => targetSel.includes(o.value));
    onChange(source, next);
    onMove?.({ direction: "reorder", items: movedItems });
  };

  const hasMovableSource =
    !disabled &&
    source.some(
      (o) => !o.disabled && (!moveFilteredItemsOnlyOnMoveAll || matchesFilter(o, sourceQuery)),
    );
  const hasMovableTarget =
    !disabled &&
    target.some(
      (o) => !o.disabled && (!moveFilteredItemsOnlyOnMoveAll || matchesFilter(o, targetQuery)),
    );

  const isVertical = orientation === "vertical";
  const effMoveToTargetTitle =
    moveToTargetTitle ?? (isVertical ? "Move selected down" : "Move selected right");
  const effMoveAllToTargetTitle =
    moveAllToTargetTitle ?? (isVertical ? "Move all down" : "Move all right");
  const effMoveToSourceTitle =
    moveToSourceTitle ?? (isVertical ? "Move selected up" : "Move selected left");
  const effMoveAllToSourceTitle =
    moveAllToSourceTitle ?? (isVertical ? "Move all up" : "Move all left");

  return (
    <div
      className={`dx-picklist ${disabled ? "dx-picklist--disabled" : ""} ${
        allowReorder ? "dx-picklist--reorderable" : ""
      } ${isVertical ? "dx-picklist--vertical" : ""} ${className}`.trim()}
      style={style}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      <div className="dx-picklist__column">
        {showHeader ? (
          <div className="dx-picklist__header">
            {sourceHeader} ({source.length})
          </div>
        ) : null}
        <ListBox
          options={source}
          value={multiple ? sourceSel : (sourceSel[0] ?? null)}
          multiple={multiple}
          selectAll={multiple && allowSelectAll}
          searchable={searchable}
          searchText={sourceQuery}
          onSearchTextChange={setSourceQuery}
          disabled={disabled}
          renderOption={sourceTemplate}
          emptyTemplate={sourceEmptyTemplate ?? emptyTemplate}
          onChange={(v) => setSourceSel(Array.isArray(v) ? v : v === null ? [] : [v])}
        />
      </div>

      <div className="dx-picklist__controls">
        <Button
          size={buttonSize}
          variant={buttonVariant}
          severity={buttonSeverity}
          disabled={disabled || sourceSel.length === 0}
          onClick={moveToTarget}
          aria-label={effMoveToTargetTitle}
          title={effMoveToTargetTitle}
        >
          {moveToTargetIcon !== undefined ? (
            renderIcon(moveToTargetIcon, { size: 14 })
          ) : (
            <Icon name={isVertical ? "keyboard_arrow_down" : "chevron_right"} size={14} />
          )}
        </Button>
        {canMoveAllToTarget ? (
          <Button
            size={buttonSize}
            variant={buttonVariant}
            severity={buttonSeverity}
            disabled={!hasMovableSource}
            onClick={moveAllToTarget}
            aria-label={effMoveAllToTargetTitle}
            title={effMoveAllToTargetTitle}
          >
            {moveAllToTargetIcon !== undefined ? (
              renderIcon(moveAllToTargetIcon, { size: 14 })
            ) : isVertical ? (
              <Icon name="keyboard_double_arrow_down" size={14} />
            ) : (
              "»"
            )}
          </Button>
        ) : null}
        <Button
          size={buttonSize}
          variant={buttonVariant}
          severity={buttonSeverity}
          disabled={disabled || targetSel.length === 0}
          onClick={moveToSource}
          aria-label={effMoveToSourceTitle}
          title={effMoveToSourceTitle}
        >
          {moveToSourceIcon !== undefined ? (
            renderIcon(moveToSourceIcon, { size: 14 })
          ) : (
            <Icon name={isVertical ? "keyboard_arrow_up" : "chevron_left"} size={14} />
          )}
        </Button>
        {canMoveAllToSource ? (
          <Button
            size={buttonSize}
            variant={buttonVariant}
            severity={buttonSeverity}
            disabled={!hasMovableTarget}
            onClick={moveAllToSource}
            aria-label={effMoveAllToSourceTitle}
            title={effMoveAllToSourceTitle}
          >
            {moveAllToSourceIcon !== undefined ? (
              renderIcon(moveAllToSourceIcon, { size: 14 })
            ) : isVertical ? (
              <Icon name="keyboard_double_arrow_up" size={14} />
            ) : (
              "«"
            )}
          </Button>
        ) : null}
      </div>

      <div className="dx-picklist__column">
        {showHeader ? (
          <div className="dx-picklist__header">
            {targetHeader} ({target.length})
          </div>
        ) : null}
        <ListBox
          options={target}
          value={multiple ? targetSel : (targetSel[0] ?? null)}
          multiple={multiple}
          selectAll={multiple && allowSelectAll}
          searchable={searchable}
          searchText={targetQuery}
          onSearchTextChange={setTargetQuery}
          disabled={disabled}
          renderOption={targetTemplate}
          emptyTemplate={targetEmptyTemplate ?? emptyTemplate}
          onChange={(v) => setTargetSel(Array.isArray(v) ? v : v === null ? [] : [v])}
        />
      </div>

      {allowReorder ? (
        <div className="dx-picklist__controls">
          <Button
            size={buttonSize}
            variant={buttonVariant}
            severity={buttonSeverity}
            disabled={disabled || targetSel.length === 0}
            onClick={() => reorderTarget(-1)}
            aria-label="Move selected up"
            title="Move selected up"
          >
            <Icon name="keyboard_arrow_up" size={14} />
          </Button>
          <Button
            size={buttonSize}
            variant={buttonVariant}
            severity={buttonSeverity}
            disabled={disabled || targetSel.length === 0}
            onClick={() => reorderTarget(1)}
            aria-label="Move selected down"
            title="Move selected down"
          >
            <Icon name="keyboard_arrow_down" size={14} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
