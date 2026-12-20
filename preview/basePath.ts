export const BASE_PATH = import.meta.env.BASE_URL.replace(/\/+$/, "");
export const BASE_URL = `${BASE_PATH}/`;

export function withBasePath(routeKey: string): string {
  const cleanKey = routeKey.replace(/^\/+/, "");
  return `${BASE_PATH}/${cleanKey}`;
}

export function stripBasePath(pathname: string): string {
  if (BASE_PATH && (pathname === BASE_PATH || pathname.startsWith(BASE_URL))) {
    return pathname.slice(BASE_PATH.length) || "/";
  }
  return pathname;
}

export function extractDocRouteKey(href: string): string | null {
  const [pathOnly] = href.split(/[?#]/, 1);
  if (!pathOnly || !pathOnly.startsWith(`${BASE_URL}docs/`)) {
    return null;
  }
  return pathOnly.slice(BASE_URL.length).replace(/\/+$/, "");
}
