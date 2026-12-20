import type { HTMLAttributes, ReactNode } from "react";

export type TimelineTone = "default" | "info" | "ok" | "warn" | "err";
export type TimelineOrientation = "vertical" | "horizontal";
export type TimelineAlign = "left" | "right" | "alternate";

export interface TimelineItem {
  id: string;
  title: ReactNode;
  timestamp?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: TimelineTone;
}

export interface TimelineProps extends HTMLAttributes<HTMLOListElement> {
  items: TimelineItem[];
  orientation?: TimelineOrientation;
  align?: TimelineAlign;
}

export function Timeline({
  items,
  orientation = "vertical",
  align = "left",
  className = "",
  style,
  ...rest
}: TimelineProps) {
  return (
    <ol
      className={`ui-timeline ui-timeline--${orientation} ui-timeline--align-${align} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        const tone = item.tone ?? "default";
        const altSide = align === "alternate" ? (idx % 2 === 0 ? "start" : "end") : undefined;
        return (
          <li
            key={item.id}
            className={`ui-timeline__item ${
              altSide ? `ui-timeline__item--${altSide}` : ""
            }`.trim()}
          >
            <div className="ui-timeline__rail">
              <span
                className={`ui-timeline__dot ui-timeline__dot--${tone} ${
                  item.icon ? "ui-timeline__dot--icon" : ""
                }`.trim()}
              >
                {item.icon}
              </span>
              {!isLast ? <span aria-hidden="true" className="ui-timeline__connector" /> : null}
            </div>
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
