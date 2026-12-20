# Design Tokens (`--ui-*`)

`@devstroop/ui` defines **183** CSS custom properties in `src/styles/_tokens-default.scss` (compiled into `dist/base.css` inside `@layer ui.tokens`). Light theme values live on `:root` (`color-scheme: light`) and dark theme overrides activate on `[data-theme="dark"]` (`color-scheme: dark`). Built-in and custom themes override these tokens in `@layer ui.theme`.

## Semantic surfaces

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-surface-page` | `#ffffff` | `#0f1115` |
| `--ui-surface-subtle` | `#f9fafb` | `#14171d` |
| `--ui-surface-band` | `#f7f7f8` | `#1a1e26` |
| `--ui-surface-card` | `#ffffff` | `#161920` |
| `--ui-surface-hover` | `#f3f4f6` | `#222732` |
| `--ui-surface-active` | `#e5e7eb` | `#2c3342` |

## Typography inks

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-ink-primary` | `#1d1f20` | `#f3f4f6` |
| `--ui-ink-heading` | `#313538` | `#f9fafb` |
| `--ui-ink-secondary` | `#4b5563` | `#d1d5db` |
| `--ui-ink-muted` | `#5c6470` | `#9ca3af` |

## Borders

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-border-hairline` | `#e5e7eb` | `#272c36` |
| `--ui-border-strong` | `#d1d5db` | `#3a4150` |

## Brand

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-brand` | `#0051c3` | `#3b82f6` |
| `--ui-brand-hover` | `#003d99` | `#60a5fa` |
| `--ui-brand-soft` | `#eff6ff` | `rgba(59, 130, 246, 0.14)` |
| `--ui-brand-text` | `#0051c3` | `#93c5fd` |
| `--ui-on-brand` | `#ffffff` | `#0b1120` |

## Status

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-ok-bg` | `#ecfdf5` | `rgba(16, 185, 129, 0.14)` |
| `--ui-ok-text` | `#047857` | `#34d399` |
| `--ui-ok-dot` | `#059669` | `#10b981` |
| `--ui-warn-bg` | `#fffbeb` | `rgba(245, 158, 11, 0.14)` |
| `--ui-warn-text` | `#b45309` | `#fbbf24` |
| `--ui-warn-dot` | `#d97706` | `#f59e0b` |
| `--ui-err-bg` | `#fef2f2` | `rgba(239, 68, 68, 0.14)` |
| `--ui-err-text` | `#b91c1c` | `#f87171` |
| `--ui-err-dot` | `#dc2626` | `#ef4444` |
| `--ui-info-bg` | `#eff6ff` | `rgba(59, 130, 246, 0.14)` |
| `--ui-info-text` | `#1d4ed8` | `#93c5fd` |
| `--ui-info-dot` | `#2563eb` | `#60a5fa` |

## Interaction and focus

| Token | Value |
| :--- | :--- |
| `--ui-focus-ring` | `2px solid var(--ui-brand)` |
| `--ui-focus-offset` | `1px` |
| `--ui-disabled-opacity` | `0.5` |
| `--ui-selection-bg` | `var(--ui-brand-soft)` |
| `--ui-selection-text` | `var(--ui-ink-primary)` |

## Overlay and z-index stack

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-backdrop` | `rgba(15, 17, 21, 0.56)` | `rgba(0, 0, 0, 0.68)` |
| `--ui-z-sticky` | `20` | `20` |
| `--ui-z-dropdown` | `60` | `60` |
| `--ui-z-drawer` | `80` | `80` |
| `--ui-z-modal` | `100` | `100` |
| `--ui-z-popover` | `120` | `120` |
| `--ui-z-toast` | `200` | `200` |
| `--ui-z-tooltip` | `250` | `250` |

## Spacing and control sizing

| Token | Value |
| :--- | :--- |
| `--ui-space-1` | `4px` |
| `--ui-space-2` | `8px` |
| `--ui-space-3` | `12px` |
| `--ui-space-4` | `16px` |
| `--ui-space-6` | `24px` |
| `--ui-control-sm` | `28px` |
| `--ui-control-md` | `32px` |
| `--ui-control-lg` | `38px` |
| `--ui-sidebar-width` | `240px` |

## Radius and elevation

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-radius-sm` | `4px` | `4px` |
| `--ui-radius-md` | `8px` | `8px` |
| `--ui-radius-lg` | `12px` | `12px` |
| `--ui-radius-pill` | `9999px` | `9999px` |
| `--ui-shadow-sm` | `0 1px 2px rgba(15, 23, 42, 0.06)` | `0 1px 2px rgba(0, 0, 0, 0.25)` |
| `--ui-shadow-card` | `0 1px 2px rgba(16, 24, 40, 0.04)` | `none` |
| `--ui-shadow-elevated` | `0 8px 24px rgba(15, 23, 42, 0.12)` | `0 8px 24px rgba(0, 0, 0, 0.35)` |
| `--ui-shadow-lg` | `0 16px 36px rgba(15, 23, 42, 0.16)` | `0 16px 36px rgba(0, 0, 0, 0.48)` |

## Motion

