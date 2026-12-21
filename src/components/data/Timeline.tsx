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
      className={`ui-timeline ui-timeline--${orientation} ui-timeline--align-${effectiveAlign} ${
        hasOpposite ? "ui-timeline--has-opposite" : ""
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
            className={`ui-timeline__item ${
              altSide ? `ui-timeline__item--${altSide}` : ""
            }`.trim()}
          >
            {hasOpposite && effectiveAlign !== "alternate" ? (
              <div className="ui-timeline__opposite">{item.opposite}</div>
            ) : null}

            <div className="ui-timeline__rail">
              <span
                className={`ui-timeline__dot ui-timeline__dot--${tone} ui-timeline__dot--${pointVariant} ui-timeline__dot--size-${pointSize} ${
                  renderedIcon ? "ui-timeline__dot--icon" : ""
                } ${pointShadow ? "ui-timeline__dot--shadow" : ""}`.trim()}
              >
                {renderedIcon}
              </span>
              {!isLast ? <span aria-hidden="true" className="ui-timeline__connector" /> : null}
            </div>

            {hasOpposite && effectiveAlign === "alternate" ? (
              <div className="ui-timeline__opposite">{item.opposite}</div>
            ) : null}

            <div className="ui-timeline__body">
              <div className="ui-timeline__header">
                <span className="ui-timeline__title">{item.title}</span>
                {item.timestamp ? (
                  <span className="ui-timeline__timestamp">{item.timestamp}</span>
                ) : null}
              </div>
              {item.description ? (
                <div className="ui-timeline__description">{item.description}</div>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
