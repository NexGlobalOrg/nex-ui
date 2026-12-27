import {
  forwardRef,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
  type ForwardedRef,
  type InputHTMLAttributes,
  type ReactNode,
} from "react";

import { Icon } from "@/components/actions/icon.js";
import styles from "@/components/inputs/file-dropzone.module.css";

/**
 * Result returned by a consumer-owned file validation callback.
 */
export interface FileValidationResult {
  /** Files accepted for the consumer's upload workflow. */
  readonly accepted: readonly File[];
  /** Files rejected by the consumer's validation rules. */
  readonly rejected: readonly File[];
}

/**
 * Public props for a native file selection and drag-and-drop surface.
 */
export interface FileDropzoneProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "children" | "onChange" | "onDrop" | "type"
> {
  /** Localized accessible name and visible label for the native picker. */
  readonly label: string;
  /** Optional localized supporting copy associated with the native input. */
  readonly description?: string;
  /** Optional localized copy shown while files are dragged over the surface. */
  readonly draggingLabel?: string;
  /** Optional caller content composed below the primary label. */
  readonly children?: ReactNode;
  /** Validates selected or dropped files and separates accepted and rejected files. */
  readonly onValidate?: (files: readonly File[]) => FileValidationResult;
  /** Reports accepted files after validation. */
  readonly onFilesAccepted?: (files: readonly File[]) => void;
  /** Reports rejected files after validation. */
  readonly onFilesRejected?: (files: readonly File[]) => void;
}

/**
 * Renders an accessible native file input and drag-and-drop surface.
 *
 * @remarks
 * File validation and upload state remain caller-owned. The component only
 * separates the browser's selected files through the optional validation callback.
 *
 * @param props - Native file attributes and consumer-owned validation callbacks.
 * @param ref - Optional ref to the native input element.
 * @returns A labelled file selection surface.
 */
function renderFileDropzone(
  {
    children,
    className = "",
    description,
    disabled,
    draggingLabel,
    label,
    onValidate,
    onFilesAccepted,
    onFilesRejected,
    ...inputAttributes
  }: FileDropzoneProps,
  ref: ForwardedRef<HTMLInputElement>,
) {
  const descriptionId = useId();
  const dragDepth = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  /**
   * Reports files to the caller after applying optional validation.
   *
   * @param fileList - Files selected through the native picker or drop surface.
   * @returns No value.
   */
  function reportFiles(fileList: readonly File[]): void {
    if (fileList.length === 0) {
      return;
    }

    const validation =
      onValidate?.(fileList) ??
      ({ accepted: fileList, rejected: [] } satisfies FileValidationResult);
    if (validation.accepted.length > 0) {
      onFilesAccepted?.(validation.accepted);
    }
    if (validation.rejected.length > 0) {
      onFilesRejected?.(validation.rejected);
    }
  }

  /**
   * Handles native file selection and clears the native value for repeat picks.
   *
   * @param event - Native input change event.
   * @returns No value.
   */
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    reportFiles(Array.from(event.currentTarget.files ?? []));
    event.currentTarget.value = "";
  }

  /**
   * Prevents the browser navigation fallback and tracks nested drag entry.
   *
   * @param event - Native drag enter event.
   * @returns No value.
   */
  function handleDragEnter(event: DragEvent<HTMLLabelElement>): void {
    if (disabled) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current += 1;
    setIsDragging(true);
  }

  /**
   * Tracks nested drag leave events and clears the visual state at the boundary.
   *
   * @param event - Native drag leave event.
   * @returns No value.
   */
  function handleDragLeave(event: DragEvent<HTMLLabelElement>): void {
    if (disabled) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) {
      setIsDragging(false);
    }
  }

  /**
   * Reports dropped files and restores the idle drag state.
   *
   * @param event - Native file drop event.
   * @returns No value.
   */
  function handleDrop(event: DragEvent<HTMLLabelElement>): void {
    event.preventDefault();
    event.stopPropagation();
    dragDepth.current = 0;
    setIsDragging(false);
    if (!disabled) {
      reportFiles(Array.from(event.dataTransfer.files));
    }
  }

  /**
   * Keeps browser files from opening outside the drop boundary.
   *
   * @param event - Native drag over event.
   * @returns No value.
   */
  function handleDragOver(event: DragEvent<HTMLLabelElement>): void {
    if (disabled) {
      return;
    }
    event.preventDefault();
  }

  const dropzoneClassName = [
    styles["dropzone"],
    className,
    isDragging ? styles["dragging"] : "",
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = [
    inputAttributes["aria-describedby"],
    description ? descriptionId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label
      className={dropzoneClassName}
      data-dragging={isDragging || undefined}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
    >
      <input
        {...inputAttributes}
        aria-describedby={describedBy || undefined}
        aria-label={label}
        className={styles["input"]}
        disabled={disabled}
        onChange={handleChange}
        ref={ref}
        type="file"
      />
      <span aria-hidden="true" className={styles["label"]}>
        <Icon name="arrow-up" size={18} />
        {isDragging && draggingLabel ? draggingLabel : label}
      </span>
      {description && (
        <span className={styles["description"]} id={descriptionId}>
          {description}
        </span>
      )}
      {children}
    </label>
  );
}

/**
 * Public native file dropzone primitive.
 */
export const FileDropzone = forwardRef(renderFileDropzone);
