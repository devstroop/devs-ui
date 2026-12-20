# Theming and Dark Mode

`@devstroop/ui` separates component structure from visual appearance using a two-file CSS architecture:

1. **`@devstroop/ui/base.css`** — theme-agnostic layout, component structure, reset, icons, typography, and baseline `--ui-*` fallback tokens.
2. **`@devstroop/ui/themes/<name>.css`** — a thin, swappable theme stylesheet that overrides `--ui-*` tokens (both light and dark) and optional surface polish.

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
| **High Contrast** | `@devstroop/ui/themes/high-contrast.css` | WCAG AAA high-contrast light & dark surfaces, strong borders, bold focus rings |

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

## Toggle dark mode at runtime

Every built-in theme supports light mode on `:root` (`color-scheme: light`) and dark mode on `[data-theme="dark"]` (`color-scheme: dark`). Set `data-theme` on `document.documentElement` to switch immediately with zero React re-render overhead:

```tsx
import { useEffect, useState } from "react";
import { Icon, ToggleButton } from "@devstroop/ui";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
    setDark(document.documentElement.dataset.theme === "dark" || (!document.documentElement.dataset.theme && prefersDark));
  }, []);

  useEffect(() => {
    const next = dark ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    localStorage.setItem("theme", next);
  }, [dark]);

  return (
    <ToggleButton
      pressed={dark}
      onPressedChange={setDark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <Icon name={dark ? "light_mode" : "dark_mode"} size={16} />
    </ToggleButton>
  );
}
```

### Persist the user's choice

To avoid a flash of the wrong color mode on reload, read `localStorage` before React mounts (for example, in an inline script inside `index.html`):

```html
<script>
  const saved = localStorage.getItem("theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme =
    saved === "dark" || saved === "light" ? saved : (prefersDark ? "dark" : "light");
</script>
```

## Author a custom theme (plain CSS, no Sass)

To create your own theme stylesheet, import `@devstroop/ui/base.css` and load your custom CSS file after it. Wrap your custom theme in `@layer ui.theme` so app-level unlayered overrides still win cleanly:

```css
/* my-brand-theme.css — imported AFTER @devstroop/ui/base.css */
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
| **Tier 1 (Semantic)** | `--ui-surface-*`, `--ui-ink-*`, `--ui-border-*`, `--ui-brand*`, `--ui-ok/warn/err-*`, `--ui-shadow-*`, `--ui-radius-*`, `--ui-font`, `--ui-series-*` | Global palette, surfaces, typography, spacing, and elevation |
| **Tier 2 (Component)** | `--ui-btn-{radius,padding-x,padding-y,font-weight,shadow,primary-shadow}`, `--ui-input-{radius,bg,border}`, `--ui-card-{radius,border,shadow}`, `--ui-dialog-{radius,shadow,foot-bg}`, `--ui-tabs-radius`, `--ui-tab-{radius,active-bg,active-color}`, `--ui-badge-radius`, `--ui-chip-radius`, `--ui-nav-item-radius`, `--ui-table-head-{bg,transform}`, `--ui-menu-radius`, `--ui-option-radius` | Component-specific geometry and surface hooks that diverge across design systems without duplicating layout CSS |

## Scope dark mode to a subtree

Because dark tokens target `[data-theme="dark"]`, you can also invert a single container (such as a dark sidebar or preview card inside a light page):

```tsx
<section data-theme="dark" style={{ background: "var(--ui-surface-page)", padding: "var(--ui-space-4)" }}>
  {/* All child @devstroop/ui components render with dark tokens */}
</section>
```
