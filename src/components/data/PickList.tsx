import { useState, type HTMLAttributes } from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";
import { ListBox, type ListBoxOption } from "./ListBox.js";

export interface PickListProps<T = string> extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  source: ListBoxOption<T>[];
  target: ListBoxOption<T>[];
  sourceHeader?: string;
  targetHeader?: string;
  searchable?: boolean;
  disabled?: boolean;
  allowReorder?: boolean;
  onChange: (nextSource: ListBoxOption<T>[], nextTarget: ListBoxOption<T>[]) => void;
}

export function PickList<T = string>({
  source,
  target,
  sourceHeader = "Available",
  targetHeader = "Selected",
  searchable = false,
  disabled = false,
  allowReorder = false,
  onChange,
  className = "",
  style,
  ...rest
}: PickListProps<T>) {
  const [sourceSel, setSourceSel] = useState<T[]>([]);
  const [targetSel, setTargetSel] = useState<T[]>([]);

  const moveToTarget = () => {
    if (disabled) return;
    const moving = source.filter((o) => sourceSel.includes(o.value));
    if (moving.length === 0) return;
    onChange(
      source.filter((o) => !sourceSel.includes(o.value)),
      [...target, ...moving],
    );
    setSourceSel([]);
  };

  const moveAllToTarget = () => {
    if (disabled) return;
    const movable = source.filter((o) => !o.disabled);
    if (movable.length === 0) return;
    onChange(
      source.filter((o) => o.disabled),
      [...target, ...movable],
    );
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
    setTargetSel([]);
  };

  const moveAllToSource = () => {
    if (disabled) return;
    const movable = target.filter((o) => !o.disabled);
    if (movable.length === 0) return;
    onChange(
      [...source, ...movable],
      target.filter((o) => o.disabled),
    );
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
    onChange(source, next);
  };

  const hasMovableSource = !disabled && source.some((o) => !o.disabled);
  const hasMovableTarget = !disabled && target.some((o) => !o.disabled);

  return (
    <div
      className={`ui-picklist ${disabled ? "ui-picklist--disabled" : ""} ${
        allowReorder ? "ui-picklist--reorderable" : ""
      } ${className}`.trim()}
      style={style}
      aria-disabled={disabled || undefined}
      {...rest}
    >
      <div className="ui-picklist__column">
        <div className="ui-picklist__header">
          {sourceHeader} ({source.length})
        </div>
        <ListBox
          options={source}
          value={sourceSel}
          multiple
          searchable={searchable}
          disabled={disabled}
          onChange={(v) => setSourceSel(Array.isArray(v) ? v : [])}
        />
      </div>

      <div className="ui-picklist__controls">
        <Button
          size="sm"
          disabled={disabled || sourceSel.length === 0}
          onClick={moveToTarget}
          aria-label="Move selected right"
        >
          <Icon name="chevron_right" size={14} />
        </Button>
        <Button
          size="sm"
          disabled={!hasMovableSource}
          onClick={moveAllToTarget}
          aria-label="Move all right"
        >
          »
        </Button>
        <Button
          size="sm"
          disabled={disabled || targetSel.length === 0}
          onClick={moveToSource}
          aria-label="Move selected left"
        >
          <Icon name="chevron_left" size={14} />
        </Button>
        <Button
          size="sm"
          disabled={!hasMovableTarget}
          onClick={moveAllToSource}
          aria-label="Move all left"
        >
          «
        </Button>
      </div>

      <div className="ui-picklist__column">
        <div className="ui-picklist__header">
          {targetHeader} ({target.length})
        </div>
        <ListBox
          options={target}
          value={targetSel}
          multiple
          searchable={searchable}
          disabled={disabled}
          onChange={(v) => setTargetSel(Array.isArray(v) ? v : [])}
        />
      </div>

      {allowReorder ? (
        <div className="ui-picklist__controls">
          <Button
            size="sm"
            disabled={disabled || targetSel.length === 0}
            onClick={() => reorderTarget(-1)}
            aria-label="Move selected up"
          >
            <Icon name="keyboard_arrow_up" size={14} />
          </Button>
          <Button
            size="sm"
            disabled={disabled || targetSel.length === 0}
            onClick={() => reorderTarget(1)}
            aria-label="Move selected down"
          >
            <Icon name="keyboard_arrow_down" size={14} />
          </Button>
        </div>
      ) : null}
    </div>
  );
}
