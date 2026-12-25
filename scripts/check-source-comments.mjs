import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { parse } from "parse5";
import postcss from "postcss";

const sourceExtensions = new Set([".css", ".html", ".sh"]);
const ignoredDirectories = new Set([
  ".git",
  "coverage",
  "dist",
  "node_modules",
  "storybook-static",
  "test-results",
]);

/**
 * Finds prohibited comments in non-ESLint languages.
 *
 * @param rootDirectory - Project directory scanned recursively.
 * @returns Relative paths and line numbers for comment violations.
 */
export async function inspectSourceComments(rootDirectory) {
  const findings = [];
  const fileNames = await listSourceFiles(rootDirectory);

  for (const fileName of fileNames) {
    const source = await readFile(fileName, "utf8");
    const extension = extname(fileName);
    const comments = collectComments(source, extension, fileName);
    const relativeFileName = relative(rootDirectory, fileName);

    for (const comment of comments) {
      findings.push(
        `${relativeFileName}:${comment.line} contains a prohibited source comment or suppression directive.`,
      );
    }
  }

  return findings;
}

/**
 * Reads source file paths while excluding generated and dependency folders.
 *
 * @param directory - Directory recursively inspected.
 * @returns Sorted supported source files.
 */
async function listSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries
      .filter(
        (entry) => entry.isDirectory() && !ignoredDirectories.has(entry.name),
      )
      .map((entry) => listSourceFiles(join(directory, entry.name))),
  );
  const localFiles = entries
    .filter(
      (entry) => entry.isFile() && sourceExtensions.has(extname(entry.name)),
    )
    .map((entry) => join(directory, entry.name));

  return [...localFiles, ...nestedFiles.flat()].sort();
}

/**
 * Collects comments from a supported non-ESLint source format.
 *
 * @param source - File contents to parse.
 * @param extension - Source extension that selects the parser.
 * @param fileName - File path passed to the CSS parser for diagnostics.
 * @returns Comments with source kind and line information.
 */
function collectComments(source, extension, fileName) {
  if (extension === ".css") {
    const comments = [];

    postcss.parse(source, { from: fileName }).walkComments((comment) => {
      comments.push({
        kind: "css",
        line: comment.source?.start?.line ?? 1,
        type: "Block",
        value: comment.text,
      });
    });

    return comments;
  }

  if (extension === ".html") {
    return collectHtmlComments(parse(source, { sourceCodeLocationInfo: true }));
  }

  if (extension === ".sh") {
    return collectShellComments(source);
  }

  return [];
}

/**
 * Recursively collects HTML comment nodes, including template contents.
 *
 * @param node - Parsed HTML node to inspect.
 * @param comments - Accumulator shared by recursive calls.
 * @returns All HTML comments found below the node.
 */
function collectHtmlComments(node, comments = []) {
  if (node.nodeName === "#comment") {
    comments.push({
      kind: "html",
      line: node.sourceCodeLocation?.startLine ?? 1,
      type: "Line",
      value: node.data,
    });
  }

  for (const child of node.childNodes ?? []) {
    collectHtmlComments(child, comments);
  }

  for (const child of node.content?.childNodes ?? []) {
    collectHtmlComments(child, comments);
  }

  return comments;
}

/**
 * Finds shell comment lines while respecting multiline quoting.
 *
 * @param source - Shell script contents.
 * @returns Shell comments with one-based source line numbers.
 */
function collectShellComments(source) {
  let activeQuote;

  return source.split(/\r?\n/).flatMap((line, index) => {
    const trimmedLine = line.trim();
    const isShebang = index === 0 && trimmedLine.startsWith("#!");
    const isComment =
      activeQuote === undefined && trimmedLine.startsWith("#") && !isShebang;

    if (isComment) {
      return [
        {
          kind: "shell",
          line: index + 1,
          type: "Line",
          value: trimmedLine.slice(1),
        },
      ];
    }

    activeQuote = getShellQuoteState(line, activeQuote);
    return [];
  });
}

/**
 * Tracks shell quoting across a line so quoted hash characters are not
 * mistaken for source comments.
 *
 * @param line - Current shell source line.
 * @param initialQuote - Quote opened on an earlier line, if any.
 * @returns The quote still active after this line.
 */
function getShellQuoteState(line, initialQuote) {
  let activeQuote = initialQuote;
  let isEscaped = false;

  for (const character of line) {
    const isEscapedCharacter = isEscaped;

    if (isEscapedCharacter) {
      isEscaped = false;
      continue;
    }

    const isEscapeOutsideSingleQuote =
      character === "\\" && activeQuote !== "'";

    if (isEscapeOutsideSingleQuote) {
      isEscaped = true;
      continue;
    }

    const isQuoteDelimiter = character === "'" || character === '"';

    if (!isQuoteDelimiter) {
      continue;
    }

    const isOpeningQuote = activeQuote === undefined;
    const isMatchingClosingQuote = activeQuote === character;

    if (isOpeningQuote) {
      activeQuote = character;
    } else if (isMatchingClosingQuote) {
      activeQuote = undefined;
    }
  }

  return activeQuote;
}

/**
 * Runs the independent repository-wide source-comment check.
 *
 * @returns Zero when source comments comply, or one when violations exist.
 */
async function runCheck() {
  const rootDirectory = process.cwd();
  const findings = await inspectSourceComments(rootDirectory);

  if (findings.length > 0) {
    console.error("Nex UI source comment policy violations were found:");

    for (const finding of findings) {
      console.error(finding);
    }

    return 1;
  }

  console.log(
    "Nex UI source comments comply with the documentation-only policy.",
  );
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = await runCheck();
}
