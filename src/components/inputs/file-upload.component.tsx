import { IconButton } from "@/components/actions/icon-button.component.js";
import { Button } from "@/components/actions/button.component.js";
import { ProgressBar } from "@/components/feedback/progress-bar.component.js";
import styles from "@/components/inputs/file-upload.module.css";

/** Generic presentation status for a caller-owned file operation. */
export type FileUploadStatus = "idle" | "uploading" | "success" | "error";

/**
 * Public props for a presentational file upload item.
 */
export interface FileUploadProps {
  /** Browser file whose name and metadata are presented. */
  readonly file: File;
  /** Generic operation status; request state remains caller-owned. */
  readonly status?: FileUploadStatus;
  /** Optional localized caller-supplied status copy. */
  readonly statusLabel?: string;
  /** Optional localized caller-supplied file size copy. */
  readonly sizeLabel?: string;
  /** Optional localized error copy. */
  readonly errorMessage?: string;
  /** Caller-supplied determinate progress or omit for indeterminate progress. */
  readonly progress?: number;
  /** Required accessible label when measured or indeterminate progress is shown. */
  readonly progressLabel?: string;
  /** Accessible name and visible label for the remove action. */
  readonly removeLabel: string;
  /** Removal callback; omit to omit the remove action. */
  readonly onRemove?: () => void;
  /** Localized accessible name and visible label for retry. */
  readonly retryLabel?: string;
  /** Retry callback; omit to omit the retry action. */
  readonly onRetry?: () => void;
  /** Prevents remove and retry actions. */
  readonly disabled?: boolean;
  /** Optional class for layout composition. */
  readonly className?: string;
}

/**
 * Renders a caller-controlled file row with optional progress, error and retry UI.
 *
 * @param props - File metadata and caller-owned operation callbacks.
 * @returns A theme-aware file upload item.
 */
export function FileUpload({
  className = "",
  disabled = false,
  errorMessage,
  file,
  onRemove,
  onRetry,
  progress,
  progressLabel,
  removeLabel,
  retryLabel,
  sizeLabel,
  status = "idle",
  statusLabel,
}: FileUploadProps) {
  const uploadClassName = [styles["upload"], className]
    .filter(Boolean)
    .join(" ");
  const showProgress =
    status === "uploading" &&
    progressLabel !== undefined &&
    progressLabel.length > 0;

  return (
    <article
      aria-label={file.name}
      className={uploadClassName}
      data-status={status}
    >
      <div className={styles["metadata"]}>
        <div className={styles["nameGroup"]}>
          <span className={styles["name"]}>{file.name}</span>
          {sizeLabel && <span className={styles["size"]}>{sizeLabel}</span>}
        </div>
        {onRemove && (
          <IconButton
            disabled={disabled}
            icon="x"
            label={removeLabel}
            onClick={onRemove}
            size="icon"
          />
        )}
      </div>
      {showProgress &&
        (progress === undefined ? (
          <ProgressBar label={progressLabel} />
        ) : (
          <ProgressBar label={progressLabel} value={progress} />
        ))}
      {statusLabel && (
        <span className={styles["status"]} role="status">
          {statusLabel}
        </span>
      )}
      {errorMessage && (
        <span className={styles["error"]} role="alert">
          {errorMessage}
        </span>
      )}
      {status === "error" && onRetry && retryLabel && (
        <Button
          disabled={disabled}
          onClick={onRetry}
          size="sm"
          variant="outline"
        >
          {retryLabel}
        </Button>
      )}
    </article>
  );
}
