import {
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { Button } from "../forms/Button.js";

export type StepsTransition = "none" | "fade" | "slide";

export interface StepsRef {
  nextStep: () => Promise<boolean>;
  prevStep: () => Promise<boolean>;
  goToStep: (index: number) => Promise<boolean>;
}

export interface StepItem {
  id: string;
  label: string;
  description?: string;
  content?: ReactNode;
  disabled?: boolean;
  visible?: boolean;
  icon?: string | ReactNode;
  iconColor?: string;
  nextLabel?: string;
  prevLabel?: string;
  nextAriaLabel?: string;
  prevAriaLabel?: string;
}

export interface StepsProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  steps: StepItem[];
  activeIndex?: number;
  defaultIndex?: number;
  onChange?: (index: number) => void;
  canChange?: (nextIndex: number, currentIndex: number) => boolean | Promise<boolean>;
  onNextStep?: (
    nextIndex: number,
    currentIndex: number,
  ) => void | boolean | Promise<void | boolean>;
  onPrevStep?: (
    prevIndex: number,
    currentIndex: number,
  ) => void | boolean | Promise<void | boolean>;
  allowStepSelect?: boolean;
  showControls?: boolean;
  nextLabel?: string;
  prevLabel?: string;
  finishLabel?: string;
  nextAriaLabel?: string;
  prevAriaLabel?: string;
  finishAriaLabel?: string;
  transition?: StepsTransition;
  transitionDuration?: number;
  onFinish?: () => void;
  bordered?: boolean;
  ref?: Ref<StepsRef>;
}

function isPromiseLike<T>(value: unknown): value is PromiseLike<T> {
  return (
    typeof value === "object" &&
    value !== null &&
    "then" in value &&
    typeof (value as { then?: unknown }).then === "function"
  );
}

