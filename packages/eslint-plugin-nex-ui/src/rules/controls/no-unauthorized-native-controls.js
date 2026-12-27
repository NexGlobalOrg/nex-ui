const nativeControlNames = new Set([
  "button",
  "input",
  "select",
  "option",
  "optgroup",
  "textarea",
  "datalist",
  "details",
  "summary",
  "dialog",
  "progress",
  "meter",
  "output",
]);

/**
 * Reads a string literal when the syntax node contains a static string.
 *
 * @param node - Candidate literal node.
 * @returns The string value, or `null` for non-string syntax.
 */
function getStringLiteral(node) {
  return node?.type === "Literal" && typeof node.value === "string"
    ? node.value
    : null;
}

/**
 * Reads a static JSX attribute value such as `type="hidden"`.
 *
 * @param openingElement - JSX opening element whose attributes are searched.
 * @param attributeName - Attribute name to inspect.
 * @returns Its static primitive value, or `null` when it is dynamic or absent.
 */
function getJSXAttributeValue(openingElement, attributeName) {
  const attribute = openingElement.attributes.find(
    (item) =>
      item.type === "JSXAttribute" &&
      item.name.type === "JSXIdentifier" &&
      item.name.name === attributeName,
  );

  if (attribute?.value?.type === "Literal") {
    return attribute.value.value;
  }

  if (
    attribute?.value?.type === "JSXExpressionContainer" &&
    attribute.value.expression.type === "Literal"
  ) {
    return attribute.value.expression.value;
  }

  return null;
}

/**
 * Finds the nearest named function containing the candidate control.
 *
 * @param ancestors - AST ancestors ordered from outermost to innermost.
 * @returns The declaration, named expression, or variable-bound function name.
 */
function getEnclosingFunctionName(ancestors) {
  for (const ancestor of [...ancestors].reverse()) {
    if (
      (ancestor.type === "FunctionDeclaration" ||
        ancestor.type === "FunctionExpression") &&
      ancestor.id !== null
    ) {
      return ancestor.id.name;
    }

    if (
      (ancestor.type === "FunctionExpression" ||
        ancestor.type === "ArrowFunctionExpression") &&
      ancestor.parent?.type === "VariableDeclarator" &&
      ancestor.parent.id.type === "Identifier"
    ) {
      return ancestor.parent.id.name;
    }
  }

  return null;
}

/**
 * Checks whether a canonical primitive function owns this native element.
 *
 * @param filename - Absolute path of the source file under lint.
 * @param elementName - Intrinsic native element name.
 * @param functionName - Enclosing function that renders the element.
 * @param node - JSX element whose implementation-specific attributes are checked.
 * @returns Whether this element is authorized by the ownership model.
 */
function hasCanonicalOwnership(filename, elementName, functionName, node) {
  const normalizedFilename = filename.replaceAll("\\", "/");

  if (
    elementName === "button" &&
    normalizedFilename.endsWith(
      "/src/components/actions/button.component.tsx",
    ) &&
    functionName === "renderButton"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/text-input.component.tsx",
    ) &&
    functionName === "renderTextInput"
  ) {
    return true;
  }

  if (
    elementName === "textarea" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/text-area.component.tsx",
    ) &&
    functionName === "renderTextArea"
  ) {
    return true;
  }

  if (
    elementName === "button" &&
    normalizedFilename.endsWith(
      "/src/components/overlays/dropdown-menu.component.tsx",
    ) &&
    functionName === "DropdownMenuContent"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/file-input.component.tsx",
    ) &&
    functionName === "renderFileInput" &&
    getJSXAttributeValue(node.openingElement, "type") === "file"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/file-dropzone.component.tsx",
    ) &&
    functionName === "renderFileDropzone" &&
    getJSXAttributeValue(node.openingElement, "type") === "file"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/checkbox.component.tsx",
    ) &&
    functionName === "renderCheckbox" &&
    getJSXAttributeValue(node.openingElement, "type") === "checkbox"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/switch.component.tsx",
    ) &&
    functionName === "Switch" &&
    getJSXAttributeValue(node.openingElement, "type") === "checkbox" &&
    getJSXAttributeValue(node.openingElement, "role") === "switch"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/radio-group.component.tsx",
    ) &&
    functionName === "RadioGroup" &&
    getJSXAttributeValue(node.openingElement, "type") === "radio"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/async-select.component.tsx",
    ) &&
    functionName === "AsyncSelect" &&
    getJSXAttributeValue(node.openingElement, "type") === "hidden"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/select.component.tsx",
    ) &&
    functionName === "Select" &&
    getJSXAttributeValue(node.openingElement, "type") === "hidden"
  ) {
    return true;
  }

  if (
    elementName === "input" &&
    normalizedFilename.endsWith(
      "/src/components/inputs/multi-select.component.tsx",
    ) &&
    functionName === "MultiSelect" &&
    getJSXAttributeValue(node.openingElement, "type") === "hidden"
  ) {
    return true;
  }

  return (
    elementName === "progress" &&
    normalizedFilename.endsWith(
      "/src/components/feedback/progress-bar.component.tsx",
    ) &&
    functionName === "ProgressBar"
  );
}

