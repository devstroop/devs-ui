import type { CSSProperties, ReactNode } from "react";
import { Card, Stack, Text } from "../../src";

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
    <section id={id} className={`dx-preview-section ${className}`.trim()}>
      {title || action || description ? (
        <Stack
          orientation="horizontal"
          align="center"
          justify="space-between"
          wrap
          gap={12}
          className="dx-preview-section__head"
        >
          <Stack gap={2} className="dx-preview-section__titles">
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
          </Stack>
          {action ? (
            <Stack
              orientation="horizontal"
              align="center"
              wrap
              gap={8}
              className="dx-preview-section__action"
            >
              {action}
            </Stack>
          ) : null}
        </Stack>
      ) : null}
      {bare ? (
        children
      ) : (
        <Card
          variant="outlined"
          className={`dx-preview-stage ${stageClassName}`.trim()}
          style={stageStyle}
        >
          {children}
        </Card>
      )}
    </section>
  );
}
