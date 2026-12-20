# Feedback Components

Status banners, badges, empty states, progress indicators, tooltips, popups, busy overlays, and toast notifications (`src/components/feedback/`).

| Component | Key props | Notes |
| :--- | :--- | :--- |
| `Alert` | `severity?: AlertSeverity`, `title?`, `allowClose?`, `onClose?`, `children` | Inline status callout (`info`, `success`, `warning`, `error`). |
| `Badge` / `StatusPill` | `tone?: "neutral" \| "ok" \| "warn" \| "err" \| "info"`, `dot?`, `children` | Compact semantic status pill; `StatusPill` is an alias for `Badge`. |
| `EmptyState` | `title`, `description?`, `action?` | Centered fallback panel for empty lists, searches, or views. |
| `Notification` | `items: NotificationItem[]`, `onDismiss?(id)` | Stacked toast container on `--ui-z-toast` (`200`). |
| `Overlay` | `isBusy?` / `open?`, `text?`, `template?`, `showBusyIndicator?`, `busyIndicatorSize?`, `blur?`, `transparent?`, `fullScreen?`, `closeOnClick?` / `dismissible?`, `delay?`, `minimumDuration?`, `onClose?`, `children?` | Scoped or full-screen busy/blocking overlay. |
| `OverlayPanel` | `trigger`, `header?`, `footer?`, `open?`, `defaultOpen?`, `onOpenChange?`, `placement?`, `dismissible?`, `closeOnEscape?`, `showCloseButton?`, `children` | Viewport-clamped portal popover panel with optional header, close button, and footer. |
| `Popup` | `trigger`, `content` (`ReactNode \| ({ close }) => ReactNode`), `open?`, `onOpenChange?`, `placement?: "bottom" \| "top"`, `align?: "left" \| "right"`, `closeOnOutsideClick?`, `className?` | Anchored popover rendered on `--ui-z-popover` (`120`). |
| `ProgressBar` | `value?`, `max?`, `showValue?`, `height?` | Linear determinate or indeterminate progress indicator. |
| `ProgressBarCircular` | `value?`, `max?`, `size?`, `strokeWidth?`, `showValue?`, `indeterminate?` | Circular SVG progress ring. |
| `Tooltip` | `text?`, `content?`, `position?` / `placement?: TooltipPosition`, `tone?: TooltipTone`, `delay?`, `duration?`, `closeOnClick?`, `children` | Hover/focus hint rendered on `--ui-z-tooltip` (`250`). |
