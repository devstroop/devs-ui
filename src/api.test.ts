import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError, fetchJson, wsAuthProtocols, wsUrlForPath } from "./api.js";

describe("ApiError", () => {
  it("formats message with and without body", () => {
    const withBody = new ApiError(404, "/items", "Not Found");
    expect(withBody).toBeInstanceOf(Error);
    expect(withBody.name).toBe("ApiError");
    expect(withBody.status).toBe(404);
    expect(withBody.path).toBe("/items");
    expect(withBody.body).toBe("Not Found");
    expect(withBody.message).toBe("HTTP 404 (/items): Not Found");

    const withoutBody = new ApiError(500, "/items");
    expect(withoutBody.body).toBe("");
    expect(withoutBody.message).toBe("HTTP 500 (/items)");
  });
});

describe("fetchJson", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("sets Accept, Content-Type for string bodies, and Bearer token", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );

    const data = await fetchJson<{ ok: boolean }>(
      "/api/test",
      { method: "POST", body: JSON.stringify({ name: "a" }) },
      { token: "secret-123" },
    );

    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/test");
    const headers = new Headers(init?.headers);
    expect(headers.get("Accept")).toBe("application/json");
    expect(headers.get("Content-Type")).toBe("application/json");
    expect(headers.get("Authorization")).toBe("Bearer secret-123");
  });

  it("preserves explicit headers and skips Content-Type for non-string bodies", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ uploaded: true }), {
        status: 200,
        headers: { "content-type": "application/json; charset=utf-8" },
      }),
    );

    const form = new FormData();
    form.append("file", "x");
    await fetchJson("/api/upload", {
      method: "POST",
      body: form,
      headers: { Accept: "application/vnd.api+json" },
    });

    const [, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);
    expect(headers.get("Accept")).toBe("application/vnd.api+json");
    expect(headers.get("Content-Type")).toBeNull();
  });

  it("wraps network errors with cause", async () => {
    const cause = new TypeError("Failed to fetch");
    fetchMock.mockRejectedValue(cause);

    await expect(fetchJson("/api/down")).rejects.toMatchObject({
      message: "Network request failed for /api/down",
      cause,
    });
  });

  it("throws ApiError on non-OK responses", async () => {
    fetchMock.mockResolvedValue(new Response("Unauthorized", { status: 401 }));

    await expect(fetchJson("/api/private")).rejects.toSatisfy((err: unknown) => {
      return err instanceof ApiError && err.status === 401 && err.body === "Unauthorized";
    });
  });

  it("throws on 204/205 empty responses", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    await expect(fetchJson("/api/empty")).rejects.toThrow("Expected JSON body from /api/empty (HTTP 204)");
  });

  it("throws on non-JSON content-type", async () => {
    fetchMock.mockResolvedValue(
      new Response("<html>ok</html>", {
        status: 200,
        headers: { "content-type": "text/html" },
      }),
    );
    await expect(fetchJson("/api/html")).rejects.toThrow(
      "Expected JSON response from /api/html (HTTP 200), got text/html",
    );
  });

  it("throws on invalid JSON body", async () => {
    fetchMock.mockResolvedValue(
      new Response("{broken", {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    await expect(fetchJson("/api/bad")).rejects.toThrow(
      "Invalid JSON response from /api/bad (HTTP 200)",
    );
  });

  it("runs optional runtime validator", async () => {
    const isItem = (v: unknown): v is { id: number } =>
      typeof v === "object" && v !== null && typeof (v as { id?: unknown }).id === "number";

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: 7 }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    await expect(fetchJson("/api/item", {}, { validate: isItem })).resolves.toEqual({ id: 7 });

    fetchMock.mockResolvedValueOnce(
      new Response(JSON.stringify({ id: "bad" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      }),
    );
    await expect(fetchJson("/api/item", {}, { validate: isItem })).rejects.toThrow(
      "Response from /api/item failed runtime validation",
    );
  });
});

describe("wsUrlForPath & wsAuthProtocols", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("builds ws:// URL from http: location", () => {
    expect(wsUrlForPath("/ws/logs")).toBe(`ws://${window.location.host}/ws/logs`);
  });

  it("builds wss:// URL when location protocol is https:", () => {
    vi.stubGlobal("window", {
      location: { protocol: "https:", host: "localhost:8443" },
    });
    expect(wsUrlForPath("/ws/events?room=1")).toBe("wss://localhost:8443/ws/events?room=1");
  });

  it("throws when window is undefined", () => {
    vi.stubGlobal("window", undefined);
    expect(() => wsUrlForPath("/ws")).toThrow("wsUrlForPath requires a browser environment");
  });

  it("builds WebSocket auth subprotocols", () => {
    expect(wsAuthProtocols()).toEqual([]);
    expect(wsAuthProtocols(undefined, ["v1"])).toEqual(["v1"]);
    expect(wsAuthProtocols("abc", ["v1"])).toEqual(["v1", "bearer.abc"]);
  });
});
