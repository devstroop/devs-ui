import {
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import type { UiSeverity, UiShade, UiVariant } from "../../types.js";
import { Chip, type ChipSize } from "./Chip.js";

export interface ChipListItem<T = string> {
  value: T;
  label: ReactNode;
  icon?: string | ReactNode;
  disabled?: boolean;
  visible?: boolean;
  removable?: boolean;
}

export interface ChipListProps<T = string> extends HTMLAttributes<HTMLDivElement> {
  items: ChipListItem<T>[];
  selectedValues?: T[];
  multiple?: boolean;
  removable?: boolean;
  disabled?: boolean;
  variant?: UiVariant;
  severity?: UiSeverity;
  shade?: UiShade;
  size?: ChipSize;
  removeChipTitle?: string;
  renderItem?: (item: ChipListItem<T>, selected: boolean) => ReactNode;
  onSelectChange?: (values: T[]) => void;
  onRemove?: (value: T) => void;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
}

export function ChipList<T = string>({
  items,
  selectedValues = [],
  multiple = true,
  removable = false,
  disabled = false,
  variant = "filled",
  severity = "base",
  shade = "default",
  size = "md",
  removeChipTitle,
  renderItem,
  onSelectChange,
  onRemove,
  visible = true,
  ref,
  className = "",
  style,
  ...rest
}: ChipListProps<T>) {
  const visibleItems = items.filter((item) => item.visible !== false);
  const [focusedIndex, setFocusedIndex] = useState(0);
  const chipRefs = useRef<(HTMLSpanElement | null)[]>([]);

  if (!visible) return null;

  const isItemDisabled = (item: ChipListItem<T>) => disabled || Boolean(item.disabled);
  const enabledIndices = visibleItems
    .map((item, i) => (isItemDisabled(item) ? -1 : i))
    .filter((i) => i >= 0);

  const activeFocusIndex = enabledIndices.includes(focusedIndex)
    ? focusedIndex
    : (enabledIndices[0] ?? -1);

  const handleToggle = (val: T) => {
    if (disabled || !onSelectChange) return;
    const exists = selectedValues.includes(val);
    if (multiple) {
      onSelectChange(
        exists ? selectedValues.filter((v) => v !== val) : [...selectedValues, val],
      );
    } else {
      onSelectChange(exists ? [] : [val]);
    }
  };

  const focusChipAt = (idx: number) => {
    setFocusedIndex(idx);
    chipRefs.current[idx]?.focus();
  };

  const handleChipKeyDown = (e: KeyboardEvent<HTMLSpanElement>, idx: number) => {
    if (enabledIndices.length === 0) return;
    const pos = enabledIndices.indexOf(idx);
    if (pos < 0) return;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = enabledIndices[(pos + 1) % enabledIndices.length];
      focusChipAt(nextIdx);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prevIdx = enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length];
      focusChipAt(prevIdx);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusChipAt(enabledIndices[0]);
    } else if (e.key === "End") {
      e.preventDefault();
      focusChipAt(enabledIndices[enabledIndices.length - 1]);
    }
  };

  const selectable = Boolean(onSelectChange);
  const interactive = selectable && !disabled;

  return (
    <div
      ref={ref}
      role={selectable ? "listbox" : "list"}
      aria-multiselectable={selectable && multiple ? true : undefined}
      aria-disabled={disabled || undefined}
      className={`dx-chip-list ${disabled ? "dx-chip-list--disabled" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {visibleItems.map((item, idx) => {
        const itemDisabled = isItemDisabled(item);
        const selected = selectedValues.includes(item.value);
        const itemRemovable = Boolean(onRemove) && (item.removable ?? removable);
        const canFocus = !itemDisabled && (interactive || itemRemovable);

        return (
          <Chip
            key={`${String(item.value)}-${idx}`}
            ref={(el) => {
              chipRefs.current[idx] = el;
            }}
            role={selectable ? "option" : "listitem"}
            aria-selected={selectable ? selected : undefined}
            tabIndex={canFocus ? (idx === activeFocusIndex ? 0 : -1) : undefined}
            variant={variant}
            severity={severity}
            shade={shade}
            size={size}
            icon={renderItem ? undefined : item.icon}
            label={renderItem ? renderItem(item, selected) : item.label}
            selected={selected}
            disabled={itemDisabled}
            removable={itemRemovable}
            removeChipTitle={removeChipTitle}
            onFocus={() => setFocusedIndex(idx)}
            onKeyDown={(e) => handleChipKeyDown(e, idx)}
            onClick={interactive && !itemDisabled ? () => handleToggle(item.value) : undefined}
            onRemove={itemRemovable && !itemDisabled ? () => onRemove?.(item.value) : undefined}
          />
        );
      })}
    </div>
  );
}
