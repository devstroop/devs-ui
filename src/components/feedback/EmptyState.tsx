import type { HTMLAttributes, ReactNode } from "react";

export interface EmptyStateProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({
  title,
  description,
  action,
  className = "",
  style,
  ...rest
}: EmptyStateProps) {
  return (
    <div className={`ui-empty ${className}`.trim()} style={style} {...rest}>
      <div className="ui-empty__title">{title}</div>
      {description ? <div className="ui-empty__description">{description}</div> : null}
      {action ? <div className="ui-empty__action">{action}</div> : null}
    </div>
  );
}
