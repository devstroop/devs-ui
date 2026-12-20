import type { TextareaHTMLAttributes } from "react";

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  value?: string;
  mono?: boolean;
  invalid?: boolean;
  onChange?: (value: string) => void;
}

export function TextArea({
  value,
  mono = false,
  invalid = false,
  rows = 4,
  onChange,
  className = "",
  style,
  ...rest
}: TextAreaProps) {
  return (
    <textarea
      value={value}
      rows={rows}
      aria-invalid={invalid || undefined}
      onChange={(e) => onChange?.(e.target.value)}
      className={`ui-input ui-textarea ${mono ? "ui-input--mono" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
}
