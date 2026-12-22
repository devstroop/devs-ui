import { Suspense, useCallback, useEffect, useState } from "react";
import { Overlay, Text } from "../src";
import { EmptyLayout } from "./layouts/EmptyLayout";
import { MainLayout } from "./layouts/MainLayout";
import { stripBasePath, withBasePath } from "./basePath";
import { DEFAULT_EXPANDED_KEYS, PREVIEW_MENU, PREVIEW_ROUTES } from "./routes";
import { DEFAULT_THEME_ID, getPreviewTheme } from "./themes";

const DEFAULT_ROUTE = "overview";
const ACTIVE_THEME_STYLE_ID = "dx-active-theme";

interface LocationState {
  page: string;
  dark: boolean;
  style: string;
  minimal: boolean;
  needsCanonicalUrl: boolean;
}

function readLocationState(): LocationState {
  const params = new URLSearchParams(window.location.search);
  const relativePath = stripBasePath(window.location.pathname);
  const pathKey = relativePath.replace(/^\/+|\/+$/g, "");
  const queryRoute = params.get("route");
  const resolvedTheme = getPreviewTheme(params.get("style"));

  let page = DEFAULT_ROUTE;
  let needsCanonicalUrl = false;

  if (pathKey && PREVIEW_ROUTES[pathKey]) {
    page = pathKey;
    needsCanonicalUrl = params.has("route");
  } else if (queryRoute && PREVIEW_ROUTES[queryRoute]) {
    page = queryRoute;
    needsCanonicalUrl = true;
  } else {
    needsCanonicalUrl = relativePath !== `/${DEFAULT_ROUTE}`;
  }

  return {
    page,
    dark: params.get("theme") === "dark",
    style: resolvedTheme.id,
    minimal: params.get("layout") === "empty",
    needsCanonicalUrl,
  };
}

function buildRouteUrl(
  page: string,
  dark: boolean,
  style: string,
  minimal: boolean,
): string {
  const params = new URLSearchParams();
  if (dark) params.set("theme", "dark");
  if (style && style !== DEFAULT_THEME_ID) params.set("style", style);
  if (minimal) params.set("layout", "empty");
  const search = params.toString();
  return `${withBasePath(page)}${search ? `?${search}` : ""}`;
}

export function App() {
  const [loc, setLoc] = useState<LocationState>(() => readLocationState());
  const [lastAction, setLastAction] = useState("None yet");

  const activeRoute = PREVIEW_ROUTES[loc.page] ?? PREVIEW_ROUTES[DEFAULT_ROUTE];

  useEffect(() => {
    if (loc.needsCanonicalUrl) {
      window.history.replaceState(
        null,
        "",
        buildRouteUrl(activeRoute.key, loc.dark, loc.style, loc.minimal),
      );
      setLoc((prev) =>
        prev.needsCanonicalUrl ? { ...prev, needsCanonicalUrl: false } : prev,
      );
    }
  }, [activeRoute.key, loc.dark, loc.style, loc.minimal, loc.needsCanonicalUrl]);

  useEffect(() => {
    document.documentElement.dataset.theme = loc.dark ? "dark" : "light";
  }, [loc.dark]);

  useEffect(() => {
    const theme = getPreviewTheme(loc.style);
    let styleEl = document.getElementById(ACTIVE_THEME_STYLE_ID) as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = ACTIVE_THEME_STYLE_ID;
      document.head.appendChild(styleEl);
    }
    // Update in place so the stylesheet is never destroyed/recreated on
    // theme switches or under StrictMode's mount/unmount/remount cycle.
    styleEl.textContent = theme.css;
    document.documentElement.dataset.uiTheme = theme.id;
  }, [loc.style]);

  useEffect(() => {
    document.title = `${activeRoute.title} — Dx UI`;
  }, [activeRoute.title]);

  useEffect(() => {
    const onPopState = () => {
      setLoc(readLocationState());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const navigate = useCallback(
    (key: string) => {
      if (!PREVIEW_ROUTES[key] || key === loc.page) return;
      const nextUrl = buildRouteUrl(key, loc.dark, loc.style, loc.minimal);
      window.history.pushState(null, "", nextUrl);
      setLoc((prev) => ({ ...prev, page: key, needsCanonicalUrl: false }));
    },
    [loc.dark, loc.style, loc.minimal, loc.page],
  );

  const toggleTheme = useCallback(() => {
    const nextDark = !loc.dark;
    window.history.replaceState(
      null,
      "",
      buildRouteUrl(loc.page, nextDark, loc.style, loc.minimal),
    );
    setLoc((prev) => ({ ...prev, dark: nextDark, needsCanonicalUrl: false }));
  }, [loc.dark, loc.style, loc.minimal, loc.page]);

  const changeThemeStyle = useCallback((styleId: string) => {
    const resolved = getPreviewTheme(styleId).id;
    if (loc.style === resolved) return;
    window.history.replaceState(
      null,
      "",
      buildRouteUrl(loc.page, loc.dark, resolved, loc.minimal),
    );
    setLoc((prev) =>
      prev.style === resolved
        ? prev
        : { ...prev, style: resolved, needsCanonicalUrl: false },
    );
  }, [loc.dark, loc.style, loc.minimal, loc.page]);

  const content = (
    <Suspense
      fallback={
        <Overlay isBusy blur text="Loading…" className="dx-preview-loading">
          <div className="dx-preview-loading__stage" />
        </Overlay>
      }
    >
      {activeRoute.render({
        onAction: setLastAction,
        onNavigate: navigate,
        themeStyle: loc.style,
        onChangeThemeStyle: changeThemeStyle,
        dark: loc.dark,
        onToggleTheme: toggleTheme,
      })}
    </Suspense>
  );

  if (loc.minimal) {
    return (
      <EmptyLayout header={<Text as="span" variant="subtitle1">Dx UI — {activeRoute.title}</Text>}>
        {content}
      </EmptyLayout>
    );
  }

  return (
    <MainLayout
      menuItems={PREVIEW_MENU}
      defaultExpandedKeys={DEFAULT_EXPANDED_KEYS}
      activeId={activeRoute.key}
      onSelect={navigate}
      lastAction={lastAction}
      dark={loc.dark}
      onToggleTheme={toggleTheme}
      themeStyle={loc.style}
      onChangeThemeStyle={changeThemeStyle}
    >
      {content}
    </MainLayout>
  );
}
