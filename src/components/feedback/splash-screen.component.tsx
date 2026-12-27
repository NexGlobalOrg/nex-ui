import type { ReactNode } from "react";

import { MotionPresence } from "@/components/feedback/motion-presence.component.js";
import { ProgressBar } from "@/components/feedback/progress-bar.component.js";
import styles from "@/components/feedback/splash-screen.module.css";

/**
 * Consumer-owned identity and feedback for an application startup surface.
 */
export interface SplashScreenProps {
  /** Application name shown alongside the supplied logo. */
  readonly appName: string;
  /** Decorative or accessible application mark supplied by the consumer. */
  readonly logo?: ReactNode;
  /** Localized startup stage message and accessible progress description. */
  readonly message?: string;
  /** Measured startup progress; omit for indeterminate progress. */
  readonly progress?: number;
  /** Maximum measured startup progress; defaults to 100. */
  readonly progressMax?: number;
  /** Whether the startup surface is visible; false starts its exit transition. */
  readonly visible?: boolean;
  /** Optional recovery content displayed instead of the progress indicator. */
  readonly children?: ReactNode;
}

/**
 * Presents application identity and indeterminate or measured startup feedback.
 *
 * @remarks
 * The consumer controls startup and recovery. Once hidden, the surface exits
 * without delaying the application underneath, respecting motion preferences.
 *
 * @param props - Identity, feedback, progress, visibility and optional recovery.
 * @returns A themed, full-viewport startup surface while present.
 */
export function SplashScreen({
  appName,
  children,
  logo,
  message,
  progress,
  progressMax,
  visible = true,
}: SplashScreenProps) {
  return (
    <MotionPresence
      className={styles["surface"] ?? ""}
      preset="fade"
      visible={visible}
    >
      <div className={styles["content"] ?? ""}>
        <div className={styles["identity"] ?? ""} data-nex-motion-reveal="">
          {logo !== undefined && (
            <div className={styles["logo"] ?? ""}>{logo}</div>
          )}
          <div className={styles["name"] ?? ""}>{appName}</div>
        </div>
        {children ?? (
          <div className={styles["feedback"] ?? ""}>
            {message !== undefined && <span role="status">{message}</span>}
            <ProgressBar
              {...(progressMax === undefined ? {} : { max: progressMax })}
              {...(progress === undefined ? {} : { value: progress })}
              label={message ?? appName}
            />
          </div>
        )}
      </div>
    </MotionPresence>
  );
}
