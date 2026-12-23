# Theming and Dark Mode

`@devstroop/dx-ui` separates component structure from visual appearance using a two-file CSS architecture:

1. **`@devstroop/dx-ui/base.css`** — theme-agnostic layout, component structure, reset, icons, typography, and baseline `--dx-*` fallback tokens.
2. **`@devstroop/dx-ui/themes/<name>.css`** — a thin, swappable theme stylesheet that overrides `--dx-*` tokens (both light and dark) and optional surface polish.

Consumers never need to install Sass—all stylesheets are pre-compiled plain CSS.

## Built-in themes

| Theme | Import path | Visual language |
| :--- | :--- | :--- |
| **Default** | `@devstroop/dx-ui/themes/default.css` | Signature default identity: neutral surfaces, cobalt brand (`#0051c3`), Night-Shift Dark, 4/8/12px radii |
| **Material 3** | `@devstroop/dx-ui/themes/material3.css` | M3 tonal surface ladder, pill buttons/tabs/nav, 16px cards, 28px dialogs |
| **Fluent 2** | `@devstroop/dx-ui/themes/fluent.css` | Crisp 4px controls, layered neutral depth shadows, Communication Blue, bottom-accent inputs |
| **Zen** | `@devstroop/dx-ui/themes/zen.css` | Warm paper/stone palette, muted sage-pine brand, flat zero-noise elevation |
| **GitHub** | `@devstroop/dx-ui/themes/github.css` | GitHub Primer light & dark, 6px radii, signature green primary actions |
| **High Contrast** | `@devstroop/dx-ui/themes/high-contrast.css` | Standalone WCAG AAA high-contrast light & dark surfaces, strong borders, bold focus rings |
| **WCAG Overlay** | `@devstroop/dx-ui/themes/wcag.css` | Composable WCAG AAA contrast overlay layered on top of *any* theme while preserving its radii and typography |

Import `base.css` once alongside whichever theme you want in your application entry point:

```tsx
import "@devstroop/dx-ui/base.css";
import "@devstroop/dx-ui/themes/material3.css";
```

## Cascade layers

`@devstroop/dx-ui` declares a fixed CSS `@layer` order at the top of both `base.css` and every theme file:

```css
@layer dx.tokens, dx.base, dx.components, dx.theme, dx.utilities;
```

- **`dx.tokens`**: Baseline `--dx-*` defaults from `base.css`.
- **`dx.base`**: Reset, scrollbars, icon font, typography utilities.
- **`dx.components`**: Structural `.dx-*` component rules.
- **`dx.theme`**: Theme overrides (both token overrides and targeted structural polish).
- **`dx.utilities`**: Optional utility classes from `utilities.css`.
- **Unlayered CSS**: Any CSS written in your app outside `@layer` automatically beats all five library layers without needing `!important`.

## Zero-FOUC system dark mode & runtime helpers

Every built-in theme supports light mode on `:root`, explicit dark mode on `[data-theme="dark"]`, and **zero-FOUC automatic system dark mode** via `@media (prefers-color-scheme: dark)` whenever `data-theme` is not explicitly set to `"light"`.

Use the built-in zero-dependency helpers exported from `@devstroop/dx-ui` (`useColorMode`, `setColorMode`, `setContrast`, `setDirection`) to toggle modes at runtime:

```tsx
import { Icon, ToggleButton, setContrast, setDirection, useColorMode } from "@devstroop/dx-ui";

export function ThemeToggle() {
  const { resolvedMode, setMode } = useColorMode();
  const isDark = resolvedMode === "dark";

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

// Optional WCAG AAA overlay & RTL switching (run inside an effect or event handler):
setContrast("high"); // sets data-contrast="high" (pairs with @devstroop/dx-ui/themes/wcag.css)
setDirection("rtl"); // sets dir="rtl" on documentElement
```

### Composable WCAG AAA overlay (`wcag.css`)

