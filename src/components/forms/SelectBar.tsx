import {
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Icon } from "../fundamentals/Icon.js";

export type SelectBarSize = "xs" | "sm" | "md" | "lg";
export type SelectBarOrientation = "horizontal" | "vertical";

export interface SelectBarOption<T = string> {
  value: T;
  label?: ReactNode;
  ariaLabel?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  imageUrl?: string;
  imageAlt?: string;
  disabled?: boolean;
  visible?: boolean;
}

type SelectBarBaseProps<T = string> = Omit<HTMLAttributes<HTMLDivElement>, "onChange"> & {
  options: SelectBarOption<T>[];
  size?: SelectBarSize;
  orientation?: SelectBarOrientation;
  disabled?: boolean;
  readOnly?: boolean;
  renderOption?: (option: SelectBarOption<T>, active: boolean) => ReactNode;
  visible?: boolean;
  ref?: Ref<HTMLDivElement>;
};

export type SelectBarProps<T = string> =
  | (SelectBarBaseProps<T> & {
      multiple?: false;
      value: T;
      onChange: (value: NoInfer<T>) => void;
    })
  | (SelectBarBaseProps<T> & {
      multiple: true;
      value: T[];
      onChange: (value: NoInfer<T>[]) => void;
    });

const ICON_SIZES: Record<SelectBarSize, number> = {
  xs: 13,
  sm: 15,
  md: 16,
  lg: 18,
};

export function SelectBar<T = string>({
  options,
  value,
  multiple = false,
  size = "md",
  orientation = "horizontal",
  disabled = false,
  readOnly = false,
  renderOption,
  onChange,
  visible = true,
  ref,
  className = "",
  style,
  ...rest
}: SelectBarProps<T>) {
  const visibleOptions = options.filter((opt) => opt.visible !== false);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState(-1);

  if (!visible) return null;

  const isSelected = (v: T) =>
    multiple && Array.isArray(value) ? value.includes(v) : value === v;

  const isOptionDisabled = (opt: SelectBarOption<T>) => disabled || Boolean(opt.disabled);

  const enabledIndices = visibleOptions
    .map((opt, i) => (isOptionDisabled(opt) ? -1 : i))
    .filter((i) => i >= 0);

  const firstSelectedIndex = visibleOptions.findIndex(
    (opt, i) => !isOptionDisabled(opt) && isSelected(opt.value) && enabledIndices.includes(i),
  );

  const activeFocusIndex =
    focusedIndex >= 0 && enabledIndices.includes(focusedIndex)
      ? focusedIndex
      : firstSelectedIndex >= 0
        ? firstSelectedIndex
        : (enabledIndices[0] ?? -1);

  const toggle = (v: T) => {
    if (disabled || readOnly) return;
    if (multiple) {
      const arr = Array.isArray(value) ? value : [];
      (onChange as (next: T[]) => void)(
        arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v],
      );
    } else if (!isSelected(v)) {
      (onChange as (next: T) => void)(v);
    }
  };

  const moveFocus = (nextIdx: number) => {
    setFocusedIndex(nextIdx);
    buttonRefs.current[nextIdx]?.focus();
    if (!multiple && !readOnly && !disabled) {
      const target = visibleOptions[nextIdx];
      if (target && !isOptionDisabled(target) && !isSelected(target.value)) {
        (onChange as (next: T) => void)(target.value);
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (enabledIndices.length === 0) return;
    const pos = enabledIndices.indexOf(idx);
    if (pos < 0) return;
    const isRtl =
      orientation === "horizontal" &&
      typeof window !== "undefined" &&
      window.getComputedStyle(e.currentTarget).direction === "rtl";

    const nextKey = isRtl ? "ArrowLeft" : "ArrowRight";
    const prevKey = isRtl ? "ArrowRight" : "ArrowLeft";

    if (e.key === nextKey || e.key === "ArrowDown") {
      e.preventDefault();
      moveFocus(enabledIndices[(pos + 1) % enabledIndices.length]);
    } else if (e.key === prevKey || e.key === "ArrowUp") {
      e.preventDefault();
      moveFocus(enabledIndices[(pos - 1 + enabledIndices.length) % enabledIndices.length]);
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(enabledIndices[0]);
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(enabledIndices[enabledIndices.length - 1]);
    }
  };

  const classes = [
    "dx-selectbar",
    orientation === "vertical" ? "dx-selectbar--vertical" : "",
    size !== "md" ? `dx-selectbar--${size}` : "",
    disabled ? "dx-selectbar--disabled" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={ref}
      role={multiple ? "toolbar" : "radiogroup"}
      aria-orientation={orientation}
      aria-readonly={readOnly || undefined}
      aria-disabled={disabled || undefined}
      className={classes}
      style={style}
      {...rest}
    >
      {visibleOptions.map((opt, idx) => {
        const active = isSelected(opt.value);
        const itemDisabled = isOptionDisabled(opt);
        const hasLabel = opt.label !== undefined && opt.label !== null && opt.label !== "";
        const iconOnly = !renderOption && !hasLabel && Boolean(opt.icon || opt.imageUrl);
        const accessibleLabel =
          opt.ariaLabel ??
          (typeof opt.label === "string" && opt.label
            ? opt.label
            : iconOnly
              ? opt.imageAlt ||
                (typeof opt.value === "string" && opt.value
                  ? opt.value
                  : typeof opt.icon === "string"
                    ? opt.icon.replace(/_/g, " ")
                    : String(opt.value))
              : undefined);

        return (
          <button
            key={`${String(opt.value)}-${idx}`}
            ref={(el) => {
              buttonRefs.current[idx] = el;
            }}
            type="button"
            role={multiple ? undefined : "radio"}
            aria-label={accessibleLabel}
            aria-pressed={multiple ? active : undefined}
            aria-checked={multiple ? undefined : active}
            disabled={itemDisabled}
            tabIndex={itemDisabled ? -1 : idx === activeFocusIndex ? 0 : -1}
            onFocus={() => setFocusedIndex(idx)}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            onClick={() => toggle(opt.value)}
            className={`dx-selectbar__option ${active ? "dx-selectbar__option--active" : ""} ${iconOnly ? "dx-selectbar__option--icon-only" : ""}`.trim()}
          >
            {renderOption ? (
              renderOption(opt, active)
            ) : (
              <>
                {opt.imageUrl ? (
                  <img
                    src={opt.imageUrl}
                    alt={opt.imageAlt ?? ""}
                    className="dx-selectbar__image"
                  />
                ) : null}
                {opt.icon !== undefined && opt.icon !== null ? (
                  typeof opt.icon === "string" ? (
                    <Icon
                      name={opt.icon}
                      size={ICON_SIZES[size]}
                      className="dx-selectbar__icon"
                      style={opt.iconColor ? { color: opt.iconColor } : undefined}
                    />
                  ) : (
                    <span
                      className="dx-selectbar__icon"
                      style={opt.iconColor ? { color: opt.iconColor } : undefined}
                    >
                      {opt.icon}
                    </span>
                  )
                ) : null}
                {hasLabel ? <span className="dx-selectbar__label">{opt.label}</span> : null}
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}
