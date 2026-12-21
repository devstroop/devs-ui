import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { Button } from "../forms/Button.js";
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { SpeechToTextButton } from "./SpeechToTextButton.js";

export interface AiPromptRefinement {
  id: string;
  label: string;
  prompt?: string;
  icon?: string | ReactNode;
}

export interface AiPromptProps
  extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange" | "onCopy"> {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit: (prompt: string, model?: string) => void;
  onStop?: () => void;
  placeholder?: string;
  suggestions?: string[];
  /** When true, clicking a suggestion chip immediately invokes `onSubmit`. */
  autoSubmitSuggestions?: boolean;
  models?: string[];
  defaultModel?: string;
  /** Optional editable context text shown above the prompt composer. */
  context?: string;
  onContextChange?: (context: string) => void;
  contextLabel?: string;
  contextPlaceholder?: string;
  /** Built-in output panel content. */
  output?: ReactNode;
  showOutput?: boolean;
  renderOutput?: (output: ReactNode) => ReactNode;
  outputLabel?: string;
  outputActions?: ReactNode;
  /** Refinement command chips rendered underneath the output panel. */
  refinements?: AiPromptRefinement[];
  onRefine?: (refinement: AiPromptRefinement, model?: string) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: (model?: string) => void;
  allowVoice?: boolean;
  voiceLang?: string;
  isGenerating?: boolean;
  disabled?: boolean;
  submitLabel?: string;
}

