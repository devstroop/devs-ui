import { useCallback, useEffect, useRef, useState } from "react";

export type ColorMode = "light" | "dark" | "system";
export type ResolvedColorMode = "light" | "dark";
export type TextDirection = "ltr" | "rtl";
export type ContrastMode = "normal" | "high";

export interface UiThemeMeta {
  readonly id: string;
  readonly label: string;
  readonly stylesheet: string;
  readonly baseStylesheet: string;
  readonly tokensStylesheet: string;
  readonly brand: string;
  readonly brandDark: string;
  readonly surface: string;
  readonly surfaceDark: string;
  readonly radius: string;
}

export const DEFAULT_THEME_ID = "default";

export const UI_THEMES: readonly UiThemeMeta[] = [
  {
    id: "default",
    label: "Default",
    stylesheet: "@devstroop/dx-ui/themes/default.css",
    baseStylesheet: "@devstroop/dx-ui/themes/default-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/default-tokens.css",
    brand: "#0051c3",
    brandDark: "#3b82f6",
    surface: "#ffffff",
    surfaceDark: "#0f1115",
    radius: "4px",
  },
  {
    id: "material3",
    label: "Material 3",
    stylesheet: "@devstroop/dx-ui/themes/material3.css",
    baseStylesheet: "@devstroop/dx-ui/themes/material3-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/material3-tokens.css",
    brand: "#6750a4",
    brandDark: "#d0bcff",
    surface: "#fef7ff",
    surfaceDark: "#141218",
    radius: "12px",
  },
  {
    id: "fluent",
    label: "Fluent 2",
    stylesheet: "@devstroop/dx-ui/themes/fluent.css",
    baseStylesheet: "@devstroop/dx-ui/themes/fluent-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/fluent-tokens.css",
    brand: "#0f6cbd",
    brandDark: "#479ef5",
    surface: "#ffffff",
    surfaceDark: "#1f1f1f",
    radius: "4px",
  },
  {
    id: "zen",
    label: "Zen",
    stylesheet: "@devstroop/dx-ui/themes/zen.css",
    baseStylesheet: "@devstroop/dx-ui/themes/zen-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/zen-tokens.css",
    brand: "#2f6f5e",
    brandDark: "#68b59e",
    surface: "#fbfaf8",
    surfaceDark: "#171614",
    radius: "8px",
  },
  {
    id: "github",
    label: "GitHub",
    stylesheet: "@devstroop/dx-ui/themes/github.css",
    baseStylesheet: "@devstroop/dx-ui/themes/github-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/github-tokens.css",
    brand: "#0969da",
    brandDark: "#4493f8",
    surface: "#ffffff",
    surfaceDark: "#0d1117",
    radius: "6px",
  },
  {
    id: "high-contrast",
    label: "High Contrast",
    stylesheet: "@devstroop/dx-ui/themes/high-contrast.css",
    baseStylesheet: "@devstroop/dx-ui/themes/high-contrast-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/high-contrast-tokens.css",
    brand: "#0038a8",
    brandDark: "#70b8ff",
    surface: "#ffffff",
    surfaceDark: "#000000",
    radius: "4px",
  },
  {
    id: "antd",
    label: "Ant Design",
    stylesheet: "@devstroop/dx-ui/themes/antd.css",
    baseStylesheet: "@devstroop/dx-ui/themes/antd-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/antd-tokens.css",
    brand: "#0958d9",
    brandDark: "#1668dc",
    surface: "#ffffff",
    surfaceDark: "#141414",
    radius: "6px",
  },
  {
    id: "geist",
    label: "Geist",
    stylesheet: "@devstroop/dx-ui/themes/geist.css",
    baseStylesheet: "@devstroop/dx-ui/themes/geist-base.css",
    tokensStylesheet: "@devstroop/dx-ui/themes/geist-tokens.css",
    brand: "#171717",
    brandDark: "#ededed",
    surface: "#ffffff",
    surfaceDark: "#000000",
    radius: "6px",
  },
] as const;

export function getThemeMeta(id: string | null | undefined): UiThemeMeta | undefined {
  if (!id) return undefined;
  return UI_THEMES.find((theme) => theme.id === id);
}

