import { useRef, useState, type HTMLAttributes, type PointerEvent } from "react";
import { Button } from "./Button.js";

export interface SignaturePadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange"> {
  width?: number;
  height?: number;
  strokeColor?: string;
  strokeWidth?: number;
  disabled?: boolean;
  onChange?: (dataUrl: string | null) => void;
}

export function SignaturePad({
  width = 360,
  height = 140,
  strokeColor,
  strokeWidth = 2,
  disabled = false,
  onChange,
  className = "",
  style,
  ...rest
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [drawing, setDrawing] = useState(false);

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = e.currentTarget;
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? canvas.width / rect.width : 1;
    const scaleY = rect.height > 0 ? canvas.height / rect.height : 1;
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  };

  const handleDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (disabled) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const p = point(e);
    const resolvedStroke =
      strokeColor ??
      (getComputedStyle(e.currentTarget).getPropertyValue("--ui-ink-primary").trim() || "currentColor");
    ctx.strokeStyle = resolvedStroke;
    ctx.lineWidth = strokeWidth;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrawing(true);
  };

  const handleMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawing || disabled) return;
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

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    onChange?.(null);
  };

  return (
    <div
      className={`ui-signature-pad ${disabled ? "ui-signature-pad--disabled" : ""} ${className}`.trim()}
      style={style}
      {...rest}
    >
      <canvas
        ref={canvasRef}
        role="application"
        aria-label="Signature pad"
        tabIndex={disabled ? -1 : 0}
        onKeyDown={(e) => {
          if (!disabled && (e.key === "Delete" || e.key === "Backspace")) {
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
      <div className="ui-signature-pad__actions">
        <Button size="sm" disabled={disabled} onClick={clear}>
          Clear
        </Button>
      </div>
    </div>
  );
}
