import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type ClipboardEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Button } from "./Button.js";

export type HtmlEditorMode = "design" | "source";

export interface HtmlEditorHandle {
  focus: () => void;
  execCommand: (command: string, value?: string) => void;
}

export interface HtmlEditorProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onPaste"> {
  /** HTML content rendered into the editor. Callers must sanitize untrusted HTML (e.g. with DOMPurify) before passing it. */
  value: string;
  onChange: (html: string) => void;
  minHeight?: number;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  showToolbar?: boolean;
  mode?: HtmlEditorMode;
  defaultMode?: HtmlEditorMode;
  toolbarExtra?: ReactNode;
  onModeChange?: (mode: HtmlEditorMode) => void;
  onExecute?: (command: string, value?: string) => void;
  /** Intercept paste events. If a string is returned, it is passed straight to `insertHTML`, so callers must sanitize untrusted HTML (e.g. with DOMPurify). */
  onPaste?: (html: string) => string | void;
  onUploadImage?: (file: File) => Promise<string>;
}

const COMMANDS = [
  { cmd: "bold", label: "B", title: "Bold" },
  { cmd: "italic", label: "I", title: "Italic" },
  { cmd: "underline", label: "U", title: "Underline" },
  { cmd: "strikeThrough", label: "S", title: "Strikethrough" },
  { cmd: "subscript", label: "X₂", title: "Subscript" },
  { cmd: "superscript", label: "X²", title: "Superscript" },
  { cmd: "justifyLeft", label: "Left", title: "Align left" },
  { cmd: "justifyCenter", label: "Center", title: "Align center" },
  { cmd: "justifyRight", label: "Right", title: "Align right" },
  { cmd: "justifyFull", label: "Justify", title: "Justify" },
  { cmd: "indent", label: "Indent", title: "Indent" },
  { cmd: "outdent", label: "Outdent", title: "Outdent" },
  { cmd: "insertUnorderedList", label: "• List", title: "Bullet list" },
  { cmd: "insertOrderedList", label: "1. List", title: "Numbered list" },
  { cmd: "unlink", label: "Unlink", title: "Remove link" },
  { cmd: "removeFormat", label: "Clear", title: "Remove formatting" },
  { cmd: "undo", label: "Undo", title: "Undo" },
  { cmd: "redo", label: "Redo", title: "Redo" },
];

