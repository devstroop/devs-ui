import { useState, type HTMLAttributes } from "react";

export interface VirtualKeyboardProps extends HTMLAttributes<HTMLDivElement> {
  layout?: "qwerty" | "numeric";
  defaultShifted?: boolean;
  onKey: (key: string) => void;
  onBackspace?: () => void;
  onEnter?: () => void;
}

const QWERTY_ROWS = [
  ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"],
  ["q", "w", "e", "r", "t", "y", "u", "i", "o", "p"],
  ["a", "s", "d", "f", "g", "h", "j", "k", "l"],
  ["z", "x", "c", "v", "b", "n", "m"],
];

const NUMERIC_ROWS = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["0", "."],
];

export function VirtualKeyboard({
  layout = "qwerty",
  defaultShifted = false,
  onKey,
  onBackspace,
  onEnter,
  className = "",
  style,
  ...rest
}: VirtualKeyboardProps) {
  const [shifted, setShifted] = useState(defaultShifted);
  const rows = layout === "numeric" ? NUMERIC_ROWS : QWERTY_ROWS;

  return (
    <div className={`ui-virtual-keyboard ${className}`.trim()} style={style} {...rest}>
      {rows.map((row, idx) => (
        <div key={idx} className="ui-virtual-keyboard__row">
          {row.map((k) => {
            const outKey = layout === "qwerty" && shifted ? k.toUpperCase() : k;
            return (
              <button
                key={k}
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
        {layout === "qwerty" ? (
          <>
            <button
              type="button"
              aria-pressed={shifted}
              className={`ui-btn ui-btn--sm ${shifted ? "ui-variant--filled ui-tone--primary" : ""}`.trim()}
              onClick={() => setShifted((s) => !s)}
            >
              Shift
            </button>
            <button
              type="button"
              className="ui-btn ui-btn--sm ui-virtual-keyboard__space"
              onClick={() => onKey(" ")}
            >
              Space
            </button>
          </>
        ) : null}
        {onBackspace ? (
          <button
            type="button"
            aria-label="Backspace"
            className="ui-btn ui-btn--sm"
            onClick={onBackspace}
          >
            ⌫
          </button>
        ) : null}
        {onEnter ? (
          <button type="button" className="ui-btn ui-btn--sm ui-variant--filled ui-tone--primary" onClick={onEnter}>
            Enter
          </button>
        ) : null}
      </div>
    </div>
  );
}