Import `@devstroop/dx-ui/themes/wcag.css` after any theme stylesheet to boost inks, borders, status colors, and focus rings to WCAG AAA (`>= 7:1`) without altering the active theme's radii or font family. It activates automatically on `@media (prefers-contrast: more)` or explicitly via `data-contrast="high"` (`setContrast("high")`):

```tsx
import "@devstroop/dx-ui/base.css";
import "@devstroop/dx-ui/themes/material3.css";
import "@devstroop/dx-ui/themes/wcag.css";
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

To create your own theme stylesheet, import `@devstroop/dx-ui/base.css` and load your custom CSS file after it. Wrap your custom theme in `@layer dx.theme` so app-level unlayered overrides still win cleanly:

```css
/* my-brand-theme.css — imported AFTER @devstroop/dx-ui/base.css */
@layer dx.theme {
  :root {
    color-scheme: light;

    /* Tier 1 — Semantic palette & surfaces */
    --dx-surface-page: #ffffff;
    --dx-surface-subtle: #f8fafc;
    --dx-surface-band: #f1f5f9;
    --dx-surface-card: #ffffff;
    --dx-surface-hover: #e2e8f0;
    --dx-surface-active: #cbd5e1;

    --dx-brand: #0f766e;
    --dx-brand-hover: #115e59;
    --dx-brand-soft: #ccfbf1;
    --dx-brand-text: #115e59;
    --dx-on-brand: #ffffff;

    /* Tier 2 — Component geometry */
    --dx-btn-radius: 9999px;
    --dx-card-radius: 14px;
    --dx-dialog-radius: 20px;
    --dx-input-radius: 8px;
    --dx-nav-item-radius: 9999px;
    --dx-table-head-transform: none;
  }

  [data-theme="dark"] {
    color-scheme: dark;
    --dx-surface-page: #0b1215;
    --dx-surface-subtle: #0f171b;
    --dx-surface-band: #162026;
    --dx-surface-card: #121b20;
    --dx-surface-hover: #1e2c34;
    --dx-surface-active: #273943;

    --dx-brand: #2dd4bf;
    --dx-brand-hover: #5eead4;
    --dx-brand-soft: rgba(45, 212, 191, 0.16);
    --dx-brand-text: #5eead4;
    --dx-on-brand: #042f2e;
  }
}
```

### Two-tier token contract

| Tier | Token groups | Purpose |
| :--- | :--- | :--- |
| **Tier 1 (Semantic)** | `--dx-surface-*`, `--dx-ink-*`, `--dx-border-*`, `--dx-brand*`, `--dx-info/ok/warn/err-*`, `--dx-shadow-*`, `--dx-radius-*`, `--dx-font`, `--dx-series-1..12` | Global palette, surfaces, typography, spacing, and elevation |
| **Tier 2 (Component)** | `--dx-btn-{radius,padding-x,padding-y,font-weight,shadow,primary-shadow}`, `--dx-input-{radius,bg,border}`, `--dx-card-{radius,border,shadow}`, `--dx-dialog-{radius,shadow,foot-bg}`, `--dx-tabs-radius`, `--dx-tab-{radius,active-bg,active-color}`, `--dx-badge-radius`, `--dx-chip-radius`, `--dx-nav-item-radius`, `--dx-table-head-{bg,transform}`, `--dx-menu-radius`, `--dx-option-radius` | Component-specific geometry and surface hooks that diverge across design systems without duplicating layout CSS |

## Scope themes and dark mode to a subtree

Every built-in theme emits both `:root` and `[data-dx-theme="<name>"]` selectors (in light and dark modes), so you can preview multiple themes side by side or invert a single container inside a page:

```tsx
<section
  data-dx-theme="material3"
  data-theme="dark"
  style={{ background: "var(--dx-surface-page)", padding: "var(--dx-space-4)" }}
>
  {/* All child @devstroop/dx-ui components render with Material 3 dark tokens */}
</section>
```
