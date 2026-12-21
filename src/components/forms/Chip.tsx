import type { HTMLAttributes, MouseEvent as ReactMouseEvent, ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface ChipProps extends HTMLAttributes<HTMLSpanElement> {
  label: ReactNode;
  icon?: ReactNode;
  selected?: boolean;
  disabled?: boolean;
  removable?: boolean;
  onRemove?: () => void;
}

export function Chip({
  label,
  icon,
  selected = false,
  disabled = false,
  removable = false,
  onRemove,
  onClick,
  onKeyDown,
  className = "",
  style,
  ...rest
}: ChipProps) {
  const interactive = Boolean(onClick) && !disabled;

  return (
    <span
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-disabled={disabled || undefined}
      onClick={disabled ? undefined : onClick}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (interactive && (e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) {
          e.preventDefault();
          onClick?.(e as unknown as ReactMouseEvent<HTMLSpanElement>);
        }
      }}
      className={`ui-chip ${selected ? "ui-chip--selected" : ""} ${
        interactive ? "ui-chip--clickable" : ""
      } ${disabled ? "ui-chip--disabled" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {icon}
      <span>{label}</span>
      {removable ? (
        <button
          type="button"
          disabled={disabled}
          aria-label="Remove"
          onClick={(e) => {
            e.stopPropagation();
            onRemove?.();
          }}
          className="ui-chip__remove"
        >
          <Icon name="close" size={12} />
        </button>
      ) : null}
    </span>
  );
}
