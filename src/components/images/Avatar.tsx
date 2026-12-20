import { Children, useState, type HTMLAttributes, type ReactNode } from "react";

export type AvatarSize = "xs" | "sm" | "md" | "lg" | "xl";
export type AvatarStatus = "online" | "away" | "busy" | "offline";

export interface AvatarProps extends HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  initials?: string;
  icon?: ReactNode;
  colorFromName?: string;
  status?: AvatarStatus;
  onlineText?: string;
  awayText?: string;
  busyText?: string;
  offlineText?: string;
  badge?: ReactNode;
  size?: AvatarSize;
  shape?: "circle" | "square";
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

export function Avatar({
  src,
  alt = "",
  initials,
  icon,
  colorFromName,
  status,
  onlineText = "Online",
  awayText = "Away",
  busyText = "Busy",
  offlineText = "Offline",
  badge,
  size = "md",
  shape = "circle",
  onImageError,
  className = "",
  style,
  children,
  ...rest
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const imgError = failedSrc === src;

  const seriesCls = colorFromName ? `ui-avatar--series-${seriesIndexFromName(colorFromName)}` : "";
  const baseClasses = [
    "ui-avatar",
    `ui-avatar--${size}`,
    shape === "square" ? "ui-avatar--square" : "",
    seriesCls,
  ]
    .filter(Boolean)
    .join(" ");

  const statusLabels: Record<AvatarStatus, string> = {
    online: onlineText,
    away: awayText,
    busy: busyText,
    offline: offlineText,
  };

  const content =
    src && !imgError ? (
      <img
        key={src}
        src={src}
        alt={alt}
        className="ui-avatar__img"
        onError={() => {
          setFailedSrc(src);
          onImageError?.();
        }}
      />
    ) : (
      children ?? icon ?? initials?.slice(0, 2).toUpperCase()
    );

  if (!status && !badge) {
    return (
      <div className={`${baseClasses} ${className}`.trim()} style={style} {...rest}>
        {content}
      </div>
    );
  }

  return (
    <div className={`ui-avatar-wrap ${className}`.trim()} style={style} {...rest}>
      <div className={baseClasses}>{content}</div>
      {status ? (
        <span
          className={`ui-avatar__status ui-avatar__status--${status}`}
          aria-label={statusLabels[status] ?? status}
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
  surplusRender?: (surplus: number) => ReactNode;
  children: ReactNode;
}

export function AvatarGroup({
  max,
  size = "md",
  surplusRender,
  className = "",
  style,
  children,
  ...rest
}: AvatarGroupProps) {
  const items = Children.toArray(children);
  const visible = max !== undefined && max > 0 ? items.slice(0, max) : items;
  const overflow = items.length - visible.length;

  return (
    <div
      role="group"
      className={`ui-avatar-group ${className}`.trim()}
      style={style}
      {...rest}
    >
      {visible}
      {overflow > 0
        ? surplusRender
          ? surplusRender(overflow)
          : (
            <div className={`ui-avatar ui-avatar--${size} ui-avatar-group__overflow`}>
              +{overflow}
            </div>
          )
        : null}
    </div>
  );
}
