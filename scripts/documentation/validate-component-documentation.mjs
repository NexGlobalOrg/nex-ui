import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, extname, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import prettier from "prettier";
import ts from "typescript";

const generatedPath = "showcase/src/generated/component-reference.ts";
const documentationDirectory = "showcase/src/documentation";
const requiredDocProperties = [
  "componentName",
  "slug",
  "category",
  "summary",
  "purpose",
  "usage",
  "avoid",
  "importExample",
  "examples",
  "variants",
  "sizes",
  "states",
  "keyboard",
  "accessibility",
  "responsive",
  "theme",
  "motion",
  "composition",
  "mistakes",
  "recommended",
  "discouraged",
  "propsTypes",
];

/**
 * Reads one source file and parses it with the TypeScript compiler.
 *
 * @param filePath - Absolute source path to parse.
 * @returns The parsed source file.
 */
function parseSourceFile(filePath) {
  const sourceText = ts.sys.readFile(filePath) ?? "";
  const scriptKind = filePath.endsWith(".tsx")
    ? ts.ScriptKind.TSX
    : ts.ScriptKind.TS;
  return ts.createSourceFile(
    filePath,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    scriptKind,
  );
}

/**
 * Resolves a package alias module specifier to an existing source file.
 *
 * @param rootDirectory - Repository root used to resolve aliases.
 * @param moduleSpecifier - Exported module specifier such as `@/components/x.js`.
 * @returns The resolved source file path, or undefined when no file exists.
 */
function resolveAliasModule(rootDirectory, moduleSpecifier) {
  if (!moduleSpecifier.startsWith("@/")) return undefined;
  const basePath = join(rootDirectory, "src", moduleSpecifier.slice(2));
  const withoutExtension = basePath.replace(/\.(?:js|jsx)$/u, "");
  const candidates = [
    basePath,
    `${withoutExtension}.ts`,
    `${withoutExtension}.tsx`,
    join(withoutExtension, "index.ts"),
    join(withoutExtension, "index.tsx"),
  ];
  return candidates.find((candidate) => ts.sys.fileExists(candidate));
}

/**
 * Collects exported value and type declarations from the package entry point.
 *
 * @param rootDirectory - Repository root containing `src/index.ts`.
 * @returns Value and type export maps keyed by exported name.
 */
function collectPackageExports(rootDirectory) {
  const indexSource = parseSourceFile(join(rootDirectory, "src/index.ts"));
  const values = new Map();
  const types = new Map();
  for (const statement of indexSource.statements) {
    if (!ts.isExportDeclaration(statement)) continue;
    const moduleSpecifier = statement.moduleSpecifier;
    if (moduleSpecifier === undefined || !ts.isStringLiteral(moduleSpecifier))
      continue;
    const exportClause = statement.exportClause;
    if (exportClause === undefined || !ts.isNamedExports(exportClause))
      continue;
    for (const element of exportClause.elements) {
      const localName = element.propertyName?.text ?? element.name.text;
      const entry = { moduleSpecifier: moduleSpecifier.text, localName };
      if (statement.isTypeOnly || element.isTypeOnly) {
        types.set(localName, entry);
      } else {
        values.set(localName, entry);
      }
    }
  }
  return { types, values };
}

/**
 * Identifies public UI components among package value exports.
 *
 * @param values - Value export map collected from the package entry point.
 * @returns Component names mapped to their source module specifier.
 */
function collectPublicComponentExports(values) {
  const components = new Map();
  for (const [name, entry] of values) {
    const isComponentName = /^[A-Z]/u.test(name);
    const isComponentModule =
      entry.moduleSpecifier.startsWith("@/components/") ||
      entry.moduleSpecifier.startsWith("@/providers/");
    if (isComponentName && isComponentModule) {
      components.set(name, entry.moduleSpecifier);
    }
  }
  return components;
}

/**
 * Reads the leading JSDoc summary text from one declaration or member.
 *
 * @param node - TypeScript node carrying optional JSDoc comments.
 * @returns Normalized JSDoc description or an empty string.
 */
