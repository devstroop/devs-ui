import {
  createContext,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from "react";
import { createPortal } from "react-dom";
import { Icon } from "../fundamentals/Icon.js";
import { Button } from "./Button.js";

export type ColorPickerSize = "xs" | "sm" | "md" | "lg";

export interface ColorPickerItemProps {
  value: string;
  label?: string;
}

export interface ColorPickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "defaultValue"> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  showHSV?: boolean;
  showRGBA?: boolean;
  showColors?: boolean;
  showButton?: boolean;
  showArrow?: boolean;
  buttonText?: string;
  size?: ColorPickerSize;
  icon?: string;
  iconColor?: string;
  swatches?: string[];
  disabled?: boolean;
  visible?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  hexText?: string;
  redText?: string;
  greenText?: string;
  blueText?: string;
  alphaText?: string;
  toggleAriaLabel?: string;
  popupAriaLabel?: string;
  saturationAriaLabel?: string;
  hueAriaLabel?: string;
  alphaAriaLabel?: string;
  ref?: Ref<HTMLDivElement>;
  children?: ReactNode;
}

interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

interface Hsva {
  h: number;
  s: number;
  v: number;
  a: number;
}

const DEFAULT_SWATCHES = [
  "#ff2800",
  "#fe9300",
  "#fefb00",
  "#02f900",
  "#00fdff",
  "#0433ff",
  "#ff40ff",
  "#942292",
  "#aa7942",
  "#ffffff",
  "#000000",
  "#53d5fd",
  "#73a7fe",
  "#874efe",
  "#d357fe",
  "#ed719e",
  "#ff8c82",
  "#ffa57d",
  "#ffc677",
  "#fff995",
  "#ebf38f",
  "#b1dd8c",
];

function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

function parseColor(raw: string | undefined): Rgba | null {
  if (!raw) return null;
  const s = raw.trim();
  if (!s) return null;

  const hexClean = s.startsWith("#") ? s.slice(1) : s;
  if (/^[0-9a-fA-F]{3}$/.test(hexClean)) {
    return {
      r: parseInt(hexClean[0] + hexClean[0], 16),
      g: parseInt(hexClean[1] + hexClean[1], 16),
      b: parseInt(hexClean[2] + hexClean[2], 16),
      a: 1,
    };
  }
  if (/^[0-9a-fA-F]{4}$/.test(hexClean)) {
    return {
      r: parseInt(hexClean[0] + hexClean[0], 16),
      g: parseInt(hexClean[1] + hexClean[1], 16),
      b: parseInt(hexClean[2] + hexClean[2], 16),
      a: Math.round((parseInt(hexClean[3] + hexClean[3], 16) / 255) * 100) / 100,
    };
  }
  if (/^[0-9a-fA-F]{6}$/.test(hexClean)) {
    return {
      r: parseInt(hexClean.slice(0, 2), 16),
      g: parseInt(hexClean.slice(2, 4), 16),
      b: parseInt(hexClean.slice(4, 6), 16),
      a: 1,
    };
  }
  if (/^[0-9a-fA-F]{8}$/.test(hexClean)) {
    return {
      r: parseInt(hexClean.slice(0, 2), 16),
      g: parseInt(hexClean.slice(2, 4), 16),
      b: parseInt(hexClean.slice(4, 6), 16),
      a: Math.round((parseInt(hexClean.slice(6, 8), 16) / 255) * 100) / 100,
    };
  }

  const funcMatch = s.match(
    /^rgba?\(\s*([0-9.]+)\s*,\s*([0-9.]+)\s*,\s*([0-9.]+)(?:\s*,\s*([0-9.]+))?\s*\)$/i,
  );
  if (funcMatch) {
    return {
      r: clamp(Math.round(Number(funcMatch[1])), 0, 255),
      g: clamp(Math.round(Number(funcMatch[2])), 0, 255),
      b: clamp(Math.round(Number(funcMatch[3])), 0, 255),
      a: funcMatch[4] !== undefined ? clamp(Math.round(Number(funcMatch[4]) * 100) / 100, 0, 1) : 1,
    };
  }

  return null;
}

function rgbaToHsva({ r, g, b, a }: Rgba): Hsva {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;

  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }

  const s = max === 0 ? 0 : d / max;
  const v = max;
  return { h, s, v, a };
}

