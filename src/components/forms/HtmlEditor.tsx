import { useEffect, useRef, useState, type HTMLAttributes } from "react";
import { Button } from "./Button.js";

export interface HtmlEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  /** HTML content rendered into the editor. Callers must sanitize untrusted HTML (e.g. with DOMPurify) before passing it. */
  value: string;
  onChange: (html: string) => void;
  minHeight?: number;
  disabled?: boolean;
  readOnly?: boolean;
}

const COMMANDS = [
  { cmd: "bold", label: "B", title: "Bold" },
  { cmd: "italic", label: "I", title: "Italic" },
  { cmd: "underline", label: "U", title: "Underline" },
  { cmd: "strikeThrough", label: "S", title: "Strikethrough" },
  { cmd: "insertUnorderedList", label: "• List", title: "Bullet list" },
  { cmd: "insertOrderedList", label: "1. List", title: "Numbered list" },
  { cmd: "undo", label: "Undo", title: "Undo" },
  { cmd: "redo", label: "Redo", title: "Redo" },
];

export function HtmlEditor({
  value,
  onChange,
  minHeight = 160,
  disabled = false,
  readOnly = false,
  className = "",
  style,
  ...rest
}: HtmlEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const [sourceMode, setSourceMode] = useState(false);
  const locked = disabled || readOnly;

  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (el && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value, sourceMode]);

  const exec = (cmd: string, arg?: string) => {
    if (locked || sourceMode) return;
    editorRef.current?.focus();
    document.execCommand(cmd, false, arg);
    onChange(editorRef.current?.innerHTML ?? "");
  };

  const insertLink = () => {
    if (locked || sourceMode || typeof window === "undefined") return;
    const url = window.prompt("Enter link URL (https://, mailto:, or #):");
    if (!url) return;
    const trimmed = url.trim();
    if (/^(https?:\/\/|mailto:|#)/i.test(trimmed)) {
      exec("createLink", trimmed);
    }
  };

  const insertImage = () => {
    if (locked || sourceMode || typeof window === "undefined") return;
    const url = window.prompt("Enter image URL (https://):");
    if (!url) return;
    const trimmed = url.trim();
    if (/^https?:\/\//i.test(trimmed)) {
      exec("insertImage", trimmed);
    }
  };

  return (
    <div className={`ui-html-editor ${className}`.trim()} style={style} {...rest}>
      <div role="toolbar" aria-label="Formatting" className="ui-html-editor__toolbar">
        <select
          aria-label="Heading level"
          disabled={locked || sourceMode}
          defaultValue="P"
          onChange={(e) => {
            exec("formatBlock", e.target.value);
          }}
          className="ui-input ui-html-editor__select"
        >
          <option value="P">Paragraph</option>
          <option value="H1">Heading 1</option>
          <option value="H2">Heading 2</option>
          <option value="H3">Heading 3</option>
        </select>
        {COMMANDS.map((c) => (
          <Button
            key={c.cmd}
            type="button"
            size="sm"
            disabled={locked || sourceMode}
            title={c.title}
            aria-label={c.title}
            onMouseDown={(e) => {
              e.preventDefault();
              exec(c.cmd);
            }}
          >
            {c.label}
          </Button>
        ))}
        <Button
          type="button"
          size="sm"
          disabled={locked || sourceMode}
          title="Insert link"
          aria-label="Insert link"
          onMouseDown={(e) => {
            e.preventDefault();
            insertLink();
          }}
        >
          Link
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={locked || sourceMode}
          title="Insert image"
          aria-label="Insert image"
          onMouseDown={(e) => {
            e.preventDefault();
            insertImage();
          }}
        >
          Image
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={disabled}
          aria-pressed={sourceMode}
          title="Toggle HTML source"
          onClick={() => setSourceMode((v) => !v)}
        >
          {"</>"}
        </Button>
      </div>
      {sourceMode ? (
        <textarea
          aria-label="HTML source"
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(e) => {
            if (!readOnly) onChange(e.target.value);
          }}
          className="ui-textarea ui-input--mono ui-html-editor__source"
          style={{ minHeight }}
        />
      ) : (
        <div
          ref={editorRef}
          role="textbox"
          aria-multiline="true"
          aria-label="Rich text editor"
          aria-disabled={disabled || undefined}
          aria-readonly={readOnly || undefined}
          contentEditable={!locked}
          suppressContentEditableWarning
          onInput={() => {
            if (!locked) onChange(editorRef.current?.innerHTML ?? "");
          }}
          className="ui-html-editor__content"
          style={{ minHeight }}
        />
      )}
    </div>
  );
}
