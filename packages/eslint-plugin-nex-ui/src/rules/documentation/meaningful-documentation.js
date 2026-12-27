/**
 * Removes JSDoc decoration from one source line.
 *
 * @param {string} line - Raw line from a block-comment token.
 * @returns {string} The trimmed line without its leading documentation marker.
 */
function normalizeLine(line) {
  const trimmedLine = line.trim();
  return trimmedLine.startsWith("*")
    ? trimmedLine.slice(1).trim()
    : trimmedLine;
}

/**
 * Identifies common placeholder descriptions without scoring prose length.
 *
 * @param {string} description - Normalized summary line to inspect.
 * @returns {boolean} Whether the line is a known placeholder or generic label.
 */
function isLowInformationDescription(description) {
  let normalized = description.trim().toLocaleLowerCase();

  while (
    normalized.endsWith(".") ||
    normalized.endsWith("!") ||
    normalized.endsWith("?")
  ) {
    normalized = normalized.slice(0, -1).trimEnd();
  }

  return [
    "description",
    "envelope status",
    "returns result",
    "returns the result",
    "the result",
    "constructor",
    "gets the value",
    "get the value",
    "validate input",
    "validate the input",
    "handle error",
    "handle the error",
    "initialize variables",
    "initialize the variables",
    "todo",
    "tbd",
    "fixme",
    "placeholder",
    "description pending",
  ].includes(normalized);
}

/**
 * Splits a declaration name into lowercase words for comparison.
 *
 * @param {string} name - Declaration identifier from the following source.
 * @returns {string[]} Lowercase words derived from camel-case boundaries.
 */
function splitNameWords(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/gu, "$1 $2")
    .toLocaleLowerCase()
    .split(/\s+/u)
    .filter((word) => word !== "");
}

/**
 * Removes generic leading verbs and articles from descriptive words.
 *
 * @param {string[]} words - Lowercase words from a name or summary.
 * @returns {string[]} Words with generic leading boilerplate removed.
 */
function stripGenericPrefix(words) {
  const genericPrefix =
    /^(?:accepts?|adds?|builds?|checks?|computes?|creates?|displays?|draws?|fetches?|formats?|gets?|handles?|loads?|maps?|parses?|provides?|reads?|renders?|represents?|resolves?|returns?|sets?|shows?|updates?|validates?|writes?)$/u;
  const articles = new Set(["a", "an", "the"]);
  const remaining = [...words];

  while (remaining.length > 0 && genericPrefix.test(remaining[0])) {
    remaining.shift();
  }

  while (remaining.length > 0 && articles.has(remaining[0])) {
    remaining.shift();
  }

  return remaining;
}

/**
 * Reads the declaration identifier immediately following a documentation block.
 *
 * @param {string} text - Complete source text from the comment end onward.
 * @returns {string | null} Following declaration name, or null when none is detected.
 */
function readFollowingDeclarationName(text) {
  const trimmed = text.trimStart();
  const match = trimmed.match(
    /^(?:export\s+)?(?:default\s+)?(?:declare\s+)?(?:abstract\s+)?(?:async\s+)?(?:(?:function|class|interface|type|enum|const|let|var)\s+)?(?:(?:readonly|public|private|protected|static|get|set)\s+)*([A-Za-z_$][\w$]*)/u,
  );
  return match?.[1] ?? null;
}

/**
 * Detects summaries that only repeat the documented declaration's name.
 *
 * @param {string} summary - Normalized summary prose from the comment.
 * @param {string} sourceAfterComment - Source text immediately after the comment.
 * @returns {boolean} Whether the summary merely restates the declaration name.
 */
function repeatsDeclarationName(summary, sourceAfterComment) {
  const declarationName = readFollowingDeclarationName(sourceAfterComment);
  if (declarationName === null) return false;
  const summaryWords = stripGenericPrefix(
    summary
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/gu, " ")
      .trim()
      .split(/\s+/u)
      .filter((word) => word !== ""),
  );
  const nameWords = stripGenericPrefix(splitNameWords(declarationName));
  return (
    summaryWords.length > 0 &&
    nameWords.length > 0 &&
    summaryWords.length === nameWords.length &&
    summaryWords.every((word, index) => word === nameWords[index])
  );
}

/**
 * Requires each JSDoc comment to begin with a useful summary.
 *
 * @remarks
 * The rule rejects empty, metadata-only, and known placeholder summaries.
 * ESLint's JSDoc plugin separately validates tags and declaration coverage;
 * semantic accuracy still requires review against the implementation.
 *
 * @param {import("eslint").Rule.RuleContext} context - Active lint context.
 * @returns {import("eslint").Rule.RuleListener} Program visitor for comment checks.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject empty, metadata-only, and known placeholder documentation summaries.",
    },
    schema: [],
    messages: {
      metadataOnly:
        "Replace metadata-only documentation with a meaningful declaration summary.",
      missingSummary: "Add a concise summary before documentation tags.",
      placeholder:
        "Replace the placeholder summary with an accurate explanation.",
      repetitive:
        "Explain the declaration's responsibility or behavior instead of repeating its name.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          if (comment.type !== "Block" || !comment.value.startsWith("*")) {
            continue;
          }

          const lines = comment.value
            .split(/\r?\n/)
            .map(normalizeLine)
            .filter((line) => line !== "");
          const summaryLines = [];

          for (const line of lines) {
            if (line.startsWith("@")) {
              break;
            }

            summaryLines.push(line);
          }

          const hasSummary = summaryLines.length > 0;
          const metadataOnly =
            !hasSummary &&
            lines.some(
              (line) =>
                line.startsWith("Format: ") ||
                line.startsWith("@enum") ||
                line.startsWith("@description "),
            );

          if (!hasSummary) {
            context.report({
              loc: comment.loc,
              messageId: metadataOnly ? "metadataOnly" : "missingSummary",
            });
            continue;
          }

          if (summaryLines.some(isLowInformationDescription)) {
            context.report({
              loc: comment.loc,
              messageId: "placeholder",
            });
            continue;
          }

          if (
            repeatsDeclarationName(
              summaryLines.join(" "),
              context.sourceCode.text.slice(comment.range[1]),
            )
          ) {
            context.report({
              loc: comment.loc,
              messageId: "repetitive",
            });
            continue;
          }

          if (
            summaryLines.every((line) => line.startsWith("Format: ")) ||
            summaryLines.every((line) => line === "@enum")
          ) {
            context.report({
              loc: comment.loc,
              messageId: "metadataOnly",
            });
          }
        }
      },
    };
  },
};
