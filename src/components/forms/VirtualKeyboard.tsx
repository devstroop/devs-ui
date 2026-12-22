import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type FocusEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";

export type VirtualKeyboardLayoutName = "qwerty" | "qwertz" | "azerty" | "numeric" | "all";
export type VirtualKeyboardPlacement = "bottom" | "top" | "auto";

export interface VirtualKeyboardProps extends HTMLAttributes<HTMLDivElement> {
  /** Optional inputs to wrap. When provided, the keyboard auto-attaches to focused inputs inside. */
  children?: ReactNode;
  layout?: VirtualKeyboardLayoutName;
  type?: "inline" | "popup";
  placement?: VirtualKeyboardPlacement;
  /** Decimal separator inserted by `{decimal}`. Defaults to the active locale's decimal separator. */
  decimalSeparator?: string;
  customLayout?: string[][];
  customShiftLayout?: string[][];
  defaultShifted?: boolean;
  visible?: boolean;
  ariaLabel?: string;
  backspaceAriaLabel?: string;
  enterAriaLabel?: string;
  shiftAriaLabel?: string;
  spaceAriaLabel?: string;
  tabAriaLabel?: string;
  clearAriaLabel?: string;
  closeAriaLabel?: string;
  onKey?: (key: string) => void;
  onBackspace?: () => void;
  onEnter?: () => void;
  onTab?: () => void;
  onClear?: () => void;
  onClose?: () => void;
}

interface KeyboardLayoutDef {
  rows: string[][];
  shiftRows?: string[][];
}

const QWERTY_LAYOUT: KeyboardLayoutDef = {
  rows: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
    ["{shift}", "z", "x", "c", "v", "b", "n", "m", "{backspace}"],
    ["{clear}", ",", "{space}", ".", "{enter}"],
  ],
  shiftRows: [
    ["!", "@", "#", "$", "%", "^", "&", "*", "(", ")"],
    ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L"],
    ["{shift}", "Z", "X", "C", "V", "B", "N", "M", "{backspace}"],
    ["{clear}", ";", "{space}", ":", "{enter}"],
  ],
};

const QWERTZ_LAYOUT: KeyboardLayoutDef = {
  rows: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p", "ü"],
    ["a", "s", "d", "f", "g", "h", "j", "k", "l", "ö", "ä"],
    ["{shift}", "y", "x", "c", "v", "b", "n", "m", "ß", "{backspace}"],
    ["{clear}", ",", "{space}", ".", "{enter}"],
  ],
  shiftRows: [
    ["!", "\"", "§", "$", "%", "&", "/", "(", ")", "="],
    ["Q", "W", "E", "R", "T", "Z", "U", "I", "O", "P", "Ü"],
    ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ö", "Ä"],
    ["{shift}", "Y", "X", "C", "V", "B", "N", "M", "?", "{backspace}"],
    ["{clear}", ";", "{space}", ":", "{enter}"],
  ],
};

const AZERTY_LAYOUT: KeyboardLayoutDef = {
  rows: [
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
    ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"],
    ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"],
    ["{shift}", "w", "x", "c", "v", "b", "n", "'", "{backspace}"],
    ["{clear}", "é", "è", "ç", "à", "{space}", "{enter}"],
  ],
  shiftRows: [
    ["&", "é", "\"", "'", "(", "-", "è", "_", "ç", "à"],
    ["A", "Z", "E", "R", "T", "Y", "U", "I", "O", "P"],
    ["Q", "S", "D", "F", "G", "H", "J", "K", "L", "M"],
    ["{shift}", "W", "X", "C", "V", "B", "N", "?", "{backspace}"],
    ["{clear}", "!", ";", ":", "/", "{space}", "{enter}"],
  ],
};

const SPECIAL_TOKENS = new Set([
  "{backspace}",
  "{enter}",
  "{shift}",
  "{space}",
  "{tab}",
  "{clear}",
  "{close}",
  "{decimal}",
]);

function getLocaleDecimalSeparator(): string {
  try {
    return (
      new Intl.NumberFormat().formatToParts(1.1).find((p) => p.type === "decimal")?.value ?? "."
    );
  } catch {
    return ".";
  }
}

function makeNumericLayout(decimalSeparator: string): KeyboardLayoutDef {
  return {
    rows: [
      ["7", "8", "9"],
      ["4", "5", "6"],
      ["1", "2", "3"],
      ["-", "0", decimalSeparator],
      ["{clear}", "{backspace}", "{enter}"],
    ],
  };
}

function isEditableInput(el: EventTarget | null): el is HTMLInputElement | HTMLTextAreaElement {
  if (el instanceof HTMLTextAreaElement) return !el.disabled && !el.readOnly;
  if (el instanceof HTMLInputElement) {
    const type = el.type.toLowerCase();
    const nonText = new Set([
      "checkbox",
      "radio",
      "button",
      "submit",
      "reset",
      "file",
      "color",
      "range",
      "hidden",
    ]);
    return !nonText.has(type) && !el.disabled && !el.readOnly;
  }
  return false;
}

