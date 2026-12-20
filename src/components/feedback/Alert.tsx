import { useState, type HTMLAttributes, type ReactNode } from "react";
import { Close } from "../fundamentals/Icons.js";

export type AlertSeverity = "info" | "success" | "warning" | "error";
export type AlertVariant = "flat" | "outlined" | "filled";

export interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  severity?: AlertSeverity;
  variant?: AlertVariant;
  icon?: ReactNode;
  title?: string;
  allowClose?: boolean;
  /** Called when the close button is clicked. When provided, the parent controls visibility; when omitted, the alert dismisses itself. */
  onClose?: () => void;
  children?: ReactNode;
}

export function Alert({
  severity = "info",
  variant = "flat",
  icon,
  title,
  allowClose = false,
  onClose,
  className = "",
  style,
  children,
  ...rest
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setDismissed(true);
    }
  };

  return (
    <div
      role="alert"
      className={`ui-alert ui-alert--${severity} ui-alert--${variant} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <div className="ui-alert__lead">
        {icon ? <span className="ui-alert__icon" aria-hidden="true">{icon}</span> : null}
        <div className="ui-alert__body">
          {title ? <strong className="ui-alert__title">{title}</strong> : null}
          {children !== undefined && children !== null ? <div>{children}</div> : null}
        </div>
      </div>
      {allowClose ? (
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close alert"
          className="ui-alert__close"
        >
          <Close size={14} />
        </button>
      ) : null}
    </div>
  );
}