function hsvaToRgba({ h, s, v, a }: Hsva): Rgba {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let rn = 0;
  let gn = 0;
  let bn = 0;

  if (h < 60) [rn, gn, bn] = [c, x, 0];
  else if (h < 120) [rn, gn, bn] = [x, c, 0];
  else if (h < 180) [rn, gn, bn] = [0, c, x];
  else if (h < 240) [rn, gn, bn] = [0, x, c];
  else if (h < 300) [rn, gn, bn] = [x, 0, c];
  else [rn, gn, bn] = [c, 0, x];

  return {
    r: clamp(Math.round((rn + m) * 255), 0, 255),
    g: clamp(Math.round((gn + m) * 255), 0, 255),
    b: clamp(Math.round((bn + m) * 255), 0, 255),
    a: clamp(Math.round(a * 1000) / 1000, 0, 1),
  };
}

function toHex6({ r, g, b }: Rgba): string {
  const hex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${hex(r)}${hex(g)}${hex(b)}`;
}

function toCssColor(rgba: Rgba): string {
  if (rgba.a < 1) {
    return ["rgba", "(", rgba.r, ", ", rgba.g, ", ", rgba.b, ", ", rgba.a, ")"].join("");
  }
  return toHex6(rgba);
}

function toAlphaStop(rgba: Rgba, alpha: number): string {
  return ["rgba", "(", rgba.r, ", ", rgba.g, ", ", rgba.b, ", ", alpha, ")"].join("");
}

function sameColor(a: Rgba, b: Rgba | null): boolean {
  if (!b) return false;
  return a.r === b.r && a.g === b.g && a.b === b.b && Math.abs(a.a - b.a) < 0.01;
}

interface ColorPickerContextValue {
  currentRgba: Rgba;
  disabled: boolean;
  selectSwatch: (raw: string) => void;
  closePopup: () => void;
}

const ColorPickerContext = createContext<ColorPickerContextValue | null>(null);

export function ColorPickerItem({ value, label }: ColorPickerItemProps) {
  const ctx = useContext(ColorPickerContext);
  const parsed = parseColor(value);
  const bg = parsed ? toCssColor(parsed) : value;
  const selected = ctx ? sameColor(ctx.currentRgba, parsed) : false;

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      ctx?.closePopup();
    }
  };

  return (
    <button
      type="button"
      disabled={ctx?.disabled}
      aria-label={label ?? `Select color ${bg}`}
      aria-pressed={selected}
      className={`ui-colorpicker__item ${selected ? "ui-colorpicker__item--selected" : ""}`.trim()}
      style={{ backgroundColor: bg }}
      onClick={() => ctx?.selectSwatch(value)}
      onKeyDown={onKeyDown}
    />
  );
}

export function ColorPicker({
  value,
  defaultValue = "#0051c3",
  onChange,
  showHSV = true,
  showRGBA = true,
  showColors = true,
  showButton = false,
  showArrow = true,
  buttonText = "OK",
  size = "md",
  icon,
  iconColor,
  swatches = DEFAULT_SWATCHES,
  disabled = false,
  visible = true,
  onOpen,
  onClose,
  hexText = "Hex",
  redText = "R",
  greenText = "G",
  blueText = "B",
  alphaText = "A",
  toggleAriaLabel = "Toggle color picker",
  popupAriaLabel = "Color picker",
  saturationAriaLabel = "Saturation and brightness",
  hueAriaLabel = "Hue",
  alphaAriaLabel = "Alpha",
  ref,
  className = "",
  style,
  onClick,
  onKeyDown,
  children,
  ...rest
}: ColorPickerProps) {
  const popupId = useId();
  const isControlled = value !== undefined;
  const [internalValue, setInternalValue] = useState(defaultValue);
  const committedValue = isControlled ? value : internalValue;

  const initialRgba = parseColor(committedValue) ?? { r: 255, g: 255, b: 255, a: 1 };
  const [hsv, setHsv] = useState<Hsva>(() => rgbaToHsva(initialRgba));
  const [hexDraft, setHexDraft] = useState(() => toHex6(initialRgba));
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  const triggerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const satRef = useRef<HTMLDivElement>(null);
  const hueRef = useRef<HTMLDivElement>(null);
  const alphaRef = useRef<HTMLDivElement>(null);

  const setMergedRef = (node: HTMLDivElement | null) => {
    triggerRef.current = node;
    if (typeof ref === "function") ref(node);
    else if (ref && "current" in ref) {
      (ref as { current: HTMLDivElement | null }).current = node;
    }
  };

  useEffect(() => {
    if (open) return;
    const parsed = parseColor(committedValue);
    if (!parsed) return;
    setHsv((prev) => {
      const prevRgba = hsvaToRgba(prev);
      if (sameColor(prevRgba, parsed)) return prev;
      return rgbaToHsva(parsed);
    });
    setHexDraft(toHex6(parsed));
  }, [committedValue, open]);

  const currentRgba = hsvaToRgba(hsv);
  const currentCss = toCssColor(currentRgba);
  const triggerDisplayColor = showButton ? committedValue : currentCss;

  const emitChange = (nextHsv: Hsva, forceCommit = false) => {
    setHsv(nextHsv);
    const nextRgba = hsvaToRgba(nextHsv);
    const nextCss = toCssColor(nextRgba);
    setHexDraft(toHex6(nextRgba));
    if (!showButton || forceCommit) {
      if (!isControlled) setInternalValue(nextCss);
      onChange?.(nextCss);
    }
  };

  const closePopup = (restoreFocus = false) => {
    if (!open) return;
    setOpen(false);
    if (showButton) {
      const parsed = parseColor(committedValue) ?? { r: 255, g: 255, b: 255, a: 1 };
      setHsv(rgbaToHsva(parsed));
      setHexDraft(toHex6(parsed));
    }
    onClose?.();
    if (restoreFocus) {
      triggerRef.current?.focus();
    }
  };

  const togglePopup = () => {
    if (disabled) return;
    if (open) {
      closePopup(false);
    } else {
      setOpen(true);
      onOpen?.();
    }
  };

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const updatePos = () => {
      const rect = triggerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const popupWidth = 288;
      const popupHeight = panelRef.current?.offsetHeight || 340;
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
  }, [open, showHSV, showRGBA, showColors, showButton]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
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
  }, [open, showButton, committedValue]);

  if (!visible) return null;

  const updateSaturationFromPointer = (clientX: number, clientY: number) => {
    const rect = satRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0 || rect.height === 0) return;
    const s = clamp((clientX - rect.left) / rect.width, 0, 1);
    const v = clamp(1 - (clientY - rect.top) / rect.height, 0, 1);
    emitChange({ ...hsv, s, v });
  };

  const updateHueFromPointer = (clientX: number) => {
    const rect = hueRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const h = clamp(((clientX - rect.left) / rect.width) * 360, 0, 360);
    emitChange({ ...hsv, h });
  };

  const updateAlphaFromPointer = (clientX: number) => {
    const rect = alphaRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const a = Math.round(clamp((clientX - rect.left) / rect.width, 0, 1) * 100) / 100;
    emitChange({ ...hsv, a });
  };

  const makePointerHandlers = (update: (x: number, y: number) => void) => ({
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (disabled) return;
      e.preventDefault();
      e.currentTarget.focus();
      if (typeof e.currentTarget.setPointerCapture === "function") {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // jsdom / synthetic pointer events may not support capture
        }
      }
      update(e.clientX, e.clientY);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (disabled || (e.buttons & 1) === 0) return;
      update(e.clientX, e.clientY);
    },
  });

  const onSaturationKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 0.02;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      emitChange({ ...hsv, s: clamp(hsv.s - step, 0, 1) });
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      emitChange({ ...hsv, s: clamp(hsv.s + step, 0, 1) });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      emitChange({ ...hsv, v: clamp(hsv.v + step, 0, 1) });
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      emitChange({ ...hsv, v: clamp(hsv.v - step, 0, 1) });
    }
  };

  const onHueKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      emitChange({ ...hsv, h: clamp(hsv.h - 3, 0, 360) });
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      emitChange({ ...hsv, h: clamp(hsv.h + 3, 0, 360) });
    }
  };

  const onAlphaKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      emitChange({ ...hsv, a: Math.round(clamp(hsv.a - 0.02, 0, 1) * 100) / 100 });
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      emitChange({ ...hsv, a: Math.round(clamp(hsv.a + 0.02, 0, 1) * 100) / 100 });
    }
  };

  const handleTriggerClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    onClick?.(e);
    if (e.defaultPrevented) return;
    togglePopup();
  };

  const onTriggerKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || disabled) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      togglePopup();
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      closePopup(true);
    }
  };

  const handleChannelChange = (channel: "r" | "g" | "b", raw: string) => {
    if (raw === "") return;
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const nextRgba: Rgba = { ...currentRgba, [channel]: clamp(Math.round(num), 0, 255) };
    emitChange(rgbaToHsva(nextRgba));
  };

  const handleAlphaInputChange = (raw: string) => {
    if (raw === "") return;
    const num = Number(raw);
    if (!Number.isFinite(num)) return;
    const alpha = Number((clamp(num, 0, 100) / 100).toFixed(3));
    emitChange({ ...hsv, a: alpha });
  };

  const handleHexChange = (raw: string) => {
    setHexDraft(raw);
    const parsed = parseColor(raw);
    if (parsed) {
      emitChange(rgbaToHsva({ ...parsed, a: hsv.a }));
    }
  };

  const selectSwatch = (raw: string) => {
    const parsed = parseColor(raw);
    if (!parsed) return;
    emitChange(rgbaToHsva(parsed));
    if (!showButton) {
      closePopup(true);
    }
  };

  const handleConfirm = () => {
    emitChange(hsv, true);
    setOpen(false);
    onClose?.();
    triggerRef.current?.focus();
  };

  const sizeClass = size !== "md" ? `ui-colorpicker--${size}` : "";
  const iconSize = size === "xs" || size === "sm" ? 16 : 18;
  const alphaStart = toAlphaStop(currentRgba, 0);
  const alphaEnd = toAlphaStop(currentRgba, 1);

  const showPopup = open && !disabled && typeof document !== "undefined" && Boolean(document.body);

  const popup = showPopup ? (
    <div
      ref={panelRef}
      id={popupId}
      role="dialog"
      aria-label={popupAriaLabel}
      className="ui-colorpicker__popup"
      style={
        pos
          ? { top: pos.top, left: pos.left }
          : { top: -9999, left: -9999, visibility: "hidden" }
      }
      onMouseDown={(e) => e.stopPropagation()}
    >
      {showHSV ? (
        <>
          <div
            ref={satRef}
            className="ui-colorpicker__saturation"
            style={{ backgroundColor: `hsl(${Math.round(hsv.h)}, 100%, 50%)` }}
            tabIndex={disabled ? -1 : 0}
            role="slider"
            aria-roledescription="2D slider"
            aria-label={saturationAriaLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(hsv.s * 100)}
            aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
            onKeyDown={onSaturationKeyDown}
            {...makePointerHandlers(updateSaturationFromPointer)}
          >
            <div className="ui-colorpicker__saturation-white" />
            <div className="ui-colorpicker__saturation-black" />
            <div
              className="ui-colorpicker__saturation-handle"
              style={{
                left: `${hsv.s * 100}%`,
                top: `${(1 - hsv.v) * 100}%`,
              }}
            />
          </div>

          <div className="ui-colorpicker__preview-area">
            <div className="ui-colorpicker__sliders">
              <div
                ref={hueRef}
                className="ui-colorpicker__hue"
                tabIndex={disabled ? -1 : 0}
                role="slider"
                aria-orientation="horizontal"
                aria-label={hueAriaLabel}
                aria-valuemin={0}
                aria-valuemax={360}
                aria-valuenow={Math.round(hsv.h)}
                onKeyDown={onHueKeyDown}
                {...makePointerHandlers((x) => updateHueFromPointer(x))}
              >
                <div
                  className="ui-colorpicker__slider-handle"
                  style={{ left: `${(hsv.h / 360) * 100}%` }}
                />
              </div>

              <div
                ref={alphaRef}
                className="ui-colorpicker__alpha"
                tabIndex={disabled ? -1 : 0}
                role="slider"
                aria-orientation="horizontal"
                aria-label={alphaAriaLabel}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(hsv.a * 100)}
                onKeyDown={onAlphaKeyDown}
                {...makePointerHandlers((x) => updateAlphaFromPointer(x))}
              >
                <div
                  className="ui-colorpicker__alpha-track"
                  style={{
                    backgroundImage: `linear-gradient(to right, ${alphaStart} 0%, ${alphaEnd} 100%)`,
                  }}
                />
                <div
                  className="ui-colorpicker__slider-handle"
                  style={{ left: `${hsv.a * 100}%` }}
                />
              </div>
            </div>

            <div className="ui-colorpicker__preview" aria-hidden="true">
              <span
                className="ui-colorpicker__preview-fill"
                style={{ backgroundColor: currentCss }}
              />
            </div>
          </div>
        </>
      ) : null}

      {showRGBA ? (
        <div className="ui-colorpicker__rgba">
          <label className="ui-colorpicker__field">
            <input
              type="text"
              aria-label={hexText}
              className="ui-colorpicker__field-input"
              value={hexDraft}
              onChange={(e) => handleHexChange(e.target.value)}
              onBlur={() => setHexDraft(toHex6(currentRgba))}
            />
            <span className="ui-colorpicker__field-label">{hexText}</span>
          </label>
          <label className="ui-colorpicker__field">
            <input
              type="number"
              min={0}
              max={255}
              aria-label={redText}
              className="ui-colorpicker__field-input"
              value={currentRgba.r}
              onChange={(e) => handleChannelChange("r", e.target.value)}
            />
            <span className="ui-colorpicker__field-label">{redText}</span>
          </label>
          <label className="ui-colorpicker__field">
            <input
              type="number"
              min={0}
              max={255}
              aria-label={greenText}
              className="ui-colorpicker__field-input"
              value={currentRgba.g}
              onChange={(e) => handleChannelChange("g", e.target.value)}
            />
            <span className="ui-colorpicker__field-label">{greenText}</span>
          </label>
          <label className="ui-colorpicker__field">
            <input
              type="number"
              min={0}
              max={255}
              aria-label={blueText}
              className="ui-colorpicker__field-input"
              value={currentRgba.b}
              onChange={(e) => handleChannelChange("b", e.target.value)}
            />
            <span className="ui-colorpicker__field-label">{blueText}</span>
          </label>
          <label className="ui-colorpicker__field">
            <input
              type="number"
              min={0}
              max={100}
              step={0.1}
              aria-label={alphaText}
              className="ui-colorpicker__field-input"
              value={Math.round(hsv.a * 1000) / 10}
              onChange={(e) => handleAlphaInputChange(e.target.value)}
            />
            <span className="ui-colorpicker__field-label">{alphaText}</span>
          </label>
        </div>
      ) : null}

      {showColors ? (
        <ColorPickerContext.Provider
          value={{
            currentRgba,
            disabled,
            selectSwatch,
            closePopup: () => closePopup(true),
          }}
        >
          <div className="ui-colorpicker__colors">
            {children ?? swatches.map((hex) => <ColorPickerItem key={hex} value={hex} />)}
          </div>
        </ColorPickerContext.Provider>
      ) : null}

      {showButton ? (
        <div className="ui-colorpicker__actions">
          <Button variant="flat" severity="primary" size="sm" onClick={handleConfirm}>
            {buttonText}
          </Button>
        </div>
      ) : null}
    </div>
  ) : null;

  return (
    <>
      <div
        ref={setMergedRef}
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? popupId : undefined}
        aria-disabled={disabled || undefined}
        aria-label={rest["aria-label"] ?? toggleAriaLabel}
        className={`ui-colorpicker ${sizeClass} ${disabled ? "ui-colorpicker--disabled" : ""} ${className}`.trim()}
        style={style}
        {...rest}
        onClick={handleTriggerClick}
        onKeyDown={onTriggerKeyDown}
      >
        {icon ? (
          <span className="ui-colorpicker__icon" style={iconColor ? { color: iconColor } : undefined}>
            <Icon name={icon} size={iconSize} />
          </span>
        ) : null}
        <span className="ui-colorpicker__value" aria-hidden="true">
          <span
            className="ui-colorpicker__value-fill"
            style={{ backgroundColor: triggerDisplayColor }}
          />
        </span>
        {showArrow ? (
          <span className="ui-colorpicker__trigger" aria-hidden="true">
            <Icon name="arrow_drop_down" size={iconSize} />
          </span>
        ) : null}
      </div>
      {popup ? createPortal(popup, document.body) : null}
    </>
  );
}
