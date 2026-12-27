import { useEffect, useState, type ReactNode } from "react";

import {
  getDocumentationCodeLanguageLabel,
  highlightDocumentationCode,
  type DocumentationCodeLanguage,
} from "@showcase/adapters/code-highlighter-adapter.js";
import { IconButton } from "@/index.js";

/**
 * Props for one reusable documentation code block.
 */
export interface DocumentationCodeBlockProps {
  /** Exact source text highlighted, displayed, and copied by the block. */
  readonly code: string;
  /** Supported documentation code language used for highlighting and metadata. */
  readonly language: DocumentationCodeLanguage;
  /** Optional file name displayed in the code header. */
  readonly filename?: string;
  /** Optional context phrase used in copy action accessible names. */
  readonly label?: string;
  /** Whether one-based line numbers render beside the highlighted source. */
  readonly showLineNumbers?: boolean;
}

/**
 * Renders highlighted documentation source with metadata, line numbers, and
 * clipboard copy confirmation.
 *
 * @param props - Source text, language, optional filename/label/line numbers.
 * @returns A semantic code figure with a scrollable highlighted source block.
 */
export function DocumentationCodeBlock({
  code,
  filename,
  label,
  language,
  showLineNumbers = false,
}: DocumentationCodeBlockProps): ReactNode {
  const [copied, setCopied] = useState(false);
  const languageLabel = getDocumentationCodeLanguageLabel(language);
  const lines = highlightDocumentationCode(code, language);
  const copyContext = label ?? filename ?? `${languageLabel} code`;
  const sourceLabel = filename ?? languageLabel;

  useEffect(() => {
    if (!copied) return;
    /**
     * Clears the temporary copied confirmation state.
     *
     * @returns No value; the copy action returns to its idle label.
     */
    const resetCopiedState = () => {
      setCopied(false);
    };
    const timeout = window.setTimeout(resetCopiedState, 2000);
    return () => {
      window.clearTimeout(timeout);
    };
  }, [copied]);

  /**
   * Copies the exact source text to the clipboard when the API is available.
   *
   * @returns No value; updates accessible confirmation state after resolution.
   */
  function copySource(): void {
    if (typeof navigator === "undefined" || navigator.clipboard === undefined) {
      return;
    }
    void navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopied(true);
      })
      .catch(() => {
        setCopied(false);
      });
  }

  return (
    <figure className="showcaseCodeBlock" data-language={language}>
      <figcaption className="showcaseCodeHeader">
        <span className="showcaseCodeMeta">
          {filename === undefined ? null : (
            <span className="showcaseCodeFilename">{filename}</span>
          )}
          <span className="showcaseCodeLanguage">{languageLabel}</span>
        </span>
        <IconButton
          className="showcaseCopyButton"
          icon={copied ? "check" : "copy"}
          label={copied ? `Copied ${copyContext}` : `Copy ${copyContext}`}
          onClick={copySource}
          size="sm"
        />
      </figcaption>
      {copied ? (
        <span aria-live="polite" className="showcaseSrOnly">
          Copied to clipboard
        </span>
      ) : null}
      <pre
        aria-label={`${sourceLabel} code`}
        className="showcaseCode"
        tabIndex={0}
      >
        <code className="showcaseCodeContent">
          {lines.map((line) => (
            <span
              className="showcaseCodeLine"
              data-line-number={line.lineNumber}
              key={line.lineNumber}
            >
              {showLineNumbers ? (
                <span aria-hidden="true" className="showcaseCodeLineNumber">
                  {line.lineNumber}
                </span>
              ) : null}
              <span className="showcaseCodeLineContent">
                {line.tokens.map((token, tokenIndex) => (
                  <span
                    className={token.className || undefined}
                    key={`${line.lineNumber}-${tokenIndex}`}
                  >
                    {token.value}
                  </span>
                ))}
              </span>
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
