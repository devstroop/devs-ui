import type { HTMLAttributes } from "react";
import { Chip } from "./Chip.js";

export interface ChipListItem<T = string> {
  value: T;
  label: string;
  disabled?: boolean;
}

export interface ChipListProps<T = string> extends HTMLAttributes<HTMLDivElement> {
  items: ChipListItem<T>[];
  selectedValues?: T[];
  multiple?: boolean;
  removable?: boolean;
  onSelectChange?: (values: T[]) => void;
  onRemove?: (value: T) => void;
}

export function ChipList<T = string>({
  items,
  selectedValues = [],
  multiple = true,
  removable = false,
  onSelectChange,
  onRemove,
  className = "",
  style,
  ...rest
}: ChipListProps<T>) {
  const handleToggle = (val: T) => {
    if (!onSelectChange) return;
    const exists = selectedValues.includes(val);
    if (multiple) {
      onSelectChange(
        exists ? selectedValues.filter((v) => v !== val) : [...selectedValues, val],
      );
    } else {
      onSelectChange(exists ? [] : [val]);
    }
  };

  return (
    <div className={`ui-chip-list ${className}`.trim()} style={style} {...rest}>
      {items.map((item, idx) => (
        <Chip
          key={`${String(item.value)}-${idx}`}
          label={item.label}
          selected={selectedValues.includes(item.value)}
          disabled={item.disabled}
          removable={removable}
          onClick={onSelectChange ? () => handleToggle(item.value) : undefined}
          onRemove={() => onRemove?.(item.value)}
        />
      ))}
    </div>
  );
}