export const HtmlEditor = forwardRef<HtmlEditorHandle, HtmlEditorProps>(function HtmlEditor(
  {
    value,
    onChange,
    minHeight = 160,
    disabled = false,
    readOnly = false,
    visible = true,
    showToolbar = true,
    mode: controlledMode,
    defaultMode = "design",
    toolbarExtra,
    onModeChange,
    onExecute,
    onPaste,
    onUploadImage,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const editorRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedRangeRef = useRef<Range | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;
  const [innerMode, setInnerMode] = useState<HtmlEditorMode>(defaultMode);
  const [promptKind, setPromptKind] = useState<"link" | "image" | null>(null);
  const [promptUrl, setPromptUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);

  const activeMode = controlledMode !== undefined ? controlledMode : innerMode;
  const sourceMode = activeMode === "source";
  const locked = disabled || readOnly;

  const setMode = (next: HtmlEditorMode) => {
    if (controlledMode === undefined) setInnerMode(next);
    onModeChange?.(next);
  };

  useEffect(() => {
    if (sourceMode) return;
    const el = editorRef.current;
    if (el && el.innerHTML !== value) {
      el.innerHTML = value;
    }
  }, [value, sourceMode]);

  const saveSelection = useCallback(() => {
    const el = editorRef.current;
    const sel = typeof window !== "undefined" ? window.getSelection() : null;
    if (!el || !sel || sel.rangeCount === 0) {
      savedRangeRef.current = null;
      return;
    }
    const range = sel.getRangeAt(0);
    savedRangeRef.current = el.contains(range.commonAncestorContainer) ? range.cloneRange() : null;
  }, []);

  const exec = useCallback(
    (cmd: string, arg?: string) => {
      if (locked || sourceMode) return;
      const el = editorRef.current;
      el?.focus();
      if (savedRangeRef.current && typeof window !== "undefined") {
        const sel = window.getSelection();
        if (sel) {
          sel.removeAllRanges();
          sel.addRange(savedRangeRef.current);
        }
        savedRangeRef.current = null;
      }
      if (typeof document.execCommand === "function") {
        document.execCommand(cmd, false, arg);
      }
      onExecute?.(cmd, arg);
      onChange(el?.innerHTML ?? valueRef.current);
    },
    [locked, sourceMode, onExecute, onChange],
  );

  useImperativeHandle(
    ref,
    () => ({
      focus: () => {
        if (sourceMode) sourceRef.current?.focus();
        else editorRef.current?.focus();
      },
      execCommand: exec,
    }),
    [sourceMode, exec],
  );

  if (!visible) return null;

  const commitPrompt = () => {
    const trimmed = promptUrl.trim();
    if (promptKind === "link" && /^(https?:\/\/|mailto:|#)/i.test(trimmed)) {
      exec("createLink", trimmed);
    } else if (
      promptKind === "image" &&
      /^(https?:\/\/|data:image\/(?:png|jpe?g|gif|webp);base64,)/i.test(trimmed)
    ) {
      exec("insertImage", trimmed);
    }
    savedRangeRef.current = null;
    setPromptKind(null);
    setPromptUrl("");
  };

  const handleImageFile = async (file: File | null) => {
    if (!file || !onUploadImage || locked || sourceMode) return;
    setUploadingImage(true);
    try {
      const url = await onUploadImage(file);
      if (url) {
        exec("insertImage", url);
        savedRangeRef.current = null;
        setPromptKind(null);
        setPromptUrl("");
      }
    } finally {
      setUploadingImage(false);
    }
  };

  const handlePaste = (e: ClipboardEvent<HTMLDivElement>) => {
    if (!onPaste || locked) return;
    const rawHtml =
      e.clipboardData.getData("text/html") || e.clipboardData.getData("text/plain");
    const transformed = onPaste(rawHtml);
    if (typeof transformed === "string") {
      e.preventDefault();
      exec("insertHTML", transformed);
    }
  };

  return (
    <div className={`dx-html-editor ${className}`.trim()} style={style} {...rest}>
      {showToolbar ? (
        <div role="toolbar" aria-label="Formatting" className="dx-html-editor__toolbar">
          <select
            aria-label="Block format"
            disabled={locked || sourceMode}
            defaultValue="P"
            onMouseDown={saveSelection}
            onFocus={saveSelection}
            onChange={(e) => {
              exec("formatBlock", e.target.value);
            }}
            className="dx-input dx-html-editor__select"
          >
            <option value="P">Paragraph</option>
            <option value="H1">Heading 1</option>
            <option value="H2">Heading 2</option>
            <option value="H3">Heading 3</option>
            <option value="BLOCKQUOTE">Blockquote</option>
            <option value="PRE">Code block</option>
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
              onClick={(e) => {
                if (e.detail === 0) exec(c.cmd);
              }}
            >
              {c.label}
            </Button>
          ))}
          <label className="dx-html-editor__color" title="Text color">
            <span className="dx-html-editor__color-label">A</span>
            <input
              type="color"
              aria-label="Text color"
              disabled={locked || sourceMode}
              onMouseDown={saveSelection}
              onFocus={saveSelection}
              onChange={(e) => exec("foreColor", e.target.value)}
              className="dx-html-editor__color-input"
            />
          </label>
          <label className="dx-html-editor__color" title="Highlight color">
            <span className="dx-html-editor__color-label">H</span>
            <input
              type="color"
              aria-label="Highlight color"
              disabled={locked || sourceMode}
              onMouseDown={saveSelection}
              onFocus={saveSelection}
              onChange={(e) => exec("hiliteColor", e.target.value)}
              className="dx-html-editor__color-input"
            />
          </label>
          <Button
            type="button"
            size="sm"
            disabled={locked || sourceMode}
            title="Insert link"
            aria-label="Insert link"
            onMouseDown={(e) => {
              e.preventDefault();
              saveSelection();
            }}
            onClick={() => {
              saveSelection();
              setPromptKind((prev) => (prev === "link" ? null : "link"));
              setPromptUrl("");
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
              saveSelection();
            }}
            onClick={() => {
              saveSelection();
              setPromptKind((prev) => (prev === "image" ? null : "image"));
              setPromptUrl("");
            }}
          >
            Image
          </Button>
          {toolbarExtra}
          <Button
            type="button"
            size="sm"
            disabled={disabled}
            aria-pressed={sourceMode}
            title="Toggle HTML source"
            onClick={() => setMode(sourceMode ? "design" : "source")}
          >
            {"</>"}
          </Button>
        </div>
      ) : null}

      {showToolbar && promptKind && !sourceMode ? (
        <div className="dx-html-editor__dialog-bar" role="region" aria-label={`Insert ${promptKind}`}>
          <input
            type="url"
            value={promptUrl}
            onChange={(e) => setPromptUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitPrompt();
              } else if (e.key === "Escape") {
                setPromptKind(null);
              }
            }}
            placeholder={
              promptKind === "link"
                ? "Enter link URL (https://, mailto:, or #)…"
                : "Enter image URL (https://)…"
            }
            aria-label={promptKind === "link" ? "Link URL" : "Image URL"}
            className="dx-input dx-input--sm dx-html-editor__dialog-input"
          />
          <Button size="sm" variant="filled" severity="primary" onClick={commitPrompt}>
            Insert
          </Button>
          {promptKind === "image" && onUploadImage ? (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="dx-file-input__native"
                onChange={(e) => {
                  void handleImageFile(e.target.files?.[0] ?? null);
                  e.target.value = "";
                }}
              />
              <Button
                size="sm"
                isBusy={uploadingImage}
                onClick={() => fileInputRef.current?.click()}
              >
                Upload
              </Button>
            </>
          ) : null}
          <Button size="sm" onClick={() => setPromptKind(null)}>
            Cancel
          </Button>
        </div>
      ) : null}

      {sourceMode ? (
        <textarea
          ref={sourceRef}
          aria-label="HTML source"
          value={value}
          disabled={disabled}
          readOnly={readOnly}
          onChange={(e) => {
            if (!readOnly) onChange(e.target.value);
          }}
          className="dx-textarea dx-input--mono dx-html-editor__source"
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
          onPaste={handlePaste}
          onInput={() => {
            if (!locked) onChange(editorRef.current?.innerHTML ?? "");
          }}
          className="dx-html-editor__content"
          style={{ minHeight }}
        />
      )}
    </div>
  );
});

HtmlEditor.displayName = "HtmlEditor";
