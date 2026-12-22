import { useEffect, useRef, useState, type ReactNode } from "react";

function readInitialMatch(query: string, defaultMatches: boolean): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return defaultMatches;
  }
  return window.matchMedia(query).matches;
}

/**
 * React hook subscribing to a CSS media query via `window.matchMedia`.
 * SSR-safe: returns `defaultMatches` (default `false`) when `window.matchMedia` is unavailable.
 */
export function useMediaQuery(query: string, defaultMatches = false): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    readInitialMatch(query, defaultMatches),
  );

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return undefined;
    }
    const mql = window.matchMedia(query);
    setMatches(mql.matches);

    const onChange = (event: MediaQueryListEvent) => {
      setMatches(event.matches);
    };

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    }
    if (typeof mql.addListener === "function") {
      mql.addListener(onChange);
      return () => mql.removeListener(onChange);
    }
    return undefined;
  }, [query]);

  return matches;
}

export interface MediaQueryProps {
  /** CSS media query string, e.g. `"(max-width: 768px)"`. */
  query: string;
  /** Callback invoked on mount and whenever the media query match state changes. */
  onChange?: (matches: boolean) => void;
  /** Initial match value used during SSR when `window.matchMedia` is unavailable. Defaults to `false`. */
  defaultMatches?: boolean;
  /** Optional content rendered when the query matches, or a render function receiving `matches`. */
  children?: ReactNode | ((matches: boolean) => ReactNode);
  /** Optional fallback content rendered when the query does not match (ignored for function children). */
  fallback?: ReactNode;
}

export function MediaQuery({
  query,
  onChange,
  defaultMatches = false,
  children,
  fallback = null,
}: MediaQueryProps) {
  const matches = useMediaQuery(query, defaultMatches);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    onChangeRef.current?.(matches);
  }, [matches]);

  if (typeof children === "function") {
    return <>{children(matches)}</>;
  }
  if (children === undefined) {
    return null;
  }
  return <>{matches ? children : fallback}</>;
}
