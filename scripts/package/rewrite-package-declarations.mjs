import { readdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative, resolve, sep } from "node:path";
import ts from "typescript";
import { fileURLToPath } from "node:url";

const packageRoot = fileURLToPath(new URL("../../", import.meta.url));
const declarationsRoot = join(packageRoot, "dist", "types");

await rewriteDeclarations(declarationsRoot);

/**
 * Rewrites package declaration files to use public relative specifiers.
 *
 * @param directory - Declaration directory traversed recursively.
 * @returns Resolves after every declaration in the directory is rewritten.
 */
async function rewriteDeclarations(directory) {
  const entries = await readdir(directory, { withFileTypes: true });

  for (const entry of entries) {
    const fileName = join(directory, entry.name);

    if (entry.isDirectory()) {
      await rewriteDeclarations(fileName);
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith(".d.ts")) {
      continue;
    }

    const source = await readFile(fileName, "utf8");
    const sourceFile = ts.createSourceFile(
      fileName,
      source,
      ts.ScriptTarget.Latest,
      true,
    );
    const transformed = ts.transform(sourceFile, [
      /**
       * Creates a visitor for rewriting imports and exports.
       *
       * @param context - TypeScript context for the source transformation.
       * @returns A node visitor for this declaration source.
       */
      (context) =>
        /**
         * Rewrites a declaration node and its public module specifiers.
         *
         * @param node - Current TypeScript declaration node.
         * @returns Updated node, or undefined for a removed side-effect import.
         */
        (node) =>
          transformDeclaration(context, node, fileName, declarationsRoot),
    ]);

    try {
      const output = ts
        .createPrinter({
          newLine: ts.NewLineKind.LineFeed,
        })
        .printFile(transformed.transformed[0]);

      await writeFile(fileName, output);
    } finally {
      transformed.dispose();
    }
  }
}

/**
 * Visits a declaration file and replaces private aliases with public paths.
 *
 * @param context - TypeScript transformation context.
 * @param sourceFile - Parsed declaration source to visit.
 * @param fileName - Current declaration file path.
 * @param typesRoot - Root containing emitted declaration files.
 * @returns The transformed source file.
 */
function transformDeclaration(context, sourceFile, fileName, typesRoot) {
  const typescriptFactory = context.factory;

  /**
   * Rewrites private aliases in imports and exports while visiting children.
   *
   * @param node - Declaration node currently being visited.
   * @returns Rewritten node, or undefined for a removed side-effect import.
   */
  function visit(node) {
    if (
      ts.isImportDeclaration(node) &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const nextSpecifier = resolvePublicSpecifier(
        node.moduleSpecifier.text,
        fileName,
        typesRoot,
      );

      if (nextSpecifier === null && node.importClause === undefined) {
        return undefined;
      }

      if (nextSpecifier !== null) {
        return typescriptFactory.updateImportDeclaration(
          node,
          node.modifiers,
          node.importClause,
          typescriptFactory.createStringLiteral(nextSpecifier),
          node.attributes,
        );
      }
    }

    if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier !== undefined &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const nextSpecifier = resolvePublicSpecifier(
        node.moduleSpecifier.text,
        fileName,
        typesRoot,
      );

      if (nextSpecifier !== null) {
        return typescriptFactory.updateExportDeclaration(
          node,
          node.modifiers,
          node.isTypeOnly,
          node.exportClause,
          typescriptFactory.createStringLiteral(nextSpecifier),
          node.attributes,
        );
      }
    }

    return ts.visitEachChild(node, visit, context);
  }

  return ts.visitNode(sourceFile, visit);
}

/**
 * Resolves a declaration module specifier to its public package path.
 *
 * @param specifier - Original import or export module specifier.
 * @param fileName - Declaration file containing the specifier.
 * @param typesRoot - Root containing emitted declaration files.
 * @returns Rewritten relative path, unchanged external path, or null if omitted.
 */
function resolvePublicSpecifier(specifier, fileName, typesRoot) {
  if (!specifier.startsWith("@/")) {
    return specifier;
  }

  if (specifier === "@/styles.css") {
    return null;
  }

  const targetPath = resolve(
    typesRoot,
    specifier.slice(2).split("/").join(sep),
  );
  const relativeSpecifier = relative(dirname(fileName), targetPath).split(sep);
  const normalizedPath = relativeSpecifier.join("/");

  return normalizedPath.startsWith(".")
    ? normalizedPath
    : `./${normalizedPath}`;
}
