import { useState, type HTMLAttributes, type ReactNode } from "react";
import { Icon } from "../fundamentals/Icon.js";
import { Button } from "../forms/Button.js";

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  content?: ReactNode;
  disabled?: boolean;
}

export interface StepsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  steps: StepItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  canChange?: (nextIndex: number, currentIndex: number) => boolean;
  allowStepSelect?: boolean;
  showControls?: boolean;
  nextLabel?: string;
  prevLabel?: string;
  finishLabel?: string;
  onFinish?: () => void;
}

export function Steps({
  steps,
  activeIndex,
  defaultIndex = 0,
  onChange,
  canChange,
  allowStepSelect = true,
  showControls = true,
  nextLabel = "Next",
  prevLabel = "Previous",
  finishLabel = "Finish",
  onFinish,
  className = "",
  style,
  ...rest
}: StepsProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const current = activeIndex ?? internalIndex;

  const findAdjacentEnabled = (from: number, step: 1 | -1): number => {
    for (let i = from + step; i >= 0 && i < steps.length; i += step) {
      if (!steps[i]?.disabled) return i;
    }
    return -1;
  };

  const prevEnabledIndex = findAdjacentEnabled(current, -1);
  const nextEnabledIndex = findAdjacentEnabled(current, 1);

  const goTo = (idx: number) => {
    if (idx < 0 || idx >= steps.length) return;
    if (steps[idx]?.disabled) return;
    if (idx !== current && canChange && !canChange(idx, current)) return;
    if (activeIndex === undefined) setInternalIndex(idx);
    onChange?.(idx);
  };

  const currentStep = steps[current];

  return (
    <div className={`ui-steps ${className}`.trim()} style={style} {...rest}>
      <ol className="ui-steps__list">
        {steps.map((step, idx) => {
          const isCompleted = idx < current;
          const isActive = idx === current;
          const buttonDisabled = Boolean(step.disabled) || (!allowStepSelect && !isActive);
          return (
            <li key={step.id} className="ui-steps__item">
              <button
                type="button"
                disabled={buttonDisabled}
                aria-current={isActive ? "step" : undefined}
                onClick={() => {
                  if (allowStepSelect) goTo(idx);
                }}
                className={`ui-steps__btn ${!allowStepSelect ? "ui-steps__btn--static" : ""}`.trim()}
              >
                <span
                  className={`ui-steps__circle ${
                    isActive || isCompleted ? "ui-steps__circle--active" : ""
                  }`.trim()}
                >
                  {isCompleted ? <Icon name="check" size={13} /> : idx + 1}
                </span>
                <span className="ui-steps__text">
                  <span
                    className={`ui-steps__label ${
                      isActive ? "ui-steps__label--active" : ""
                    }`.trim()}
                  >
                    {step.label}
                  </span>
                  {step.description ? (
                    <span className="ui-steps__desc">{step.description}</span>
                  ) : null}
                </span>
              </button>
              {idx < steps.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`ui-steps__connector ${
                    isCompleted ? "ui-steps__connector--completed" : ""
                  }`.trim()}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      {currentStep?.content !== undefined ? (
        <div className="ui-steps__panel">{currentStep.content}</div>
      ) : null}

      {showControls ? (
        <div className="ui-steps__controls">
          <Button
            disabled={prevEnabledIndex < 0}
            onClick={() => goTo(prevEnabledIndex)}
          >
            {prevLabel}
          </Button>
          {nextEnabledIndex >= 0 ? (
            <Button variant="filled" severity="primary" onClick={() => goTo(nextEnabledIndex)}>
              {nextLabel}
            </Button>
          ) : (
            <Button variant="filled" severity="primary" onClick={onFinish}>
              {finishLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
