import type { CSSProperties, ReactNode } from "react";
import { Text } from "../../src";

export interface DemoSectionProps {
  id?: string;
  title?: string;
  description?: ReactNode;
  action?: ReactNode;
  /** Render children directly without the flat demo stage border/padding (for self-framed components like DataGrid, Table, Card, Accordion, Splitter). */
  bare?: boolean;
  className?: string;
  stageClassName?: string;
  stageStyle?: CSSProperties;
  children: ReactNode;
}

export function DemoSection({
  id,
  title,
  description,
  action,
  bare = false,
  className = "",
  stageClassName = "",
  stageStyle,
  children,
}: DemoSectionProps) {
  return (
    <section id={id} className={`ui-preview-section ${className}`.trim()}>
      {title || action || description ? (
        <div className="ui-preview-section__head">
          <div className="ui-preview-section__titles">
            {title ? (
              <Text as="h2" variant="h4">
                {title}
              </Text>
            ) : null}
            {description ? (
              <Text variant="body2" muted as="p">
                {description}
              </Text>
            ) : null}
          </div>
          {action ? <div className="ui-preview-section__action">{action}</div> : null}
        </div>
      ) : null}
      {bare ? (
        children
      ) : (
        <div className={`ui-preview-stage ${stageClassName}`.trim()} style={stageStyle}>
          {children}
        </div>
      )}
    </section>
  );
}
