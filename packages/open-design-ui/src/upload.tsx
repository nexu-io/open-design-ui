/**
 * Upload — file uploader supporting drag-and-drop zones, classic click buttons,
 * plus icon triggers, and pill-shaped progress cards built with Open Design UI
 * semantic tokens.
 */

import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { Button, type ButtonSize, type ButtonVariant, type PreviewState } from "./button.js";
import { cn } from "./cn.js";

export type UploadVariant = "button" | "dragger" | "plus";
export type UploadPlusShape = "circle" | "card";
export type UploadFileStatus = "uploading" | "done" | "error";

export interface UploadFile {
  /** Stable identifier for this uploaded item. */
  uid: string;
  /** Display file name (e.g. `"brand-guide.pdf"`). */
  name: string;
  /** File size in bytes when known. */
  size?: number;
  /** MIME type when known. */
  type?: string;
  /** Upload progress from `0` to `100`. */
  percent: number;
  /** Current transfer state. */
  status: UploadFileStatus;
  /** Optional error explanation when `status === "error"`. */
  error?: string;
  /** Original browser `File` object for newly selected items. */
  originFile?: File;
}

export interface UploadRequestOptions {
  file: File;
  uid: string;
  onProgress: (percent: number) => void;
  onSuccess: () => void;
  onError: (message?: string) => void;
}

export interface UploadLabels {
  /** Accessible name for the hidden file input (default `"选择上传文件"`). */
  input?: string;
  /** Button label in `"button"` mode (default `"Click to Upload"`). */
  button?: string;
  /** Accessible label for `"plus"` trigger (default `"添加文件"`). */
  plus?: string;
  /** Primary heading in `"dragger"` mode (default `"Drop files to upload"`). */
  title?: string;
  /** Accessible remove button label (default `(name) => \`移除 ${name}\``). */
  remove?: (name: string) => string;
  /** Status label shown when an item fails (default `"失败"`). */
  error?: string;
}

export interface UploadProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "onChange" | "title" | "defaultValue"> {
  /** Presentation preset: classic `"button"`, `"dragger"` dropzone, or `"plus"` trigger. */
  variant?: UploadVariant;
  /** Shape used when `variant="plus"`: circular icon button (`"circle"`) or dashed tile (`"card"`). */
  plusShape?: UploadPlusShape;
  /** Button style used when `variant="button"` or circular `variant="plus"` (default `"outline"`). */
  buttonVariant?: ButtonVariant;
  /** Button size used when `variant="button"` or circular `variant="plus"` (default `"lg"`). */
  buttonSize?: ButtonSize;
  /** Accepted file types forwarded to `<input type="file" accept={...}>`. */
  accept?: string;
  /** Allow selecting or dropping multiple files at once. */
  multiple?: boolean;
  /** Maximum file size in bytes. Files larger than this are marked with `status: "error"`. */
  maxSize?: number;
  /** Maximum number of files kept in the list. */
  maxCount?: number;
  /** Controlled file list. */
  fileList?: readonly UploadFile[];
  /** Initial uncontrolled file list. */
  defaultFileList?: readonly UploadFile[];
  /** Called whenever the file list changes (add, progress, complete, error, remove). */
  onFileListChange?: (files: UploadFile[]) => void;
  /** Called immediately when valid files are selected or dropped. */
  onSelectFiles?: (files: File[]) => void;
  /** Called when a user removes a file item. */
  onRemove?: (file: UploadFile) => void;
  /** Optional custom upload handler driving real progress / completion. */
  customRequest?: (options: UploadRequestOptions) => void;
  /** Show the uploaded file list beneath the trigger (default `true`). */
  showFileList?: boolean;
  /** Disable file selection, drag-and-drop, and removal. */
  disabled?: boolean;
  /** Optional custom icon for the trigger. */
  icon?: ReactNode;
  /** Heading text in `"dragger"` mode (defaults to `labels.title` or `"Drop files to upload"`). */
  title?: ReactNode;
  /** Helper text in `"dragger"` mode (defaults to `"or browse, PNG or JPG up to 10 MB"`). */
  hint?: ReactNode;
  /** Optional custom trigger content replacing the built-in trigger label. */
  children?: ReactNode;
  /** Optional localized labels. */
  labels?: UploadLabels;
  "data-preview-state"?: PreviewState;
}

function UploadGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13V3.5" />
      <path d="m6.25 7.25 3.75-3.75 3.75 3.75" />
      <path d="M3.5 12.75v2a1.75 1.75 0 0 0 1.75 1.75h9.5a1.75 1.75 0 0 0 1.75-1.75v-2" />
    </svg>
  );
}

function PlusGlyph({ size = 18 }: { size?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
    >
      <path d="M10 4v12M4 10h12" />
    </svg>
  );
}

function FileGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5.5 2.75h6l4 4v10.5a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1V3.75a1 1 0 0 1 1-1Z" />
      <path d="M11.5 2.75v4h4" />
    </svg>
  );
}

function CloseGlyph() {
  return (
    <svg
      aria-hidden="true"
      width="14"
      height="14"
      viewBox="0 0 14 14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
    >
      <path d="m3.5 3.5 7 7m0-7-7 7" />
    </svg>
  );
}

function formatSizeLimit(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  if (bytes >= 1024) {
    const kb = bytes / 1024;
    return `${Number.isInteger(kb) ? kb : kb.toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

function clampPercent(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

const interactiveFocus = cn(
  "focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
  "data-[preview-state=focus]:outline-solid data-[preview-state=focus]:outline-2 data-[preview-state=focus]:outline-offset-2 data-[preview-state=focus]:outline-ring",
);

const draggerZoneClasses = cn(
  "flex w-full cursor-pointer flex-col items-center justify-center rounded-(--r6) border-2 border-dashed border-outline-border bg-(--od-bg) px-6 py-8 text-center outline-hidden select-none",
  "transition-[background-color,border-color,transform] ease-out-quint duration-press",
  "enabled:hover:border-border-strong data-[preview-state=hover]:border-border-strong",
  "enabled:active:scale-[0.995] data-[preview-state=active]:scale-[0.995]",
  "data-[dragging=true]:border-border-selected data-[dragging=true]:bg-hover",
  "disabled:cursor-not-allowed disabled:opacity-50",
  interactiveFocus,
);

const plusCardClasses = cn(
  "inline-flex size-24 shrink-0 cursor-pointer flex-col items-center justify-center gap-1.5 rounded-(--r4) border border-dashed border-outline-border bg-(--od-bg) text-text-muted outline-hidden select-none",
  "transition-[background-color,border-color,color,transform] ease-out-quint duration-press",
  "enabled:hover:border-border-strong enabled:hover:text-text-0 data-[preview-state=hover]:border-border-strong data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
  "disabled:cursor-not-allowed disabled:opacity-50",
  interactiveFocus,
);

const removeItemButtonClasses = cn(
  "inline-grid size-6 shrink-0 cursor-pointer place-items-center rounded-full border-0 bg-transparent p-0 text-text-muted outline-hidden",
  "transition-[background-color,color,transform] ease-out-quint duration-press",
  "enabled:hover:bg-hover enabled:hover:text-text-0 data-[preview-state=hover]:bg-hover data-[preview-state=hover]:text-text-0",
  "enabled:active:scale-95 data-[preview-state=active]:scale-95",
  "disabled:cursor-not-allowed disabled:opacity-40",
  interactiveFocus,
);

export const Upload = forwardRef<HTMLDivElement, UploadProps>(
  (
    {
      variant = "button",
      plusShape = "circle",
      buttonVariant = "outline",
      buttonSize = "lg",
      accept,
      multiple = false,
      maxSize,
      maxCount,
      fileList: controlledFileList,
      defaultFileList = [],
      onFileListChange,
      onSelectFiles,
      onRemove,
      customRequest,
      showFileList = true,
      disabled = false,
      icon,
      title,
      hint,
      children,
      labels,
      className,
      "data-preview-state": preview,
      ...props
    },
    ref,
  ) => {
    const inputId = useId();
    const inputRef = useRef<HTMLInputElement>(null);
    const uidSeq = useRef(0);
    const timersRef = useRef<Map<string, ReturnType<typeof setInterval>>>(new Map());

    const isControlled = controlledFileList !== undefined;
    const [uncontrolledFiles, setUncontrolledFiles] = useState<UploadFile[]>(() => [
      ...defaultFileList,
    ]);
    const files = isControlled ? [...controlledFileList] : uncontrolledFiles;
    const filesRef = useRef(files);
    filesRef.current = files;

    const [dragging, setDragging] = useState(false);

    useEffect(() => {
      const timers = timersRef.current;
      return () => {
        for (const timer of timers.values()) clearInterval(timer);
        timers.clear();
      };
    }, []);

    function clearTimer(uid: string) {
      const timer = timersRef.current.get(uid);
      if (timer !== undefined) {
        clearInterval(timer);
        timersRef.current.delete(uid);
      }
    }

    function commitFiles(updater: (current: UploadFile[]) => UploadFile[]) {
      const next = updater(filesRef.current);
      filesRef.current = next;
      if (!isControlled) setUncontrolledFiles(next);
      onFileListChange?.(next);
    }

    function updateItem(uid: string, patch: Partial<UploadFile>) {
      commitFiles((current) =>
        current.map((item) => (item.uid === uid ? { ...item, ...patch } : item)),
      );
    }

    function startSimulation(uid: string) {
      clearTimer(uid);
      let progress = 24;
      const timer = setInterval(() => {
        progress = Math.min(100, progress + 26);
        if (progress >= 100) {
          clearTimer(uid);
          updateItem(uid, { percent: 100, status: "done" });
        } else {
          updateItem(uid, { percent: progress, status: "uploading" });
        }
      }, 120);
      timersRef.current.set(uid, timer);
    }

    function addFiles(picked: File[]) {
      if (disabled || picked.length === 0) return;
      const batch = multiple ? picked : picked.slice(0, 1);
      onSelectFiles?.(batch);

      const additions: UploadFile[] = batch.map((file) => {
        uidSeq.current += 1;
        const uid = `odui-upload-${uidSeq.current}-${file.name}`;
        const tooLarge = maxSize !== undefined && file.size > maxSize;
        return {
          uid,
          name: file.name,
          size: file.size,
          type: file.type,
          percent: tooLarge ? 0 : 12,
          status: tooLarge ? "error" : "uploading",
          error: tooLarge ? `文件超过 ${formatSizeLimit(maxSize)} 限制` : undefined,
          originFile: file,
        };
      });

      commitFiles((current) => {
        const merged = multiple ? [...current, ...additions] : additions;
        if (maxCount !== undefined && maxCount > 0 && merged.length > maxCount) {
          return merged.slice(merged.length - maxCount);
        }
        return merged;
      });

      for (const item of additions) {
        if (item.status === "error" || !item.originFile) continue;
        if (customRequest) {
          customRequest({
            file: item.originFile,
            uid: item.uid,
            onProgress: (percent) =>
              updateItem(item.uid, { percent: clampPercent(percent), status: "uploading" }),
            onSuccess: () => updateItem(item.uid, { percent: 100, status: "done" }),
            onError: (message) =>
              updateItem(item.uid, {
                status: "error",
                error: message ?? labels?.error ?? "上传失败",
              }),
          });
        } else {
          startSimulation(item.uid);
        }
      }
    }

    function openPicker() {
      if (disabled) return;
      inputRef.current?.click();
    }

    function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
      const selected = event.target.files ? Array.from(event.target.files) : [];
      addFiles(selected);
      event.target.value = "";
    }

    function handleDragOver(event: DragEvent<HTMLButtonElement>) {
      if (disabled) return;
      event.preventDefault();
      if (!dragging) setDragging(true);
    }

    function handleDragLeave(event: DragEvent<HTMLButtonElement>) {
      if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
        setDragging(false);
      }
    }

    function handleDrop(event: DragEvent<HTMLButtonElement>) {
      event.preventDefault();
      setDragging(false);
      if (disabled) return;
      const dropped = event.dataTransfer?.files ? Array.from(event.dataTransfer.files) : [];
      addFiles(dropped);
    }

    function handleRemove(file: UploadFile) {
      if (disabled) return;
      clearTimer(file.uid);
      commitFiles((current) => current.filter((item) => item.uid !== file.uid));
      onRemove?.(file);
    }

    const effectivePreview = disabled ? undefined : preview;
    const draggerTitle = title ?? labels?.title ?? "Drop files to upload";
    const draggerHint =
      hint ?? (
        <>
          or <span className="text-text-0 underline underline-offset-4">browse</span>, PNG or JPG
          up to {formatSizeLimit(maxSize ?? 10 * 1024 * 1024)}
        </>
      );

    function renderTrigger() {
      if (variant === "dragger") {
        return (
          <button
            type="button"
            disabled={disabled}
            data-slot="upload-dragger"
            data-dragging={dragging ? "true" : undefined}
            data-preview-state={effectivePreview}
            className={draggerZoneClasses}
            onClick={openPicker}
            onDragOver={handleDragOver}
            onDragEnter={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <span
              aria-hidden="true"
              data-slot="upload-dragger-icon"
              className="mb-4 inline-grid size-12 place-items-center rounded-full border border-outline-border bg-(--od-bg) text-text-0 shadow-dropdown"
            >
              {icon ?? <UploadGlyph size={20} />}
            </span>
            <span className="text-step-16 font-medium text-text-0">{draggerTitle}</span>
            <span className="mt-1.5 text-step-12 font-normal text-text-muted">{draggerHint}</span>
            {children}
          </button>
        );
      }

      if (variant === "plus") {
        if (plusShape === "card") {
          return (
            <button
              type="button"
              disabled={disabled}
              aria-label={labels?.plus ?? "添加文件"}
              data-slot="upload-trigger"
              data-preview-state={effectivePreview}
              className={plusCardClasses}
              onClick={openPicker}
            >
              {icon ?? <PlusGlyph size={22} />}
              {children ? (
                <span className="text-step-12 font-medium text-current">{children}</span>
              ) : null}
            </button>
          );
        }

        return (
          <Button
            type="button"
            variant={buttonVariant}
            size={buttonSize}
            disabled={disabled}
            icon={icon ?? <PlusGlyph size={18} />}
            aria-label={children ? undefined : (labels?.plus ?? "添加文件")}
            data-slot="upload-trigger"
            data-preview-state={effectivePreview}
            onClick={openPicker}
          >
            {children}
          </Button>
        );
      }

      return (
        <Button
          type="button"
          variant={buttonVariant}
          size={buttonSize}
          disabled={disabled}
          icon={icon ?? <UploadGlyph size={16} />}
          data-slot="upload-trigger"
          data-preview-state={effectivePreview}
          onClick={openPicker}
        >
          {children ?? labels?.button ?? "Click to Upload"}
        </Button>
      );
    }

    return (
      <div
        {...props}
        ref={ref}
        data-slot="upload"
        data-odui-component="upload"
        data-variant={variant}
        data-disabled={disabled ? "true" : undefined}
        data-preview-state={effectivePreview}
        className={cn("w-full min-w-0 font-sans", className)}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-label={labels?.input ?? "选择上传文件"}
          data-slot="upload-input"
          className="sr-only"
          onChange={handleInputChange}
        />

        {renderTrigger()}

        {showFileList && files.length > 0 ? (
          <ul
            data-slot="upload-list"
            className="m-0 mt-3 flex list-none flex-col gap-2.5 p-0"
          >
            {files.map((file) => {
              const percent = clampPercent(file.percent);
              const isError = file.status === "error";
              const isDone = file.status === "done";
              return (
                <li
                  key={file.uid}
                  data-slot="upload-item"
                  data-status={file.status}
                  className={cn(
                    "flex min-w-0 items-center gap-3 rounded-(--r4) border bg-(--od-bg) px-4 py-3",
                    isError ? "border-danger" : "border-outline-border",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex shrink-0",
                      isError ? "text-danger-ink" : "text-text-0",
                    )}
                  >
                    <FileGlyph />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <span className="truncate text-step-14 font-medium text-text-0">
                      {file.name}
                    </span>
                    <div
                      role="progressbar"
                      aria-label={file.name}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={percent}
                      data-slot="upload-progress"
                      className="h-1 w-full overflow-hidden rounded-full bg-hover"
                    >
                      <div
                        className={cn(
                          "h-full rounded-full transition-[width] ease-out-quint duration-open",
                          isError ? "bg-danger" : isDone ? "bg-success" : "bg-text-0",
                        )}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    {isError && file.error ? (
                      <span className="text-step-12 text-danger-ink">{file.error}</span>
                    ) : null}
                  </div>

                  <span
                    data-slot="upload-percent"
                    className={cn(
                      "shrink-0 text-step-13 tabular-nums",
                      isError ? "text-danger-ink" : "text-text-muted",
                    )}
                  >
                    {isError ? (labels?.error ?? "失败") : `${percent}%`}
                  </span>

                  <button
                    type="button"
                    disabled={disabled}
                    aria-label={labels?.remove?.(file.name) ?? `移除 ${file.name}`}
                    data-slot="upload-item-remove"
                    data-preview-state={effectivePreview}
                    className={removeItemButtonClasses}
                    onClick={() => handleRemove(file)}
                  >
                    <CloseGlyph />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    );
  },
);
Upload.displayName = "Upload";
