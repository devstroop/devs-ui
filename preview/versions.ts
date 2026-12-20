import { BASE_URL } from "./basePath";

export interface PreviewVersionEntry {
  id: string;
  label: string;
  url?: string;
}

export const APP_VERSION =
  typeof __UI_VERSION__ !== "undefined" && __UI_VERSION__ ? __UI_VERSION__ : "0.1.0";

export const DEFAULT_PREVIEW_VERSIONS: PreviewVersionEntry[] = [
  { id: APP_VERSION, label: `v${APP_VERSION}` },
];

export async function fetchPreviewVersions(
  signal?: AbortSignal,
): Promise<PreviewVersionEntry[] | null> {
  try {
    const res = await fetch(`${BASE_URL}versions.json`, {
      signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json")) return null;
    const data: unknown = await res.json();
    if (!Array.isArray(data)) return null;
    const parsed = data.filter(
      (item): item is PreviewVersionEntry =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as PreviewVersionEntry).id === "string" &&
        typeof (item as PreviewVersionEntry).label === "string",
    );
    return parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}
