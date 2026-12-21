import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  type HTMLAttributes,
  type PointerEvent,
} from "react";
import { Button } from "./Button.js";

export interface SignaturePadHandle {
  clear: () => void;
  toDataURL: (type?: string) => string | null;
}

export interface SignaturePadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string | null;
  width?: number;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
  placeholder?: string;
  invalid?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  allowClear?: boolean;
  ariaLabel?: string;
  clearLabel?: string;
  clearAriaLabel?: string;
  onChange?: (dataUrl: string | null) => void;
}

export const SignaturePad = forwardRef<SignaturePadHandle, SignaturePadProps>(
  function SignaturePad(
    {
      value,
      width = 360,
      height = 140,
      strokeColor,
      strokeWidth = 2,
      placeholder,
      invalid = false,
      disabled = false,
      readOnly = false,
      visible = true,
      allowClear = true,
      ariaLabel = "Signature pad",
      clearLabel = "Clear",
      clearAriaLabel,
      onChange,
      className = "",
      style,
      ...rest
    },
    ref,
  ) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [drawing, setDrawing] = useState(false);
    const [hasStroke, setHasStroke] = useState(Boolean(value));

    const clearCanvas = useCallback(() => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }, []);

    const clear = useCallback(() => {
      if (disabled || readOnly) return;
      clearCanvas();
      setHasStroke(false);
      onChange?.(null);
    }, [disabled, readOnly, clearCanvas, onChange]);

    useImperativeHandle(
      ref,
      () => ({
        clear: () => {
          clearCanvas();
          setHasStroke(false);
          onChange?.(null);
        },
        toDataURL: (type = "image/png") => canvasRef.current?.toDataURL(type) ?? null,
      }),
      [clearCanvas, onChange],
    );

    useEffect(() => {
      if (value === undefined) return;
      setHasStroke(Boolean(value));
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (!canvas || !ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (!value) return;
      const img = new Image();
      img.onload = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      };
      img.src = value;
    }, [value, width, height]);

    const point = (e: PointerEvent<HTMLCanvasElement>) => {
      const canvas = e.currentTarget;
      const rect = canvas.getBoundingClientRect();
      const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
      const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
      return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
    };

    const handleDown = (e: PointerEvent<HTMLCanvasElement>) => {
      if (disabled || readOnly) return;
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      const p = point(e);
      const resolvedStroke =
        strokeColor ??
        (getComputedStyle(e.currentTarget).getPropertyValue("--ui-ink-primary").trim() ||
          "currentColor");
      ctx.strokeStyle = resolvedStroke;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      e.currentTarget.setPointerCapture(e.pointerId);
      setDrawing(true);
      setHasStroke(true);
    };

    const handleMove = (e: PointerEvent<HTMLCanvasElement>) => {
      if (!drawing || disabled || readOnly) return;
      const ctx = canvasRef.current?.getContext("2d");
      if (!ctx) return;
      const p = point(e);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    };

    const handleUp = () => {
      if (!drawing) return;
      setDrawing(false);
      onChange?.(canvasRef.current?.toDataURL("image/png") ?? null);
    };

    if (!visible) return null;

    const showPlaceholder = Boolean(placeholder && !hasStroke && !value);

    return (
      <div
        className={[
          "ui-signature-pad",
          invalid ? "ui-signature-pad--invalid" : "",
          disabled ? "ui-signature-pad--disabled" : "",
          className,
        ]
          .filter(Boolean)
          .join(" ")}
        style={style}
        {...rest}
      >
        <div className="ui-signature-pad__canvas-wrap">
          <canvas
            ref={canvasRef}
            role="application"
            aria-label={ariaLabel}
            aria-readonly={readOnly || undefined}
            aria-invalid={invalid || undefined}
            tabIndex={disabled ? -1 : 0}
            onKeyDown={(e) => {
              if (
                !disabled &&
                !readOnly &&
                allowClear &&
                (e.key === "Delete" || e.key === "Backspace")
              ) {
                e.preventDefault();
                clear();
              }
            }}
            width={width}
            height={height}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="ui-signature-pad__canvas"
          />
          {showPlaceholder ? (
            <span aria-hidden="true" className="ui-signature-pad__placeholder">
              {placeholder}
            </span>
          ) : null}
        </div>
        {allowClear ? (
          <div className="ui-signature-pad__actions">
            <Button
              size="sm"
              disabled={disabled || readOnly}
              aria-label={clearAriaLabel}
              onClick={clear}
            >
              {clearLabel}
            </Button>
          </div>
        ) : null}
      </div>
    );
  },
);

SignaturePad.displayName = "SignaturePad";
