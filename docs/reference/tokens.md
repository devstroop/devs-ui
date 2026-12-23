# Design Tokens (`--dx-*`)

`@devstroop/dx-ui` defines **330** CSS custom properties across `src/styles/_tokens-scale.scss`, `src/styles/_tokens-semantic.scss`, and `src/styles/themes/_default-vars.scss` (compiled into `dist/base.css` inside `@layer dx.tokens`). Built-in and custom theme stylesheets define light (`:root`) and dark (`[data-theme="dark"]` / system dark) palettes inside `@layer dx.theme`.

## Semantic surfaces

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-surface-page` | `#ffffff` | `#0f1115` |
| `--dx-surface-subtle` | `#f9fafb` | `#14171d` |
| `--dx-surface-band` | `#f7f7f8` | `#1a1e26` |
| `--dx-surface-card` | `#ffffff` | `#161920` |
| `--dx-surface-hover` | `#f3f4f6` | `#222732` |
| `--dx-surface-active` | `#e5e7eb` | `#2c3342` |

## Typography inks

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-ink-primary` | `#1d1f20` | `#f3f4f6` |
| `--dx-ink-heading` | `#313538` | `#f9fafb` |
| `--dx-ink-secondary` | `#4b5563` | `#d1d5db` |
| `--dx-ink-muted` | `#5c6470` | `#9ca3af` |

## Borders

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-border-hairline` | `#e5e7eb` | `#272c36` |
| `--dx-border-strong` | `#d1d5db` | `#3a4150` |

## Brand

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-brand` | `#0051c3` | `#3b82f6` |
| `--dx-brand-hover` | `#003d99` | `#60a5fa` |
| `--dx-brand-soft` | `#eff6ff` | `rgba(59, 130, 246, 0.14)` |
| `--dx-brand-text` | `#0051c3` | `#93c5fd` |
| `--dx-on-brand` | `#ffffff` | `#0b1120` |

## Status

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-ok-bg` | `#ecfdf5` | `rgba(16, 185, 129, 0.14)` |
| `--dx-ok-text` | `#047857` | `#34d399` |
| `--dx-ok-dot` | `#059669` | `#10b981` |
| `--dx-warn-bg` | `#fffbeb` | `rgba(245, 158, 11, 0.14)` |
| `--dx-warn-text` | `#b45309` | `#fbbf24` |
| `--dx-warn-dot` | `#d97706` | `#f59e0b` |
| `--dx-err-bg` | `#fef2f2` | `rgba(239, 68, 68, 0.14)` |
| `--dx-err-text` | `#b91c1c` | `#f87171` |
| `--dx-err-dot` | `#dc2626` | `#ef4444` |
| `--dx-info-bg` | `#eff6ff` | `rgba(59, 130, 246, 0.14)` |
| `--dx-info-text` | `#1d4ed8` | `#93c5fd` |
| `--dx-info-dot` | `#2563eb` | `#60a5fa` |

## Interaction and focus

| Token | Value |
| :--- | :--- |
| `--dx-focus-ring` | `2px solid var(--dx-brand)` |
| `--dx-focus-offset` | `1px` |
| `--dx-disabled-opacity` | `0.5` |
| `--dx-selection-bg` | `var(--dx-brand-soft)` |
| `--dx-selection-text` | `var(--dx-ink-primary)` |

