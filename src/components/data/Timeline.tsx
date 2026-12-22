import type { HTMLAttributes, ReactNode } from "react";
import { renderIcon } from "../fundamentals/Icon.js";

export type TimelineTone = "default" | "info" | "ok" | "warn" | "err";
export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineAlign = "left" | "right" | "alternate";
export type TimelineLinePosition = "start" | "center" | "end";
export type TimelinePointVariant = "filled" | "outlined";
export type TimelinePointSize = "sm" | "md" | "lg";

export interface TimelineItem {
  id: string;
  title: ReactNode;
  timestamp?: ReactNode;
  description?: ReactNode;
  opposite?: ReactNode;
  icon?: string | ReactNode;
  tone?: TimelineTone;
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  orientation?: TimelineOrientation;
  align?: TimelineAlign;
  linePosition?: TimelineLinePosition;
  reverse?: boolean;
  pointVariant?: TimelinePointVariant;
  pointSize?: TimelinePointSize;
  pointShadow?: boolean;
}

export function Timeline({
  items,
  orientation = "vertical",
  align,
  linePosition,
  reverse = false,
  pointVariant = "filled",
  pointSize = "md",
  pointShadow = false,
  className = "",
  style,
  ...rest
}: TimelineProps) {
  const effectiveAlign: TimelineAlign =
    align ??
    (linePosition === "center"
      ? "alternate"
      : linePosition === "end"
        ? "right"
        : "left");

  const orderedItems = reverse ? [...items].reverse() : items;
  const hasOpposite = orderedItems.some((it) => it.opposite !== undefined && it.opposite !== null);
  const iconSize = pointSize === "sm" ? 12 : pointSize === "lg" ? 18 : 14;

  return (
    <ol
      className={`dx-timeline dx-timeline--${orientation} dx-timeline--align-${effectiveAlign} ${
        hasOpposite ? "dx-timeline--has-opposite" : ""
      } ${className}`.trim()}
      style={style}
      {...rest}
    >
      {orderedItems.map((item, idx) => {
        const isLast = idx === orderedItems.length - 1;
        const tone = item.tone ?? "default";
        const altSide = effectiveAlign === "alternate" ? (idx % 2 === 0 ? "start" : "end") : undefined;
        const renderedIcon = item.icon ? renderIcon(item.icon, { size: iconSize }) : null;

        return (
          <li
            key={item.id}
            className={`dx-timeline__item ${
              altSide ? `dx-timeline__item--${altSide}` : ""
            }`.trim()}
          >
            {hasOpposite && effectiveAlign !== "alternate" ? (
              <div className="dx-timeline__opposite">{item.opposite}</div>
            ) : null}

            <div className="dx-timeline__rail">
              <span
                className={`dx-timeline__dot dx-timeline__dot--${tone} dx-timeline__dot--${pointVariant} dx-timeline__dot--size-${pointSize} ${
                  renderedIcon ? "dx-timeline__dot--icon" : ""
                } ${pointShadow ? "dx-timeline__dot--shadow" : ""}`.trim()}
              >
                {renderedIcon}
              </span>
              {!isLast ? <span aria-hidden="true" className="dx-timeline__connector" /> : null}
            </div>

            {hasOpposite && effectiveAlign === "alternate" ? (
              <div className="dx-timeline__opposite">{item.opposite}</div>
            ) : null}

            <div className="dx-timeline__body">
              <div className="dx-timeline__header">
                <span className="dx-timeline__title">{item.title}</span>
                {item.timestamp ? (
                  <span className="dx-timeline__timestamp">{item.timestamp}</span>
                ) : null}
              </div>
              {item.description ? (
                <div className="dx-timeline__description">{item.description}</div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
