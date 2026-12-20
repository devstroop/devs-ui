import { Fragment, useEffect, useRef, type HTMLAttributes } from "react";

export interface UseShortcutOptions {
  enabled?: boolean;
  ignoreInputs?: boolean;
  preventDefault?: boolean;
}

export interface ShortcutProps extends HTMLAttributes<HTMLSpanElement> {
  keys: string | string[];
  size?: "sm" | "md";
  onTrigger?: (event: KeyboardEvent) => void;
  enabled?: boolean;
  ignoreInputs?: boolean;
  preventDefault?: boolean;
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
  const { enabled = true, ignoreInputs = true, preventDefault = true } = options;
  const serialized = Array.isArray(keys) ? keys.join("+") : keys;
  const hasTrigger = Boolean(onTrigger);
  const onTriggerRef = useRef(onTrigger);
  onTriggerRef.current = onTrigger;

  useEffect(() => {
    if (!enabled || !hasTrigger || typeof window === "undefined") return;
    const tokens = normalizeTokens(serialized).map((t) => t.toLowerCase());
    if (tokens.length === 0) return;

    const wantMeta = tokens.some((t) => t === "cmd" || t === "meta" || t === "⌘");
    const wantCtrl = tokens.some((t) => t === "ctrl" || t === "control");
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
          "mod",
          "alt",
          "option",
          "⌥",
          "shift",
          "⇧",
        ].includes(t),
    );

    if (!mainKey) return;

    const apple = isApplePlatform();
    const needMeta = wantMeta || (wantMod && apple);
    const needCtrl = wantCtrl || (wantMod && !apple);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (ignoreInputs && isEditableTarget(e.target)) return;
      if (needMeta !== e.metaKey) return;
      if (needCtrl !== e.ctrlKey) return;
      if (wantAlt !== e.altKey) return;
      if (wantShift !== e.shiftKey) return;
      if (e.key.toLowerCase() !== mainKey) return;

      if (preventDefault) e.preventDefault();
      onTriggerRef.current?.(e);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [serialized, hasTrigger, enabled, ignoreInputs, preventDefault]);
}

export function Shortcut({
  keys,
  size = "md",
  onTrigger,
  enabled = true,
  ignoreInputs = true,
  preventDefault = true,
  className = "",
  style,
  ...rest
}: ShortcutProps) {
  useShortcut(keys, onTrigger, { enabled, ignoreInputs, preventDefault });
  const tokens = normalizeTokens(keys);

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
