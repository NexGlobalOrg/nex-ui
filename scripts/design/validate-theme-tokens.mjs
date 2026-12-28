import { readFile, readdir } from "node:fs/promises";
import { extname, join, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import postcss from "postcss";

const requiredSemanticColors = [
  "background",
  "foreground",
  "surface",
  "surface-raised",
  "surface-overlay",
  "surface-muted",
  "skeleton",
  "border",
  "border-subtle",
  "border-strong",
  "text-primary",
  "text-secondary",
  "text-muted",
  "text-disabled",
  "primary",
  "primary-foreground",
  "primary-hover",
  "primary-active",
  "secondary",
  "secondary-foreground",
  "accent",
  "accent-foreground",
  "input-background",
  "input-border",
  "input-placeholder",
  "focus-ring",
  "selection",
  "overlay",
  "success",
  "success-background",
  "success-border",
  "warning",
  "warning-background",
  "warning-border",
  "danger",
  "danger-background",
  "danger-border",
  "info",
  "info-background",
  "info-border",
  "shadow",
];
const hardcodedColorPattern =
  /#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})\b|\b(?:rgb|rgba|hsl|hsla|hwb|lab|lch|oklab|oklch|color|color-mix)\s*\([^)]*\)|\b(?:aliceblue|antiquewhite|aqua|aquamarine|azure|beige|bisque|black|blanchedalmond|blue|blueviolet|brown|burlywood|cadetblue|chartreuse|chocolate|coral|cornflowerblue|cornsilk|crimson|cyan|darkblue|darkcyan|darkgoldenrod|darkgray|darkgreen|darkgrey|darkkhaki|darkmagenta|darkolivegreen|darkorange|darkorchid|darkred|darksalmon|darkseagreen|darkslateblue|darkslategray|darkslategrey|darkturquoise|darkviolet|deeppink|deepskyblue|dimgray|dimgrey|dodgerblue|firebrick|floralwhite|forestgreen|fuchsia|gainsboro|ghostwhite|gold|goldenrod|gray|green|greenyellow|grey|honeydew|hotpink|indianred|indigo|ivory|khaki|lavender|lavenderblush|lawngreen|lemonchiffon|lightblue|lightcoral|lightcyan|lightgoldenrodyellow|lightgray|lightgreen|lightgrey|lightpink|lightsalmon|lightseagreen|lightskyblue|lightslategray|lightslategrey|lightsteelblue|lightyellow|lime|limegreen|linen|magenta|maroon|mediumaquamarine|mediumblue|mediumorchid|mediumpurple|mediumseagreen|mediumslateblue|mediumspringgreen|mediumturquoise|mediumvioletred|midnightblue|mintcream|mistyrose|moccasin|navajowhite|navy|oldlace|olive|olivedrab|orange|orangered|orchid|palegoldenrod|palegreen|paleturquoise|palevioletred|papayawhip|peachpuff|peru|pink|plum|powderblue|purple|rebeccapurple|red|rosybrown|royalblue|saddlebrown|salmon|sandybrown|seagreen|seashell|sienna|silver|skyblue|slateblue|slategray|slategrey|snow|springgreen|steelblue|tan|teal|thistle|tomato|turquoise|violet|wheat|white|whitesmoke|yellow|yellowgreen)\b/i;
const variableReferencePattern = /var\(\s*(--[\w-]+)/g;
const primaryDerivedTokens = [
  "--nex-color-primary-hover",
  "--nex-color-primary-active",
  "--nex-color-accent",
  "--nex-color-accent-foreground",
  "--nex-color-focus-ring",
  "--nex-color-selection",
];
const themeSpecificSelectorPattern =
  /\[data-[\w-]*theme(?:\s*(?:=|\]))|\.theme-(?:light|dark)\b|\.dark\b/i;

/**
 * Validates theme token completeness, references, cycles, and component colors.
 *
 * @param semanticCss - CSS defining light and dark semantic color contracts.
 * @param primitiveCss - CSS defining non-color primitive tokens.
 * @param componentStyles - CSS sources that may only consume semantic tokens.
 * @returns Human-readable theme validation findings.
 */
export function inspectThemeTokens(
  semanticCss,
  primitiveCss,
  componentStyles = [],
) {
  const findings = [];
  const semanticRoot = postcss.parse(semanticCss);
  const primitiveRoot = postcss.parse(primitiveCss);
  const lightRule = semanticRoot.nodes.find(
    (node) =>
      node.type === "rule" &&
      node.selector.includes('[data-nex-theme="light"]'),
  );
  const darkRule = semanticRoot.nodes.find(
    (node) =>
      node.type === "rule" && node.selector.includes('[data-nex-theme="dark"]'),
  );

  if (lightRule === undefined || darkRule === undefined) {
    return ["Both light and dark semantic theme selectors are required."];
  }

  const lightTokens = getColorTokens(lightRule);
  const darkTokens = getColorTokens(darkRule);
  const expectedTokens = new Set(
    requiredSemanticColors.map((name) => `--nex-color-${name}`),
  );
  const declaredTokens = new Set([...lightTokens.keys(), ...darkTokens.keys()]);

  for (const token of expectedTokens) {
    if (!lightTokens.has(token)) {
      findings.push(`The light theme is missing ${token}.`);
    }

    if (!darkTokens.has(token)) {
      findings.push(`The dark theme is missing ${token}.`);
    }
  }

  for (const token of declaredTokens) {
    if (lightTokens.has(token) !== darkTokens.has(token)) {
      findings.push(`${token} must be defined in both themes.`);
    }
  }

  for (const token of primaryDerivedTokens) {
    if (!lightTokens.get(token)?.includes("var(--nex-color-primary)")) {
      findings.push(
        `The light theme's ${token} must derive from --nex-color-primary.`,
      );
    }

    if (!darkTokens.get(token)?.includes("var(--nex-color-primary)")) {
      findings.push(
        `The dark theme's ${token} must derive from --nex-color-primary.`,
      );
    }
  }

  const tokenDefinitions = new Map([
    ...getCustomProperties(primitiveRoot),
    ...getCustomProperties(semanticRoot),
  ]);
  const allCss = [
    { fileName: "semantic.css", root: semanticRoot },
    { fileName: "primitives.css", root: primitiveRoot },
  ];

  for (const componentStyle of componentStyles) {
    const root = postcss.parse(componentStyle.source, {
      from: componentStyle.fileName,
    });

    allCss.push({ fileName: componentStyle.fileName, root });
    root.walkRules((rule) => {
      if (themeSpecificSelectorPattern.test(rule.selector)) {
        findings.push(
          `${componentStyle.fileName}:${rule.source?.start?.line ?? 1} uses theme-specific component styling; use semantic tokens.`,
        );
      }
    });
    root.walkAtRules((atRule) => {
      if (atRule.params.includes("prefers-color-scheme")) {
        findings.push(
          `${componentStyle.fileName}:${atRule.source?.start?.line ?? 1} uses theme-specific component styling; use semantic tokens.`,
        );
      }
    });
    root.walkDecls((declaration) => {
      const isTokenDefinition = declaration.prop.startsWith("--nex-");
      const isHardcodedColor =
        !isTokenDefinition && hardcodedColorPattern.test(declaration.value);

      if (isHardcodedColor) {
        findings.push(
          `${componentStyle.fileName}:${declaration.source?.start?.line ?? 1} uses a hardcoded color.`,
        );
      }
    });
  }

  for (const { fileName, root } of allCss) {
    root.walkDecls((declaration) => {
      for (const match of declaration.value.matchAll(
        variableReferencePattern,
      )) {
        const variableName = match[1];

        if (variableName !== undefined && !tokenDefinitions.has(variableName)) {
          findings.push(
            `${fileName}:${declaration.source?.start?.line ?? 1} references undefined ${variableName}.`,
          );
        }
      }
    });
  }

  findings.push(...findTokenCycles(tokenDefinitions));

  return findings;
}

/**
 * Collects semantic color declarations from one theme rule.
 *
 * @param rule - PostCSS rule containing theme custom properties.
 * @returns Color token names mapped to their CSS values.
 */
function getColorTokens(rule) {
  const tokens = new Map();

  rule.walkDecls(/^--nex-color-/, (declaration) => {
    tokens.set(declaration.prop, declaration.value);
  });

  return tokens;
}

/**
 * Collects Nex UI custom-property declarations from a stylesheet.
 *
 * @param root - Parsed stylesheet to inspect.
 * @returns Custom-property names mapped to their CSS values.
 */
function getCustomProperties(root) {
  const properties = new Map();

  root.walkDecls(/^--nex-/, (declaration) => {
    properties.set(declaration.prop, declaration.value);
  });

  return properties;
}

/**
 * Finds circular references among the declared theme tokens.
 *
 * @param tokenDefinitions - Custom-property definitions to traverse.
 * @returns Unique findings describing circular token references.
 */
function findTokenCycles(tokenDefinitions) {
  const findings = [];
  const activeTokens = new Set();
  const visitedTokens = new Set();

  /**
   * Traverses one token's references while tracking the active path.
   *
   * @param token - Current token whose references are visited.
   * @returns No value; accumulates discovered cycle findings.
   */
  function visit(token) {
    if (activeTokens.has(token)) {
      findings.push(
        `Theme tokens contain a circular reference through ${token}.`,
      );
      return;
    }

    if (visitedTokens.has(token)) {
      return;
    }

    activeTokens.add(token);
    const tokenValue = tokenDefinitions.get(token) ?? "";

    for (const match of tokenValue.matchAll(variableReferencePattern)) {
      const referencedToken = match[1];

      if (
        referencedToken !== undefined &&
        tokenDefinitions.has(referencedToken)
      ) {
        visit(referencedToken);
      }
    }

    activeTokens.delete(token);
    visitedTokens.add(token);
  }

  for (const token of tokenDefinitions.keys()) {
    visit(token);
  }

  return [...new Set(findings)];
}

/**
 * Recursively lists CSS files below a source directory.
 *
 * @param directory - Directory whose CSS files are collected.
 * @returns Sorted CSS file paths.
 */
async function findCssFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => findCssFiles(join(directory, entry.name))),
  );
  const current = entries
    .filter((entry) => entry.isFile() && extname(entry.name) === ".css")
    .map((entry) => join(directory, entry.name));

  return [...current, ...nested.flat()].sort();
}

/**
 * Runs the repository theme-token validation command.
 *
 * @returns Zero when token usage is valid, otherwise one.
 */
async function runCheck() {
  const tokenDirectory = join(process.cwd(), "src", "tokens");
  const semanticCss = await readFile(
    join(tokenDirectory, "semantic.css"),
    "utf8",
  );
  const primitiveCss = await readFile(
    join(tokenDirectory, "primitives.css"),
    "utf8",
  );
  const styleFiles = await findCssFiles(join(process.cwd(), "src"));
  const componentStyles = await Promise.all(
    styleFiles
      .filter(
        (fileName) =>
          !fileName.startsWith(`${tokenDirectory}/`) &&
          fileName !== join(process.cwd(), "src", "styles.css"),
      )
      .map(async (fileName) => ({
        fileName,
        source: await readFile(fileName, "utf8"),
      })),
  );
  const findings = inspectThemeTokens(
    semanticCss,
    primitiveCss,
    componentStyles,
  );

  if (findings.length > 0) {
    console.error("Nex UI theme token violations were found:");

    for (const finding of findings) {
      console.error(finding);
    }

    return 1;
  }

  console.log("Nex UI theme tokens and component color usage are valid.");
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = await runCheck();
}