export function Steps({
  steps,
  activeIndex,
  defaultIndex = 0,
  onChange,
  canChange,
  onNextStep,
  onPrevStep,
  allowStepSelect = true,
  showControls = true,
  nextLabel = "Next",
  prevLabel = "Previous",
  finishLabel = "Finish",
  nextAriaLabel,
  prevAriaLabel,
  finishAriaLabel,
  transition = "none",
  transitionDuration = 200,
  onFinish,
  bordered = false,
  ref,
  className = "",
  style,
  ...rest
}: StepsProps) {
  const [internalIndex, setInternalIndex] = useState(defaultIndex);
  const current = activeIndex ?? internalIndex;
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [hasNavigated, setHasNavigated] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(current);

  const prevCurrentRef = useRef(current);
  const changeSeqRef = useRef(0);
  const stepBtnRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  useEffect(() => {
    if (prevCurrentRef.current !== current) {
      setDirection(current >= prevCurrentRef.current ? "forward" : "backward");
      setHasNavigated(true);
      prevCurrentRef.current = current;
      setFocusedIndex(current);
    }
  }, [current]);

  const visibleEntries = steps
    .map((step, index) => ({ step, index }))
    .filter(({ step }) => step.visible !== false);

  const findAdjacentEnabled = (from: number, stepDir: 1 | -1): number => {
    for (let i = from + stepDir; i >= 0 && i < steps.length; i += stepDir) {
      if (!steps[i]?.disabled && steps[i]?.visible !== false) return i;
    }
    return -1;
  };

  const prevEnabledIndex = findAdjacentEnabled(current, -1);
  const nextEnabledIndex = findAdjacentEnabled(current, 1);

  const commitGoTo = (idx: number) => {
    setDirection(idx >= current ? "forward" : "backward");
    setHasNavigated(true);
    prevCurrentRef.current = idx;
    setFocusedIndex(idx);
    if (activeIndex === undefined) setInternalIndex(idx);
    onChange?.(idx);
  };

  const goTo = (idx: number, navDir?: "next" | "prev"): Promise<boolean> => {
    if (idx < 0 || idx >= steps.length) return Promise.resolve(false);
    if (steps[idx]?.disabled || steps[idx]?.visible === false) {
      return Promise.resolve(false);
    }
    if (idx === current) return Promise.resolve(true);

    // Latest-navigation-wins guard: if a newer goTo() starts while an async
    // canChange/onNextStep/onPrevStep is in flight, discard the stale resolution
    // so slower requests cannot overwrite a more recent navigation.
    const seq = (changeSeqRef.current += 1);

    const runStepHook = (): boolean | Promise<boolean> => {
      const hook =
        navDir === "next"
          ? onNextStep
          : navDir === "prev"
            ? onPrevStep
            : undefined;
      if (!hook) {
        commitGoTo(idx);
        return true;
      }
      const hookRes = hook(idx, current);
      if (isPromiseLike<void | boolean>(hookRes)) {
        return Promise.resolve(hookRes).then((allowed) => {
          if (seq !== changeSeqRef.current || allowed === false) return false;
          commitGoTo(idx);
          return true;
        });
      }
      if (hookRes === false) return false;
      commitGoTo(idx);
      return true;
    };

    if (canChange) {
      const canRes = canChange(idx, current);
      if (isPromiseLike<boolean>(canRes)) {
        return Promise.resolve(canRes).then((allowed) => {
          if (seq !== changeSeqRef.current || !allowed) return false;
          return runStepHook();
        });
      }
      if (!canRes) return Promise.resolve(false);
    }

    const hookOutcome = runStepHook();
    return isPromiseLike<boolean>(hookOutcome)
      ? Promise.resolve(hookOutcome)
      : Promise.resolve(hookOutcome);
  };

  useImperativeHandle(ref, () => ({
    nextStep: () =>
      nextEnabledIndex >= 0
        ? goTo(nextEnabledIndex, "next")
        : Promise.resolve(false),
    prevStep: () =>
      prevEnabledIndex >= 0
        ? goTo(prevEnabledIndex, "prev")
        : Promise.resolve(false),
    goToStep: (index: number) => goTo(index),
  }));

  const isEntryFocusable = (entry: { step: StepItem; index: number }) =>
    !entry.step.disabled && (allowStepSelect || entry.index === current);

  const focusableVisibleEntries = visibleEntries.filter(isEntryFocusable);
  const rovingTargetIndex = focusableVisibleEntries.some(
    (e) => e.index === focusedIndex,
  )
    ? focusedIndex
    : focusableVisibleEntries.some((e) => e.index === current)
      ? current
      : (focusableVisibleEntries[0]?.index ?? -1);

  const focusEntry = (entryIndex: number) => {
    setFocusedIndex(entryIndex);
    stepBtnRefs.current[entryIndex]?.focus();
  };

  const handleHeaderKeyDown = (
    e: KeyboardEvent<HTMLButtonElement>,
    stepIndex: number,
  ) => {
    if (focusableVisibleEntries.length <= 1) return;
    const pos = focusableVisibleEntries.findIndex((e) => e.index === stepIndex);
    if (pos < 0) return;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      const next =
        focusableVisibleEntries[(pos + 1) % focusableVisibleEntries.length];
      focusEntry(next.index);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      const prev =
        focusableVisibleEntries[
          (pos - 1 + focusableVisibleEntries.length) %
            focusableVisibleEntries.length
        ];
      focusEntry(prev.index);
    } else if (e.key === "Home") {
      e.preventDefault();
      focusEntry(focusableVisibleEntries[0].index);
    } else if (e.key === "End") {
      e.preventDefault();
      focusEntry(
        focusableVisibleEntries[focusableVisibleEntries.length - 1].index,
      );
    }
  };

  const currentStep = steps[current];
  const resolvedPrevLabel = currentStep?.prevLabel ?? prevLabel;
  const resolvedNextLabel = currentStep?.nextLabel ?? nextLabel;
  const resolvedPrevAria = currentStep?.prevAriaLabel ?? prevAriaLabel;
  const resolvedNextAria = currentStep?.nextAriaLabel ?? nextAriaLabel;

  const panelClasses = [
    "dx-steps__panel",
    bordered ? "dx-steps__panel--bordered" : "",
    !hasNavigated ? "dx-steps__panel--initial" : "",
    transition === "fade" ? "dx-steps__panel--fade" : "",
    transition === "slide"
      ? direction === "forward"
        ? "dx-steps__panel--slide-forward"
        : "dx-steps__panel--slide-backward"
      : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={`dx-steps ${className}`.trim()} style={style} {...rest}>
      <ol className="dx-steps__list">
        {visibleEntries.map(({ step, index }, visiblePos) => {
          const isCompleted = index < current;
          const isActive = index === current;
          const buttonDisabled =
            Boolean(step.disabled) || (!allowStepSelect && !isActive);

          return (
            <li key={step.id} className="dx-steps__item">
              <button
                ref={(el) => {
                  stepBtnRefs.current[index] = el;
                }}
                type="button"
                disabled={buttonDisabled}
                tabIndex={index === rovingTargetIndex ? 0 : -1}
                aria-current={isActive ? "step" : undefined}
                onFocus={() => setFocusedIndex(index)}
                onKeyDown={(e) => handleHeaderKeyDown(e, index)}
                onClick={() => {
                  if (allowStepSelect) void goTo(index);
                }}
                className={`dx-steps__btn ${
                  !allowStepSelect ? "dx-steps__btn--static" : ""
                }`.trim()}
              >
                <span
                  className={`dx-steps__circle ${
                    isActive || isCompleted ? "dx-steps__circle--active" : ""
                  }`.trim()}
                >
                  {isCompleted ? (
                    <Icon name="check" size={13} />
                  ) : step.icon !== undefined &&
                    step.icon !== null &&
                    step.icon !== false ? (
                    renderIcon(step.icon, { size: 14, color: step.iconColor })
                  ) : (
                    visiblePos + 1
                  )}
                </span>
                <span className="dx-steps__text">
                  <span
                    className={`dx-steps__label ${
                      isActive ? "dx-steps__label--active" : ""
                    }`.trim()}
                  >
                    {step.label}
                  </span>
                  {step.description ? (
                    <span className="dx-steps__desc">{step.description}</span>
                  ) : null}
                </span>
              </button>
              {visiblePos < visibleEntries.length - 1 ? (
                <span
                  aria-hidden="true"
                  className={`dx-steps__connector ${
                    isCompleted ? "dx-steps__connector--completed" : ""
                  }`.trim()}
                />
              ) : null}
            </li>
          );
        })}
      </ol>

      {currentStep?.content !== undefined &&
      currentStep.content !== null &&
      currentStep.content !== false &&
      currentStep.content !== "" ? (
        <div
          key={transition !== "none" ? currentStep.id : undefined}
          className={panelClasses}
          style={
            transition !== "none"
              ? { animationDuration: `${transitionDuration}ms` }
              : undefined
          }
        >
          {currentStep.content}
        </div>
      ) : null}

      {showControls ? (
        <div className="dx-steps__controls">
          <Button
            disabled={prevEnabledIndex < 0}
            aria-label={resolvedPrevAria}
            onClick={() => {
              void goTo(prevEnabledIndex, "prev");
            }}
          >
            {resolvedPrevLabel}
          </Button>
          {nextEnabledIndex >= 0 ? (
            <Button
              variant="filled"
              severity="primary"
              aria-label={resolvedNextAria}
              onClick={() => {
                void goTo(nextEnabledIndex, "next");
              }}
            >
              {resolvedNextLabel}
            </Button>
          ) : (
            <Button
              variant="filled"
              severity="primary"
              aria-label={finishAriaLabel}
              onClick={onFinish}
            >
              {finishLabel}
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}
