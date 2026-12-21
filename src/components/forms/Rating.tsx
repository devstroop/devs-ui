import { useRef, useState, type HTMLAttributes, type KeyboardEvent } from "react";
import { Icon } from "../fundamentals/Icon.js";

export interface RatingProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: number;
  stars?: number;
  cancel?: boolean;
  readOnly?: boolean;
  disabled?: boolean;
  onChange?: (value: number) => void;
}

export function Rating({
  value,
  stars = 5,
  cancel = false,
  readOnly = false,
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: RatingProps) {
  const [hover, setHover] = useState<number | null>(null);
  const starRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const active = hover ?? value;

  const selectStar = (nextVal: number) => {
    const clamped = Math.min(stars, Math.max(1, nextVal));
    if (!disabled && !readOnly) {
      onChange?.(clamped);
    }
    starRefs.current[clamped - 1]?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, starVal: number) => {
    if (disabled || readOnly) return;
    if (e.key === "ArrowRight" || e.key === "ArrowUp") {
      e.preventDefault();
      selectStar(starVal + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
      e.preventDefault();
      selectStar(starVal - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      selectStar(1);
    } else if (e.key === "End") {
      e.preventDefault();
      selectStar(stars);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      aria-readonly={readOnly || undefined}
      className={`ui-rating ${disabled ? "ui-rating--disabled" : ""} ${className}`.trim()}
      style={style}
      onMouseLeave={() => setHover(null)}
      {...rest}
    >
      {cancel && !readOnly ? (
        <button
          type="button"
          className="ui-rating__cancel"
          aria-label="Clear rating"
          disabled={disabled || value === 0}
          onClick={() => !disabled && !readOnly && onChange?.(0)}
        >
          <Icon name="close" size={13} />
        </button>
      ) : null}
      {Array.from({ length: stars }, (_, idx) => {
        const starVal = idx + 1;
        const filled = starVal <= active;
        const isRovingTarget = value > 0 ? starVal === value : starVal === 1;
        return (
          <button
            key={starVal}
            ref={(el) => {
              starRefs.current[idx] = el;
            }}
            type="button"
            role="radio"
            aria-checked={value === starVal}
            aria-label={`${starVal} star${starVal > 1 ? "s" : ""}`}
            disabled={disabled}
            tabIndex={disabled ? -1 : isRovingTarget ? 0 : -1}
            onMouseEnter={() => !disabled && !readOnly && setHover(starVal)}
            onClick={() => !disabled && !readOnly && onChange?.(starVal)}
            onKeyDown={(e) => handleKeyDown(e, starVal)}
            className={`ui-rating__star ${filled ? "ui-rating__star--filled" : ""}`.trim()}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
