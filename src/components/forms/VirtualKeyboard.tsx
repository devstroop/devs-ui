import { forwardRef, useState, type HTMLAttributes } from "react";

export type VirtualKeyboardLayoutName = "qwerty" | "qwertz" | "azerty" | "numeric";

export interface VirtualKeyboardProps extends HTMLAttributes<HTMLDivElement> {
  layout?: VirtualKeyboardLayoutName;
  type?: "inline" | "popup";
  placement?: "bottom" | "top";
  decimalSeparator?: string;
  customLayout?: string[][];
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
  onKey: (key: string) => void;
  onBackspace?: () => void;
  onEnter?: () => void;
  onTab?: () => void;
  onClear?: () => void;
  onClose?: () => void;
}

const QWERTY_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const QWERTZ_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["q", "w", "e", "r", "t", "z", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["y", "x", "c", "v", "b", "n", "m"],
];

const AZERTY_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["a", "z", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["q", "s", "d", "f", "g", "h", "j", "k", "l", "m"],
  ["w", "x", "c", "v", "b", "n"],
];

export const VirtualKeyboard = forwardRef<HTMLDivElement, VirtualKeyboardProps>(
  function VirtualKeyboard(
    {
      layout = "qwerty",
      type = "inline",
      placement = "bottom",
      decimalSeparator = ".",
      customLayout,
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

    if (!visible) return null;

    const numericRows = [
      ["1", "2", "3"],
      ["4", "5", "6"],
      ["7", "8", "9"],
      ["0", decimalSeparator],
    ];

    const alphaLayout = layout !== "numeric" && !customLayout;
    const rows =
      customLayout ??
      (layout === "numeric"
        ? numericRows
        : layout === "qwertz"
          ? QWERTZ_ROWS
          : layout === "azerty"
            ? AZERTY_ROWS
            : QWERTY_ROWS);
    const isPopup = type === "popup";

    return (
      <div
        ref={ref}
        role="group"
        aria-label={rest["aria-label"] ?? ariaLabel}
        className={[
          "ui-virtual-keyboard",
          isPopup ? "ui-virtual-keyboard--popup" : "",
          isPopup ? `ui-virtual-keyboard--${placement}` : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        {...rest}
      >
        {rows.map((row, idx) => (
          <div key={idx} className="ui-virtual-keyboard__row">
            {row.map((k, kIdx) => {
              const outKey = alphaLayout && shifted ? k.toUpperCase() : k;
              return (
                <button
                  key={`${k}-${kIdx}`}
                  type="button"
                  onClick={() => onKey(outKey)}
                  className="ui-btn ui-btn--sm ui-virtual-keyboard__key"
                >
                  {outKey}
                </button>
              );
            })}
          </div>
        ))}
        <div className="ui-virtual-keyboard__actions">
          {alphaLayout ? (
            <>
              <button
                type="button"
                aria-pressed={shifted}
                aria-label={shiftAriaLabel}
                className={`ui-btn ui-btn--sm ${shifted ? "ui-variant--filled ui-tone--primary" : ""}`.trim()}
                onClick={() => setShifted((s) => !s)}
              >
                Shift
              </button>
              {onTab ? (
                <button
                  type="button"
                  aria-label={tabAriaLabel}
                  className="ui-btn ui-btn--sm"
                  onClick={onTab}
                >
                  Tab
                </button>
              ) : null}
              <button
                type="button"
                aria-label={spaceAriaLabel}
                className="ui-btn ui-btn--sm ui-virtual-keyboard__space"
                onClick={() => onKey(" ")}
              >
                Space
              </button>
            </>
          ) : onTab ? (
            <button
              type="button"
              aria-label={tabAriaLabel}
              className="ui-btn ui-btn--sm"
              onClick={onTab}
            >
              Tab
            </button>
          ) : null}
          {onClear ? (
            <button
              type="button"
              aria-label={clearAriaLabel}
              className="ui-btn ui-btn--sm"
              onClick={onClear}
            >
              Clear
            </button>
          ) : null}
          {onBackspace ? (
            <button
              type="button"
              aria-label={backspaceAriaLabel}
              className="ui-btn ui-btn--sm"
              onClick={onBackspace}
            >
              ⌫
            </button>
          ) : null}
          {onEnter ? (
            <button
              type="button"
              aria-label={enterAriaLabel}
              className="ui-btn ui-btn--sm ui-variant--filled ui-tone--primary"
              onClick={onEnter}
            >
              Enter
            </button>
          ) : null}
          {onClose ? (
            <button
              type="button"
              aria-label={closeAriaLabel}
              className="ui-btn ui-btn--sm"
              onClick={onClose}
            >
              Close
            </button>
          ) : null}
        </div>
      </div>
    );
  },
);

VirtualKeyboard.displayName = "VirtualKeyboard";
