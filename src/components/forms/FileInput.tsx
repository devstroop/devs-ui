import { useEffect, useMemo, useRef, useState, type DragEvent, type HTMLAttributes } from "react";
import { Button } from "./Button.js";
import { Close, Upload as UploadIcon } from "../fundamentals/Icons.js";

export interface FileInputProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onError"> {
  value?: File | null;
  accept?: string;
  maxFileSize?: number;
  showImagePreview?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  chooseLabel?: string;
  onChange: (file: File | null) => void;
  onError?: (message: string) => void;
}

export function FileInput({
  value = null,
  accept,
  maxFileSize,
  showImagePreview = true,
  disabled = false,
  readOnly = false,
  chooseLabel = "Choose file",
  onChange,
  onError,
  className = "",
  style,
  ...rest
}: FileInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const locked = disabled || readOnly;

  const previewUrl = useMemo(() => {
    if (
      !showImagePreview ||
      !value ||
      !value.type.startsWith("image/") ||
      typeof URL === "undefined" ||
      typeof URL.createObjectURL !== "function"
    ) {
      return null;
    }
    return URL.createObjectURL(value);
  }, [value, showImagePreview]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const selectFile = (file: File | null) => {
    if (locked) return;
    if (file && maxFileSize !== undefined && file.size > maxFileSize) {
      const msg = `File exceeds max size (${Math.round(maxFileSize / 1024)} KB): ${file.name}`;
      setErrorMsg(msg);
      onError?.(msg);
      return;
    }
    setErrorMsg(null);
    onChange(file);
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (locked) return;
    e.preventDefault();
    setDragOver(true);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (!locked) selectFile(e.dataTransfer.files?.[0] ?? null);
  };

  return (
    <div
      className={`ui-file-input ${dragOver ? "ui-file-input--drag-over" : ""} ${className}`.trim()}
      style={style}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      {...rest}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        disabled={locked}
        className="ui-file-input__native"
        onChange={(e) => {
          selectFile(e.target.files?.[0] ?? null);
          e.target.value = "";
        }}
      />
      <Button size="sm" disabled={locked} onClick={() => inputRef.current?.click()}>
        <UploadIcon size={13} />
        {chooseLabel}
      </Button>
      {value ? (
        <span className="ui-file-input__selected">
          {previewUrl ? <img src={previewUrl} alt={value.name} className="ui-upload__thumb" /> : null}
          <span className="ui-mono">{value.name}</span>
          {!locked ? (
            <button
              type="button"
              disabled={locked}
              aria-label="Clear file"
              onClick={() => {
                if (locked) return;
                if (inputRef.current) inputRef.current.value = "";
                setErrorMsg(null);
                onChange(null);
              }}
              className="ui-file-input__clear"
            >
              <Close size={12} />
            </button>
          ) : null}
        </span>
      ) : (
        <span className="ui-file-input__empty">No file selected</span>
      )}
      {errorMsg ? (
        <span role="alert" className="ui-upload__error">
          {errorMsg}
        </span>
      ) : null}
    </div>
  );
}