function getSystemColorMode(): ResolvedColorMode {
  if (typeof window !== "undefined" && typeof window.matchMedia === "function") {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  return "light";
}

export function resolveColorMode(mode: ColorMode): ResolvedColorMode {
  return mode === "system" ? getSystemColorMode() : mode;
}

const colorModeListeners = new Set<(mode: ColorMode) => void>();
const customColorModeAttributes = new WeakMap<HTMLElement, Set<string>>();

/**
 * Sets color mode attributes on the target element. Always keeps `data-theme`
 * (raw mode) and `data-resolved-theme` (resolved light/dark) in sync so built-in
 * theme stylesheets work, and writes the resolved mode to any custom attribute.
 */
export function setColorMode(mode: ColorMode, target?: HTMLElement, attribute = "data-theme"): void {
  const el = target ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!el) return;
  const attr = attribute.toLowerCase();
  const isCustom = attr !== "data-theme" && attr !== "data-resolved-theme";
  const resolved = resolveColorMode(mode);

  const prevCustom = customColorModeAttributes.get(el);
  if (prevCustom) {
    for (const prev of [...prevCustom]) {
      if (prev !== attr) {
        el.removeAttribute(prev);
        prevCustom.delete(prev);
      }
    }
  }

  el.dataset.theme = mode;
  el.dataset.resolvedTheme = resolved;
  if (isCustom) {
    el.setAttribute(attr, resolved);
    let set = prevCustom;
    if (!set) {
      set = new Set<string>();
      customColorModeAttributes.set(el, set);
    }
    set.add(attr);
  }
  if (!target || (typeof document !== "undefined" && target === document.documentElement)) {
    for (const listener of colorModeListeners) {
      listener(mode);
    }
  }
}

export function setDirection(dir: TextDirection, target?: HTMLElement): void {
  const el = target ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!el) return;
  el.dir = dir;
}

export function setContrast(contrast: ContrastMode, target?: HTMLElement): void {
  const el = target ?? (typeof document !== "undefined" ? document.documentElement : null);
  if (!el) return;
  if (contrast === "high") {
    el.dataset.contrast = "high";
  } else {
    el.dataset.contrast = "normal";
  }
}

export interface UseColorModeOptions {
  defaultMode?: ColorMode;
  storageKey?: string;
  /** DOM attribute name used to store the active color mode. Defaults to `"data-theme"`. */
  attribute?: string;
  /** When `false`, skips writing the mode attribute / `localStorage` on mount and updates. Defaults to `true`. */
  enabled?: boolean;
}

export interface UseColorModeResult {
  mode: ColorMode;
  resolvedMode: ResolvedColorMode;
  setMode: (next: ColorMode) => void;
  toggle: () => void;
}

function readStoredMode(storageKey: string | undefined): ColorMode | null {
  if (!storageKey || typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Ignore storage access errors (private mode / SSR)
  }
  return null;
}

/** Reads the canonical raw mode from `data-theme`, falling back to `attribute` when `data-theme` is absent (e.g. SSR/host markup). */
function readDocumentMode(attribute = "data-theme"): ColorMode | null {
  if (typeof document === "undefined") return null;
  const raw =
    document.documentElement.dataset.theme ??
    document.documentElement.getAttribute(attribute.toLowerCase());
  if (raw === "light" || raw === "dark" || raw === "system") return raw;
  return null;
}

export function useColorMode(options: UseColorModeOptions = {}): UseColorModeResult {
  const { defaultMode = "system", storageKey, attribute = "data-theme", enabled = true } = options;

  const [mode, setModeState] = useState<ColorMode>(
    () => readStoredMode(storageKey) ?? readDocumentMode(attribute) ?? defaultMode,
  );
  const [systemMode, setSystemMode] = useState<ResolvedColorMode>(() => getSystemColorMode());
  const wasEnabledRef = useRef(enabled);
  const explicitModeChangeRef = useRef(false);

  useEffect(() => {
    const wasEnabled = wasEnabledRef.current;
    wasEnabledRef.current = enabled;
    if (!enabled) return;
    if (!wasEnabled) {
      if (!explicitModeChangeRef.current) {
        const current = readDocumentMode(attribute);
        if (current && current !== mode) {
          setModeState(current);
          return;
        }
      }
    }
    explicitModeChangeRef.current = false;
    setColorMode(mode, undefined, attribute);
    if (storageKey && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(storageKey, mode);
      } catch {
        // Ignore storage write errors
      }
    }
  }, [enabled, mode, systemMode, storageKey, attribute]);

  useEffect(() => {
    if (!enabled) return undefined;
    const sync = (next: ColorMode) => {
      setModeState((prev) => (prev === next ? prev : next));
    };
    colorModeListeners.add(sync);
    return () => {
      colorModeListeners.delete(sync);
    };
  }, [enabled]);

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const update = () => setSystemMode(mq.matches ? "dark" : "light");
    update();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", update);
      return () => mq.removeEventListener("change", update);
    }
    return undefined;
  }, []);

  const resolvedMode: ResolvedColorMode = mode === "system" ? systemMode : mode;

  const setMode = useCallback((next: ColorMode) => {
    explicitModeChangeRef.current = true;
    setModeState(next);
  }, []);

  const toggle = useCallback(() => {
    explicitModeChangeRef.current = true;
    setModeState((prev) => {
      const current = prev === "system" ? getSystemColorMode() : prev;
      return current === "dark" ? "light" : "dark";
    });
  }, []);

  return { mode, resolvedMode, setMode, toggle };
}