function setNativeValue(el: HTMLInputElement | HTMLTextAreaElement, nextValue: string) {
  const proto =
    el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : HTMLInputElement.prototype;
  const descriptor = Object.getOwnPropertyDescriptor(proto, "value");
  if (descriptor?.set) {
    descriptor.set.call(el, nextValue);
  } else {
    el.value = nextValue;
  }
  el.dispatchEvent(new Event("input", { bubbles: true }));
  el.dispatchEvent(new Event("change", { bubbles: true }));
}

function getSelectionBounds(el: HTMLInputElement | HTMLTextAreaElement): [number, number] {
  try {
    const start = el.selectionStart ?? el.value.length;
    const end = el.selectionEnd ?? start;
    return [start, end];
  } catch {
    return [el.value.length, el.value.length];
  }
}

function setSelectionPos(el: HTMLInputElement | HTMLTextAreaElement, pos: number) {
  try {
    el.setSelectionRange(pos, pos);
  } catch {
    // Inputs like type="number" or type="email" throw on setSelectionRange in some browsers.
  }
}

export const VirtualKeyboard = forwardRef<HTMLDivElement, VirtualKeyboardProps>(
  function VirtualKeyboard(
    {
      children,
      layout = "qwerty",
      type = "inline",
      placement = "bottom",
      decimalSeparator,
      customLayout,
      customShiftLayout,
      defaultShifted = false,
      visible = true,
      ariaLabel = "Virtual keyboard",
      backspaceAriaLabel = "Backspace",
      enterAriaLabel = "Enter",
      shiftAriaLabel = "Shift",
      spaceAriaLabel = "Space",
      tabAriaLabel = "Tab",
      clearAriaLabel = "Clear",
      closeAriaLabel = "Close keyboard",
      onKey,
      onBackspace,
      onEnter,
      onTab,
      onClear,
      onClose,
      className = "",
      style,
      ...rest
    },
    ref,
  ) {
    const [shifted, setShifted] = useState(defaultShifted);
    const [open, setOpen] = useState(type === "inline");
    const [autoPos, setAutoPos] = useState<{ top: number; left: number } | null>(null);
    const hostRef = useRef<HTMLDivElement>(null);
    const activeInputRef = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

    const hasChildren = children !== undefined && children !== null;
    const isPopup = type === "popup";
    const resolvedDecimal = useMemo(
      () => decimalSeparator ?? getLocaleDecimalSeparator(),
      [decimalSeparator],
    );

    const updateAutoPosition = useCallback((el: HTMLElement | null) => {
      if (!el || typeof window === "undefined") return;
      const rect = el.getBoundingClientRect();
      const belowTop = rect.bottom + 8;
      const left = Math.max(8, Math.min(rect.left, window.innerWidth - 340));
      const top =
        belowTop + 260 > window.innerHeight && rect.top > 260
          ? Math.max(8, rect.top - 260)
          : belowTop;
      setAutoPos({ top, left });
    }, []);

    useEffect(() => {
      if (!isPopup) {
        setOpen(true);
        return;
      }
      if (!hasChildren) {
        setOpen(true);
      } else {
        setOpen(false);
      }
    }, [isPopup, hasChildren]);

    useEffect(() => {
      if (!hasChildren || !isPopup || !open) return;
      const handleOutside = (e: PointerEvent) => {
        if (hostRef.current && !hostRef.current.contains(e.target as Node)) {
          setOpen(false);
          onClose?.();
        }
      };
      document.addEventListener("pointerdown", handleOutside);
      return () => document.removeEventListener("pointerdown", handleOutside);
    }, [hasChildren, isPopup, open, onClose]);

    useEffect(() => {
      if (!hasChildren || !isPopup || !open || placement !== "auto") return;
      const reposition = () => updateAutoPosition(activeInputRef.current);
      reposition();
      window.addEventListener("resize", reposition);
      window.addEventListener("scroll", reposition, true);
      return () => {
        window.removeEventListener("resize", reposition);
        window.removeEventListener("scroll", reposition, true);
      };
    }, [hasChildren, isPopup, open, placement, updateAutoPosition]);

    const getTargetInput = useCallback((): HTMLInputElement | HTMLTextAreaElement | null => {
      const current = activeInputRef.current;
      if (current && document.contains(current) && isEditableInput(current)) return current;
      const host = hostRef.current;
      if (!host) return null;
      const candidates = host.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
        "input, textarea",
      );
      for (const el of candidates) {
        if (isEditableInput(el)) {
          activeInputRef.current = el;
          return el;
        }
      }
      return null;
    }, []);

    const handleKey = useCallback(
      (key: string) => {
        if (hasChildren) {
          const target = getTargetInput();
          if (target) {
            const [start, end] = getSelectionBounds(target);
            const next = target.value.slice(0, start) + key + target.value.slice(end);
            setNativeValue(target, next);
            setSelectionPos(target, start + key.length);
            target.focus();
          }
        }
        onKey?.(key);
      },
      [hasChildren, getTargetInput, onKey],
    );

    const handleBackspace = useCallback(() => {
      if (hasChildren) {
        const target = getTargetInput();
        if (target) {
          const [start, end] = getSelectionBounds(target);
          if (start !== end) {
            setNativeValue(target, target.value.slice(0, start) + target.value.slice(end));
            setSelectionPos(target, start);
          } else if (start > 0) {
            setNativeValue(target, target.value.slice(0, start - 1) + target.value.slice(end));
            setSelectionPos(target, start - 1);
          }
          target.focus();
        }
      }
      onBackspace?.();
    }, [hasChildren, getTargetInput, onBackspace]);

    const handleClear = useCallback(() => {
      if (hasChildren) {
        const target = getTargetInput();
        if (target) {
          setNativeValue(target, "");
          setSelectionPos(target, 0);
          target.focus();
        }
      }
      onClear?.();
    }, [hasChildren, getTargetInput, onClear]);

    const handleTab = useCallback(() => {
      if (hasChildren && hostRef.current) {
        const candidates = Array.from(
          hostRef.current.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
            "input, textarea",
          ),
        ).filter((el) => isEditableInput(el));
        if (candidates.length > 0) {
          const current = getTargetInput();
          const idx = current ? candidates.indexOf(current) : -1;
          const next = candidates[(idx + 1) % candidates.length];
          activeInputRef.current = next;
          next.focus();
          if (placement === "auto") updateAutoPosition(next);
        }
      }
      onTab?.();
    }, [hasChildren, getTargetInput, placement, updateAutoPosition, onTab]);

    const handleEnter = useCallback(() => {
      if (hasChildren) {
        const target = getTargetInput();
        if (target instanceof HTMLTextAreaElement) {
          handleKey("\n");
        }
      }
      onEnter?.();
    }, [hasChildren, getTargetInput, handleKey, onEnter]);

    const handleClose = useCallback(() => {
      if (isPopup && hasChildren) setOpen(false);
      onClose?.();
    }, [isPopup, hasChildren, onClose]);

    const handleFocusCapture = (e: FocusEvent<HTMLDivElement>) => {
      if (!isEditableInput(e.target)) return;
      activeInputRef.current = e.target;
      if (isPopup) {
        if (placement === "auto") updateAutoPosition(e.target);
        setOpen(true);
      }
    };

    if (!visible) {
      return hasChildren ? <div className="dx-virtual-keyboard-host">{children}</div> : null;
    }

    const numericLayout = makeNumericLayout(resolvedDecimal);
    const sections: KeyboardLayoutDef[] = customLayout
      ? [{ rows: customLayout, shiftRows: customShiftLayout }]
      : layout === "numeric"
        ? [numericLayout]
        : layout === "qwertz"
          ? [QWERTZ_LAYOUT]
          : layout === "azerty"
            ? [AZERTY_LAYOUT]
            : layout === "all"
              ? [QWERTY_LAYOUT, numericLayout]
              : [QWERTY_LAYOUT];

    const hasInlineSpecial = sections.some((section) =>
      section.rows.some((row) => row.some((token) => SPECIAL_TOKENS.has(token))),
    );
    const hasToken = (tok: string) =>
      sections.some((section) => section.rows.some((row) => row.includes(tok)));
    const isAlphaMode = layout !== "numeric" && !customLayout;

    const renderKey = (section: KeyboardLayoutDef, rowIdx: number, token: string, kIdx: number) => {
      switch (token) {
        case "{backspace}":
          return (
            <button
              key={`bs-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={backspaceAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action"
              onClick={handleBackspace}
            >
              ⌫
            </button>
          );
        case "{enter}":
          return (
            <button
              key={`enter-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={enterAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action"
              onClick={handleEnter}
            >
              ↵
            </button>
          );
        case "{shift}":
          return (
            <button
              key={`shift-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-pressed={shifted}
              aria-label={shiftAriaLabel}
              className={`dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action ${shifted ? "dx-variant--filled dx-tone--primary" : ""}`.trim()}
              onClick={() => setShifted((s) => !s)}
            >
              ⇧
            </button>
          );
        case "{space}":
          return (
            <button
              key={`space-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={spaceAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__space"
              onClick={() => handleKey(" ")}
            >
              ␣
            </button>
          );
        case "{tab}":
          return (
            <button
              key={`tab-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={tabAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action"
              onClick={handleTab}
            >
              ⇥
            </button>
          );
        case "{clear}":
          return (
            <button
              key={`clear-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={clearAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action"
              onClick={handleClear}
            >
              C
            </button>
          );
        case "{close}":
          return (
            <button
              key={`close-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={closeAriaLabel}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key dx-virtual-keyboard__key--action"
              onClick={handleClose}
            >
              ✕
            </button>
          );
        case "{decimal}":
          return (
            <button
              key={`dec-${rowIdx}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={resolvedDecimal}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key"
              onClick={() => handleKey(resolvedDecimal)}
            >
              {resolvedDecimal}
            </button>
          );
        default: {
          const rawShift = section.shiftRows?.[rowIdx]?.[kIdx];
          const shiftToken =
            rawShift && rawShift !== token && !SPECIAL_TOKENS.has(rawShift) ? rawShift : null;
          const hasShiftRow = Boolean(section.shiftRows);
          const outKey =
            shifted && shiftToken
              ? shiftToken
              : !hasShiftRow && isAlphaMode && shifted
                ? token.toUpperCase()
                : token;
          return (
            <button
              key={`${token}-${kIdx}`}
              type="button"
              tabIndex={-1}
              aria-label={shiftToken ? outKey : undefined}
              onClick={() => handleKey(outKey)}
              className="dx-btn dx-btn--sm dx-virtual-keyboard__key"
            >
              {shiftToken ? (
                <>
                  <span className="dx-virtual-keyboard__cap">{token}</span>
                  <span className="dx-virtual-keyboard__cap-shift" aria-hidden="true">
                    {shiftToken}
                  </span>
                </>
              ) : (
                outKey
              )}
            </button>
          );
        }
      }
    };

    const showExtraTab = Boolean(onTab && hasInlineSpecial && !hasToken("{tab}"));
    const showExtraClose = Boolean(
      hasInlineSpecial && !hasToken("{close}") && (onClose || (isPopup && hasChildren)),
    );

    const panelStyle =
      isPopup && placement === "auto" && autoPos
        ? { ...style, top: autoPos.top, left: autoPos.left }
        : style;

    const keyboardPanel =
      !hasChildren || !isPopup || open ? (
        <div
          ref={ref}
          role="group"
          aria-label={rest["aria-label"] ?? ariaLabel}
          className={[
            "dx-virtual-keyboard",
            isPopup ? "dx-virtual-keyboard--popup" : "",
            isPopup ? `dx-virtual-keyboard--${placement}` : "",
            shifted ? "dx-virtual-keyboard--shifted" : "",
            className,
          ]
            .filter(Boolean)
            .join(" ")}
          style={panelStyle}
          {...rest}
        >
          <div className="dx-virtual-keyboard__sections">
            {sections.map((section, sIdx) => (
              <div key={sIdx} className="dx-virtual-keyboard__section">
                {section.rows.map((row, rIdx) => (
                  <div key={rIdx} className="dx-virtual-keyboard__row">
                    {row.map((token, kIdx) => renderKey(section, rIdx, token, kIdx))}
                  </div>
                ))}
              </div>
            ))}
          </div>

          {!hasInlineSpecial ? (
            <div className="dx-virtual-keyboard__actions">
              {onTab ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={tabAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleTab}
                >
                  Tab
                </button>
              ) : null}
              {onClear ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={clearAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleClear}
                >
                  Clear
                </button>
              ) : null}
              {onBackspace ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={backspaceAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleBackspace}
                >
                  ⌫
                </button>
              ) : null}
              {onEnter ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={enterAriaLabel}
                  className="dx-btn dx-btn--sm dx-variant--filled dx-tone--primary"
                  onClick={handleEnter}
                >
                  Enter
                </button>
              ) : null}
              {onClose || (isPopup && hasChildren) ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={closeAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleClose}
                >
                  Close
                </button>
              ) : null}
            </div>
          ) : showExtraTab || showExtraClose ? (
            <div className="dx-virtual-keyboard__actions">
              {showExtraTab ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={tabAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleTab}
                >
                  Tab
                </button>
              ) : null}
              {showExtraClose ? (
                <button
                  type="button"
                  tabIndex={-1}
                  aria-label={closeAriaLabel}
                  className="dx-btn dx-btn--sm"
                  onClick={handleClose}
                >
                  Close
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null;

    if (!hasChildren) {
      return keyboardPanel;
    }

    return (
      <div
        ref={hostRef}
        className="dx-virtual-keyboard-host"
        onFocusCapture={handleFocusCapture}
      >
        {children}
        {keyboardPanel}
      </div>
    );
  },
);

VirtualKeyboard.displayName = "VirtualKeyboard";