/**
 * Restricts native interactive markup to the Nex UI component that owns it.
 */
export default {
  meta: {
    type: "problem",
    docs: {
      description:
        "Allow native interactive markup only inside its canonical Nex UI implementation.",
    },
    schema: [],
    messages: {
      unauthorized:
        "Replace native <{{element}}> with its canonical Nex UI component; semantic native markup is allowed only in its owning implementation.",
    },
  },
  create(context) {
    const sourceCode = context.sourceCode;
    const reactNamespaces = new Set();
    const createElementNames = new Set();
    const nativeStringAliases = new Map();

    /**
     * Reports native controls unless their canonical implementation owns them.
     *
     * @param node - JSX element or element factory call.
     * @param elementName - Intrinsic control name found in the AST.
     * @param ancestors - Containing AST nodes used to resolve the owner.
     * @returns No value; unauthorized elements receive an ESLint diagnostic.
     */
    function reportNativeElement(node, elementName, ancestors) {
      if (!nativeControlNames.has(elementName)) {
        return;
      }

      const ownerFunction = getEnclosingFunctionName(ancestors);
      const isOwned =
        node.type === "JSXElement" &&
        hasCanonicalOwnership(
          context.filename,
          elementName,
          ownerFunction,
          node,
        );

      if (!isOwned) {
        context.report({
          node,
          messageId: "unauthorized",
          data: { element: elementName },
        });
      }
    }

    /**
     * Resolves the intrinsic tag passed to a React element factory.
     *
     * @param node - Call expression to inspect.
     * @returns A literal or locally aliased native tag, or `null`.
     */
    function getCreateElementTag(node) {
      if (node.type !== "CallExpression" || node.arguments.length === 0) {
        return null;
      }

      const callee = node.callee;
      const isImportedCreateElement =
        callee.type === "Identifier" && createElementNames.has(callee.name);
      const isReactCreateElement =
        callee.type === "MemberExpression" &&
        !callee.computed &&
        callee.object.type === "Identifier" &&
        reactNamespaces.has(callee.object.name) &&
        callee.property.type === "Identifier" &&
        callee.property.name === "createElement";

      if (!isImportedCreateElement && !isReactCreateElement) {
        return null;
      }

      const firstArgument = node.arguments[0];
      const literalName = getStringLiteral(firstArgument);
      if (literalName !== null) {
        return literalName;
      }

      if (firstArgument.type === "Identifier") {
        return nativeStringAliases.get(firstArgument.name) ?? null;
      }

      return null;
    }

    return {
      ImportDeclaration(node) {
        if (node.source.value !== "react") {
          return;
        }

        for (const specifier of node.specifiers) {
          if (specifier.type === "ImportDefaultSpecifier") {
            reactNamespaces.add(specifier.local.name);
          } else if (specifier.type === "ImportNamespaceSpecifier") {
            reactNamespaces.add(specifier.local.name);
          } else if (
            specifier.type === "ImportSpecifier" &&
            specifier.imported.name === "createElement"
          ) {
            createElementNames.add(specifier.local.name);
          }
        }
      },
      VariableDeclarator(node) {
        if (node.id.type !== "Identifier" || node.init === null) {
          return;
        }

        const literalName = getStringLiteral(node.init);
        if (literalName !== null && nativeControlNames.has(literalName)) {
          nativeStringAliases.set(node.id.name, literalName);
          return;
        }

        if (
          node.init.type === "MemberExpression" &&
          !node.init.computed &&
          node.init.object.type === "Identifier" &&
          reactNamespaces.has(node.init.object.name) &&
          node.init.property.type === "Identifier" &&
          node.init.property.name === "createElement"
        ) {
          createElementNames.add(node.id.name);
        }
      },
      JSXElement(node) {
        const element = node.openingElement.name;
        if (element.type !== "JSXIdentifier") {
          return;
        }

        const elementName =
          nativeStringAliases.get(element.name) ?? element.name;
        if (nativeControlNames.has(elementName)) {
          reportNativeElement(node, elementName, sourceCode.getAncestors(node));
        }
      },
      CallExpression(node) {
        const elementName = getCreateElementTag(node);
        if (elementName !== null) {
          reportNativeElement(node, elementName, sourceCode.getAncestors(node));
        }
      },
    };
  },
};
