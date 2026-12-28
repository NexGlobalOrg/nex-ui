/**
 * Native and Nex UI controls that must not rely on browser title popovers.
 *
 * @remarks
 * These controls expose labels and accessible descriptions directly; a
 * `title` attribute adds browser-managed UI that cannot be localized or styled.
 */
const interactiveElements = new Set([
  "a",
  "button",
  "Button",
  "Checkbox",
  "CheckboxGroup",
  "IconButton",
  "input",
  "Link",
  "RadioGroup",
  "select",
  "Select",
  "Switch",
  "TextInput",
  "textarea",
]);

/**
 * Rejects title-based browser tooltips on interactive application controls.
 *
 * @remarks
 * Dialog headings and descriptive content retain their semantic `title` props;
 * only controls with a native or Nex UI interactive role are restricted.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Require accessible descriptions instead of browser title tooltips on controls.",
    },
    messages: {
      forbidden:
        "Do not use the native title tooltip on interactive controls; provide an accessible label or description.",
    },
    schema: [],
  },
  create(context) {
    return {
      JSXOpeningElement(node) {
        const elementName =
          node.name.type === "JSXIdentifier" ? node.name.name : null;

        if (
          elementName !== null &&
          interactiveElements.has(elementName) &&
          node.attributes.some(
            (attribute) =>
              attribute.type === "JSXAttribute" &&
              attribute.name.type === "JSXIdentifier" &&
              attribute.name.name === "title",
          )
        ) {
          context.report({
            node,
            messageId: "forbidden",
          });
        }
      },
    };
  },
};
