import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type DragEvent,
  type HTMLAttributes,
  type KeyboardEvent,
} from "react";
import { Button } from "./Button.js";
import { Icon } from "../fundamentals/Icon.js";

export interface FileInputMeta {
  name: string | null;
  size: number | null;
}

export interface FileInputProps extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "onError"> {
  value?: File | null;
  fileName?: string | null;
  fileSize?: number | null;
  accept?: string;
  maxFileSize?: number;
  showImagePreview?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  visible?: boolean;
  chooseLabel?: string;
  deleteText?: string;
  imageAlt?: string;
  imageStyle?: CSSProperties;
  maxWidth?: number;
  maxHeight?: number;
  onImageClick?: (file: File) => void;
  onFileMetaChange?: (meta: FileInputMeta) => void;
  onChange: (file: File | null) => void;
  onError?: (message: string) => void;
}

/** Reads a File as a base64 data URL. */
export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
    reader.onerror = () => reject(reader.error ?? new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export const FileInput = forwardRef<HTMLInputElement, FileInputProps>(function FileInput(
  {
    value = null,
    fileName,
    fileSize,
    accept,
    maxFileSize,
    showImagePreview = true,
    disabled = false,
    readOnly = false,
    visible = true,
    chooseLabel = "Choose file",
    deleteText = "Clear file",
    imageAlt,
    imageStyle,
    maxWidth,
    maxHeight,
    onImageClick,
    onFileMetaChange,
    onChange,
    onError,
    className = "",
    style,
    ...rest
  },
  ref,
) {
  const inputRef = useRef<HTMLInputElement | null>(null);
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
    try {
      return URL.createObjectURL(value);
    } catch {
      return null;
    }
  }, [value, showImagePreview]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  if (!visible) return null;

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
    onFileMetaChange?.(
      file ? { name: file.name, size: file.size } : { name: null, size: null },
    );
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

  const handleImageKeyDown = (e: KeyboardEvent<HTMLImageElement>) => {
    if (!onImageClick || !value) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      onImageClick(value);
    }
  };

  const displayName = value?.name ?? fileName ?? null;
  const displaySize = value?.size ?? fileSize ?? null;
  const resolvedImageStyle: CSSProperties = {
    ...(maxWidth !== undefined ? { maxWidth } : undefined),
    ...(maxHeight !== undefined ? { maxHeight } : undefined),
    ...(onImageClick ? { cursor: "pointer" } : undefined),
    ...imageStyle,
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
        ref={(el) => {
          inputRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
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
        <Icon name="upload" size={13} />
        {chooseLabel}
      </Button>
      {displayName ? (
        <span className="ui-file-input__selected">
          {previewUrl && value ? (
            <img
              src={previewUrl}
              alt={imageAlt ?? value.name}
              style={resolvedImageStyle}
              role={onImageClick ? "button" : undefined}
              tabIndex={onImageClick ? 0 : undefined}
              onClick={onImageClick ? () => onImageClick(value) : undefined}
              onKeyDown={onImageClick ? handleImageKeyDown : undefined}
              className="ui-upload__thumb"
            />
          ) : null}
          <span className="ui-mono">{displayName}</span>
          {displaySize !== null ? (
            <span className="ui-file-input__size">({(displaySize / 1024).toFixed(1)} KB)</span>
          ) : null}
          {!locked ? (
            <button
              type="button"
              disabled={locked}
              aria-label={deleteText}
              title={deleteText}
              onClick={() => {
                if (locked) return;
                if (inputRef.current) inputRef.current.value = "";
                setErrorMsg(null);
                onChange(null);
                onFileMetaChange?.({ name: null, size: null });
              }}
              className="ui-file-input__clear"
            >
              <Icon name="close" size={12} />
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
});

FileInput.displayName = "FileInput";
