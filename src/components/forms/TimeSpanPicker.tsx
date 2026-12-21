import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { Button } from "./Button.js";
import { SelectBar } from "./SelectBar.js";
import { clamp, pad2, pad3 } from "./dateUtils.js";

export type TimeSpanUnit = "day" | "hour" | "minute" | "second" | "millisecond";
export type TimeSpanPickerSize = "xs" | "sm" | "md" | "lg";

export interface TimeSpanValue {
  days?: number;
  hours: number;
  minutes: number;
  seconds: number;
  milliseconds?: number;
  negative?: boolean;
}

export interface TimeSpanPickerProps
  extends Omit<
    HTMLAttributes<HTMLDivElement>,
    "onChange" | "onFocus" | "onBlur" | "onClick" | "onKeyDown" | "ref"
  > {
  value: TimeSpanValue;
  onChange: (value: TimeSpanValue) => void;
  onFocus?: (e: FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: FocusEvent<HTMLInputElement>) => void;
  onClick?: (e: ReactMouseEvent<HTMLInputElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLInputElement>) => void;
  min?: TimeSpanValue;
  max?: TimeSpanValue;
  allowNegative?: boolean;
  fieldPrecision?: TimeSpanUnit;
  showDays?: boolean;
  showSeconds?: boolean;
  padTimeValues?: boolean;
  daysStep?: number;
  hoursStep?: number;
  minutesStep?: number;
  secondsStep?: number;
  millisecondsStep?: number;
  inline?: boolean;
  showPopupButton?: boolean;
  showConfirmationButton?: boolean;
  confirmationButtonText?: string;
  allowClear?: boolean;
  allowInput?: boolean;
  size?: TimeSpanPickerSize;
  format?: (value: TimeSpanValue) => string;
  parseInput?: (raw: string) => TimeSpanValue | null;
  placeholder?: string;
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  visible?: boolean;
  ref?: Ref<HTMLInputElement>;
}

const MS_SECOND = 1000;
const MS_MINUTE = 60 * MS_SECOND;
const MS_HOUR = 60 * MS_MINUTE;
const MS_DAY = 24 * MS_HOUR;

const UNIT_ORDER: TimeSpanUnit[] = ["day", "hour", "minute", "second", "millisecond"];

export function timeSpanToMs(val: TimeSpanValue): number {
  const abs =
    Math.abs(val.days ?? 0) * MS_DAY +
    Math.abs(val.hours) * MS_HOUR +
    Math.abs(val.minutes) * MS_MINUTE +
    Math.abs(val.seconds) * MS_SECOND +
    Math.abs(val.milliseconds ?? 0);
  return val.negative ? -abs : abs;
}

export function msToTimeSpan(totalMs: number, includeDays: boolean): TimeSpanValue {
  const negative = totalMs < 0;
  let rem = Math.abs(Math.round(totalMs));
  const days = includeDays ? Math.floor(rem / MS_DAY) : 0;
  if (includeDays) rem -= days * MS_DAY;
  const hours = Math.floor(rem / MS_HOUR);
  rem -= hours * MS_HOUR;
  const minutes = Math.floor(rem / MS_MINUTE);
  rem -= minutes * MS_MINUTE;
  const seconds = Math.floor(rem / MS_SECOND);
  rem -= seconds * MS_SECOND;
  const milliseconds = rem;
  return {
    ...(includeDays ? { days } : {}),
    hours,
    minutes,
    seconds,
    ...(milliseconds > 0 ? { milliseconds } : {}),
    ...(negative ? { negative: true } : {}),
  };
}

function defaultFormatTimeSpan(
  val: TimeSpanValue,
  precision: TimeSpanUnit,
  includeDays: boolean,
  pad: boolean,
): string {
  const sign = val.negative ? "-" : "";
  const d = Math.abs(val.days ?? 0);
  const h = Math.abs(val.hours);
  const m = Math.abs(val.minutes);
  const s = Math.abs(val.seconds);
  const ms = Math.abs(val.milliseconds ?? 0);
  const pIdx = UNIT_ORDER.indexOf(precision);

  const hh = pad ? pad2(h) : String(h);
  const mm = pad ? pad2(m) : String(m);
  const ss = pad ? pad2(s) : String(s);

  let core = "";
  if (pIdx === 0) {
    core = `${d}d`;
  } else if (pIdx === 1) {
    core = includeDays && d > 0 ? `${d}.${hh}:00` : `${hh}:00`;
  } else if (pIdx === 2) {
    core = includeDays && d > 0 ? `${d}.${hh}:${mm}` : `${hh}:${mm}`;
  } else if (pIdx === 3) {
    core = includeDays && d > 0 ? `${d}.${hh}:${mm}:${ss}` : `${hh}:${mm}:${ss}`;
  } else {
    core =
      includeDays && d > 0
        ? `${d}.${hh}:${mm}:${ss}.${pad3(ms)}`
        : `${hh}:${mm}:${ss}.${pad3(ms)}`;
  }
  return `${sign}${core}`;
}

