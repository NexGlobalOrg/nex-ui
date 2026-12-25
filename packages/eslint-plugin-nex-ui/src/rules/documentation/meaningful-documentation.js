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
