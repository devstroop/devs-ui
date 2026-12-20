import { Fragment, useEffect, useRef, type HTMLAttributes } from "react";

export interface UseShortcutOptions {
  enabled?: boolean;
  ignoreInputs?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  allowRepeat?: boolean;
  applePlatform?: boolean;
}

export interface ShortcutProps extends HTMLAttributes<HTMLSpanElement> {
  keys: string | string[];
  size?: "sm" | "md";
  onTrigger?: (event: KeyboardEvent) => void;
  enabled?: boolean;
  ignoreInputs?: boolean;
  preventDefault?: boolean;
  stopPropagation?: boolean;
  allowRepeat?: boolean;
  applePlatform?: boolean;
}

function normalizeTokens(keys: string | string[]): string[] {
  if (Array.isArray(keys)) return keys.map((k) => k.trim()).filter(Boolean);
  return keys
    .split("+")
    .map((k) => k.trim())
    .filter(Boolean);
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

export function useShortcut(
  keys: string | string[],
  onTrigger: ((event: KeyboardEvent) => void) | undefined,
  options: UseShortcutOptions = {},
) {
  const {
    enabled = true,
    ignoreInputs = true,
    preventDefault = true,
    stopPropagation = false,
    allowRepeat = false,
    applePlatform,
  } = options;
  const serialized = Array.isArray(keys) ? keys.join("+") : keys;
  const hasTrigger = Boolean(onTrigger);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  useEffect(() => {
    if (!enabled || !hasTrigger || typeof window === "undefined") return;
    const tokens = normalizeTokens(serialized).map((t) => t.toLowerCase());
    if (tokens.length === 0) return;

    const wantMeta = tokens.some((t) => t === "cmd" || t === "meta" || t === "⌘");
    const wantCtrl = tokens.some((t) => t === "ctrl" || t === "control" || t === "⌃");
    const wantMod = tokens.includes("mod");
    const wantAlt = tokens.some((t) => t === "alt" || t === "option" || t === "⌥");
    const wantShift = tokens.some((t) => t === "shift" || t === "⇧");
    const mainKey = tokens.find(
      (t) =>
        ![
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
        ].includes(t),
    );

    if (!mainKey) return;

    const apple = applePlatform ?? isApplePlatform();
    const needMeta = wantMeta || (wantMod && apple);
    const needCtrl = wantCtrl || (wantMod && !apple);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!allowRepeat && e.repeat) return;
      if (ignoreInputs && isEditableTarget(e.target)) return;
      if (needMeta !== e.metaKey) return;
      if (needCtrl !== e.ctrlKey) return;
      if (wantAlt !== e.altKey) return;
      if (wantShift !== e.shiftKey) return;
      if (e.key.toLowerCase() !== mainKey) return;

      if (preventDefault) e.preventDefault();
      if (stopPropagation) {
        e.stopPropagation();
        e.stopImmediatePropagation();
      }
      onTriggerRef.current?.(e);
    };

    window.addEventListener("keydown", handleKeyDown, stopPropagation);
    return () => window.removeEventListener("keydown", handleKeyDown, stopPropagation);
  }, [serialized, hasTrigger, enabled, ignoreInputs, preventDefault, stopPropagation, allowRepeat, applePlatform]);
}

export function Shortcut({
  keys,
  size = "md",
  onTrigger,
  enabled = true,
  ignoreInputs = true,
  preventDefault = true,
  stopPropagation = false,
  allowRepeat = false,
  applePlatform,
  className = "",
  style,
  ...rest
}: ShortcutProps) {
  useShortcut(keys, onTrigger, {
    enabled,
    ignoreInputs,
    preventDefault,
    stopPropagation,
    allowRepeat,
    applePlatform,
  });
  const apple = applePlatform ?? isApplePlatform();
  const tokens = normalizeTokens(keys).map((t) => formatToken(t, apple));

  return (
    <span
      className={`ui-shortcut ui-shortcut--${size} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {tokens.map((token, idx) => (
        <Fragment key={`${token}-${idx}`}>
          {idx > 0 ? <span className="ui-shortcut__plus" aria-hidden="true">+</span> : null}
          <kbd className="ui-shortcut__key">{token}</kbd>
        </Fragment>
      ))}
    </span>
  );
}
