import {
  forwardRef,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { Markdown } from "../data/Markdown.js";
import { Button } from "./Button.js";

export type MarkdownEditorMode = "write" | "preview" | "split";

export interface MarkdownEditorHandle {
  focus: () => void;
}

export interface MarkdownEditorProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  rows?: number;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  showToolbar?: boolean;
  mode?: MarkdownEditorMode;
  defaultMode?: MarkdownEditorMode;
  toolbarExtra?: ReactNode;
  onModeChange?: (mode: MarkdownEditorMode) => void;
  onExecute?: (command: string) => void;
}

const MAX_HISTORY = 50;

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  function MarkdownEditor(
    {
      value,
      onChange,
      placeholder = "Write Markdown…",
      minHeight = 180,
      rows,
      disabled = false,
      readOnly = false,
      visible = true,
      showToolbar = true,
      mode: controlledMode,
      defaultMode = "write",
      toolbarExtra,
      onModeChange,
      onExecute,
      className = "",
      style,
      ...rest
    },
    ref,
  ) {
    const [innerMode, setInnerMode] = useState<MarkdownEditorMode>(defaultMode);
    const [history, setHistory] = useState<{ past: string[]; future: string[] }>({
      past: [],
      future: [],
    });
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const mode = controlledMode !== undefined ? controlledMode : innerMode;
    const locked = disabled || readOnly;

    useImperativeHandle(
      ref,
      () => ({
        focus: () => textareaRef.current?.focus(),
      }),
      [],
    );

    if (!visible) return null;

    const setMode = (next: MarkdownEditorMode) => {
      if (controlledMode === undefined) setInnerMode(next);
      onModeChange?.(next);
    };

    const commit = (next: string) => {
      if (next === value) return;
      setHistory((h) => ({
        past: [...h.past.slice(-(MAX_HISTORY - 1)), value],
        future: [],
      }));
      onChange(next);
    };

    const undo = () => {
      if (locked || history.past.length === 0) return;
      onExecute?.("undo");
      const prev = history.past[history.past.length - 1];
      setHistory((h) => ({
        past: h.past.slice(0, -1),
        future: [value, ...h.future.slice(0, MAX_HISTORY - 1)],
      }));
      onChange(prev);
    };

    const redo = () => {
      if (locked || history.future.length === 0) return;
      onExecute?.("redo");
      const next = history.future[0];
      setHistory((h) => ({
        past: [...h.past.slice(-(MAX_HISTORY - 1)), value],
        future: h.future.slice(1),
      }));
      onChange(next);
    };

    const wrap = (command: string, prefix: string, suffix = prefix, fallback = "text") => {
      if (locked) return;
      onExecute?.(command);
      const el = textareaRef.current;
      if (!el) {
        commit(`${value}${value && !value.endsWith(" ") ? " " : ""}${prefix}${fallback}${suffix}`);
        return;
      }
      const start = el.selectionStart ?? value.length;
      const end = el.selectionEnd ?? value.length;
      const selected = value.slice(start, end) || fallback;
      const next = `${value.slice(0, start)}${prefix}${selected}${suffix}${value.slice(end)}`;
      commit(next);
      const nextStart = start + prefix.length;
      const nextEnd = nextStart + selected.length;
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(nextStart, nextEnd);
      });
    };

    const insertBlock = (command: string, snippet: string) => {
      if (locked) return;
      onExecute?.(command);
      const el = textareaRef.current;
      if (!el) {
        commit(`${value}${snippet}`);
        return;
      }
      const start = el.selectionStart ?? value.length;
      const end = el.selectionEnd ?? value.length;
      const next = `${value.slice(0, start)}${snippet}${value.slice(end)}`;
      commit(next);
      const caret = start + snippet.length;
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(caret, caret);
      });
    };

    const handleKeyDown = (e: ReactKeyboardEvent<HTMLTextAreaElement>) => {
      if (locked) return;
      const mod = e.metaKey || e.ctrlKey;
      if (!mod) return;
      const key = e.key.toLowerCase();
      if (key === "z" && !e.shiftKey) {
        e.preventDefault();
        undo();
      } else if ((key === "z" && e.shiftKey) || key === "y") {
        e.preventDefault();
        redo();
      } else if (key === "b") {
        e.preventDefault();
        wrap("bold", "**");
      } else if (key === "i") {
        e.preventDefault();
        wrap("italic", "*");
      } else if (key === "k") {
        e.preventDefault();
        wrap("link", "[", "](https://)", "link text");
      }
    };

    return (
      <div className={`ui-md-editor ${className}`.trim()} style={style} {...rest}>
        {showToolbar ? (
          <div role="toolbar" aria-label="Markdown formatting" className="ui-md-editor__toolbar">
            <div className="ui-md-editor__group">
              <Button
                size="sm"
                disabled={locked || history.past.length === 0}
                aria-label="Undo"
                title="Undo (Mod+Z)"
                onClick={undo}
              >
                Undo
              </Button>
              <Button
                size="sm"
                disabled={locked || history.future.length === 0}
                aria-label="Redo"
                title="Redo (Mod+Shift+Z)"
                onClick={redo}
              >
                Redo
              </Button>
              <Button size="sm" disabled={locked} aria-label="Heading 1" title="Heading 1" onClick={() => wrap("h1", "\n# ", "", "Heading")}>
                H1
              </Button>
              <Button size="sm" disabled={locked} aria-label="Heading 2" title="Heading 2" onClick={() => wrap("h2", "\n## ", "", "Heading")}>
                H2
              </Button>
              <Button size="sm" disabled={locked} aria-label="Heading 3" title="Heading 3" onClick={() => wrap("h3", "\n### ", "", "Heading")}>
                H3
              </Button>
              <Button size="sm" disabled={locked} aria-label="Bold" title="Bold (Mod+B)" onClick={() => wrap("bold", "**")}>
                B
              </Button>
              <Button size="sm" disabled={locked} aria-label="Italic" title="Italic (Mod+I)" onClick={() => wrap("italic", "*")}>
                I
              </Button>
              <Button size="sm" disabled={locked} aria-label="Strikethrough" title="Strikethrough" onClick={() => wrap("strikethrough", "~~")}>
                S
              </Button>
              <Button size="sm" disabled={locked} aria-label="Inline code" title="Inline code" onClick={() => wrap("code", "`")}>
                Code
              </Button>
              <Button size="sm" disabled={locked} aria-label="Code block" title="Code block" onClick={() => wrap("codeBlock", "\n```\n", "\n```\n", "code")}>
                {"</>"}
              </Button>
              <Button size="sm" disabled={locked} aria-label="Blockquote" title="Blockquote" onClick={() => wrap("blockquote", "\n> ", "", "quote")}>
                Quote
              </Button>
              <Button size="sm" disabled={locked} aria-label="Bullet list" title="Bullet list" onClick={() => wrap("bulletList", "\n- ", "")}>
                List
              </Button>
              <Button size="sm" disabled={locked} aria-label="Ordered list" title="Ordered list" onClick={() => wrap("orderedList", "\n1. ", "")}>
                1. List
              </Button>
              <Button size="sm" disabled={locked} aria-label="Task list" title="Task list" onClick={() => wrap("taskList", "\n- [ ] ", "", "task")}>
                Task
              </Button>
              <Button
                size="sm"
                disabled={locked}
                aria-label="Horizontal rule"
                title="Horizontal rule"
                onClick={() => insertBlock("horizontalRule", "\n\n---\n\n")}
              >
                HR
              </Button>
              <Button
                size="sm"
                disabled={locked}
                aria-label="Insert table"
                title="Insert table"
                onClick={() =>
                  insertBlock(
                    "table",
                    "\n\n| Column 1 | Column 2 | Column 3 |\n| --- | --- | --- |\n| Cell 1 | Cell 2 | Cell 3 |\n\n",
                  )
                }
              >
                Table
              </Button>
              <Button size="sm" disabled={locked} aria-label="Insert link" title="Insert link (Mod+K)" onClick={() => wrap("link", "[", "](https://)", "link text")}>
                Link
              </Button>
              <Button size="sm" disabled={locked} aria-label="Insert image" title="Insert image" onClick={() => wrap("image", "![", "](https://)", "alt text")}>
                Image
              </Button>
              {toolbarExtra}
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
        ) : null}

        <div
          className={`ui-md-editor__body ${mode === "split" ? "ui-md-editor__body--split" : ""}`.trim()}
          style={{ minHeight }}
        >
          {mode !== "preview" ? (
            <textarea
              ref={textareaRef}
              value={value}
              rows={rows}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={placeholder}
              aria-label="Markdown source"
              onKeyDown={handleKeyDown}
              onChange={(e) => {
                if (!readOnly) commit(e.target.value);
              }}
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
  },
);

MarkdownEditor.displayName = "MarkdownEditor";
