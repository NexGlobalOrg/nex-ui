import type { CSSProperties } from "react";

import styles from "@/components/feedback/skeleton.module.css";

/**
 * Visual shape available to a content placeholder.
 */
export type SkeletonShape = "text" | "rectangular" | "circular";

/**
 * Properties for a decorative, theme-aware content placeholder.
 */
export interface SkeletonProps {
  /** CSS width that reserves the same horizontal space as the pending content. */
  readonly width?: CSSProperties["width"];
  /** CSS height that preserves the pending content's expected vertical size. */
  readonly height?: CSSProperties["height"];
  /** Geometry suited to text, rectangular content, or circular avatars and icons. */
  readonly shape?: SkeletonShape;
  /** Additional class used to align the placeholder with its consumer-owned layout. */
  readonly className?: string;
}

const skeletonShapes = {
  circular: styles.circular,
  rectangular: styles.rectangular,
  text: styles.text,
} satisfies Record<SkeletonShape, string>;

/**
 * Renders an aria-hidden placeholder without implying that content is ready.
 *
 * @param props - Shape and optional layout dimensions.
 * @returns A decorative placeholder element.
 */
export function Skeleton({
  className = "",
  height,
  shape = "rectangular",
  width,
}: SkeletonProps) {
  const skeletonClassName = [styles.skeleton, skeletonShapes[shape], className]
    .filter(Boolean)
    .join(" ");
  const style = { height, width };

  return (
    <span
      aria-hidden="true"
      className={skeletonClassName}
      data-nex-motion-loading=""
      style={style}
    />
  );
}