export function AiPrompt({
  value: controlledValue,
  onChange,
  onSubmit,
  onStop,
  placeholder = "Ask anything…",
  suggestions = [],
  autoSubmitSuggestions = false,
  models = [],
  defaultModel,
  context,
  onContextChange,
  contextLabel = "Context",
  contextPlaceholder = "Paste or enter context text…",
  output,
  showOutput,
  renderOutput,
  outputLabel = "Response",
  outputActions,
  refinements = [],
  onRefine,
  onCopy,
  onRegenerate,
  allowVoice = false,
  voiceLang = "en-US",
  isGenerating = false,
  disabled = false,
  submitLabel = "Send",
  className = "",
  style,
  ...rest
}: AiPromptProps) {
  const [internalValue, setInternalValue] = useState("");
  const [selectedModel, setSelectedModel] = useState(defaultModel ?? models[0] ?? "");
  const [copied, setCopied] = useState(false);
  const prevDefaultRef = useRef(defaultModel);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contextId = useId();
  const currentValue = controlledValue ?? internalValue;

  const modelsKey = models.join("\u0000");
  useEffect(() => {
    setSelectedModel((prev) => {
      if (defaultModel !== prevDefaultRef.current) {
        prevDefaultRef.current = defaultModel;
        if (defaultModel && (models.length === 0 || models.includes(defaultModel))) {
          return defaultModel;
        }
      }
      if (models.length > 0 && !models.includes(prev)) {
        if (defaultModel && models.includes(defaultModel)) return defaultModel;
        return models[0] ?? "";
      }
      return prev;
    });
  }, [defaultModel, modelsKey]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const setValue = (next: string) => {
    if (controlledValue === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const triggerSubmit = (overridePrompt?: string) => {
    const trimmed = (overridePrompt ?? currentValue).trim();
    if (!trimmed || disabled || isGenerating) return;
    onSubmit(trimmed, selectedModel || undefined);
    // Controlled parents own the value; override submissions preserve any unsubmitted draft.
    if (overridePrompt === undefined && controlledValue === undefined) {
      setInternalValue("");
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    triggerSubmit();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      triggerSubmit();
    }
  };

  const copyableText = typeof output === "string" && output.length > 0 ? output : null;

  const handleCopy = async () => {
    if (!copyableText) return;
    const writeText =
      typeof navigator !== "undefined" ? navigator.clipboard?.writeText : undefined;
    if (!writeText) {
      onCopy?.(copyableText);
      return;
    }
    try {
      await writeText.call(navigator.clipboard, copyableText);
      onCopy?.(copyableText);
      setCopied(true);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard write failed; do not report Copied.
    }
  };

  const hasOutput =
    showOutput ?? (output !== undefined && output !== null && output !== "");
  const showCopyButton = copyableText !== null;
  const showContext = context !== undefined || Boolean(onContextChange);

  return (
    <form
      onSubmit={handleSubmit}
      className={`ui-ai-prompt ${className}`.trim()}
      style={style}
      {...rest}
    >
      {showContext ? (
        <div className="ui-ai-prompt__context">
          <label htmlFor={contextId} className="ui-ai-prompt__context-label">
            {contextLabel}
          </label>
          <textarea
            id={contextId}
            rows={3}
            value={context ?? ""}
            disabled={disabled || isGenerating}
            readOnly={!onContextChange}
            onChange={(e) => onContextChange?.(e.target.value)}
            placeholder={contextPlaceholder}
            className="ui-ai-prompt__context-input"
          />
        </div>
      ) : null}

      {suggestions.length > 0 ? (
        <div className="ui-ai-prompt__suggestions" role="group" aria-label="Suggested prompts">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled || isGenerating}
              onClick={() => {
                if (autoSubmitSuggestions) {
                  triggerSubmit(s);
                } else {
                  setValue(s);
                }
              }}
              className="ui-ai-prompt__chip"
            >
              {s}
            </button>
          ))}
        </div>
      ) : null}

      <div className="ui-ai-prompt__box">
        <textarea
          rows={2}
          value={currentValue}
          disabled={disabled || isGenerating}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label={placeholder}
          className="ui-ai-prompt__textarea"
        />
        <div className="ui-ai-prompt__footer">
          <div className="ui-ai-prompt__footer-left">
            {models.length > 0 ? (
              <select
                aria-label="Model"
                value={selectedModel}
                disabled={disabled || isGenerating}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="ui-datafilter__select ui-ai-prompt__model"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : null}
            {allowVoice ? (
              <SpeechToTextButton
                lang={voiceLang}
                disabled={disabled || isGenerating}
                onFinalTranscript={(chunk) =>
                  setValue(currentValue ? `${currentValue} ${chunk.trim()}` : chunk.trim())
                }
              />
            ) : null}
          </div>

          {isGenerating && onStop ? (
            <Button type="button" size="sm" variant="filled" severity="danger" onClick={onStop}>
              <Icon name="stop" size={14} />
              Stop
            </Button>
          ) : (
            <Button
              type="submit"
              size="sm"
              variant="filled"
              severity="primary"
              disabled={disabled || isGenerating || !currentValue.trim()}
            >
              <Icon name="arrow_upward" size={14} />
              {submitLabel}
            </Button>
          )}
        </div>
      </div>

      {hasOutput ? (
        <div className="ui-ai-prompt__output" role="region" aria-label={outputLabel}>
          <div className="ui-ai-prompt__output-header">
            <span className="ui-ai-prompt__output-label">{outputLabel}</span>
            <div className="ui-ai-prompt__output-actions">
              {outputActions}
              {showCopyButton ? (
                <Button
                  type="button"
                  size="sm"
                  variant="text"
                  disabled={disabled || isGenerating}
                  onClick={handleCopy}
                >
                  <Icon name={copied ? "check" : "content_copy"} size={14} />
                  {copied ? "Copied" : "Copy"}
                </Button>
              ) : null}
              {onRegenerate ? (
                <Button
                  type="button"
                  size="sm"
                  variant="text"
                  disabled={disabled || isGenerating}
                  onClick={() => onRegenerate(selectedModel || undefined)}
                >
                  <Icon name="refresh" size={14} />
                  Regenerate
                </Button>
              ) : null}
            </div>
          </div>

          <div className="ui-ai-prompt__output-body">
            {renderOutput ? renderOutput(output) : output}
          </div>

          {refinements.length > 0 ? (
            <div
              className="ui-ai-prompt__refinements"
              role="group"
              aria-label="Refine response"
            >
              {refinements.map((ref) => (
                <button
                  key={ref.id}
                  type="button"
                  disabled={disabled || isGenerating}
                  className="ui-ai-prompt__chip"
                  onClick={() => {
                    if (onRefine) {
                      onRefine(ref, selectedModel || undefined);
                    } else {
                      triggerSubmit(ref.prompt ?? ref.label);
                    }
                  }}
                >
                  {ref.icon ? renderIcon(ref.icon, { size: 13 }) : null}
                  <span>{ref.label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </form>
  );
}