function defaultParseTimeSpan(raw: string, includeDays: boolean): TimeSpanValue | null {
  const trimmed = raw.trim();
  if (!trimmed) return { days: includeDays ? 0 : undefined, hours: 0, minutes: 0, seconds: 0 };

  const negative = trimmed.startsWith("-");
  const body = negative || trimmed.startsWith("+") ? trimmed.slice(1).trim() : trimmed;

  // Colon format: [d.]hh:mm[:ss[.ms]]
  const colonMatch = body.match(/^(?:(\d+)\.)?(\d{1,4}):(\d{1,2})(?::(\d{1,2})(?:\.(\d{1,3}))?)?$/);
  if (colonMatch) {
    const days = colonMatch[1] ? Number(colonMatch[1]) : 0;
    const hours = Number(colonMatch[2]);
    const minutes = Number(colonMatch[3]);
    const seconds = colonMatch[4] ? Number(colonMatch[4]) : 0;
    const ms = colonMatch[5] ? Number(colonMatch[5].padEnd(3, "0")) : 0;
    const total =
      (days * MS_DAY + hours * MS_HOUR + minutes * MS_MINUTE + seconds * MS_SECOND + ms) *
      (negative ? -1 : 1);
    return msToTimeSpan(total, includeDays || days > 0);
  }

  // Shorthand units: e.g. "2d 3h 15m 30s 250ms"
  const tokenRegex = /\s*(\d+)\s*(ms|d|h|min|m|s)\b/yi;
  let match: RegExpExecArray | null;
  let total = 0;
  let matched = false;
  let consumed = 0;
  while ((match = tokenRegex.exec(body)) !== null) {
    matched = true;
    consumed = tokenRegex.lastIndex;
    const amount = Number(match[1]);
    const unit = match[2].toLowerCase();
    if (unit === "d") total += amount * MS_DAY;
    else if (unit === "h") total += amount * MS_HOUR;
    else if (unit === "m" || unit === "min") total += amount * MS_MINUTE;
    else if (unit === "s") total += amount * MS_SECOND;
    else if (unit === "ms") total += amount;
  }
  if (matched && consumed === body.length) {
    return msToTimeSpan(negative ? -total : total, includeDays);
  }

  return null;
}