function readJsDocDescription(node) {
  const docs = node.jsDoc ?? [];
  const comments = [];
  for (const doc of docs) {
    if (typeof doc.comment === "string") {
      comments.push(doc.comment);
    } else if (Array.isArray(doc.comment)) {
      comments.push(
        doc.comment
          .map((part) => (typeof part === "string" ? part : part.getText()))
          .join(""),
      );
    }
  }
  return comments.join(" ").replace(/\s+/gu, " ").trim();
}

/**
 * Extracts documented default value text from one property description.
 *
 * @param description - JSDoc description for the property.
 * @returns Documented default value text, or null when none is stated.
 */
export function readDefaultValue(description) {
  const backticked = description.match(
    /default(?:s)?\s+(?:to|is)\s+`([^`]+)`/iu,
  );
  if (backticked?.[1] !== undefined) {
    return backticked[1].trim();
  }
  const plain = description.match(/default(?:s)?\s+to\s+([^.;,]+)/iu);
  return plain?.[1] === undefined ? null : plain[1].trim();
}

/**
 * Determines whether a declared property is a callback or function contract.
 *
 * @param name - Declared property name.
 * @param typeText - Declared TypeScript type text.
 * @returns Whether the property represents a callback/function-valued contract.
 */
export function isCallbackProperty(name, typeText) {
  return typeText.includes("=>") || /^on[A-Z]/u.test(name);
}

/**
 * Extracts the declared property members of one props interface or type alias.
 *
 * @param declaration - Interface or type alias declaration to inspect.
 * @param sourceFile - Source file containing the declaration.
 * @returns Property references and the inherited base type text, if any.
 */
function extractPropsMembers(declaration, sourceFile) {
  const properties = [];
  let nativeAttributes = null;
  /**
   * Collects documented property signatures from one member list.
   *
   * @param members - Interface or type-literal members to inspect.
   * @returns No value; appends discovered property references.
   */
  const collectMembers = (members) => {
    for (const member of members) {
      if (!ts.isPropertySignature(member) && !ts.isMethodSignature(member)) {
        continue;
      }
      const name =
        ts.isIdentifier(member.name) || ts.isStringLiteral(member.name)
          ? member.name.text
          : member.name.getText(sourceFile);
      const typeText = member.type?.getText(sourceFile) ?? "unknown";
      const description = readJsDocDescription(member);
      const resolvedDescription =
        description.length > 0
          ? description
          : `${name} property declared by ${declaration.name.text}.`;
      properties.push({
        callback: isCallbackProperty(name, typeText),
        defaultValue: readDefaultValue(resolvedDescription),
        description: resolvedDescription,
        name,
        optional: member.questionToken !== undefined,
        readonly:
          member.modifiers?.some(
            (modifier) => modifier.kind === ts.SyntaxKind.ReadonlyKeyword,
          ) ?? false,
        type: typeText,
      });
    }
  };

  if (ts.isInterfaceDeclaration(declaration)) {
    collectMembers(declaration.members);
    const heritage = declaration.heritageClauses?.flatMap((clause) =>
      clause.types.map((typeNode) => typeNode.getText(sourceFile)),
    );
    nativeAttributes =
      heritage && heritage.length > 0 ? heritage.join(", ") : null;
  } else if (ts.isTypeAliasDeclaration(declaration)) {
    const typeNode = declaration.type;
    if (ts.isTypeLiteralNode(typeNode)) {
      collectMembers(typeNode.members);
    } else if (ts.isIntersectionTypeNode(typeNode)) {
      for (const part of typeNode.types) {
        if (ts.isTypeLiteralNode(part)) {
          collectMembers(part.members);
        } else {
          nativeAttributes = nativeAttributes
            ? `${nativeAttributes}, ${part.getText(sourceFile)}`
            : part.getText(sourceFile);
        }
      }
    } else {
      nativeAttributes = typeNode.getText(sourceFile);
    }
  }

  return { nativeAttributes, properties };
}

/**
 * Builds property reference metadata for one public component.
 *
 * @param rootDirectory - Repository root used to resolve source modules.
 * @param componentName - Exported public component name.
 * @param moduleSpecifier - Module exporting the component implementation.
 * @param types - Exported type map collected from the package entry point.
 * @returns Generated reference entry and any validation findings.
 */
function buildComponentReferenceEntry(
  rootDirectory,
  componentName,
  moduleSpecifier,
  types,
) {
  const propsTypeName = `${componentName}Props`;
  const propsExport = types.get(propsTypeName);
  const findings = [];
  const componentEntry = {
    componentName,
    moduleSpecifier,
    nativeAttributes: null,
    properties: [],
    propsType: propsTypeName,
  };
  if (propsExport === undefined) {
    findings.push(
      `${componentName}: missing exported ${propsTypeName} type contract.`,
    );
    return { entry: componentEntry, findings };
  }
  const propsFile = resolveAliasModule(
    rootDirectory,
    propsExport.moduleSpecifier,
  );
  if (propsFile === undefined) {
    findings.push(
      `${componentName}: cannot resolve ${propsTypeName} module ${propsExport.moduleSpecifier}.`,
    );
    return { entry: componentEntry, findings };
  }
  const propsSource = parseSourceFile(propsFile);
  const declaration = propsSource.statements.find(
    (statement) =>
      (ts.isInterfaceDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement)) &&
      statement.name.text === propsTypeName,
  );
  if (declaration === undefined) {
    findings.push(
      `${componentName}: ${propsTypeName} declaration not found in ${relative(rootDirectory, propsFile)}.`,
    );
    return { entry: componentEntry, findings };
  }
  const { nativeAttributes, properties } = extractPropsMembers(
    declaration,
    propsSource,
  );
  return {
    entry: {
      ...componentEntry,
      nativeAttributes,
      properties,
    },
    findings,
  };
}

/**
 * Formats generated TypeScript source using the repository Prettier contract.
 *
 * @param source - Unformatted generated TypeScript source.
 * @param filePath - Destination file path used for configuration resolution.
 * @returns Formatted TypeScript source.
 */
async function formatGeneratedSource(source, filePath) {
  const config = (await prettier.resolveConfig(filePath)) ?? {};
  return prettier.format(source, { ...config, filePath, parser: "typescript" });
}

/**
 * Serializes one generated property reference block.
 *
 * @param property - Property reference metadata to serialize.
 * @returns JavaScript object literal source for the property.
 */
function serializeProperty(property) {
  const description = property.description.replace(/\*\//gu, "* /");
  return `/** ${description} */
      {
        name: ${JSON.stringify(property.name)},
        type: ${JSON.stringify(property.type)},
        optional: ${property.optional},
        readonly: ${property.readonly},
        callback: ${property.callback},
        defaultValue: ${JSON.stringify(property.defaultValue)},
        description: ${JSON.stringify(property.description)},
      },`;
}

/**
 * Generates the component property reference module from public contracts.
 *
 * @param rootDirectory - Repository root used to locate package sources.
 * @returns Generated file path, content, and findings.
 */
async function generateComponentReference(rootDirectory) {
  const { types, values } = collectPackageExports(rootDirectory);
  const components = collectPublicComponentExports(values);
  const findings = [];
  const entries = [];
  for (const [componentName, moduleSpecifier] of [...components].sort(
    ([left], [right]) => left.localeCompare(right),
  )) {
    const { entry, findings: entryFindings } = buildComponentReferenceEntry(
      rootDirectory,
      componentName,
      moduleSpecifier,
      types,
    );
    findings.push(...entryFindings);
    entries.push(entry);
  }

  const blocks = entries.map((entry) => {
    const properties = entry.properties.map(serializeProperty).join("\n");
    return `  ${JSON.stringify(entry.componentName)}: {
    componentName: ${JSON.stringify(entry.componentName)},
    propsType: ${JSON.stringify(entry.propsType)},
    foreignAttributes: ${JSON.stringify(entry.nativeAttributes)},
    properties: [
${properties}
    ],
  },`;
  });

  const rawSource = `/**
 * Generated component property reference derived from public TypeScript contracts.
 *
 * @remarks
 * This module is generated by \`scripts/documentation/validate-component-documentation.mjs\` from
 * the exported component props interfaces in the package entry point. Run
 * \`pnpm docs:components:write\` after changing a public contract instead of
 * editing this file manually.
 */

