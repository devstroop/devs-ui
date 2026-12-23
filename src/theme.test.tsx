import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import {
  DEFAULT_THEME_ID,
  UI_THEMES,
  getThemeMeta,
  resolveColorMode,
  setColorMode,
  setContrast,
  setDirection,
  useColorMode,
} from "./theme.js";

function ModeHarness({ storageKey, attribute }: { storageKey?: string; attribute?: string }) {
  const { mode, resolvedMode, setMode, toggle } = useColorMode({
    defaultMode: "light",
    storageKey,
    attribute,
  });
  return (
    <div>
      <span data-testid="mode">{mode}</span>
      <span data-testid="resolved">{resolvedMode}</span>
      <button type="button" onClick={toggle}>
        Toggle
      </button>
      <button type="button" onClick={() => setMode("system")}>
        System
      </button>
    </div>
  );
}

describe("theme helpers", () => {
  beforeEach(() => {
    delete document.documentElement.dataset.theme;
    delete document.documentElement.dataset.contrast;
    document.documentElement.dir = "";
    window.localStorage.clear();
  });

  it("exposes UI_THEMES metadata and getThemeMeta lookup", () => {
    expect(DEFAULT_THEME_ID).toBe("default");
    expect(UI_THEMES.length).toBe(8);
    expect(getThemeMeta("default")?.stylesheet).toBe("@devstroop/dx-ui/themes/default.css");
    expect(getThemeMeta("default")?.baseStylesheet).toBe("@devstroop/dx-ui/themes/default-base.css");
    expect(getThemeMeta("default")?.tokensStylesheet).toBe("@devstroop/dx-ui/themes/default-tokens.css");
    expect(getThemeMeta("material3")?.label).toBe("Material 3");
    expect(getThemeMeta("antd")?.label).toBe("Ant Design");
    expect(getThemeMeta("geist")?.label).toBe("Geist");
    expect(getThemeMeta("devstroop")).toBeUndefined();
    expect(getThemeMeta("unknown")).toBeUndefined();
    expect(getThemeMeta(null)).toBeUndefined();
  });

  it("applies color mode, direction, and contrast attributes on target elements", () => {
    setColorMode("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(resolveColorMode("dark")).toBe("dark");

    setColorMode("system");
    expect(document.documentElement.dataset.theme).toBe("system");

    setDirection("rtl");
    expect(document.documentElement.dir).toBe("rtl");

    setContrast("high");
    expect(document.documentElement.dataset.contrast).toBe("high");
    setContrast("normal");
    expect(document.documentElement.dataset.contrast).toBe("normal");
  });

  it("manages and persists color mode via useColorMode", () => {
    render(<ModeHarness storageKey="dx-test-mode" />);
    expect(screen.getByTestId("mode")).toHaveTextContent("light");
    expect(document.documentElement.dataset.theme).toBe("light");

    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(screen.getByTestId("mode")).toHaveTextContent("dark");
    expect(screen.getByTestId("resolved")).toHaveTextContent("dark");
    expect(window.localStorage.getItem("dx-test-mode")).toBe("dark");

    fireEvent.click(screen.getByRole("button", { name: "System" }));
    expect(screen.getByTestId("mode")).toHaveTextContent("system");
    expect(document.documentElement.dataset.theme).toBe("system");
  });

  it("supports custom attribute names in setColorMode and useColorMode", () => {
    const el = document.createElement("div");
    setColorMode("light", el);
    expect(el.dataset.theme).toBe("light");
    expect(el.dataset.resolvedTheme).toBe("light");

    setColorMode("dark", el, "data-color-mode");
    expect(el.getAttribute("data-color-mode")).toBe("dark");
    expect(el.dataset.theme).toBe("dark");
    expect(el.dataset.resolvedTheme).toBe("dark");

    setColorMode("system", el, "data-color-mode");
    expect(el.getAttribute("data-color-mode")).toBe(resolveColorMode("system"));
    expect(el.dataset.theme).toBe("system");
    expect(el.dataset.resolvedTheme).toBe(resolveColorMode("system"));

    setColorMode("light", el, "DATA-THEME");
    expect(el.getAttribute("data-color-mode")).toBeNull();
    expect(el.dataset.theme).toBe("light");
    expect(el.dataset.resolvedTheme).toBe("light");

    setColorMode("dark", el, "data-resolved-theme");
    expect(el.dataset.theme).toBe("dark");
    expect(el.dataset.resolvedTheme).toBe("dark");

    document.documentElement.removeAttribute("data-app-mode");
    render(<ModeHarness attribute="data-app-mode" />);
    expect(document.documentElement.getAttribute("data-app-mode")).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.dataset.resolvedTheme).toBe("light");

    fireEvent.click(screen.getByRole("button", { name: "Toggle" }));
    expect(document.documentElement.getAttribute("data-app-mode")).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(document.documentElement.dataset.resolvedTheme).toBe("dark");

    // Remount after system mode was mirrored to data-theme while data-app-mode holds resolved value
    setColorMode("system", document.documentElement, "data-app-mode");
    const { unmount } = render(<ModeHarness attribute="data-app-mode" />);
    expect(screen.getAllByTestId("mode").at(-1)).toHaveTextContent("system");
    unmount();
    document.documentElement.removeAttribute("data-app-mode");
  });
});
