import { useCallback, useSyncExternalStore } from "react";

const navListeners = new Set<() => void>();

function subscribePathname(onStoreChange: () => void): () => void {
  navListeners.add(onStoreChange);
  if (typeof window !== "undefined") {
    window.addEventListener("popstate", onStoreChange);
  }
  return () => {
    navListeners.delete(onStoreChange);
    if (typeof window !== "undefined") {
      window.removeEventListener("popstate", onStoreChange);
    }
  };
}

function normalizePath(path: string): string {
  return path.replace(/\/+$/, "") || "/";
}

export function routeFromPathname<T extends string>(
  pathname: string,
  routes: Record<string, T>,
  defaultRoute: T,
): T {
  const clean = normalizePath(pathname);
  if (Object.prototype.hasOwnProperty.call(routes, clean)) {
    return routes[clean];
  }
  for (const [key, value] of Object.entries(routes)) {
    if (normalizePath(key) === clean) {
      return value;
    }
  }
  return defaultRoute;
}

export function usePathnameRoute<T extends string>(
  routes: Record<string, T>,
  defaultRoute: T,
  pathFor: (route: T) => string,
  initialPathname?: string,
): [T, (next: T) => void] {
  const route = useSyncExternalStore(
    subscribePathname,
    () =>
      typeof window === "undefined"
        ? defaultRoute
        : routeFromPathname(window.location.pathname, routes, defaultRoute),
    () =>
      initialPathname !== undefined
        ? routeFromPathname(initialPathname, routes, defaultRoute)
        : defaultRoute,
  );

  const navigate = useCallback(
    (next: T) => {
      if (typeof window === "undefined") {
        return;
      }
      const targetPath = pathFor(next);
      const target = new URL(targetPath, window.location.origin);
      const sameRoute =
        normalizePath(window.location.pathname) === normalizePath(target.pathname) &&
        window.location.search === target.search &&
        window.location.hash === target.hash;
      if (!sameRoute) {
        window.history.pushState(null, "", targetPath);
        navListeners.forEach((listener) => listener());
      }
    },
    [pathFor],
  );

  return [route, navigate];
}
