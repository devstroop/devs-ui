import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { UiSeverity, UiShade, UiVariant } from "../../types.js";
import { Icon } from "../fundamentals/Icon.js";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarShape = "circle" | "rounded" | "square";
export type AvatarStatus = "online" | "away" | "busy" | "offline";

interface AvatarGroupContextValue {
  size?: AvatarSize;
  shape?: AvatarShape;
}

const AvatarGroupContext = createContext<AvatarGroupContextValue | null>(null);

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  /** Full name used to auto-derive first+last initials, accessible label, and optional series color. */
  name?: string;
  initials?: string;
  icon?: ReactNode;
  /**
   * Deterministic series palette color.
   * Pass a string seed, or `true` to derive from `name` / `initials` / `alt`.
   */
  colorFromName?: string | boolean;
  /** Semantic color role (uses the orthogonal `.ui-tone--*` engine). */
  severity?: UiSeverity;
  /** Surface variant when `severity` is provided (`filled` | `flat` | `outlined` | `text`). Defaults to `"filled"`. */
  variant?: UiVariant;
  /** Intensity shade when `severity` is provided. */
  shade?: UiShade;
  status?: AvatarStatus;
  onlineText?: string;
  awayText?: string;
  busyText?: string;
  offlineText?: string;
  badge?: ReactNode;
  size?: AvatarSize;
  shape?: AvatarShape;
  onImageError?: () => void;
  children?: ReactNode;
}

function seriesIndexFromName(name: string): number {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 6) + 1;
}

function deriveInitialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function Avatar({
  src,
  alt,
  name,
  initials,
  icon,
  colorFromName,
  severity,
  variant = "filled",
  shade = "default",
  status,
  onlineText = "Online",
  awayText = "Away",
  busyText = "Busy",
  offlineText = "Offline",
  badge,
  size,
  shape,
  onImageError,
  onClick,
  onKeyDown,
  role,
  tabIndex,
  "aria-label": ariaLabel,
  className = "",
  style,
  children,
  ...rest
}: AvatarProps) {
  const group = useContext(AvatarGroupContext);
  const resolvedSize: AvatarSize = size ?? group?.size ?? "md";
  const resolvedShape: AvatarShape = shape ?? group?.shape ?? "circle";

  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const imgError = failedSrc === src;

  const statusLabels: Record<AvatarStatus, string> = {
    online: onlineText,
    away: awayText,
    busy: busyText,
    offline: offlineText,
  };

  const resolvedInitials =
    initials !== undefined
      ? initials.slice(0, 2).toUpperCase()
      : name
        ? deriveInitialsFromName(name)
        : undefined;

  const colorSeed =
    typeof colorFromName === "string"
      ? colorFromName
      : colorFromName === true
        ? (name ?? initials ?? alt ?? "")
        : undefined;

  const unshaded = severity === "light" || severity === "dark";
  const toneClasses = severity
    ? [
        `ui-variant--${variant}`,
        `ui-tone--${severity}`,
        !unshaded && shade !== "default" ? `ui-shade--${shade}` : "",
      ]
    : [];

  const seriesCls = !severity && colorSeed ? `ui-avatar--series-${seriesIndexFromName(colorSeed)}` : "";

  const isClickable = Boolean(onClick);
  const baseClasses = [
    "ui-avatar",
    `ui-avatar--${resolvedSize}`,
    resolvedShape === "square" ? "ui-avatar--square" : "",
    resolvedShape === "rounded" ? "ui-avatar--rounded" : "",
    isClickable ? "ui-avatar--clickable" : "",
    ...toneClasses,
    seriesCls,
  ]
    .filter(Boolean)
    .join(" ");

  const wrapperAnnouncesStatus = Boolean(!ariaLabel && name && status);
  const resolvedAriaLabel =
    ariaLabel ??
    (name
      ? status
        ? `${name}, ${statusLabels[status] ?? status}`
        : name
      : undefined);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented || !onClick) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onClick(e as unknown as MouseEvent<HTMLDivElement>);
    }
  };

  const hasStaticLabel = !isClickable && Boolean(resolvedAriaLabel);
  const wrapHasSeparateChildren =
    hasStaticLabel && (Boolean(badge) || (Boolean(status) && !wrapperAnnouncesStatus));

  const interactiveProps = isClickable
    ? {
        role: role ?? "button",
        tabIndex: tabIndex ?? 0,
        onClick,
        onKeyDown: handleKeyDown,
      }
    : {
        role: role ?? (hasStaticLabel && !wrapHasSeparateChildren ? "img" : undefined),
        tabIndex,
        onKeyDown,
      };

  const fallbackContent =
    children ?? icon ?? resolvedInitials ?? <Icon name="person" className="ui-avatar__fallback-icon" />;

  const content =
    src && !imgError ? (
      <img
        key={src}
        src={src}
        alt={hasStaticLabel ? "" : (alt ?? name ?? "")}
        className="ui-avatar__img"
        onError={() => {
          setFailedSrc(src);
          onImageError?.();
        }}
      />
    ) : hasStaticLabel ? (
      <span aria-hidden="true">{fallbackContent}</span>
    ) : (
      fallbackContent
    );

  if (!status && !badge) {
    return (
      <div
        className={`${baseClasses} ${className}`.trim()}
        style={style}
        aria-label={resolvedAriaLabel}
        {...interactiveProps}
        {...rest}
      >
        {content}
      </div>
    );
  }

  return (
    <div
      className={`ui-avatar-wrap ${isClickable ? "ui-avatar-wrap--clickable" : ""} ${className}`.trim()}
      style={style}
      aria-label={wrapHasSeparateChildren ? undefined : resolvedAriaLabel}
      {...interactiveProps}
      {...rest}
    >
      <div
        className={baseClasses}
        role={wrapHasSeparateChildren ? "img" : undefined}
        aria-label={wrapHasSeparateChildren ? resolvedAriaLabel : undefined}
      >
        {content}
      </div>
      {status ? (
        <span
          className={`ui-avatar__status ui-avatar__status--${status}`}
          role={wrapperAnnouncesStatus ? undefined : "img"}
          aria-hidden={wrapperAnnouncesStatus ? true : undefined}
          aria-label={wrapperAnnouncesStatus ? undefined : (statusLabels[status] ?? status)}
          title={statusLabels[status] ?? status}
        />
      ) : null}
      {badge ? <span className="ui-avatar__badge">{badge}</span> : null}
    </div>
  );
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  max?: number;
  size?: AvatarSize;
  shape?: AvatarShape;
  /** Open a popup listing hidden avatars when the `+N` surplus indicator is clicked. Defaults to `true`. */
  surplusPopup?: boolean;
  surplusRender?: (surplus: number, hiddenItems: ReactNode[]) => ReactNode;
  children: ReactNode;
}

