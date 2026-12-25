import { forwardRef, useId, type ForwardedRef } from "react";

import styles from "@/components/actions/button.module.css";
import { Spinner } from "@/components/feedback/spinner.component.js";
import type {
  ButtonProps,
  ButtonSize,
  ButtonVariant,
} from "@/components/actions/button.types.js";

const buttonVariants = {
  destructive: styles.destructive,
  ghost: styles.ghost,
  outline: styles.outline,
  primary: styles.primary,
  secondary: styles.secondary,
} satisfies Record<ButtonVariant, string>;

const buttonSizes = {
  icon: styles.icon,
  lg: styles.lg,
  md: styles.md,
  sm: styles.sm,
} satisfies Record<ButtonSize, string>;

const loadingIndicatorSizes = {
  icon: 16,
  lg: 18,
  md: 16,
  sm: 12,
} satisfies Record<ButtonSize, number>;

/**
 * Renders the native button that owns Nex UI's visual and loading behavior.
 *
 * @remarks
 * Custom content layout keeps compound children in the caller's intended
 * flex/grid context. The forwarded ref targets the semantic button element.
 *
 * @param props - Native attributes, visual variants, and pending state.
 * @param ref - Optional ref to the rendered button element.
 * @returns A styled native button and optional loading announcement.
 */
function renderButton(
  {
    children,
    className = "",
    contentLayout = "inline",
    disabled = false,
    loading = false,
    loadingLabel,
    size = "md",
    type = "button",
    variant = "primary",
    ...buttonAttributes
  }: ButtonProps,
  ref: ForwardedRef<HTMLButtonElement>,
) {
  const loadingDescriptionId = useId();
  const isDisabled = disabled || loading;
  const hasLoadingLabel = loading && loadingLabel !== undefined;
  const buttonClassName = [
    styles.button,
    buttonVariants[variant],
    buttonSizes[size],
    className,
  ]
    .filter(Boolean)
    .join(" ");
  const describedBy = [
    buttonAttributes["aria-describedby"],
    hasLoadingLabel ? loadingDescriptionId : undefined,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <>
      <button
        {...buttonAttributes}
        aria-busy={loading || buttonAttributes["aria-busy"]}
        aria-describedby={describedBy || undefined}
        className={buttonClassName}
        data-content-layout={contentLayout}
        data-loading={loading || undefined}
        data-size={size}
        disabled={isDisabled}
        ref={ref}
        type={type}
      >
        {contentLayout === "custom" ? (
          <>
            {loading && (
              <span className={styles.loadingSpinner} data-loading-indicator="">
                <Spinner size={loadingIndicatorSizes[size]} />
              </span>
            )}
            {children}
          </>
        ) : (
          <span className={styles.buttonContent}>
            {loading && (
              <span className={styles.loadingSpinner} data-loading-indicator="">
                <Spinner size={loadingIndicatorSizes[size]} />
              </span>
            )}
            <span className={styles.buttonLabel}>{children}</span>
          </span>
        )}
      </button>
      {hasLoadingLabel && (
        <span
          aria-label={loadingLabel}
          className={styles.loadingAnnouncement}
          id={loadingDescriptionId}
          role="status"
        >
          {loadingLabel}
        </span>
      )}
    </>
  );
}

/**
 * Public ref-forwarding action primitive for Nex UI consumers.
 *
 * @remarks
 * It preserves native button semantics while centralizing variants, disabled
 * behavior, loading announcements, and content composition.
 */
export const Button = forwardRef(renderButton);
