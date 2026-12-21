import { useEffect, useRef, useState, type FormEvent, type HTMLAttributes, type KeyboardEvent } from "react";
import { Button } from "../forms/Button.js";
import { Icon } from "../fundamentals/Icon.js";

export interface AiPromptProps extends Omit<HTMLAttributes<HTMLFormElement>, "onSubmit" | "onChange"> {
  value?: string;
  onChange?: (value: string) => void;
  onSubmit: (prompt: string, model?: string) => void;
  onStop?: () => void;
  placeholder?: string;
  suggestions?: string[];
  models?: string[];
  defaultModel?: string;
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
  models = [],
  defaultModel,
  isGenerating = false,
  disabled = false,
  submitLabel = "Send",
  className = "",
  style,
  ...rest
}: AiPromptProps) {
  const [internalValue, setInternalValue] = useState("");
  const [selectedModel, setSelectedModel] = useState(defaultModel ?? models[0] ?? "");
  const prevDefaultRef = useRef(defaultModel);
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

  const setValue = (next: string) => {
    if (controlledValue === undefined) setInternalValue(next);
    onChange?.(next);
  };

  const triggerSubmit = () => {
    const trimmed = currentValue.trim();
    if (!trimmed || disabled || isGenerating) return;
    onSubmit(trimmed, selectedModel || undefined);
    // Controlled parents own the value and reset it themselves; uncontrolled clears locally.
    if (controlledValue === undefined) setInternalValue("");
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

  return (
    <form
      onSubmit={handleSubmit}
      className={`ui-ai-prompt ${className}`.trim()}
      style={style}
      {...rest}
    >
      {suggestions.length > 0 ? (
        <div className="ui-ai-prompt__suggestions" role="group" aria-label="Suggested prompts">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={disabled || isGenerating}
              onClick={() => setValue(s)}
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
          ) : (
            <span />
          )}

          {isGenerating && onStop ? (
            <Button type="button" size="sm" variant="filled" severity="danger" onClick={onStop}>
              <Icon name="stop" size={14} />
              Stop
            </Button>
          ) : (
            <Button
              type="submit"
              size="sm"
              variant="filled" severity="primary"
              disabled={disabled || isGenerating || !currentValue.trim()}
            >
              <Icon name="arrow_upward" size={14} />
              {submitLabel}
            </Button>
          )}
        </div>
      </div>
    </form>
  );
}