/**
 * One declared public property read from a component props contract.
 */
export interface ComponentPropertyReference {
  /** Declared property name. */
  readonly name: string;
  /** TypeScript type text declared for the property. */
  readonly type: string;
  /** Whether the property may be omitted by callers. */
  readonly optional: boolean;
  /** Whether the property is declared readonly. */
  readonly readonly: boolean;
  /** Whether the property is a callback or function-valued contract. */
  readonly callback: boolean;
  /** Documented default value text, or null when none is stated. */
  readonly defaultValue: string | null;
  /** Documentation summary declared beside the property. */
  readonly description: string;
}

/**
 * Generated property reference for one exported public component.
 */
export interface ComponentReference {
  /** Exported component name. */
  readonly componentName: string;
  /** Exported TypeScript props interface name. */
  readonly propsType: string;
  /** Inherited native element attributes or base type text, when declared. */
  readonly foreignAttributes: string | null;
  /** Declared public properties in source order. */
  readonly properties: readonly ComponentPropertyReference[];
}

/**
 * Generated property reference entries keyed by exported component name.
 */
export const componentReference: Readonly<
  Record<string, ComponentReference>
> = {
${blocks.join("\n")}
};
`;
  const targetPath = join(rootDirectory, generatedPath);
  const formatted = await formatGeneratedSource(rawSource, targetPath);
  return {
    componentNames: [...components.keys()],
    content: formatted,
    findings,
    filePath: targetPath,
  };
}

/**
 * Recursively lists showcase documentation source files.
 *
 * @param directory - Directory containing documentation data modules.
 * @returns Sorted documentation file paths.
 */
async function listDocumentationFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true }).catch(
    () => [],
  );
  const nested = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => listDocumentationFiles(join(directory, entry.name))),
  );
  const current = entries
    .filter(
      (entry) =>
        entry.isFile() && [".ts", ".tsx"].includes(extname(entry.name)),
    )
    .map((entry) => join(directory, entry.name));
  return [...current, ...nested.flat()].sort();
}

/**
 * Reads a non-empty string initializer from a property assignment.
 *
 * @param initializer - Property initializer expression to inspect.
 * @returns Trimmed string value, or null when not a non-empty string literal.
 */
function readNonEmptyString(initializer) {
  if (
    initializer === undefined ||
    (!ts.isStringLiteral(initializer) &&
      !ts.isNoSubstitutionTemplateLiteral(initializer))
  ) {
    return null;
  }
  const value = initializer.text.trim();
  return value.length > 0 ? value : null;
}

/**
 * Finds one top-level property assignment by name in an object literal.
 *
 * @param objectLiteral - Documentation entry object literal.
 * @param name - Property name to locate.
 * @returns Matching property assignment, or undefined when absent.
 */
function findObjectProperty(objectLiteral, name) {
  return objectLiteral.properties.find(
    (property) =>
      ts.isPropertyAssignment(property) &&
      ((ts.isIdentifier(property.name) && property.name.text === name) ||
        (ts.isStringLiteral(property.name) && property.name.text === name)),
  );
}

/**
 * Validates required content values and nested structures of one documentation
 * entry object literal.
 *
 * @param entry - Documentation entry metadata and object literal node.
 * @returns Human-readable completeness findings for the entry.
 */
function validateDocumentationEntryContent(entry) {
  const findings = [];
  const { componentName, filePath, objectLiteral } = entry;
  const nonEmptyStrings = [
    "summary",
    "purpose",
    "importExample",
    "responsive",
    "theme",
    "motion",
    "composition",
  ];
  for (const field of nonEmptyStrings) {
    const property = findObjectProperty(objectLiteral, field);
    if (property === undefined) continue;
    if (readNonEmptyString(property.initializer) === null) {
      findings.push(
        `${filePath}: ${componentName} documentation field "${field}" must contain a non-empty string.`,
      );
    }
  }

  const nonEmptyArrays = [
    "usage",
    "avoid",
    "examples",
    "states",
    "keyboard",
    "accessibility",
    "mistakes",
    "recommended",
    "discouraged",
    "propsTypes",
  ];
  for (const field of nonEmptyArrays) {
    const property = findObjectProperty(objectLiteral, field);
    if (property === undefined) continue;
    if (
      !ts.isArrayLiteralExpression(property.initializer) ||
      property.initializer.elements.length === 0
    ) {
      findings.push(
        `${filePath}: ${componentName} documentation field "${field}" must contain at least one entry.`,
      );
    }
  }

  for (const field of ["variants", "sizes"]) {
    const property = findObjectProperty(objectLiteral, field);
    if (
      property !== undefined &&
      !ts.isArrayLiteralExpression(property.initializer)
    ) {
      findings.push(
        `${filePath}: ${componentName} documentation field "${field}" must be an array.`,
      );
    }
  }

  const examplesProperty = findObjectProperty(objectLiteral, "examples");
  if (
    examplesProperty !== undefined &&
    ts.isArrayLiteralExpression(examplesProperty.initializer)
  ) {
    examplesProperty.initializer.elements.forEach((element, index) => {
      if (!ts.isObjectLiteralExpression(element)) return;
      for (const field of ["id", "title", "description", "code"]) {
        const property = findObjectProperty(element, field);
        if (
          property === undefined ||
          readNonEmptyString(property.initializer) === null
        ) {
          findings.push(
            `${filePath}: ${componentName} example ${index + 1} field "${field}" must contain a non-empty string.`,
          );
        }
      }
      if (findObjectProperty(element, "render") === undefined) {
        findings.push(
          `${filePath}: ${componentName} example ${index + 1} is missing a render function.`,
        );
      }
    });
  }

  const playgroundProperty = findObjectProperty(objectLiteral, "playground");
  if (
    playgroundProperty !== undefined &&
    ts.isPropertyAssignment(playgroundProperty)
  ) {
    const initializer = playgroundProperty.initializer;
    if (!ts.isObjectLiteralExpression(initializer)) {
      findings.push(
        `${filePath}: ${componentName} playground must be an object literal.`,
      );
    } else {
      const descriptionProperty = findObjectProperty(
        initializer,
        "description",
      );
      if (
        descriptionProperty === undefined ||
        readNonEmptyString(descriptionProperty.initializer) === null
      ) {
        findings.push(
          `${filePath}: ${componentName} playground description must contain a non-empty string.`,
        );
      }
      const controlsProperty = findObjectProperty(initializer, "controls");
      if (
        controlsProperty === undefined ||
        !ts.isArrayLiteralExpression(controlsProperty.initializer)
      ) {
        findings.push(
          `${filePath}: ${componentName} playground controls must be an array.`,
        );
      }
      for (const field of ["code", "render"]) {
        if (findObjectProperty(initializer, field) === undefined) {
          findings.push(
            `${filePath}: ${componentName} playground is missing ${field}.`,
          );
        }
      }
    }
  }

  return findings;
}

/**
 * Collects documentation metadata entries and validates their completeness.
 *
 * @param rootDirectory - Repository root containing the documentation directory.
 * @returns Documented component entries and completeness findings.
 */
async function collectDocumentationEntries(rootDirectory) {
  const directory = join(rootDirectory, documentationDirectory);
  const files = await listDocumentationFiles(directory);
  const entries = [];
  const findings = [];
  for (const filePath of files) {
    const source = parseSourceFile(filePath);
    /**
     * Walks one syntax node and records documentation object literals.
     *
     * @param node - TypeScript node currently visited.
     * @returns No value; appends discovered entries.
     */
    const visit = (node) => {
      if (ts.isObjectLiteralExpression(node)) {
        const componentProperty = findObjectProperty(node, "componentName");
        if (
          componentProperty !== undefined &&
          ts.isStringLiteral(componentProperty.initializer)
        ) {
          const propertyNames = node.properties
            .map((property) =>
              property.name !== undefined &&
              (ts.isIdentifier(property.name) ||
                ts.isStringLiteral(property.name))
                ? property.name.text
                : "",
            )
            .filter((name) => name.length > 0);
          const slugProperty = node.properties.find(
            (property) =>
              ts.isPropertyAssignment(property) &&
              ts.isIdentifier(property.name) &&
              property.name.text === "slug" &&
              ts.isStringLiteral(property.initializer),
          );
          entries.push({
            componentName: componentProperty.initializer.text,
            filePath: relative(rootDirectory, filePath).split(sep).join("/"),
            objectLiteral: node,
            propertyNames,
            slug:
              slugProperty !== undefined &&
              ts.isStringLiteral(slugProperty.initializer)
                ? slugProperty.initializer.text
                : "",
          });
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
  }
  const slugCounts = new Map();
  for (const entry of entries) {
    if (entry.slug.length === 0) {
      findings.push(
        `${entry.filePath}: ${entry.componentName} requires a slug.`,
      );
    } else {
      slugCounts.set(entry.slug, (slugCounts.get(entry.slug) ?? 0) + 1);
    }
    findings.push(...validateDocumentationEntryContent(entry));
  }
  for (const [slug, count] of slugCounts) {
    if (count > 1) {
      findings.push(
        `Duplicate documentation slug "${slug}" (${count} entries).`,
      );
    }
  }
  return { entries, findings };
}

/**
 * Validates component documentation coverage against public package exports.
 *
 * @param rootDirectory - Repository root inspected for documentation coverage.
 * @returns Human-readable findings; an empty list means coverage is complete.
 */
export async function inspectComponentDocumentation(rootDirectory) {
  const findings = [];
  const generated = await generateComponentReference(rootDirectory);
  findings.push(...generated.findings);
  const generatedRelative = generatedPath;
  const existingPath = join(rootDirectory, generatedRelative);
  const existingContent = await readFile(existingPath, "utf8").catch(
    () => null,
  );
  if (existingContent !== generated.content) {
    findings.push(
      `${generatedRelative}: generated component reference is out of date; run pnpm docs:components:write.`,
    );
  }
  const { entries, findings: entryFindings } =
    await collectDocumentationEntries(rootDirectory);
  findings.push(...entryFindings);
  const documentedNames = new Map();
  for (const entry of entries) {
    documentedNames.set(entry.componentName, entry);
    const missingProperties = requiredDocProperties.filter(
      (name) => !entry.propertyNames.includes(name),
    );
    if (missingProperties.length > 0) {
      findings.push(
        `${entry.filePath}: ${entry.componentName} documentation is missing required fields: ${missingProperties.join(", ")}.`,
      );
    }
  }
  for (const componentName of generated.componentNames) {
    if (!documentedNames.has(componentName)) {
      findings.push(
        `Public component ${componentName} has no showcase documentation entry. Add one under ${documentationDirectory}.`,
      );
    }
  }
  for (const componentName of documentedNames.keys()) {
    if (!generated.componentNames.includes(componentName)) {
      findings.push(
        `Showcase documentation entry ${componentName} does not match an exported public component.`,
      );
    }
  }
  return findings;
}

/**
 * Runs the documentation generation or validation command.
 *
 * @returns Zero when checks pass or generation completes, otherwise one.
 */
async function runCommand() {
  const argumentsList = process.argv.slice(2);
  const rootDirectory = process.cwd();
  if (argumentsList.includes("--write")) {
    const generated = await generateComponentReference(rootDirectory);
    await mkdir(dirname(generated.filePath), { recursive: true });
    await writeFile(generated.filePath, generated.content, "utf8");
    const findingLines =
      generated.findings.length > 0 ? `\n${generated.findings.join("\n")}` : "";
    console.log(
      `Generated ${generatedPath} for ${generated.componentNames.length} public components.${findingLines}`,
    );
    return generated.findings.length > 0 ? 1 : 0;
  }
  const findings = await inspectComponentDocumentation(rootDirectory);
  if (findings.length > 0) {
    console.error(findings.join("\n"));
    return 1;
  }
  console.log("Component documentation coverage checks passed.");
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const exitCode = await runCommand();
  process.exitCode = exitCode;
}
