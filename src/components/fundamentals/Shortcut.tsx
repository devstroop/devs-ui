import {
  createContext,
  Fragment,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type RefObject,
} from "react";

export interface ShortcutRegistration {
  id: string;
  keys: string;
  description?: string;
  group?: string;
  enabled: boolean;
  scoped: boolean;
}

interface ShortcutRegistryActions {
  register: (entry: ShortcutRegistration) => void;
  unregister: (id: string) => void;
  handledEvents: WeakSet<KeyboardEvent>;
}

const ShortcutRegistryStateContext = createContext<readonly ShortcutRegistration[]>([]);
const ShortcutRegistryActionsContext = createContext<ShortcutRegistryActions | null>(null);

export interface ShortcutProviderProps {
  children: ReactNode;
}

export function ShortcutProvider({ children }: ShortcutProviderProps) {
  const [entries, setEntries] = useState<ShortcutRegistration[]>([]);
  const handledEventsRef = useRef<WeakSet<KeyboardEvent>>(new WeakSet());

  const register = useCallback((entry: ShortcutRegistration) => {
    setEntries((prev) => {
      const idx = prev.findIndex((item) => item.id === entry.id);
      if (idx === -1) return [...prev, entry];
      const existing = prev[idx];
      if (
        existing.keys === entry.keys &&
        existing.description === entry.description &&
        existing.group === entry.group &&
        existing.enabled === entry.enabled &&
        existing.scoped === entry.scoped
      ) {
        return prev;
      }
      const next = [...prev];
      next[idx] = entry;
      return next;
    });
  }, []);

  const unregister = useCallback((id: string) => {
    setEntries((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const actions = useMemo<ShortcutRegistryActions>(
    () => ({ register, unregister, handledEvents: handledEventsRef.current }),
    [register, unregister],
  );

  return (
    <ShortcutRegistryActionsContext.Provider value={actions}>
      <ShortcutRegistryStateContext.Provider value={entries}>
        {children}
      </ShortcutRegistryStateContext.Provider>
    </ShortcutRegistryActionsContext.Provider>
  );
}

export function useShortcutRegistry(): readonly ShortcutRegistration[] {
  return useContext(ShortcutRegistryStateContext);
}

export type ShortcutSize = "sm" | "md" | "lg";

export interface UseShortcutOptions {
  enabled?: boolean;
  /**
   * Controls whether the shortcut triggers while focus is inside an editable input.
   * - `undefined` (default): smart Radzen behavior — allows modifier shortcuts (`Ctrl`/`Alt`/`Meta`),
   *   `Escape`, and `F1`–`F12` inside inputs while ignoring bare printable keys.
   * - `true`: allows all shortcuts inside inputs.
   * - `false`: blocks all shortcuts inside inputs.
   */
  allowInInputs?: boolean;
  /**
   * Legacy alias for `allowInInputs`.
   * When explicitly set to `true`, blocks all shortcuts inside inputs (equivalent to `allowInInputs: false`).
   * When explicitly set to `false`, allows all shortcuts inside inputs (equivalent to `allowInInputs: true`).
   */
  ignoreInputs?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  allowRepeat?: boolean;
  applePlatform?: boolean;
  /** Maximum milliseconds allowed between keys in a sequence (e.g. `"G I"`). Defaults to `1000`. */
  sequenceTimeout?: number;
  /** Optional container ref to scope the shortcut to focus inside that element. */
  target?: RefObject<HTMLElement | null>;
  /** Ignore page-level shortcuts when a modal dialog is open. Defaults to `true`. */
  ignoreWhenModalOpen?: boolean;
  /** Human-readable description recorded in `ShortcutProvider` for cheat-sheets. */
  description?: string;
  /** Optional grouping label recorded in `ShortcutProvider`. */
  group?: string;
}

export interface ShortcutLabelProps extends HTMLAttributes<HTMLSpanElement> {
  keys: string | string[];
  size?: ShortcutSize;
  applePlatform?: boolean;
  /** Separator text rendered between keys in a sequence (e.g. `"G I"`). Defaults to `"then"`. */
  sequenceSeparator?: ReactNode;
  /** Separator text rendered between comma-separated alternative bindings. Defaults to `"or"`. */
  alternativeSeparator?: ReactNode;
}

export interface ShortcutProps extends HTMLAttributes<HTMLElement> {
  keys: string | string[];
  size?: ShortcutSize;
  onTrigger?: (event: KeyboardEvent) => void;
  enabled?: boolean;
  allowInInputs?: boolean;
  ignoreInputs?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  allowRepeat?: boolean;
  applePlatform?: boolean;
  sequenceTimeout?: number;
  target?: RefObject<HTMLElement | null>;
  ignoreWhenModalOpen?: boolean;
  description?: string;
  group?: string;
  sequenceSeparator?: ReactNode;
  alternativeSeparator?: ReactNode;
  /** When children are provided, Shortcut acts as a scoped container listening only while focus is inside. */
  children?: ReactNode;
}

interface ParsedChord {
  needMeta: boolean;
  needCtrl: boolean;
  needAlt: boolean;
  needShift: boolean;
  mainKey: string;
  rawTokens: string[];
}

const MODIFIER_TOKENS = new Set([
  "cmd",
  "meta",
  "⌘",
  "ctrl",
  "control",
  "⌃",
  "mod",
  "alt",
  "option",
  "⌥",
  "shift",
  "⇧",
]);

const KEY_ALIASES: Record<string, string> = {
  esc: "escape",
  escape: "escape",
  return: "enter",
  enter: "enter",
  space: " ",
  spacebar: " ",
  up: "arrowup",
  arrowup: "arrowup",
  down: "arrowdown",
  arrowdown: "arrowdown",
  left: "arrowleft",
  arrowleft: "arrowleft",
  right: "arrowright",
  arrowright: "arrowright",
  del: "delete",
  delete: "delete",
  bs: "backspace",
  backspace: "backspace",
  tab: "tab",
  plus: "+",
};

function canonicalKeyName(token: string): string {
  const lower = token.trim().toLowerCase();
  return KEY_ALIASES[lower] ?? lower;
}

function codeToCanonicalKey(code: string): string | null {
  if (!code) return null;
  if (code.startsWith("Key") && code.length === 4) {
    return code.slice(3).toLowerCase();
  }
  if (code.startsWith("Digit") && code.length === 6) {
    return code.slice(5);
  }
  if (code === "Space") return " ";
  if (code === "Escape") return "escape";
  if (code === "Enter" || code === "NumpadEnter") return "enter";
  if (code === "Backspace") return "backspace";
  if (code === "Tab") return "tab";
  if (code === "Delete") return "delete";
  if (code.startsWith("Arrow")) return code.toLowerCase();
  if (/^F([1-9]|1[0-2])$/.test(code)) return code.toLowerCase();
  const punctuation: Record<string, string> = {
    Minus: "-",
    Equal: "=",
    BracketLeft: "[",
    BracketRight: "]",
    Backslash: "\\",
    Semicolon: ";",
    Quote: "'",
    Backquote: "`",
    Comma: ",",
    Period: ".",
    Slash: "/",
  };
  return punctuation[code] ?? null;
}

function isApplePlatform(): boolean {
  if (typeof navigator === "undefined") return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.platform ??
    navigator.userAgent;
  return /mac|iphone|ipad|ipod/i.test(platform);
}

function formatToken(token: string, apple: boolean): string {
  const lower = token.toLowerCase();
  if (lower === "mod") return apple ? "⌘" : "Ctrl";
  if (apple) {
    if (lower === "cmd" || lower === "meta") return "⌘";
    if (lower === "alt" || lower === "option") return "⌥";
    if (lower === "shift") return "⇧";
    if (lower === "ctrl" || lower === "control") return "⌃";
  }
  return token;
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function isFunctionKey(key: string): boolean {
  return /^f([1-9]|1[0-2])$/i.test(key);
}

function isAllowedInInputsSmart(chord: ParsedChord): boolean {
  if (chord.needCtrl || chord.needAlt || chord.needMeta) return true;
  if (chord.mainKey === "escape") return true;
  if (isFunctionKey(chord.mainKey)) return true;
  return false;
}

function isModalOpenOutside(scopeEl: HTMLElement | null): boolean {
  if (typeof document === "undefined") return false;
  const modals = document.querySelectorAll<HTMLElement>(
    '[role="dialog"][aria-modal="true"], dialog[open]',
  );
  if (modals.length === 0) return false;
  if (!scopeEl) return true;
  for (const modal of modals) {
    if (modal === scopeEl || modal.contains(scopeEl) || scopeEl.contains(modal)) {
      return false;
    }
  }
  return true;
}

/**
 * Parses `keys` into: alternatives -> sequence of chords -> tokens.
 * - `keys = ["Ctrl", "Shift", "P"]` => single alternative, single chord `["Ctrl", "Shift", "P"]`
 * - `keys = "G I"` => single alternative, 2-step sequence `[["G"], ["I"]]`
 * - `keys = "Ctrl+Y, Ctrl+Shift+Z"` => 2 alternatives
 */
function splitChord(chord: string): string[] {
  const trimmed = chord.trim();
  if (!trimmed) return [];
  const tokens: string[] = [];
  let buf = "";
  let expectLiteralPlus = true;
  for (let i = 0; i < trimmed.length; i += 1) {
    if (trimmed[i] === "+") {
      const left = buf.trim();
      buf = "";
      if (left) {
        tokens.push(left);
        expectLiteralPlus = true;
      } else if (expectLiteralPlus) {
        tokens.push("+");
        expectLiteralPlus = false;
      }
    } else {
      buf += trimmed[i];
    }
  }
  const tail = buf.trim();
  if (tail) tokens.push(tail);
  return tokens;
}

function parseBindings(keys: string | string[]): string[][][] {
  if (Array.isArray(keys)) {
    const cleaned = keys.flatMap((k) => splitChord(k));
    return cleaned.length > 0 ? [[cleaned]] : [];
  }
  return keys
    .split(",")
    .map((alt) => alt.trim())
    .filter(Boolean)
    .map((alt) =>
      alt
        .split(/\s+/)
        .map((step) =>
          step
            .split("+")
            .map((t) => t.trim())
            .filter(Boolean),
        )
        .filter((step) => step.length > 0),
    )
    .filter((seq) => seq.length > 0);
}

function compileBindings(keys: string | string[], apple: boolean): ParsedChord[][] {
  const raw = parseBindings(keys);
  const compiled: ParsedChord[][] = [];

  for (const seq of raw) {
    const chords: ParsedChord[] = [];
    let valid = true;
    for (const rawTokens of seq) {
      const lower = rawTokens.map((t) => t.toLowerCase());
      const wantMeta = lower.some((t) => t === "cmd" || t === "meta" || t === "⌘");
      const wantCtrl = lower.some((t) => t === "ctrl" || t === "control" || t === "⌃");
      const wantMod = lower.includes("mod");
      const wantAlt = lower.some((t) => t === "alt" || t === "option" || t === "⌥");
      const wantShift = lower.some((t) => t === "shift" || t === "⇧");
      const mainRaw = lower.find((t) => !MODIFIER_TOKENS.has(t));
      if (!mainRaw) {
        valid = false;
        break;
      }
      chords.push({
        needMeta: wantMeta || (wantMod && apple),
        needCtrl: wantCtrl || (wantMod && !apple),
        needAlt: wantAlt,
        needShift: wantShift,
        mainKey: canonicalKeyName(mainRaw),
        rawTokens,
      });
    }
    if (valid && chords.length > 0) {
      compiled.push(chords);
    }
  }
  return compiled;
}

function matchesChord(e: KeyboardEvent, chord: ParsedChord): boolean {
  if (chord.needMeta !== e.metaKey) return false;
  if (chord.needCtrl !== e.ctrlKey) return false;
  if (chord.needAlt !== e.altKey) return false;
  if (chord.needShift !== e.shiftKey) return false;

  const eventKey = canonicalKeyName(e.key);
  if (eventKey === chord.mainKey) return true;

  // Physical key fallback for non-Latin keyboard layouts
  const physicalKey = codeToCanonicalKey(e.code);
  if (physicalKey && physicalKey === chord.mainKey) return true;

  return false;
}

function isModifierOnlyEvent(e: KeyboardEvent): boolean {
  return (
    e.key === "Shift" ||
    e.key === "Control" ||
    e.key === "Alt" ||
    e.key === "Meta"
  );
}

export function useShortcut(
  keys: string | string[],
  onTrigger: ((event: KeyboardEvent) => void) | undefined,
  options: UseShortcutOptions = {},
) {
  const {
    enabled = true,
    allowInInputs,
    ignoreInputs,
    preventDefault = true,
    stopPropagation = false,
    allowRepeat = false,
    applePlatform,
    sequenceTimeout = 1000,
    target,
    ignoreWhenModalOpen = true,
    description,
    group,
  } = options;

  const registry = useContext(ShortcutRegistryActionsContext);
  const regId = useId();
  const isArrayKeys = Array.isArray(keys);
  const keysKey = isArrayKeys ? `\x01${keys.join("\0")}` : keys;
  const displayKeys = isArrayKeys ? keys.join("+") : keys;
  const hasTrigger = Boolean(onTrigger);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  // Register in ShortcutProvider when available
  useEffect(() => {
    if (!registry || !displayKeys.trim()) return;
    registry.register({
      id: regId,
      keys: displayKeys,
      description,
      group,
      enabled,
      scoped: target !== undefined,
    });
    return () => registry.unregister(regId);
  }, [registry, regId, displayKeys, description, group, enabled, target]);

  useEffect(() => {
    if (!enabled || !hasTrigger || typeof window === "undefined") return;
    const apple = applePlatform ?? isApplePlatform();
    const parsedInput: string | string[] = keysKey.startsWith("\x01")
      ? keysKey.slice(1).split("\0")
      : keysKey;
    const sequences = compileBindings(parsedInput, apple);
    if (sequences.length === 0) return;

    // Resolve input policy:
    // explicit allowInInputs takes precedence -> explicit ignoreInputs -> smart default ("smart")
    const inputPolicy: "all" | "none" | "smart" =
      allowInInputs !== undefined
        ? allowInInputs
          ? "all"
          : "none"
        : ignoreInputs !== undefined
          ? ignoreInputs
            ? "none"
            : "all"
          : "smart";

    // Track in-progress index for each alternative sequence
    const progress = new Array<number>(sequences.length).fill(0);
    let resetTimer: ReturnType<typeof setTimeout> | null = null;

    const resetProgress = () => {
      progress.fill(0);
      if (resetTimer !== null) {
        clearTimeout(resetTimer);
        resetTimer = null;
      }
    };

    const scheduleReset = () => {
      if (resetTimer !== null) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => {
        progress.fill(0);
        resetTimer = null;
      }, sequenceTimeout);
    };

    const isScoped = target !== undefined;
    const useCapture = isScoped || stopPropagation;
    const handledEvents = registry?.handledEvents;

    const handleKeyDown = (ev: Event) => {
      const e = ev as KeyboardEvent;
      if (isModifierOnlyEvent(e)) return;
      if (!allowRepeat && e.repeat) return;
      if (handledEvents?.has(e) || e.defaultPrevented) return;

      const scopeEl = isScoped ? (target.current ?? null) : null;
      if (isScoped && !scopeEl) return;

      if (ignoreWhenModalOpen && isModalOpenOutside(scopeEl)) return;

      if (scopeEl) {
        const active = document.activeElement;
        const targetNode = e.target instanceof Node ? e.target : null;
        const inside =
          (targetNode && scopeEl.contains(targetNode)) ||
          (active && scopeEl.contains(active));
        if (!inside) return;
      }

      const inInput = isEditableTarget(e.target);
      let anyAdvanced = false;
      let triggered = false;

      for (let i = 0; i < sequences.length; i += 1) {
        const seq = sequences[i];
        const stepIdx = progress[i];
        const expected = seq[stepIdx];

        const allowedHere =
          !inInput ||
          inputPolicy === "all" ||
          (inputPolicy === "smart" && isAllowedInInputsSmart(expected));

        if (allowedHere && matchesChord(e, expected)) {
          if (stepIdx + 1 >= seq.length) {
            triggered = true;
            break;
          }
          progress[i] = stepIdx + 1;
          anyAdvanced = true;
        } else if (stepIdx > 0) {
          // Retry from step 0 if current key starts the sequence
          const first = seq[0];
          const allowedFirst =
            !inInput ||
            inputPolicy === "all" ||
            (inputPolicy === "smart" && isAllowedInInputsSmart(first));
          if (allowedFirst && matchesChord(e, first)) {
            progress[i] = 1;
            anyAdvanced = true;
          } else {
            progress[i] = 0;
          }
        }
      }

      if (triggered) {
        resetProgress();
        handledEvents?.add(e);
        if (preventDefault) e.preventDefault();
        if (stopPropagation) {
          e.stopPropagation();
          e.stopImmediatePropagation();
        }
        onTriggerRef.current?.(e);
      } else if (anyAdvanced) {
        scheduleReset();
      } else {
        resetProgress();
      }
    };

    window.addEventListener("keydown", handleKeyDown, useCapture);
    return () => {
      resetProgress();
      window.removeEventListener("keydown", handleKeyDown, useCapture);
    };
  }, [
    registry,
    keysKey,
    hasTrigger,
    enabled,
    allowInInputs,
    ignoreInputs,
    preventDefault,
    stopPropagation,
    allowRepeat,
    applePlatform,
    sequenceTimeout,
    target,
    ignoreWhenModalOpen,
  ]);
}

export function ShortcutLabel({
  keys,
  size = "md",
  applePlatform,
  sequenceSeparator = "then",
  alternativeSeparator = "or",
  className = "",
  style,
  ...rest
}: ShortcutLabelProps) {
  const apple = applePlatform ?? isApplePlatform();
  const alternatives = parseBindings(keys);

  return (
    <span
      className={`ui-shortcut ui-shortcut--${size} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {alternatives.map((sequence, altIdx) => (
        <Fragment key={`alt-${altIdx}`}>
          {altIdx > 0 ? (
            <span className="ui-shortcut__separator" aria-hidden="true">
              {alternativeSeparator}
            </span>
          ) : null}
          {sequence.map((chordTokens, stepIdx) => (
            <Fragment key={`step-${altIdx}-${stepIdx}`}>
              {stepIdx > 0 ? (
                <span className="ui-shortcut__then" aria-hidden="true">
                  {sequenceSeparator}
                </span>
              ) : null}
              {chordTokens.map((token, tokenIdx) => (
                <Fragment key={`tok-${altIdx}-${stepIdx}-${tokenIdx}`}>
                  {tokenIdx > 0 ? (
                    <span className="ui-shortcut__plus" aria-hidden="true">
                      +
                    </span>
                  ) : null}
                  <kbd className="ui-shortcut__key">{formatToken(token, apple)}</kbd>
                </Fragment>
              ))}
            </Fragment>
          ))}
        </Fragment>
      ))}
    </span>
  );
}

export function Shortcut({
  keys,
  size = "md",
  onTrigger,
  enabled = true,
  allowInInputs,
  ignoreInputs,
  preventDefault = true,
  stopPropagation = false,
  allowRepeat = false,
  applePlatform,
  sequenceTimeout = 1000,
  target,
  ignoreWhenModalOpen = true,
  description,
  group,
  sequenceSeparator = "then",
  alternativeSeparator = "or",
  className = "",
  style,
  children,
  ...rest
}: ShortcutProps) {
  const scopeRef = useRef<HTMLDivElement>(null);
  const effectiveTarget = children !== undefined ? scopeRef : target;

  useShortcut(keys, onTrigger, {
    enabled,
    allowInInputs,
    ignoreInputs,
    preventDefault,
    stopPropagation,
    allowRepeat,
    applePlatform,
    sequenceTimeout,
    target: effectiveTarget,
    ignoreWhenModalOpen,
    description,
    group,
  });

  if (children !== undefined) {
    return (
      <div
        ref={scopeRef}
        className={`ui-shortcut-scope ${className}`.trim()}
        style={style}
        {...(rest as HTMLAttributes<HTMLDivElement>)}
      >
        {children}
      </div>
    );
  }

  return (
    <ShortcutLabel
      keys={keys}
      size={size}
      applePlatform={applePlatform}
      sequenceSeparator={sequenceSeparator}
      alternativeSeparator={alternativeSeparator}
      className={className}
      style={style}
      {...(rest as HTMLAttributes<HTMLSpanElement>)}
    />
  );
}
