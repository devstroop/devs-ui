import type { HTMLAttributes } from "react";

export interface ColorPickerProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  swatches?: string[];
  disabled?: boolean;
  onChange: (value: string) => void;
}

const DEFAULT_SWATCHES = [
  "#0051c3",
  "#059669",
  "#d97706",
  "#dc2626",
  "#7c3aed",
  "#0ea5e9",
  "#1d1f20",
];

export function ColorPicker({
  value,
  swatches = DEFAULT_SWATCHES,
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: ColorPickerProps) {
  return (
    <div className={`ui-colorpicker ${className}`.trim()} style={style} {...rest}>
      <input
        type="color"
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Pick color"
        className="ui-colorpicker__input"
      />
      <span className="ui-colorpicker__value">{value}</span>
      <div className="ui-colorpicker__swatches">
        {swatches.map((hex) => {
          const active = value.toLowerCase() === hex.toLowerCase();
          return (
            <button
              key={hex}
              type="button"
              disabled={disabled}
              aria-label={`Select color ${hex}`}
              aria-pressed={active}
              onClick={() => onChange(hex)}
              className={`ui-colorpicker__swatch ${active ? "ui-colorpicker__swatch--active" : ""}`.trim()}
              style={{ background: hex }}
            />
          );
        })}
      </div>
    </div>
  );
}