## Overlay and z-index stack

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-backdrop` | `rgba(15, 17, 21, 0.56)` | `rgba(0, 0, 0, 0.68)` |
| `--dx-z-sticky` | `20` | `20` |
| `--dx-z-dropdown` | `60` | `60` |
| `--dx-z-drawer` | `80` | `80` |
| `--dx-z-modal` | `100` | `100` |
| `--dx-z-popover` | `120` | `120` |
| `--dx-z-toast` | `200` | `200` |
| `--dx-z-tooltip` | `250` | `250` |

## Spacing and control sizing

| Token | Value |
| :--- | :--- |
| `--dx-space-1` | `4px` |
| `--dx-space-2` | `8px` |
| `--dx-space-3` | `12px` |
| `--dx-space-4` | `16px` |
| `--dx-space-6` | `24px` |
| `--dx-control-sm` | `28px` |
| `--dx-control-md` | `32px` |
| `--dx-control-lg` | `38px` |
| `--dx-sidebar-width` | `240px` |

## Radius and elevation

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-radius-sm` | `4px` | `4px` |
| `--dx-radius-md` | `8px` | `8px` |
| `--dx-radius-lg` | `12px` | `12px` |
| `--dx-radius-pill` | `9999px` | `9999px` |
| `--dx-shadow-sm` | `0 1px 2px rgba(15, 23, 42, 0.06)` | `0 1px 2px rgba(0, 0, 0, 0.25)` |
| `--dx-shadow-card` | `0 1px 2px rgba(16, 24, 40, 0.04)` | `none` |
| `--dx-shadow-elevated` | `0 8px 24px rgba(15, 23, 42, 0.12)` | `0 8px 24px rgba(0, 0, 0, 0.35)` |
| `--dx-shadow-lg` | `0 16px 36px rgba(15, 23, 42, 0.16)` | `0 16px 36px rgba(0, 0, 0, 0.48)` |

## Motion

| Token | Value |
| :--- | :--- |
| `--dx-duration-fast` | `120ms` |
| `--dx-duration-base` | `160ms` |
| `--dx-duration-slow` | `220ms` |
| `--dx-ease` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--dx-transition-colors` | `background-color var(--dx-duration-fast) var(--dx-ease), border-color var(--dx-duration-fast) var(--dx-ease), color var(--dx-duration-fast) var(--dx-ease)` |
| `--dx-transition-transform` | `transform var(--dx-duration-base) var(--dx-ease)` |

## Typography

| Token | Value |
| :--- | :--- |
| `--dx-font` | `"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` |
| `--dx-mono` | `"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace` |
| `--dx-text-xs` | `0.6875rem` |
| `--dx-text-sm` | `0.75rem` |
| `--dx-text-base` | `0.8125rem` |
| `--dx-text-md` | `0.875rem` |
| `--dx-text-lg` | `1rem` |
| `--dx-text-xl` | `1.125rem` |
| `--dx-text-2xl` | `1.5rem` |
| `--dx-text-3xl` | `1.75rem` |
| `--dx-weight-normal` | `400` |
| `--dx-weight-medium` | `500` |
| `--dx-weight-semibold` | `600` |
| `--dx-weight-bold` | `700` |
| `--dx-leading-tight` | `1.25` |
| `--dx-leading-snug` | `1.35` |
| `--dx-leading-normal` | `1.5` |
| `--dx-leading-relaxed` | `1.6` |
| `--dx-tracking-tighter` | `-0.03em` |
| `--dx-tracking-tight` | `-0.02em` |
| `--dx-tracking-normal` | `0` |
| `--dx-tracking-wide` | `0.04em` |
| `--dx-tracking-wider` | `0.08em` |

## Data visualization series

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-series-1` | `#0051c3` | `#60a5fa` |
| `--dx-series-2` | `#059669` | `#34d399` |
| `--dx-series-3` | `#d97706` | `#fbbf24` |
| `--dx-series-4` | `#dc2626` | `#f87171` |
| `--dx-series-5` | `#4b5563` | `#9ca3af` |
| `--dx-series-6` | `#4f46e5` | `#818cf8` |
| `--dx-series-7` | `#0891b2` | `#22d3ee` |
| `--dx-series-8` | `#db2777` | `#f472b6` |
| `--dx-series-9` | `#65a30d` | `#a3e635` |
| `--dx-series-10` | `#ea580c` | `#fb923c` |
| `--dx-series-11` | `#7c3aed` | `#a78bfa` |
| `--dx-series-12` | `#0d9488` | `#2dd4bf` |

