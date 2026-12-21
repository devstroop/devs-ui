import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Button } from "./Button.js";
import { Icon, renderIcon } from "../fundamentals/Icon.js";
import { ProgressBar } from "../feedback/ProgressBar.js";

export interface UploadRejectedFile {
  file: File;
  reason: string;
}

export interface UploadHandle {
  upload: () => Promise<void>;
  clearFiles: () => void;
  removeFile: (fileName: string, ignoreCase?: boolean) => void;
  focus: () => void;
}

export interface UploadProps extends Omit<HTMLAttributes<HTMLDivElement>, "onSelect" | "onError"> {
  multiple?: boolean;
  accept?: string;
  maxFileSize?: number;
  allowedExtensions?: string[];
  maxFileCount?: number;
  auto?: boolean;
  showFileList?: boolean;
  appendFiles?: boolean;
  progress?: number;
  showImagePreview?: boolean;
  disabled?: boolean;
  visible?: boolean;
  chooseLabel?: string;
  chooseTemplate?: ReactNode;
  uploadLabel?: string;
  deleteText?: string;
  icon?: string | ReactNode;
  iconColor?: string;
  onSelect?: (files: File[]) => void;
  onUpload?: (files: File[]) => void | Promise<void>;
  onComplete?: (files: File[]) => void;
  onRejected?: (rejected: UploadRejectedFile[]) => void;
  onError?: (message: string) => void;
}

function hasAllowedExtension(fileName: string, allowed: string[]): boolean {
  const lower = fileName.toLowerCase();
  return allowed.some((ext) => {
    const normalized = ext.startsWith(".") ? ext.toLowerCase() : `.${ext.toLowerCase()}`;
    return lower.endsWith(normalized);
  });
}

export const Upload = forwardRef<UploadHandle, UploadProps>(function Upload(
  {
    multiple = true,
    accept,
    maxFileSize,
    allowedExtensions,
    maxFileCount,
    auto = false,
    showFileList = true,
    appendFiles = true,
    progress,
    showImagePreview = true,
    disabled = false,
    visible = true,
    chooseLabel = "Choose files",
    chooseTemplate,
    uploadLabel = "Upload",
    deleteText,
    icon = "upload",
    iconColor,
    onSelect,
    onUpload,
    onComplete,
    onRejected,
    onError,
    className = "",
    style,
    ...rest
  },
  ref,
) {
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
        try {
          map.set(f, URL.createObjectURL(f));
        } catch {
          // Ignore unsupported Blob preview environments
        }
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

  const runUpload = useCallback(
    async (targetFiles: File[]) => {
      if (!onUpload || targetFiles.length === 0) return;
      setUploading(true);
      setErrorMsg(null);
      try {
        await onUpload(targetFiles);
        onComplete?.(targetFiles);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Upload failed";
        setErrorMsg(msg);
        onError?.(msg);
      } finally {
        setUploading(false);
      }
    },
    [onUpload, onComplete, onError],
  );

  const clearFiles = useCallback(() => {
    setFiles([]);
    setErrorMsg(null);
    onSelect?.([]);
  }, [onSelect]);

  const removeFile = useCallback(
    (fileName: string, ignoreCase = false) => {
      setFiles((prev) => {
        const target = ignoreCase ? fileName.toLowerCase() : fileName;
        const idx = prev.findIndex((f) =>
          (ignoreCase ? f.name.toLowerCase() : f.name) === target,
        );
        if (idx === -1) return prev;
        const next = prev.filter((_, i) => i !== idx);
        onSelect?.(next);
        return next;
      });
    },
    [onSelect],
  );

  useImperativeHandle(
    ref,
    () => ({
      upload: () => runUpload(files),
      clearFiles,
      removeFile,
      focus: () => inputRef.current?.focus(),
    }),
    [runUpload, files, clearFiles, removeFile],
  );

  if (!visible) return null;

  const handleFiles = (list: FileList | null) => {
    if (!list || disabled) return;
    const incoming = Array.from(list);
    const valid: File[] = [];
    const rejected: UploadRejectedFile[] = [];

    for (const f of incoming) {
      if (allowedExtensions && allowedExtensions.length > 0 && !hasAllowedExtension(f.name, allowedExtensions)) {
        rejected.push({
          file: f,
          reason: `Disallowed extension: ${f.name}`,
        });
      } else if (maxFileSize !== undefined && f.size > maxFileSize) {
        rejected.push({
          file: f,
          reason: `Exceeded max file size (${Math.round(maxFileSize / 1024)} KB): ${f.name}`,
        });
      } else {
        valid.push(f);
      }
    }

    const baseFiles = multiple && appendFiles ? files : [];
    let accepted = multiple ? [...baseFiles, ...valid] : valid.slice(0, 1);

    if (maxFileCount !== undefined && accepted.length > maxFileCount) {
      const overflow = accepted.slice(maxFileCount);
      accepted = accepted.slice(0, maxFileCount);
      for (const f of overflow) {
        rejected.push({
          file: f,
          reason: `Exceeded max file count (${maxFileCount}): ${f.name}`,
        });
      }
    }

    if (rejected.length > 0) {
      const msg = rejected.map((r) => r.reason).join("; ");
      setErrorMsg(msg);
      onRejected?.(rejected);
      onError?.(msg);
    } else {
      setErrorMsg(null);
    }

    const addedCount = accepted.filter((f) => !baseFiles.includes(f)).length;
    if (valid.length === 0 || addedCount === 0) return;
    setFiles(accepted);
    onSelect?.(accepted);

    if (auto && onUpload && accepted.length > 0) {
      void runUpload(accepted);
    }
  };

  const removeAt = (idx: number) => {
    const next = files.filter((_, i) => i !== idx);
    setFiles(next);
    onSelect?.(next);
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
        className={`ui-upload__toolbar ${showFileList && files.length > 0 ? "ui-upload__toolbar--has-files" : ""}`.trim()}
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
          {chooseTemplate ?? (
            <>
              {renderIcon(icon, { size: 13, color: iconColor })}
              {chooseLabel}
            </>
          )}
        </Button>
        {onUpload && !auto ? (
          <Button
            size="sm"
            variant="filled"
            severity="primary"
            isBusy={uploading}
            disabled={disabled || uploading || files.length === 0}
            onClick={() => void runUpload(files)}
          >
            {uploading ? "Uploading…" : uploadLabel}
          </Button>
        ) : null}
        {files.length > 0 ? (
          <Button size="sm" disabled={disabled || uploading} onClick={clearFiles}>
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

      {showFileList && files.length > 0 ? (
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
                    aria-label={deleteText ? `${deleteText} ${file.name}` : `Remove ${file.name}`}
                    title={deleteText ?? `Remove ${file.name}`}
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
});

Upload.displayName = "Upload";
