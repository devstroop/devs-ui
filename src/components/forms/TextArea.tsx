import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type TextareaHTMLAttributes,
} from "react";

export type TextAreaSize = "xs" | "sm" | "md" | "lg";

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "onChange"> {
  value?: string;
  mono?: boolean;
  invalid?: boolean;
  visible?: boolean;
  size?: TextAreaSize;
  immediate?: boolean;
  autoResize?: boolean;
  onChange?: (value: string) => void;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    value,
    mono = false,
    invalid = false,
    visible = true,
    size = "md",
    rows = 4,
    cols,
    immediate = true,
    autoResize = false,
    disabled,
    readOnly,
    onChange,
    onBlur,
    className = "",
    style,
    ...rest
  },
  forwardedRef,
) {
  const [draft, setDraft] = useState(value ?? "");
  const innerRef = useRef<HTMLTextAreaElement | null>(null);

  const setRef = useCallback(
    (node: HTMLTextAreaElement | null) => {
      innerRef.current = node;
      if (typeof forwardedRef === "function") {
        forwardedRef(node);
      } else if (forwardedRef) {
        forwardedRef.current = node;
      }
    },
    [forwardedRef],
  );

  useEffect(() => {
    setDraft(value ?? "");
  }, [value]);

  const displayed = immediate ? value : draft;

  useLayoutEffect(() => {
    if (!visible || !autoResize || !innerRef.current) return;
    innerRef.current.style.height = "auto";
    innerRef.current.style.height = `${innerRef.current.scrollHeight}px`;
  }, [visible, autoResize, displayed]);

  if (!visible) return null;

  const sizeClass =
    size === "xs"
      ? "dx-input--xs"
      : size === "sm"
        ? "dx-input--sm"
        : size === "md"
          ? "dx-input--md"
          : "";

  return (
    <textarea
      ref={setRef}
      value={displayed}
      rows={rows}
      cols={cols}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={invalid || undefined}
      onChange={(e) => {
        if (readOnly) return;
        const next = e.target.value;
        setDraft(next);
        if (immediate) onChange?.(next);
      }}
      onBlur={(e) => {
        if (!immediate && !readOnly && !disabled && draft !== value) {
          onChange?.(draft);
        }
        onBlur?.(e);
      }}
      className={`dx-input dx-textarea ${sizeClass} ${mono ? "dx-input--mono" : ""} ${autoResize ? "dx-textarea--auto" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    />
  );
});

TextArea.displayName = "TextArea";
