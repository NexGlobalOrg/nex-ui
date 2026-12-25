const eslintDirectivePattern =
  /\beslint-(?:disable|enable|next-line|line)\b|\beslint\s+[\w/@*-]+\s*:/i;
const typeScriptDirectivePattern = /@ts-(?:ignore|nocheck|expect-error)\b/i;

/** Reject non-documentation comments and suppression directives. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Reject non-documentation comments and suppression directives.",
    },
    schema: [],
    messages: {
      comment:
        "Use a meaningful JSDoc/TSDoc documentation comment or remove this comment.",
      directive:
        "Remove the prohibited ESLint or TypeScript suppression directive.",
    },
  },
  create(context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          const isDocumentation =
            comment.type === "Block" && comment.value.startsWith("*");
          const hasDirective =
            eslintDirectivePattern.test(comment.value) ||
            typeScriptDirectivePattern.test(comment.value);

          if (!isDocumentation || hasDirective) {
            context.report({
              loc: comment.loc,
              messageId: hasDirective ? "directive" : "comment",
            });
          }
        }
      },
    };
  },
};
