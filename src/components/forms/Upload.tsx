import { useEffect, useMemo, useRef, useState, type DragEvent, type HTMLAttributes } from "react";
import { Button } from "./Button.js";
import { Icon } from "../fundamentals/Icon.js";
import { ProgressBar } from "../feedback/ProgressBar.js";

export interface UploadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "onError"> {
  multiple?: boolean;
  accept?: string;
  maxFileSize?: number;
  progress?: number;
  showImagePreview?: boolean;
  disabled?: boolean;
  chooseLabel?: string;
  uploadLabel?: string;
  onSelect?: (files: File[]) => void;
  onUpload?: (files: File[]) => void | Promise<void>;
  onError?: (message: string) => void;
}

export function Upload({
  multiple = true,
  accept,
  maxFileSize,
  progress,
  showImagePreview = true,
  disabled = false,
  chooseLabel = "Choose files",
  uploadLabel = "Upload",
  onSelect,
  onUpload,
  onError,
  className = "",
  style,
  ...rest
}: UploadProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const previews = useMemo(() => {
    if (!showImagePreview || typeof URL === "undefined" || typeof URL.createObjectURL !== "function") {
      return new Map<File, string>();
    }
    const map = new Map<File, string>();
    for (const f of files) {
      if (f.type.startsWith("image/")) {
        map.set(f, URL.createObjectURL(f));
      }
    }
    return map;
  }, [files, showImagePreview]);

  useEffect(() => {
    return () => {
      for (const url of previews.values()) {
        URL.revokeObjectURL(url);
      }
    };
  }, [previews]);

  const handleFiles = (list: FileList | null) => {
    if (!list || disabled) return;
    const incoming = Array.from(list);
    const valid: File[] = [];
    const rejected: string[] = [];

    for (const f of incoming) {
      if (maxFileSize !== undefined && f.size > maxFileSize) {
        rejected.push(f.name);
      } else {
        valid.push(f);
      }
    }

    if (rejected.length > 0) {
      const msg = `Exceeded max file size (${Math.round((maxFileSize ?? 0) / 1024)} KB): ${rejected.join(", ")}`;
      setErrorMsg(msg);
      onError?.(msg);
    } else {
      setErrorMsg(null);
    }

    if (valid.length === 0) return;
    const next = multiple ? [...files, ...valid] : valid.slice(0, 1);
    setFiles(next);
    onSelect?.(next);
  };

  const removeAt = (idx: number) => {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
    onSelect?.(next);
  };

  const handleUpload = async () => {
    if (!onUpload || files.length === 0) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      await onUpload(files);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setErrorMsg(msg);
      onError?.(msg);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.preventDefault();
    setDragOver(true);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOver(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };

  return (
    <div
      className={`ui-upload ${dragOver ? "ui-upload--drag-over" : ""} ${className}`.trim()}
      style={style}
      onDragOver={handleDragOver}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      {...rest}
    >
      <div
        className={`ui-upload__toolbar ${files.length > 0 ? "ui-upload__toolbar--has-files" : ""}`.trim()}
      >
        <input
          ref={inputRef}
          type="file"
          multiple={multiple}
          accept={accept}
          disabled={disabled}
          className="ui-upload__input"
          onChange={(e) => {
            handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
        <Button size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
          <Icon name="upload" size={13} />
          {chooseLabel}
        </Button>
        {onUpload ? (
          <Button
            size="sm"
            variant="filled" severity="primary"
            isBusy={uploading}
            disabled={disabled || uploading || files.length === 0}
            onClick={handleUpload}
          >
            {uploading ? "Uploading…" : uploadLabel}
          </Button>
        ) : null}
        {files.length > 0 ? (
          <Button
            size="sm"
            disabled={disabled || uploading}
            onClick={() => {
              setFiles([]);
              setErrorMsg(null);
              onSelect?.([]);
            }}
          >
            Clear
          </Button>
        ) : null}
        <span className="ui-upload__hint">or drag and drop files here</span>
      </div>

      {errorMsg ? (
        <div role="alert" className="ui-upload__error">
          {errorMsg}
        </div>
      ) : null}

      {progress !== undefined ? (
        <div className="ui-upload__progress">
          <ProgressBar value={progress} showValue />
        </div>
      ) : null}

      {files.length > 0 ? (
        <ul className="ui-upload__list">
          {files.map((file, idx) => {
            const previewUrl = previews.get(file);
            return (
              <li key={`${file.name}-${idx}`} className="ui-upload__item">
                <span className="ui-upload__file">
                  {previewUrl ? (
                    <img src={previewUrl} alt={file.name} className="ui-upload__thumb" />
                  ) : null}
                  <span className="ui-mono">{file.name}</span>
                </span>
                <span className="ui-upload__meta">
                  <span>{(file.size / 1024).toFixed(1)} KB</span>
                  <button
                    type="button"
                    disabled={disabled || uploading}
                    aria-label={`Remove ${file.name}`}
                    onClick={() => removeAt(idx)}
                    className="ui-upload__remove"
                  >
                    <Icon name="close" size={12} />
                  </button>
                </span>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
