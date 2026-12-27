import styles from "@/components/feedback/progress-bar.module.css";

/**
 * Properties for an accessible native progress bar.
 */
export interface ProgressBarProps {
  /** Required consumer-provided description of the progress operation. */
  readonly label: string;
  /** Measured progress value; omit it for indeterminate progress. */
  readonly value?: number;
  /** Maximum measured progress value; defaults to 100. */
  readonly max?: number;
  /** Optional class for layout composition. */
  readonly className?: string;
}

/**
 * Renders determinate or indeterminate progress using native semantics.
 *
 * @param props - Accessible label, optional measured value, and maximum.
 * @returns A theme-aware progress track containing the native progress element.
 */
export function ProgressBar({
  className = "",
  label,
  max = 100,
  value,
}: ProgressBarProps) {
  const isIndeterminate = value === undefined;
  const rootClassName = [styles["root"], className].filter(Boolean).join(" ");

  return (
    <span
      className={rootClassName}
      data-nex-motion-indeterminate={isIndeterminate ? "true" : undefined}
    >
      <progress
        aria-label={label}
        className={styles["progress"]}
        max={max}
        value={value}
      />
    </span>
  );
}
