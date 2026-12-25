const nativeDialogMethods = new Set(["alert", "confirm", "prompt"]);
const browserValidationMethods = new Set([
  "reportValidity",
  "setCustomValidity",
]);

/**
 * Matches a simple identifier without treating other expressions as globals.
 *
 * @param node - Candidate syntax node.
 * @param name - Required identifier name.
 * @returns Whether the node is the requested identifier.
 */
function isIdentifier(node, name) {
  return node?.type === "Identifier" && node.name === name;
}

/**
 * Verifies that a JSX form explicitly enables noValidate.
 *
 * @param openingElement - JSX form opening element.
 * @returns Whether automatic browser constraint messages are disabled.
 */
function hasNoValidate(openingElement) {
  return openingElement.attributes.some((attribute) => {
    if (
      attribute.type !== "JSXAttribute" ||
      attribute.name.type !== "JSXIdentifier" ||
      attribute.name.name !== "noValidate"
    ) {
      return false;
    }

    return (
      attribute.value === null ||
      (attribute.value.type === "JSXExpressionContainer" &&
        attribute.value.expression.type === "Literal" &&
        attribute.value.expression.value === true)
    );
  });
}

/**
 * Rejects browser-owned validation prompts and dialog interfaces.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require application-owned validation feedback and dialog components.",
    },
    schema: [],
    messages: {
      browserDialog:
        "Replace window.{{method}} with an accessible Nex UI dialog, alert, or toast.",
      browserValidation:
        "Do not invoke {{method}}; render validation feedback through application-owned components.",
      missingNoValidate:
        "Add noValidate to application forms so the browser does not display native validation messages.",
    },
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const elementName = node.name;
        if (
          elementName.type === "JSXIdentifier" &&
          elementName.name === "form" &&
          !hasNoValidate(node)
        ) {
          context.report({ node, messageId: "missingNoValidate" });
        }
      },
      MemberExpression(node) {
        if (node.computed || node.property.type !== "Identifier") {
          return;
        }

        const method = node.property.name;
        if (browserValidationMethods.has(method)) {
          context.report({
            node,
            messageId: "browserValidation",
            data: { method },
          });
          return;
        }

        if (
          nativeDialogMethods.has(method) &&
          (isIdentifier(node.object, "window") ||
            isIdentifier(node.object, "globalThis"))
        ) {
          context.report({
            node,
            messageId: "browserDialog",
            data: { method },
          });
        }
      },
    };
  },
};