export function TimeSpanPicker({
  value,
  onChange,
  onFocus,
  onBlur,
  onClick,
  onKeyDown,
  min,
  max,
  allowNegative,
  fieldPrecision,
  showDays = false,
  showSeconds = true,
  padTimeValues = true,
  daysStep = 1,
  hoursStep = 1,
  minutesStep = 1,
  secondsStep = 1,
  millisecondsStep = 10,
  inline = false,
  showPopupButton = true,
  showConfirmationButton = false,
  confirmationButtonText = "OK",
  allowClear = false,
  allowInput = true,
  size = "md",
  format,
  parseInput,
  placeholder,
  disabled = false,
  readOnly = false,
  invalid = false,
  visible = true,
  ref,
  className = "",
  style,
  ...rest
}: TimeSpanPickerProps) {
  const popupId = useId();
  const precision: TimeSpanUnit = fieldPrecision ?? (showSeconds ? "second" : "minute");
  const precisionIndex = UNIT_ORDER.indexOf(precision);
  const includeDays = showDays || precision === "day" || (value.days ?? 0) > 0;

  const minMs = min !== undefined ? timeSpanToMs(min) : undefined;
  const maxMs = max !== undefined ? timeSpanToMs(max) : undefined;
  const canBeNegative =
    allowNegative !== undefined
      ? allowNegative && (minMs === undefined || minMs < 0)
      : minMs !== undefined
        ? minMs < 0
        : false;

  const [open, setOpen] = useState(false);
  const [draftValue, setDraftValue] = useState<TimeSpanValue>(value);
  const [textDraft, setTextDraft] = useState<string | null>(null);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const setMergedInputRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref && "current" in ref) {
      (ref as { current: HTMLInputElement | null }).current = node;
    }
  };

  useEffect(() => {
    if (!open) {
      setDraftValue(value);
    }
  }, [value, open]);

  const closePopup = (restoreFocus = false) => {
    setOpen(false);
    setDraftValue(value);
    if (restoreFocus) {
      inputRef.current?.focus();
    }
  };

  const openPopup = () => {
    if (disabled || readOnly) return;
    setDraftValue(value);
    setOpen(true);
  };

  useLayoutEffect(() => {
    if (inline || !open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = rootRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popupWidth = panelRef.current?.offsetWidth || 300;
      const popupHeight = panelRef.current?.offsetHeight || 120;
      const spaceBelow = window.innerHeight - rect.bottom;
      const top =
        spaceBelow < popupHeight + 8 && rect.top > popupHeight + 8
          ? Math.max(8, rect.top - popupHeight - 4)
          : rect.bottom + 4;
      const left = clamp(rect.left, 8, Math.max(8, window.innerWidth - popupWidth - 8));
      setPos({ top, left });
    };
    updatePos();
    window.addEventListener("scroll", updatePos, true);
    window.addEventListener("resize", updatePos);
    return () => {
      window.removeEventListener("scroll", updatePos, true);
      window.removeEventListener("resize", updatePos);
    };
  }, [inline, open, includeDays, precision, canBeNegative, showConfirmationButton]);

  useEffect(() => {
    if (inline || !open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        rootRef.current &&
        !rootRef.current.contains(target) &&
        (!panelRef.current || !panelRef.current.contains(target))
      ) {
        closePopup(false);
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closePopup(true);
      }
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [inline, open, value]);

  if (!visible) return null;

  const clampValue = (candidate: TimeSpanValue): TimeSpanValue => {
    let total = timeSpanToMs(candidate);
    if (!canBeNegative && total < 0) total = 0;
    if (minMs !== undefined && total < minMs) total = minMs;
    if (maxMs !== undefined && total > maxMs) total = maxMs;
    const normalized = msToTimeSpan(total, includeDays);
    return {
      ...(includeDays ? { days: normalized.days ?? 0 } : {}),
      hours: normalized.hours,
      minutes: normalized.minutes,
      seconds: normalized.seconds,
      ...(precision === "millisecond" ? { milliseconds: normalized.milliseconds ?? 0 } : {}),
      ...(normalized.negative ? { negative: true } : {}),
    };
  };

  const activeValue = showConfirmationButton && !inline ? draftValue : value;

  const applyUnitChange = (patch: Partial<TimeSpanValue>) => {
    if (disabled || readOnly) return;
    const merged: TimeSpanValue = {
      days: activeValue.days ?? 0,
      hours: activeValue.hours,
      minutes: activeValue.minutes,
      seconds: activeValue.seconds,
      milliseconds: activeValue.milliseconds ?? 0,
      negative: activeValue.negative ?? false,
      ...patch,
    };
    const next = clampValue(merged);
    setDraftValue(next);
    if (!showConfirmationButton || inline) {
      onChange(next);
    }
  };

  const handleConfirm = () => {
    const next = clampValue(draftValue);
    onChange(next);
    setOpen(false);
    inputRef.current?.focus();
  };

  const handleClear = () => {
    if (disabled || readOnly) return;
    const zero = clampValue({
      days: includeDays ? 0 : undefined,
      hours: 0,
      minutes: 0,
      seconds: 0,
      milliseconds: 0,
      negative: false,
    });
    setTextDraft(null);
    setDraftValue(zero);
    onChange(zero);
    inputRef.current?.focus();
  };

  const commitTextInput = (raw: string) => {
    if (disabled || readOnly) return;
    const parsed = parseInput ? parseInput(raw) : defaultParseTimeSpan(raw, includeDays);
    if (parsed) {
      const next = clampValue(parsed);
      setDraftValue(next);
      onChange(next);
    }
  };

  const formattedValue = format
    ? format(value)
    : defaultFormatTimeSpan(value, precision, includeDays, padTimeValues);

  const renderUnitField = (
    label: string,
    key: "days" | "hours" | "minutes" | "seconds" | "milliseconds",
    maxVal: number,
    step: number,
  ) => (
    <label className="ui-timespan-picker__field">
      <span className="ui-timespan-picker__unit-label">{label}</span>
      <input
        type="number"
        min={0}
        max={maxVal}
        step={step}
        disabled={disabled}
        readOnly={readOnly}
        aria-label={label}
        value={Math.abs(activeValue[key] ?? 0)}
        onChange={(e) => {
          const n = Math.max(0, Math.min(maxVal, Number(e.target.value) || 0));
          applyUnitChange({ [key]: n });
        }}
        className="ui-input ui-input--mono ui-timespan-picker__input"
      />
    </label>
  );

  const panelContent = (
    <div className="ui-timespan-picker__panel">
      <div className="ui-timespan-picker__fields">
        {canBeNegative && !readOnly ? (
          <SelectBar
            aria-label="Duration sign"
            orientation="vertical"
            size="xs"
            disabled={disabled}
            value={activeValue.negative ? "-" : "+"}
            onChange={(sign) => applyUnitChange({ negative: sign === "-" })}
            options={[
              { value: "+", label: "+" },
              { value: "-", label: "-" },
            ]}
          />
        ) : activeValue.negative ? (
          <span className="ui-timespan-picker__sign" aria-label="Negative">
            -
          </span>
        ) : null}

        {includeDays ? renderUnitField("Days", "days", 9999, daysStep) : null}
        {precisionIndex >= 1
          ? renderUnitField("Hours", "hours", includeDays ? 23 : 999, hoursStep)
          : null}
        {precisionIndex >= 2 ? renderUnitField("Min", "minutes", 59, minutesStep) : null}
        {precisionIndex >= 3 ? renderUnitField("Sec", "seconds", 59, secondsStep) : null}
        {precisionIndex >= 4 ? renderUnitField("Ms", "milliseconds", 999, millisecondsStep) : null}
      </div>

      {showConfirmationButton && !readOnly && !inline ? (
        <Button size="sm" severity="primary" variant="flat" disabled={disabled} onClick={handleConfirm}>
          {confirmationButtonText}
        </Button>
      ) : null}
    </div>
  );

  if (inline) {
    return (
      <div
        ref={panelRef}
        className={`ui-timespan-picker ui-timespan-picker--inline ${disabled ? "ui-datepicker--disabled" : ""} ${className}`.trim()}
        style={style}
        {...rest}
      >
        {panelContent}
      </div>
    );
  }

  const isNonZero = timeSpanToMs(value) !== 0;
  const showClearBtn = allowClear && isNonZero && !disabled && !readOnly;
  const sizeClass = size !== "md" ? `ui-datepicker--${size}` : "";
  const inputSizeClass = size !== "md" ? `ui-input--${size}` : "";

  const handleInputKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    if (e.altKey && e.key === "ArrowDown") {
      e.preventDefault();
      openPopup();
    } else if (e.key === "Enter") {
      if (textDraft !== null) {
        commitTextInput(textDraft);
        setTextDraft(null);
      } else if (!open && !readOnly) {
        openPopup();
      }
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closePopup(true);
    }
  };

  const showPopup =
    open && !disabled && !readOnly && typeof document !== "undefined" && Boolean(document.body);

  return (
    <div
      ref={rootRef}
      className={[
        "ui-datepicker",
        "ui-timespan-picker",
        sizeClass,
        showClearBtn ? "ui-datepicker--has-clear" : "",
        !showPopupButton ? "ui-datepicker--no-button" : "",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      style={style}
      {...rest}
    >
      <input
        ref={setMergedInputRef}
        type="text"
        value={textDraft !== null ? textDraft : formattedValue}
        placeholder={placeholder ?? "00:00:00"}
        disabled={disabled}
        readOnly={readOnly || !allowInput}
        aria-label={rest["aria-label"] ?? "Time span"}
        aria-invalid={invalid || undefined}
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        className={`ui-input ui-input--mono ui-datepicker__input ${inputSizeClass}`.trim()}
        onFocus={(e) => {
          setTextDraft(formattedValue);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          if (textDraft !== null) commitTextInput(textDraft);
          setTextDraft(null);
          onBlur?.(e);
        }}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented && (!showPopupButton || !allowInput) && !disabled && !readOnly) {
            openPopup();
          }
        }}
        onKeyDown={handleInputKeyDown}
        onChange={(e) => {
          if (!readOnly && allowInput) setTextDraft(e.target.value);
        }}
      />

      {showClearBtn ? (
        <button
          type="button"
          aria-label="Clear time span"
          className="ui-datepicker__clear"
          onClick={handleClear}
        >
          <Icon name="close" size={14} />
        </button>
      ) : null}

      {showPopupButton ? (
        <button
          type="button"
          disabled={disabled || readOnly}
          aria-label="Open time span picker"
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-controls={open ? popupId : undefined}
          className="ui-datepicker__toggle"
          onClick={() => {
            if (disabled || readOnly) return;
            if (open) closePopup(false);
            else openPopup();
          }}
        >
          <Icon name="timer" size={size === "xs" || size === "sm" ? 14 : 16} />
        </button>
      ) : null}

      {showPopup
        ? createPortal(
            <div
              ref={panelRef}
              id={popupId}
              role="dialog"
              aria-label="Choose time span"
              className="ui-datepicker__popup ui-timespan-picker__popup"
              style={
                pos
                  ? { top: pos.top, left: pos.left }
                  : { top: -9999, left: -9999, visibility: "hidden" }
              }
              onMouseDown={(e) => e.stopPropagation()}
            >
              {panelContent}
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}
