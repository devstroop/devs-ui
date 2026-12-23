// Requires the library CSS build (pnpm build:css) to have run first.
import { DEFAULT_THEME_ID } from "../src/theme";
import antdThemeCss from "../dist/themes/antd-tokens.css?inline";
import defaultThemeCss from "../dist/themes/default-tokens.css?inline";
import fluentThemeCss from "../dist/themes/fluent-tokens.css?inline";
import geistThemeCss from "../dist/themes/geist-tokens.css?inline";
import githubThemeCss from "../dist/themes/github-tokens.css?inline";
import highContrastThemeCss from "../dist/themes/high-contrast-tokens.css?inline";
import material3ThemeCss from "../dist/themes/material3-tokens.css?inline";
import zenThemeCss from "../dist/themes/zen-tokens.css?inline";

export { DEFAULT_THEME_ID };

export interface PreviewTheme {
  id: string;
  label: string;
  css: string;
}

export const PREVIEW_THEMES: PreviewTheme[] = [
  { id: "default", label: "Default", css: defaultThemeCss },
  { id: "material3", label: "Material 3", css: material3ThemeCss },
  { id: "fluent", label: "Fluent 2", css: fluentThemeCss },
  { id: "zen", label: "Zen", css: zenThemeCss },
  { id: "github", label: "GitHub", css: githubThemeCss },
  { id: "high-contrast", label: "High Contrast", css: highContrastThemeCss },
  { id: "antd", label: "Ant Design", css: antdThemeCss },
  { id: "geist", label: "Geist", css: geistThemeCss },
];

export function getPreviewTheme(id: string | null | undefined): PreviewTheme {
  return (
    PREVIEW_THEMES.find((theme) => theme.id === id) ??
    PREVIEW_THEMES.find((theme) => theme.id === DEFAULT_THEME_ID) ??
    PREVIEW_THEMES[0]
  );
}
