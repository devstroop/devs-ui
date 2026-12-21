import { useRef, useState, type HTMLAttributes } from "react";
import { Markdown } from "../data/Markdown.js";
import { Button } from "./Button.js";

export interface MarkdownEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  disabled?: boolean;
}

export function MarkdownEditor({
  value,
  onChange,
  placeholder = "Write Markdown…",
  minHeight = 180,
  disabled = false,
  className = "",
  style,
  ...rest
}: MarkdownEditorProps) {
  const [mode, setMode] = useState<"write" | "preview" | "split">("write");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wrap = (prefix: string, suffix = prefix) => {
    if (disabled) return;
    const el = textareaRef.current;
    if (!el) {
      onChange(`${value}${value && !value.endsWith(" ") ? " " : ""}${prefix}text${suffix}`);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const selected = value.slice(start, end) || "text";
    const next = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`;
    onChange(next);
    const nextStart = start + prefix.length;
    const nextEnd = nextStart + selected.length;
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(nextStart, nextEnd);
    });
  };

  return (
    <div className={`ui-md-editor ${className}`.trim()} style={style} {...rest}>
      <div className="ui-md-editor__toolbar">
        <div className="ui-md-editor__group">
          <Button size="sm" disabled={disabled} aria-label="Bold" title="Bold" onClick={() => wrap("**")}>
            B
          </Button>
          <Button size="sm" disabled={disabled} aria-label="Italic" title="Italic" onClick={() => wrap("*")}>
            I
          </Button>
          <Button size="sm" disabled={disabled} aria-label="Inline code" title="Inline code" onClick={() => wrap("`")}>
            Code
          </Button>
          <Button size="sm" disabled={disabled} aria-label="Bullet list" title="Bullet list" onClick={() => wrap("\n- ", "")}>
            List
          </Button>
        </div>
        <div className="ui-md-editor__group">
          {(["write", "split", "preview"] as const).map((m) => (
            <Button
              key={m}
              size="sm"
              aria-pressed={mode === m}
              variant={mode === m ? "filled" : "outlined"}
              severity={mode === m ? "primary" : "base"}
              onClick={() => setMode(m)}
            >
              {m[0].toUpperCase() + m.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div
        className={`ui-md-editor__body ${mode === "split" ? "ui-md-editor__body--split" : ""}`.trim()}
        style={{ minHeight }}
      >
        {mode !== "preview" ? (
          <textarea
            ref={textareaRef}
            value={value}
            disabled={disabled}
            placeholder={placeholder}
            onChange={(e) => onChange(e.target.value)}
            className="ui-md-editor__textarea"
          />
        ) : null}
        {mode !== "write" ? (
          <div className="ui-md-editor__preview">
            <Markdown content={value || "*Nothing to preview*"} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
