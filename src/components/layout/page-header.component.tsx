import type { HTMLAttributes, ReactNode } from "react";

import styles from "@/components/layout/page-header.module.css";

/**
 * Caller-owned content for a semantic page heading and its responsive actions.
 */
export interface PageHeaderProps extends Omit<
  HTMLAttributes<HTMLElement>,
  "children" | "title"
> {
  /**
   * Optional breadcrumb navigation rendered above the eyebrow and title.
   *
   * @remarks
   * Consumers provide the navigation semantics and localized labels.
   */
  readonly breadcrumbs?: ReactNode;
  /**
   * Optional concise context rendered immediately above the title.
   */
  readonly eyebrow?: ReactNode;
  /**
   * Main page heading rendered as the page's level-one heading.
   */
  readonly title: ReactNode;
  /**
   * Optional supporting explanation rendered beneath the title.
   */
  readonly description?: ReactNode;
  /**
   * Optional caller-composed primary and secondary page actions.
   *
   * @remarks
   * The action area wraps children and moves beneath the title when its
   * container is narrow. Consumers retain ownership of action priority.
   */
  readonly actions?: ReactNode;
  /**
   * Optional supplemental information rendered beneath the header content.
   */
  readonly context?: ReactNode;
}

/**
 * Renders page-level content with actions that adapt to their available width.
 *
 * @remarks
 * Nex UI owns only the semantic structure and responsive layout. The consumer
 * supplies localized content, breadcrumb semantics, and action behavior.
 *
 * @param props - Content slots and native header attributes.
 * @returns A semantic page header with a container-aware layout.
 */
export function PageHeader({
  actions,
  breadcrumbs,
  className = "",
  context,
  description,
  eyebrow,
  title,
  ...headerAttributes
}: PageHeaderProps) {
  const headerClassName = [styles.header, className].filter(Boolean).join(" ");

  return (
    <header {...headerAttributes} className={headerClassName}>
      <div className={styles.layout}>
        <div className={styles.content}>
          {breadcrumbs !== undefined && breadcrumbs !== null ? (
            <div className={styles.breadcrumbs}>{breadcrumbs}</div>
          ) : null}
          {eyebrow !== undefined && eyebrow !== null ? (
            <div className={styles.eyebrow}>{eyebrow}</div>
          ) : null}
          <h1 className={styles.title}>{title}</h1>
          {description !== undefined && description !== null ? (
            <p className={styles.description}>{description}</p>
          ) : null}
        </div>
        {actions !== undefined && actions !== null ? (
          <div className={styles.actions}>{actions}</div>
        ) : null}
        {context !== undefined && context !== null ? (
          <div className={styles.context}>{context}</div>
        ) : null}
      </div>
    </header>
  );
}