## Scrollbars

| Token | Light (`:root`) | Dark (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| `--dx-scrollbar-size` | `10px` | `10px` |
| `--dx-scrollbar-track` | `transparent` | `transparent` |
| `--dx-scrollbar-thumb` | `rgba(75, 85, 99, 0.28)` | `rgba(156, 163, 175, 0.28)` |
| `--dx-scrollbar-thumb-hover` | `rgba(75, 85, 99, 0.48)` | `rgba(156, 163, 175, 0.48)` |
| `--dx-scrollbar-radius` | `var(--dx-radius-pill)` | `var(--dx-radius-pill)` |

## Icons (Material Symbols Outlined)

| Token | Value |
| :--- | :--- |
| `--dx-icon-font` | `"Material Symbols Outlined"` |
| `--dx-icon-size` | `1.125rem` |
| `--dx-icon-size-sm` | `1rem` |
| `--dx-icon-size-md` | `1.125rem` |
| `--dx-icon-size-lg` | `1.25rem` |
| `--dx-icon-fill` | `0` |
| `--dx-icon-weight` | `400` |
| `--dx-icon-grade` | `0` |
| `--dx-icon-opsz` | `24` |

## Tier 2 — Component tokens

Component tokens default to Tier 1 semantic tokens so the `default` theme stays cohesive, while giving contrasting themes (`material3`, `fluent`, `zen`, `github`, or custom themes) targeted control over geometry, elevation, and surfaces without duplicating component layout rules.

| Token | Default value |
| :--- | :--- |
| `--dx-btn-radius` | `var(--dx-radius-sm)` |
| `--dx-btn-padding-x` | `12px` |
| `--dx-btn-padding-y` | `6px` |
| `--dx-btn-font-weight` | `var(--dx-weight-medium)` |
| `--dx-btn-shadow` | `none` |
| `--dx-btn-primary-shadow` | `none` |
| `--dx-input-radius` | `var(--dx-radius-sm)` |
| `--dx-input-bg` | `var(--dx-surface-page)` |
| `--dx-input-border` | `var(--dx-border-strong)` |
| `--dx-card-radius` | `var(--dx-radius-md)` |
| `--dx-card-border` | `var(--dx-border-hairline)` |
| `--dx-card-shadow` | `var(--dx-shadow-card)` |
| `--dx-dialog-radius` | `var(--dx-radius-lg)` |
| `--dx-dialog-shadow` | `0 20px 48px rgba(0, 0, 0, 0.24)` |
| `--dx-dialog-foot-bg` | `var(--dx-surface-band)` |
| `--dx-tabs-radius` | `var(--dx-radius-md)` |
| `--dx-tab-radius` | `var(--dx-radius-sm)` |
| `--dx-tab-active-bg` | `var(--dx-surface-page)` |
| `--dx-tab-active-color` | `var(--dx-ink-primary)` |
| `--dx-badge-radius` | `var(--dx-radius-pill)` |
| `--dx-chip-radius` | `var(--dx-radius-pill)` |
| `--dx-nav-item-radius` | `var(--dx-radius-sm)` |
| `--dx-table-head-bg` | `var(--dx-surface-band)` |
| `--dx-table-head-transform` | `uppercase` |
| `--dx-menu-radius` | `var(--dx-radius-md)` |
| `--dx-option-radius` | `var(--dx-radius-sm)` |
| `--dx-datagrid-*` | DataGrid header, stripe, hover, selection, border, and cell padding tokens |
| `--dx-scheduler-*` | Scheduler header, border, today highlight, and event surface/color tokens |
| `--dx-tooltip-*` | Tooltip background, text color, radius, and shadow tokens |
| `--dx-alert-*` | Alert radius, padding, and border-width tokens |
| `--dx-progress-*` | ProgressBar track background, fill color, and radius tokens |
