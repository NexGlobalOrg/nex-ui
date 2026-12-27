import { generate, parse, type ParseOptions } from "sugar-high/core";
import * as css from "sugar-high/lang/css";
import * as html from "sugar-high/lang/html";
import * as javascript from "sugar-high/lang/javascript";
import * as json from "sugar-high/lang/json";
import * as shell from "sugar-high/lang/shell";
import * as typescript from "sugar-high/lang/typescript";

/**
 * Documentation code languages supported by the shared code presentation.
 */
export type DocumentationCodeLanguage =
  "bash" | "css" | "html" | "javascript" | "json" | "tsx" | "typescript";

/**
 * One rendered syntax token with a Nex-owned presentation class.
 */
export interface DocumentationCodeToken {
  /** Nex-owned CSS class applied to the token span, or empty for plain text. */
  readonly className: string;
  /** Exact source text represented by the token. */
  readonly value: string;
}

/**
 * One highlighted source line with its one-based line number.
 */
export interface DocumentationCodeLine {
  /** One-based line number for optional line-number rendering. */
  readonly lineNumber: number;
  /** Highlighted token spans in source order. */
  readonly tokens: readonly DocumentationCodeToken[];
}

/**
 * Canonical language configurations for syntax highlighting.
 */
const languageConfigurations: Readonly<
  Record<DocumentationCodeLanguage, ParseOptions>
> = {
  bash: shell,
  css,
  html,
  javascript,
  json,
  tsx: typescript,
  typescript,
};

/**
 * Nex-owned token class names mapped by sugar-high token type.
 */
const tokenClassNames: Readonly<Record<string, string>> = {
  class: "showcaseCodeTokenClass",
  comment: "showcaseCodeTokenComment",
  entity: "showcaseCodeTokenEntity",
  identifier: "showcaseCodeTokenIdentifier",
  jsxliterals: "showcaseCodeTokenJsx",
  keyword: "showcaseCodeTokenKeyword",
  property: "showcaseCodeTokenProperty",
  sign: "showcaseCodeTokenSign",
  string: "showcaseCodeTokenString",
};

/**
 * Human-readable labels for supported documentation code languages.
 */
const languageLabels: Readonly<Record<DocumentationCodeLanguage, string>> = {
  bash: "Bash",
  css: "CSS",
  html: "HTML",
  javascript: "JavaScript",
  json: "JSON",
  tsx: "TSX",
  typescript: "TypeScript",
};

/**
 * Accepted aliases normalized to supported documentation code languages.
 */
const languageAliases: Readonly<Record<string, DocumentationCodeLanguage>> = {
  bash: "bash",
  css: "css",
  htm: "html",
  html: "html",
  js: "javascript",
  jsx: "javascript",
  javascript: "javascript",
  json: "json",
  jsonc: "json",
  scss: "css",
  sh: "bash",
  shell: "bash",
  ts: "typescript",
  tsx: "tsx",
  typescript: "typescript",
  xml: "html",
  zsh: "bash",
};

/**
 * Normalizes a language name or common alias to a supported code language.
 *
 * @param value - Canonical language name, extension, or fence alias.
 * @returns The matching documentation language, or undefined when unsupported.
 */
export function normalizeDocumentationCodeLanguage(
  value: string,
): DocumentationCodeLanguage | undefined {
  const normalized = value.trim().toLowerCase();
  return languageAliases[normalized];
}

/**
 * Resolves the visible label for one supported documentation code language.
 *
 * @param language - Supported documentation code language.
 * @returns Human-readable language label for code block metadata.
 */
export function getDocumentationCodeLanguageLabel(
  language: DocumentationCodeLanguage,
): string {
  return languageLabels[language];
}

/**
 * Highlights documentation source into Nex-owned line and token structures.
 *
 * @param code - Exact source text to highlight.
 * @param language - Supported documentation code language.
 * @returns Lines with Nex-owned token classes and one-based line numbers.
 */
export function highlightDocumentationCode(
  code: string,
  language: DocumentationCodeLanguage,
): readonly DocumentationCodeLine[] {
  const parsed = parse(code, languageConfigurations[language]);
  const generatedLines = generate(parsed);

  return generatedLines.map((line, lineIndex) => {
    const tokens: DocumentationCodeToken[] = [];
    for (const token of line.children) {
      const value = token.children.map((text) => text.value).join("");
      tokens.push({
        className: tokenClassNames[token.tokenType] ?? "",
        value,
      });
    }
    return { lineNumber: lineIndex + 1, tokens };
  });
}