| Token | Value |
| :--- | :--- |
| `--ui-duration-fast` | `120ms` |
| `--ui-duration-base` | `160ms` |
| `--ui-duration-slow` | `220ms` |
| `--ui-ease` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--ui-transition-colors` | `background-color var(--ui-duration-fast) var(--ui-ease), border-color var(--ui-duration-fast) var(--ui-ease), color var(--ui-duration-fast) var(--ui-ease)` |
| `--ui-transition-transform` | `transform var(--ui-duration-base) var(--ui-ease)` |

## Typography

| Token | Value |
| :--- | :--- |
| `--ui-font` | `"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` |
| `--ui-mono` | `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` |
| `--ui-text-xs` | `0.6875rem` |
| `--ui-text-sm` | `0.75rem` |
| `--ui-text-base` | `0.8125rem` |
| `--ui-text-md` | `0.875rem` |
| `--ui-text-lg` | `1rem` |
| `--ui-text-xl` | `1.125rem` |
| `--ui-text-2xl` | `1.5rem` |
| `--ui-text-3xl` | `1.75rem` |
| `--ui-weight-normal` | `400` |
| `--ui-weight-medium` | `500` |
| `--ui-weight-semibold` | `600` |
| `--ui-weight-bold` | `700` |
| `--ui-leading-tight` | `1.25` |
| `--ui-leading-snug` | `1.35` |
| `--ui-leading-normal` | `1.5` |
| `--ui-leading-relaxed` | `1.6` |
| `--ui-tracking-tighter` | `-0.03em` |
| `--ui-tracking-tight` | `-0.02em` |
| `--ui-tracking-normal` | `0` |
| `--ui-tracking-wide` | `0.04em` |
| `--ui-tracking-wider` | `0.08em` |

## Data visualization series

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-series-1` | `#0051c3` | `#60a5fa` |
| `--ui-series-2` | `#059669` | `#34d399` |
| `--ui-series-3` | `#d97706` | `#fbbf24` |
| `--ui-series-4` | `#dc2626` | `#f87171` |
| `--ui-series-5` | `#4b5563` | `#9ca3af` |
| `--ui-series-6` | `#4f46e5` | `#818cf8` |
| `--ui-series-7` | `#0891b2` | `#22d3ee` |
| `--ui-series-8` | `#db2777` | `#f472b6` |
| `--ui-series-9` | `#65a30d` | `#a3e635` |
| `--ui-series-10` | `#ea580c` | `#fb923c` |
| `--ui-series-11` | `#7c3aed` | `#a78bfa` |
| `--ui-series-12` | `#0d9488` | `#2dd4bf` |

## Scrollbars

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--ui-scrollbar-size` | `10px` | `10px` |
| `--ui-scrollbar-track` | `transparent` | `transparent` |
| `--ui-scrollbar-thumb` | `rgba(75, 85, 99, 0.28)` | `rgba(156, 163, 175, 0.28)` |
| `--ui-scrollbar-thumb-hover` | `rgba(75, 85, 99, 0.48)` | `rgba(156, 163, 175, 0.48)` |
| `--ui-scrollbar-radius` | `var(--ui-radius-pill)` | `var(--ui-radius-pill)` |

## Icons (Material Symbols Outlined)

| Token | Value |
| :--- | :--- |
| `--ui-icon-font` | `"Material Symbols Outlined"` |
| `--ui-icon-size` | `1.125rem` |
| `--ui-icon-size-sm` | `1rem` |
| `--ui-icon-size-md` | `1.125rem` |
| `--ui-icon-size-lg` | `1.25rem` |
| `--ui-icon-fill` | `0` |
| `--ui-icon-weight` | `400` |
| `--ui-icon-grade` | `0` |
| `--ui-icon-opsz` | `24` |

## Tier 2 — Component tokens

Component tokens default to Tier 1 semantic tokens so the `default` theme stays cohesive, while giving contrasting themes (`material3`, `fluent`, `zen`, `github`, or custom themes) targeted control over geometry, elevation, and surfaces without duplicating component layout rules.

| Token | Default value |
| :--- | :--- |
| `--ui-btn-radius` | `var(--ui-radius-sm)` |
| `--ui-btn-padding-x` | `12px` |
| `--ui-btn-padding-y` | `6px` |
| `--ui-btn-font-weight` | `var(--ui-weight-medium)` |
| `--ui-btn-shadow` | `none` |
| `--ui-btn-primary-shadow` | `none` |
| `--ui-input-radius` | `var(--ui-radius-sm)` |
| `--ui-input-bg` | `var(--ui-surface-page)` |
| `--ui-input-border` | `var(--ui-border-strong)` |
| `--ui-card-radius` | `var(--ui-radius-md)` |
| `--ui-card-border` | `var(--ui-border-hairline)` |
| `--ui-card-shadow` | `var(--ui-shadow-card)` |
| `--ui-dialog-radius` | `var(--ui-radius-lg)` |
| `--ui-dialog-shadow` | `0 20px 48px rgba(0, 0, 0, 0.24)` |
| `--ui-dialog-foot-bg` | `var(--ui-surface-band)` |
| `--ui-tabs-radius` | `var(--ui-radius-md)` |
| `--ui-tab-radius` | `var(--ui-radius-sm)` |
| `--ui-tab-active-bg` | `var(--ui-surface-page)` |
| `--ui-tab-active-color` | `var(--ui-ink-primary)` |
| `--ui-badge-radius` | `var(--ui-radius-pill)` |
| `--ui-chip-radius` | `var(--ui-radius-pill)` |
| `--ui-nav-item-radius` | `var(--ui-radius-sm)` |
| `--ui-table-head-bg` | `var(--ui-surface-band)` |
| `--ui-table-head-transform` | `uppercase` |
| `--ui-menu-radius` | `var(--ui-radius-md)` |
| `--ui-option-radius` | `var(--ui-radius-sm)` |
| `--ui-datagrid-*` | DataGrid header, stripe, hover, selection, border, and cell padding tokens |
| `--ui-scheduler-*` | Scheduler header, border, today highlight, and event surface/color tokens |
| `--ui-tooltip-*` | Tooltip background, text color, radius, and shadow tokens |
| `--ui-alert-*` | Alert radius, padding, and border-width tokens |
| `--ui-progress-*` | ProgressBar track background, fill color, and radius tokens |
