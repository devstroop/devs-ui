# Theming and Dark Mode

`@devstroop/devs-ui` separates component structure from visual appearance using a two-file CSS architecture:

1. **`@devstroop/devs-ui/base.css`** — theme-agnostic layout, component structure, reset, icons, typography, and baseline `--ui-*` fallback tokens.
2. **`@devstroop/devs-ui/themes/<name>.css`** — a thin, swappable theme stylesheet that overrides `--ui-*` tokens (both light and dark) and optional surface polish.

Consumers never need to install Sass—all stylesheets are pre-compiled plain CSS.

## Built-in themes

| Theme | Import path | Visual language |
| :--- | :--- | :--- |
| **Devstroop** | `@devstroop/ui/themes/devstroop.css` | Signature Devstroop identity (also baked into `base.css`): neutral surfaces, cobalt brand (`#0051c3`), Night-Shift Dark, 4/8/12px radii |
| **Default** | `@devstroop/ui/themes/default.css` | Thin baseline alias inheriting the Devstroop tokens directly from `base.css` |
| **Material 3** | `@devstroop/ui/themes/material3.css` | M3 tonal surface ladder, pill buttons/tabs/nav, 16px cards, 28px dialogs |
| **Fluent 2** | `@devstroop/ui/themes/fluent.css` | Crisp 4px controls, layered neutral depth shadows, Communication Blue, bottom-accent inputs |
| **Zen** | `@devstroop/ui/themes/zen.css` | Warm paper/stone palette, muted sage-pine brand, flat zero-noise elevation |
| **GitHub** | `@devstroop/ui/themes/github.css` | GitHub Primer light & dark, 6px radii, signature green primary actions |
| **High Contrast** | `@devstroop/ui/themes/high-contrast.css` | Standalone WCAG AAA high-contrast light & dark surfaces, strong borders, bold focus rings |
| **WCAG Overlay** | `@devstroop/ui/themes/wcag.css` | Composable WCAG AAA contrast overlay layered on top of *any* theme while preserving its radii and typography |

Import `base.css` once alongside whichever theme you want in your application entry point:

```tsx
import "@devstroop/ui/base.css";
import "@devstroop/ui/themes/material3.css";
```

## Cascade layers

`@devstroop/ui` declares a fixed CSS `@layer` order at the top of both `base.css` and every theme file:

```css
@layer ui.tokens, ui.base, ui.components, ui.theme;
```

- **`ui.tokens`**: Baseline `--ui-*` defaults from `base.css`.
- **`ui.base`**: Reset, scrollbars, icon font, typography utilities.
- **`ui.components`**: Structural `.ui-*` component rules.
- **`ui.theme`**: Theme overrides (both token overrides and targeted structural polish).
- **Unlayered CSS**: Any CSS written in your app outside `@layer` automatically beats all four library layers without needing `!important`.

## Zero-FOUC system dark mode & runtime helpers

Every built-in theme supports light mode on `:root`, explicit dark mode on `[data-theme="dark"]`, and **zero-FOUC automatic system dark mode** via `@media (prefers-color-scheme: dark)` whenever `data-theme` is not explicitly set to `"light"`.

Use the built-in zero-dependency helpers exported from `@devstroop/devs-ui` (`useColorMode`, `setColorMode`, `setContrast`, `setDirection`) to toggle modes at runtime:

```tsx
import { Icon, ToggleButton, setContrast, setDirection, useColorMode } from "@devstroop/devs-ui";

export function ThemeToggle() {
  const [mode, setMode, resolved] = useColorMode();
  const isDark = resolved === "dark";

  return (
    <ToggleButton
      pressed={isDark}
      onPressedChange={(next) => setMode(next ? "dark" : "light")}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <Icon name={isDark ? "light_mode" : "dark_mode"} size={16} />
    </ToggleButton>
  );
}

// Optional WCAG AAA overlay & RTL switching:
setContrast("high"); // sets data-contrast="high" (pairs with @devstroop/devs-ui/themes/wcag.css)
setDirection("rtl"); // sets dir="rtl" on documentElement
```

### Composable WCAG AAA overlay (`wcag.css`)

