// Requires the library CSS build (pnpm build:css) to have run first.
import defaultThemeCss from "../dist/themes/default.css?inline";
import devstroopThemeCss from "../dist/themes/devstroop.css?inline";
import fluentThemeCss from "../dist/themes/fluent.css?inline";
import githubThemeCss from "../dist/themes/github.css?inline";
import highContrastThemeCss from "../dist/themes/high-contrast.css?inline";
import material3ThemeCss from "../dist/themes/material3.css?inline";
import zenThemeCss from "../dist/themes/zen.css?inline";

export interface PreviewTheme {
  id: string;
  label: string;
  css: string;
}

export const DEFAULT_THEME_ID = "devstroop";

export const PREVIEW_THEMES: PreviewTheme[] = [
  { id: "devstroop", label: "Devstroop", css: devstroopThemeCss },
  { id: "default", label: "Default", css: defaultThemeCss },
  { id: "material3", label: "Material 3", css: material3ThemeCss },
  { id: "fluent", label: "Fluent 2", css: fluentThemeCss },
  { id: "zen", label: "Zen", css: zenThemeCss },
  { id: "github", label: "GitHub", css: githubThemeCss },
  { id: "high-contrast", label: "High Contrast", css: highContrastThemeCss },
];

export function getPreviewTheme(id: string | null | undefined): PreviewTheme {
  return (
    PREVIEW_THEMES.find((theme) => theme.id === id) ??
    PREVIEW_THEMES.find((theme) => theme.id === DEFAULT_THEME_ID) ??
    PREVIEW_THEMES[0]
  );
}