export function AvatarGroup({
  max,
  size = "md",
  shape = "circle",
  surplusPopup = true,
  surplusRender,
  className = "",
  style,
  children,
  ...rest
}: AvatarGroupProps) {
  const [popupOpen, setPopupOpen] = useState(false);
  const [popupStyle, setPopupStyle] = useState<CSSProperties | undefined>(undefined);
  const groupRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);
  const wasPopupOpenRef = useRef(false);
  const restoreFocusOnCloseRef = useRef(false);

  const items = Children.toArray(children);
  const visible = max !== undefined && max > 0 ? items.slice(0, max) : items;
  const hidden = max !== undefined && max > 0 ? items.slice(max) : [];
  const overflow = hidden.length;

  const updatePopupPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger || typeof window === "undefined") return;
    const rect = trigger.getBoundingClientRect();
    const popupWidth = popupRef.current?.offsetWidth ?? 200;
    const popupHeight = popupRef.current?.offsetHeight ?? 56;
    const margin = 8;
    const fitsBelow = rect.bottom + margin + popupHeight <= window.innerHeight - margin;
    const fitsAbove = rect.top - margin - popupHeight >= margin;
    const top =
      !fitsBelow && fitsAbove
        ? Math.max(margin, rect.top - popupHeight - margin)
        : Math.min(rect.bottom + margin, Math.max(margin, window.innerHeight - popupHeight - margin));
    const preferredLeft = rect.right - popupWidth;
    const clampedLeft = Math.max(
      margin,
      Math.min(preferredLeft, window.innerWidth - popupWidth - margin),
    );
    setPopupStyle({
      position: "fixed",
      top,
      left: clampedLeft,
      visibility: "visible",
    });
  }, []);

  useLayoutEffect(() => {
    if (!popupOpen) {
      setPopupStyle(undefined);
      return;
    }
    updatePopupPosition();
  }, [popupOpen, updatePopupPosition]);

  useEffect(() => {
    const wasOpen = wasPopupOpenRef.current;
    wasPopupOpenRef.current = popupOpen;
    if (popupOpen && !wasOpen) {
      popupRef.current?.focus();
    } else if (!popupOpen && wasOpen) {
      if (restoreFocusOnCloseRef.current) {
        triggerRef.current?.focus();
      }
      restoreFocusOnCloseRef.current = false;
    }
  }, [popupOpen]);

  useEffect(() => {
    if (!popupOpen) return;
    const handlePointerDown = (e: PointerEvent) => {
      const targetNode = e.target as Node;
      const inGroup = groupRef.current?.contains(targetNode);
      const inPopup = popupRef.current?.contains(targetNode);
      if (!inGroup && !inPopup) {
        restoreFocusOnCloseRef.current = false;
        setPopupOpen(false);
      }
    };
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        restoreFocusOnCloseRef.current = true;
        setPopupOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", updatePopupPosition);
    window.addEventListener("scroll", updatePopupPosition, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", updatePopupPosition);
      window.removeEventListener("scroll", updatePopupPosition, true);
    };
  }, [popupOpen, updatePopupPosition]);

  const shapeCls =
    shape === "square"
      ? "ui-avatar--square"
      : shape === "rounded"
        ? "ui-avatar--rounded"
        : "";

  const popupEl =
    popupOpen && typeof document !== "undefined"
      ? createPortal(
          <AvatarGroupContext.Provider value={{ size, shape }}>
            <div
              ref={popupRef}
              role="dialog"
              tabIndex={-1}
              aria-label="More avatars"
              className="ui-avatar-group__popup"
              style={
                popupStyle ?? {
                  position: "fixed",
                  top: 0,
                  left: 0,
                  visibility: "hidden",
                }
              }
            >
              {hidden}
            </div>
          </AvatarGroupContext.Provider>,
          document.body,
        )
      : null;

  return (
    <AvatarGroupContext.Provider value={{ size, shape }}>
      <div
        ref={groupRef}
        role="group"
        className={`ui-avatar-group ${className}`.trim()}
        style={style}
        {...rest}
      >
        {visible}
        {overflow > 0 ? (
          surplusRender ? (
            surplusRender(overflow, hidden)
          ) : surplusPopup ? (
            <div className="ui-avatar-group__overflow-wrap">
              <button
                ref={triggerRef}
                type="button"
                className={`ui-avatar ui-avatar--${size} ${shapeCls} ui-avatar-group__overflow ui-avatar--clickable`.trim()}
                aria-expanded={popupOpen}
                aria-haspopup="dialog"
                aria-label={`${overflow} more avatars`}
                onClick={() => {
                  if (popupOpen) {
                    restoreFocusOnCloseRef.current = true;
                  }
                  setPopupOpen((prev) => !prev);
                }}
              >
                +{overflow}
              </button>
              {popupEl}
            </div>
          ) : (
            <div
              className={`ui-avatar ui-avatar--${size} ${shapeCls} ui-avatar-group__overflow`.trim()}
            >
              +{overflow}
            </div>
          )
        ) : null}
      </div>
    </AvatarGroupContext.Provider>
  );
}
