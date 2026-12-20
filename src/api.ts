export interface ApiClientOptions<T = unknown> {
  token?: string;
  validate?: (data: unknown) => data is T;
}

export class ApiError extends Error {
  readonly status: number;
  readonly path: string;
  readonly body: string;

  constructor(status: number, path: string, body = "") {
    super(body ? `HTTP ${status} (${path}): ${body}` : `HTTP ${status} (${path})`);
    this.name = "ApiError";
    this.status = status;
    this.path = path;
    this.body = body;
  }
}

export async function fetchJson<T>(
  path: string,
  init: RequestInit = {},
  opts: ApiClientOptions<T> = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) {
    headers.set("Accept", "application/json");
  }
  if (typeof init.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (opts.token) {
    headers.set("Authorization", `Bearer ${opts.token}`);
  }
  let resp: Response;
  try {
    resp = await fetch(path, { ...init, headers });
  } catch (err) {
    throw new Error(`Network request failed for ${path}`, { cause: err });
  }
  if (!resp.ok) {
    const text = await resp.text().catch(() => "");
    throw new ApiError(resp.status, path, text);
  }
  if (resp.status === 204 || resp.status === 205) {
    throw new Error(`Expected JSON body from ${path} (HTTP ${resp.status})`);
  }
  const contentType = resp.headers.get("content-type");
  if (contentType && !contentType.toLowerCase().includes("json")) {
    throw new Error(
      `Expected JSON response from ${path} (HTTP ${resp.status}), got ${contentType}`,
    );
  }
  let data: unknown;
  try {
    data = await resp.json();
  } catch (err) {
    throw new Error(`Invalid JSON response from ${path} (HTTP ${resp.status})`, { cause: err });
  }
  if (opts.validate && !opts.validate(data)) {
    throw new Error(`Response from ${path} failed runtime validation`);
  }
  return data as T;
}

/**
 * Builds a `ws://` or `wss://` URL matching `window.location`.
 *
 * Security note: browsers' native `WebSocket` API cannot send custom
 * `Authorization` headers, so `token` is appended as a query parameter when
 * provided. Prefer `Sec-WebSocket-Protocol` or first-message authentication
 * when your server supports it, since query strings can appear in proxy or
 * server access logs.
 */
export function wsUrlForPath(path: string, token?: string): string {
  if (typeof window === "undefined") {
    throw new Error("wsUrlForPath requires a browser environment with window.location");
  }
  const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
  const url = new URL(path, `${proto}//${window.location.host}`);
  url.protocol = proto;
  if (token) {
    url.searchParams.set("token", token);
  }
  return url.toString();
}