Import `@devstroop/devs-ui/themes/wcag.css` after any theme stylesheet to boost inks, borders, status colors, and focus rings to WCAG AAA (`>= 7:1`) without altering the active theme's radii or font family. It activates automatically on `@media (prefers-contrast: more)` or explicitly via `data-contrast="high"` (`setContrast("high")`):

```tsx
import "@devstroop/devs-ui/base.css";
import "@devstroop/devs-ui/themes/material3.css";
import "@devstroop/devs-ui/themes/wcag.css";
```

### Persist the user's explicit choice

If your app lets users override their OS preference, restore the saved `data-theme` attribute before React mounts in `index.html` (leave it unset to follow `@media (prefers-color-scheme: dark)` automatically):

```html
<script>
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") {
    document.documentElement.dataset.theme = saved;
  }
</script>
```

## Author a custom theme (plain CSS, no Sass)

To create your own theme stylesheet, import `@devstroop/devs-ui/base.css` and load your custom CSS file after it. Wrap your custom theme in `@layer ui.theme` so app-level unlayered overrides still win cleanly:

```css
/* my-brand-theme.css — imported AFTER @devstroop/devs-ui/base.css */
@layer ui.theme {
  :root {
    color-scheme: light;

    /* Tier 1 — Semantic palette & surfaces */
    --ui-surface-page: #ffffff;
    --ui-surface-subtle: #f8fafc;
    --ui-surface-band: #f1f5f9;
    --ui-surface-card: #ffffff;
    --ui-surface-hover: #e2e8f0;
    --ui-surface-active: #cbd5e1;

    --ui-brand: #0f766e;
    --ui-brand-hover: #115e59;
    --ui-brand-soft: #ccfbf1;
    --ui-brand-text: #115e59;
    --ui-on-brand: #ffffff;

    /* Tier 2 — Component geometry */
    --ui-btn-radius: 9999px;
    --ui-card-radius: 14px;
    --ui-dialog-radius: 20px;
    --ui-input-radius: 8px;
    --ui-nav-item-radius: 9999px;
    --ui-table-head-transform: none;
  }

  [data-theme="dark"] {
    color-scheme: dark;
    --ui-surface-page: #0b1215;
    --ui-surface-subtle: #0f171b;
    --ui-surface-band: #162026;
    --ui-surface-card: #121b20;
    --ui-surface-hover: #1e2c34;
    --ui-surface-active: #273943;

    --ui-brand: #2dd4bf;
    --ui-brand-hover: #5eead4;
    --ui-brand-soft: rgba(45, 212, 191, 0.16);
    --ui-brand-text: #5eead4;
    --ui-on-brand: #042f2e;
  }
}
```

### Two-tier token contract

| Tier | Token groups | Purpose |
| :--- | :--- | :--- |
| **Tier 1 (Semantic)** | `--ui-surface-*`, `--ui-ink-*`, `--ui-border-*`, `--ui-brand*`, `--ui-info/ok/warn/err-*`, `--ui-shadow-*`, `--ui-radius-*`, `--ui-font`, `--ui-series-1..12` | Global palette, surfaces, typography, spacing, and elevation |
| **Tier 2 (Component)** | `--ui-btn-{radius,padding-x,padding-y,font-weight,shadow,primary-shadow}`, `--ui-input-{radius,bg,border}`, `--ui-card-{radius,border,shadow}`, `--ui-dialog-{radius,shadow,foot-bg}`, `--ui-tabs-radius`, `--ui-tab-{radius,active-bg,active-color}`, `--ui-badge-radius`, `--ui-chip-radius`, `--ui-nav-item-radius`, `--ui-table-head-{bg,transform}`, `--ui-menu-radius`, `--ui-option-radius` | Component-specific geometry and surface hooks that diverge across design systems without duplicating layout CSS |

## Scope themes and dark mode to a subtree

Every built-in theme emits both `:root` and `[data-ui-theme="<name>"]` selectors (in light and dark modes), so you can preview multiple themes side by side or invert a single container inside a page:

```tsx
<section
  data-ui-theme="material3"
  data-theme="dark"
  style={{ background: "var(--ui-surface-page)", padding: "var(--ui-space-4)" }}
>
  {/* All child @devstroop/devs-ui components render with Material 3 dark tokens */}
</section>
```
