/** Require documentation on exported declarations and interface properties. */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require documentation for public declarations and interface properties.",
    },
    schema: [],
    messages: {
      declaration:
        "Add meaningful English JSDoc/TSDoc documentation to this public declaration.",
      property: "Document every public interface property with JSDoc/TSDoc.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;

    /**
     * Checks whether a node has substantive leading block documentation.
     *
     * @param node - AST node whose leading comments are inspected.
     * @returns Whether meaningful block documentation is present.
     */
    function hasDocumentation(node) {
      const nearestComment = sourceCode.getCommentsBefore(node).at(-1);
      if (
        nearestComment?.type !== "Block" ||
        !nearestComment.value.startsWith("*")
      ) {
        return false;
      }
      const content = nearestComment.value.replace(/^\s*\*/gm, "").trim();
      return (
        content !== "" &&
        !/^(?:todo|tbd|fixme|placeholder)[.!]?$/i.test(content)
      );
    }

    /**
     * Reports interface properties that lack their own documentation.
     *
     * @param declaration - TypeScript declaration whose members are checked.
     * @returns No value; reports each undocumented property to ESLint.
     */
    function checkInterfaceProperties(declaration) {
      if (declaration.type !== "TSInterfaceDeclaration") return;
      for (const member of declaration.body.body) {
        if (
          member.type === "TSPropertySignature" &&
          !hasDocumentation(member)
        ) {
          context.report({ node: member, messageId: "property" });
        }
      }
    }

    /**
     * Validates documentation on an exported declaration and its properties.
     *
     * @param exportNode - Export node that should carry public API docs.
     * @param declaration - Exported declaration, when one is present.
     * @returns No value; reports missing declaration or property documentation.
     */
    function checkExportedDeclaration(exportNode, declaration) {
      if (declaration === null) return;
      if (!hasDocumentation(exportNode)) {
        context.report({ node: exportNode, messageId: "declaration" });
      }
      checkInterfaceProperties(declaration);
    }

    return {
      ExportNamedDeclaration(node) {
        checkExportedDeclaration(node, node.declaration);
      },
      ExportDefaultDeclaration(node) {
        checkExportedDeclaration(node, node.declaration);
      },
    };
  },
};
