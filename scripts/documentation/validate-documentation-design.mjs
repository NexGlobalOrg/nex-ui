import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import postcss from "postcss";

/**
 * Repository-relative source files inspected for documentation design
 * invariants.
 */
export const documentationDesignPaths = {
  routing: "showcase/src/routing.ts",
  showcase: "showcase/src/showcase.tsx",
  showcaseCss: "showcase/src/showcase.css",
  primitivesCss: "src/tokens/primitives.css",
  documentationCss: "showcase/src/documentation/documentation.css",
  componentDocView: "showcase/src/documentation/component-doc-view.tsx",
  outline: "showcase/src/documentation/outline.ts",
  onThisPage: "showcase/src/documentation/on-this-page.tsx",
  documentationSearch: "showcase/src/documentation/documentation-search.tsx",
  searchIndex: "showcase/src/documentation/documentation-search-index.ts",
  documentationSections: "showcase/src/documentation/documentation-sections.ts",
  componentPlayground: "showcase/src/documentation/component-playground.tsx",
  codeBlock: "showcase/src/documentation/code-block.tsx",
  apiPropertyTable: "showcase/src/documentation/api-property-table.tsx",
  documentationDesignDoc: "docs/design/DOCUMENTATION_DESIGN.md",
  accessibilitySkill: ".agents/skills/accessibility-visual-quality/SKILL.md",
  designGovernanceCheck: "scripts/documentation/validate-design-governance.mjs",
  componentDocsCheck:
    "scripts/documentation/validate-component-documentation.mjs",
  themeCheck: "scripts/design/validate-theme-tokens.mjs",
  packageJson: "package.json",
};

/**
 * Normalizes text whitespace for stable source assertions.
 *
 * @param value - Source or CSS text.
 * @returns Single-line normalized text.
 */
function normalize(value) {
  return value.replace(/\s+/g, " ").trim();
}

/**
 * Parses CSS with PostCSS, returning null when the stylesheet is malformed.
 *
 * @param cssText - Stylesheet source.
 * @returns Parsed PostCSS root or null.
 */
function parseCss(cssText) {
  try {
    return postcss.parse(cssText);
  } catch {
    return null;
  }
}

/**
 * Collects merged declarations for one exact selector from a stylesheet root.
 *
 * @param root - Parsed PostCSS root.
 * @param selector - Exact selector to locate within rule selector lists.
 * @returns Declaration names mapped to their values.
 */
function collectDeclarations(root, selector) {
  const declarations = new Map();
  if (root === null) return declarations;
  root.walkRules((rule) => {
    const selectors = rule.selectors.map((item) => item.trim());
    if (!selectors.includes(selector)) return;
    rule.walkDecls((declaration) => {
      declarations.set(declaration.prop, declaration.value);
    });
  });
  return declarations;
}

/**
 * Checks that a selector declares a property with an optional value fragment.
 *
 * @param root - Parsed PostCSS root.
 * @param selector - Exact selector to inspect.
 * @param property - CSS declaration property.
 * @param valueFragment - Required substring inside the declaration value.
 * @returns Whether the declaration is present with the expected value.
 */
function hasDeclaration(root, selector, property, valueFragment) {
  const value = collectDeclarations(root, selector).get(property);
  return value !== undefined && value.includes(valueFragment);
}

/**
 * Checks that a selector contains no declarations under forbidden prefixes.
 *
 * @param root - Parsed PostCSS root.
 * @param selector - Exact selector to inspect.
 * @param prefixes - Declaration property prefixes prohibited on the selector.
 * @returns Whether the selector lacks all prohibited declarations.
 */
function lacksProperties(root, selector, prefixes) {
  const properties = [...collectDeclarations(root, selector).keys()];
  return !properties.some((property) =>
    prefixes.some(
      (prefix) => property === prefix || property.startsWith(`${prefix}-`),
    ),
  );
}

/**
 * Reports findings when required source phrases are absent from one file.
 *
 * @param content - File content to inspect.
 * @param filePath - Repository-relative path used in findings.
 * @param category - Documentation design category label.
 * @param phrases - Required source phrases.
 * @param findings - Accumulator for actionable findings.
 * @returns No value; appends missing-phrase findings.
 */
function requirePhrases(content, filePath, category, phrases, findings) {
  const missing = phrases.filter((phrase) => !content.includes(phrase));
  for (const phrase of missing) {
    findings.push(
      `${filePath}: ${category} requires the source marker ${JSON.stringify(phrase)}.`,
    );
  }
}

/**
 * Validates route-based component documentation invariants.
 *
 * @param files - Repository-relative source contents map.
 * @returns Actionable route-based documentation findings.
 */
function inspectRouteBasedDocumentation(files) {
  const findings = [];
  const routing = files.get(documentationDesignPaths.routing) ?? "";
  const showcase = files.get(documentationDesignPaths.showcase) ?? "";
  const category = "route-based documentation";

  requirePhrases(
    routing,
    documentationDesignPaths.routing,
    category,
    [
      "export function parseShowcasePath",
      "export function resolveShowcasePath",
      'kind: "component"',
      'kind: "category"',
      'kind: "guide"',
      'kind: "not-found"',
    ],
    findings,
  );
  requirePhrases(
    showcase,
    documentationDesignPaths.showcase,
    category,
    [
      "resolveShowcasePath(pathname)",
      'resolved.route.kind === "component"',
      "resolved.doc !== undefined",
      "<ComponentDocView",
    ],
    findings,
  );
  const componentDocViewCount = (showcase.match(/<ComponentDocView/gu) ?? [])
    .length;
  if (componentDocViewCount !== 1) {
    findings.push(
      `${documentationDesignPaths.showcase}: route-based documentation must render one selected ComponentDocView, found ${componentDocViewCount}.`,
    );
  }
  return findings;
}

/**
 * Validates persistent navigation, contextual outline, and search presence.
 *
 * @param files - Repository-relative source contents map.
 * @param showcaseCssRoot - Parsed showcase.css root.
 * @returns Actionable navigation/outline findings.
 */
function inspectNavigationAndOutline(files, showcaseCssRoot) {
  const findings = [];
  const showcase = files.get(documentationDesignPaths.showcase) ?? "";
  const showcaseCss = files.get(documentationDesignPaths.showcaseCss) ?? "";
  const primitivesCss = files.get(documentationDesignPaths.primitivesCss) ?? "";
  const outline = files.get(documentationDesignPaths.outline) ?? "";
  const onThisPage = files.get(documentationDesignPaths.onThisPage) ?? "";
  const search = files.get(documentationDesignPaths.documentationSearch) ?? "";
  const category = "persistent navigation and contextual table of contents";

  requirePhrases(
    showcase,
    documentationDesignPaths.showcase,
    category,
    [
      "<ShowcaseSidebar",
      "<OnThisPage",
      "<DocumentationSearch",
      "collectDocumentationOutline",
    ],
    findings,
  );
  requirePhrases(
    outline,
    documentationDesignPaths.outline,
    category,
    [
      ".showcaseDoc h2, .showcaseDoc h3",
      "export function collectDocumentationOutline",
    ],
    findings,
  );
  requirePhrases(
    onThisPage,
    documentationDesignPaths.onThisPage,
    category,
    ['aria-label="On this page"', "aria-current", "href={`#${heading.id}`}"],
    findings,
  );
  requirePhrases(
    search,
    documentationDesignPaths.documentationSearch,
    category,
    ["CommandSearch", "Search documentation", "Meta+K", "Control+K"],
    findings,
  );

  const normalizedShowcaseCss = normalize(showcaseCss);
  if (
    !hasDeclaration(showcaseCssRoot, ".showcaseSidebar", "position", "sticky")
  ) {
    findings.push(
      `${documentationDesignPaths.showcaseCss}: persistent sidebar must use position: sticky on desktop.`,
    );
  }
  if (
    !hasDeclaration(
      showcaseCssRoot,
      ".showcaseOnThisPage",
      "position",
      "sticky",
    )
  ) {
    findings.push(
      `${documentationDesignPaths.showcaseCss}: contextual table of contents must use position: sticky on desktop.`,
    );
  }
  const normalizedPrimitivesCss = normalize(primitivesCss);
  const centralizedTokenContract = [
    [
      /--nex-documentation-topbar-height:\s*calc\(\s*var\(--nex-interactive-target-min-size\)\s*\+\s*\(var\(--nex-space-3\)\s*\*\s*2\)\s*\+\s*var\(--nex-border-width\)\s*\)/u,
      "must centralize documentation topbar height with design-system tokens",
    ],
    [
      /--nex-documentation-layout-gap:\s*var\(--nex-space-4\);/u,
      "must centralize the documentation layout gap with the spacing token",
    ],
    [
      /--nex-documentation-sticky-offset:\s*calc\(\s*var\(--nex-documentation-topbar-height\)\s*\+\s*var\(--nex-documentation-layout-gap\)\s*\)/u,
      "must derive the documentation sticky offset from the shared topbar height and layout gap",
    ],
  ];
  for (const [pattern, message] of centralizedTokenContract) {
    if (!pattern.test(normalizedPrimitivesCss)) {
      findings.push(
        `${documentationDesignPaths.primitivesCss}: ${category} ${message}.`,
      );
    }
  }
  const stickyPositioningContract = [
    [
      /top:\s*var\(--nex-documentation-sticky-offset\);/u,
      "must position the contextual outline using the shared sticky offset",
    ],
    [
      /max-height:\s*calc\(\s*100dvh\s*-\s*var\(--nex-documentation-sticky-offset\)\s*-\s*var\(--nex-documentation-layout-gap\)\s*\);/u,
      "must size the contextual outline from the viewport minus the shared sticky offset and layout gap",
    ],
  ];
  for (const [pattern, message] of stickyPositioningContract) {
    if (!pattern.test(normalizedShowcaseCss)) {
      findings.push(
        `${documentationDesignPaths.showcaseCss}: ${category} ${message}.`,
      );
    }
  }
  for (const required of [
    ".showcaseSidebar { display: none; }",
    ".showcaseOnThisPage { display: none; }",
  ]) {
    if (!normalizedShowcaseCss.includes(required)) {
      findings.push(
        `${documentationDesignPaths.showcaseCss}: responsive navigation must hide on smaller screens via ${required}.`,
      );
    }
  }
  return findings;
}

/**
 * Validates shared documentation typography, spacing, and flat reading surfaces.
 *
 * @param files - Repository-relative source contents map.
 * @param documentationCssRoot - Parsed documentation.css root.
 * @returns Actionable typography/spacing findings.
 */
function inspectTypographyAndSpacing(files, documentationCssRoot) {
  const findings = [];
  const category = "documentation typography and spacing";
  const filePath = documentationDesignPaths.documentationCss;
  const requirements = [
    [".showcaseDocHeader h1", "font-size", "var(--nex-font-size-2xl)"],
    [".showcaseDocHeader h1", "font-weight", "semibold"],
    [".showcaseDocSection h2", "font-size", "var(--nex-font-size-lg)"],
    [".showcaseDocSection h3", "font-size", "var(--nex-font-size-md)"],
    [".showcaseDocText", "max-width", "68ch"],
    [".showcaseDocText", "font-size", "var(--nex-font-size-md)"],
    [".showcaseDocText", "line-height", "var(--nex-line-height-relaxed)"],
    [".showcaseDoc", "display", "grid"],
    [".showcaseDoc", "gap", "var(--nex-space-6)"],
    [".showcaseCode", "font-family", "var(--nex-font-family-mono)"],
    [".showcaseCode", "font-size", "var(--nex-font-size-sm)"],
    [
      ".showcaseCodeBlock",
      "background-color",
      "var(--nex-color-surface-muted)",
    ],
    [".showcaseDocPreview", "padding", "var(--nex-space-4)"],
    [".showcasePlaygroundControls", "padding", "var(--nex-space-3)"],
    [".showcasePlaygroundLayout", "gap", "var(--nex-space-4)"],
  ];
  for (const [selector, property, value] of requirements) {
    if (!hasDeclaration(documentationCssRoot, selector, property, value)) {
      findings.push(
        `${filePath}: ${category} requires ${selector} to declare ${property} with ${value}.`,
      );
    }
  }
  if (
    !lacksProperties(documentationCssRoot, ".showcaseDoc", [
      "border",
      "background",
      "padding",
    ])
  ) {
    findings.push(
      `${filePath}: ${category} keeps documentation articles flat; .showcaseDoc must not declare border, background, or padding.`,
    );
  }
  const documentationCss = files.get(filePath) ?? "";
  const normalizedDocumentationCss = normalize(documentationCss);
  if (
    !normalizedDocumentationCss.includes(
      "scroll-margin-top: var(--nex-documentation-sticky-offset);",
    )
  ) {
    findings.push(
      `${filePath}: ${category} must use the shared sticky offset for heading anchor scroll-margin-top.`,
    );
  }
  if (normalizedDocumentationCss.includes("scroll-margin-top: calc(")) {
    findings.push(
      `${filePath}: ${category} must not hardcode heading anchor scroll-margin-top calculations.`,
    );
  }
  return findings;
}

/**
 * Validates clear separation between prose, code, previews, controls, and API
 * reference tables.
 *
 * @param files - Repository-relative source contents map.
 * @param documentationCssRoot - Parsed documentation.css root.
 * @returns Actionable content-separation findings.
 */
function inspectContentSeparation(files, documentationCssRoot) {
  const findings = [];
  const category = "content separation";
  const playground =
    files.get(documentationDesignPaths.componentPlayground) ?? "";
  const docView = files.get(documentationDesignPaths.componentDocView) ?? "";
  const apiTable = files.get(documentationDesignPaths.apiPropertyTable) ?? "";
  const codeBlock = files.get(documentationDesignPaths.codeBlock) ?? "";

  requirePhrases(
    playground,
    documentationDesignPaths.componentPlayground,
    category,
    [
      "Controls",
      "Preview",
      "Generated source",
      "Reset to defaults",
      "Preview theme",
      "Preview viewport",
      "DocumentationCodeBlock",
      "ThemeScope",
    ],
    findings,
  );
  requirePhrases(
    docView,
    documentationDesignPaths.componentDocView,
    category,
    [
      "ComponentPlayground",
      "DocumentationCodeBlock",
      "ApiPropertyTable",
      "documentationSectionTitles",
    ],
    findings,
  );
  requirePhrases(
    apiTable,
    documentationDesignPaths.apiPropertyTable,
    category,
    [
      '"Property"',
      '"Type"',
      '"Default"',
      '"Required"',
      '"Description"',
      "data-align",
      "aria-expanded",
      "Full TypeScript type",
    ],
    findings,
  );
  requirePhrases(
    codeBlock,
    documentationDesignPaths.codeBlock,
    category,
    [
      "showcaseCodeBlock",
      "showcaseCodeLineNumber",
      "getDocumentationCodeLanguageLabel",
      "Copy",
      "Copied",
    ],
    findings,
  );
  if (
    !hasDeclaration(
      documentationCssRoot,
      ".showcasePlaygroundRegionLabel",
      "color",
      "var(--nex-color-text-muted)",
    )
  ) {
    findings.push(
      `${documentationDesignPaths.documentationCss}: ${category} requires labelled playground regions using muted metadata typography.`,
    );
  }
  return findings;
}

/**
 * Collects the command text of every pnpm script reachable from one script.
 *
 * @param scripts - Package script map from package.json.
 * @param name - Starting script name.
 * @returns Concatenated command text of the reachable scripts.
 */
function reachableScriptText(scripts, name) {
  const seen = new Set();
  const queue = [name];
  const parts = [];
  while (queue.length > 0) {
    const current = queue.pop();
    if (seen.has(current)) continue;
    seen.add(current);
    const command = String(scripts[current] ?? "");
    parts.push(command);
    for (const match of command.matchAll(/pnpm\s+([A-Za-z0-9:_-]+)/gu)) {
      queue.push(match[1]);
    }
  }
  return parts.join(" && ");
}

/**
 * Validates documentation completeness, generated contract freshness, and
 * shared metadata sources.
 *
 * @param files - Repository-relative source contents map.
 * @returns Actionable completeness findings.
 */
function inspectCompleteness(files) {
  const findings = [];
  const category = "complete component documentation";
  const packagePath = documentationDesignPaths.packageJson;
  const packageJsonText = files.get(packagePath) ?? "";
  let packageJson = {};
  try {
    packageJson = JSON.parse(packageJsonText);
  } catch {
    findings.push(`${packagePath}: package manifest must be valid JSON.`);
  }
  const scripts = packageJson.scripts ?? {};
  if (!reachableScriptText(scripts, "docs:check").includes("docs:components")) {
    findings.push(
      `${packagePath}: docs:check must enforce component documentation coverage and generated contract freshness via docs:components.`,
    );
  }
  if (
    !`${scripts["design:check"] ?? ""}`.includes(
      "validate-design-governance.mjs",
    ) ||
    !`${scripts["design:check"] ?? ""}`.includes(
      "validate-documentation-design.mjs",
    )
  ) {
    findings.push(
      `${packagePath}: design:check must run both design governance and documentation design source validation.`,
    );
  }
  const qualityScriptText = reachableScriptText(scripts, "quality");
  if (
    !qualityScriptText.includes("pnpm docs:check") ||
    !qualityScriptText.includes("pnpm check:theme")
  ) {
    findings.push(
      `${packagePath}: quality must include docs:check and check:theme gates.`,
    );
  }
  requirePhrases(
    files.get(documentationDesignPaths.componentDocsCheck) ?? "",
    documentationDesignPaths.componentDocsCheck,
    category,
    [
      "inspectComponentDocumentation",
      "requiredDocProperties",
      "generated component reference is out of date",
    ],
    findings,
  );
  requirePhrases(
    files.get(documentationDesignPaths.componentDocView) ?? "",
    documentationDesignPaths.componentDocView,
    category,
    ["documentationSectionTitles"],
    findings,
  );
  requirePhrases(
    files.get(documentationDesignPaths.searchIndex) ?? "",
    documentationDesignPaths.searchIndex,
    category,
    [
      "componentDocumentations",
      "componentReference",
      "documentationSectionTitles",
    ],
    findings,
  );
  return findings;
}

/**
 * Validates accessible light/dark theme and semantic-token invariants.
 *
 * @param files - Repository-relative source contents map.
 * @returns Actionable theme findings.
 */
function inspectThemeAccessibility(files) {
  const findings = [];
  const category = "accessible light and dark themes";
  const packageJsonText = files.get(documentationDesignPaths.packageJson) ?? "";
  const quality = (() => {
    try {
      return reachableScriptText(
        JSON.parse(packageJsonText).scripts ?? {},
        "quality",
      );
    } catch {
      return "";
    }
  })();
  if (!quality.includes("pnpm check:theme")) {
    findings.push(
      `${documentationDesignPaths.packageJson}: ${category} requires the quality gate to run pnpm check:theme.`,
    );
  }
  requirePhrases(
    files.get(documentationDesignPaths.themeCheck) ?? "",
    documentationDesignPaths.themeCheck,
    category,
    [
      "requiredSemanticColors",
      "hardcodedColorPattern",
      "themeSpecificSelectorPattern",
    ],
    findings,
  );
  const playground =
    files.get(documentationDesignPaths.componentPlayground) ?? "";
  requirePhrases(
    playground,
    documentationDesignPaths.componentPlayground,
    category,
    ["ThemeScope", "Preview theme", "resolvedTheme"],
    findings,
  );
  const showcaseCss = files.get(documentationDesignPaths.showcaseCss) ?? "";
  const documentationCss =
    files.get(documentationDesignPaths.documentationCss) ?? "";
  for (const [filePath, cssText] of [
    [documentationDesignPaths.showcaseCss, showcaseCss],
    [documentationDesignPaths.documentationCss, documentationCss],
  ]) {
    if (
      /\[data-[a-z-]*theme|prefers-color-scheme|#[0-9a-f]{3,8}\b/iu.test(
        cssText,
      )
    ) {
      findings.push(
        `${filePath}: ${category} forbids raw colors and theme-specific selectors in documentation CSS.`,
      );
    }
  }
  return findings;
}

/**
 * Validates responsive documentation layout and overflow containment.
 *
 * @param files - Repository-relative source contents map.
 * @param showcaseCssRoot - Parsed showcase.css root.
 * @param documentationCssRoot - Parsed documentation.css root.
 * @returns Actionable responsive findings.
 */
function inspectResponsiveLayout(files, showcaseCssRoot, documentationCssRoot) {
  const findings = [];
  const category = "responsive layouts";
  const showcaseCss = normalize(
    files.get(documentationDesignPaths.showcaseCss) ?? "",
  );
  const documentationCss = normalize(
    files.get(documentationDesignPaths.documentationCss) ?? "",
  );
  const showcaseChecks = [
    "@media (width <= 64rem)",
    "@media (width <= 48rem)",
    ".showcaseContentRowWithOutline { width: min(100% - 3rem, 76rem); grid-template-columns: minmax(0, 1fr); }",
  ];
  for (const marker of showcaseChecks) {
    if (!showcaseCss.includes(marker)) {
      findings.push(
        `${documentationDesignPaths.showcaseCss}: ${category} requires ${marker}.`,
      );
    }
  }
  const documentationChecks = [
    "@media (width <= 64rem)",
    "@media (width <= 48rem)",
    ".showcasePlaygroundLayout { grid-template-columns: minmax(0, 1fr); }",
    ".showcaseDocColumns { grid-template-columns: minmax(0, 1fr); }",
  ];
  for (const marker of documentationChecks) {
    if (!documentationCss.includes(marker)) {
      findings.push(
        `${documentationDesignPaths.documentationCss}: ${category} requires ${marker}.`,
      );
    }
  }
  if (
    !hasDeclaration(
      documentationCssRoot,
      ".showcasePropsScroll",
      "overflow-x",
      "auto",
    ) ||
    !hasDeclaration(
      documentationCssRoot,
      ".showcasePropsScroll",
      "max-width",
      "100%",
    )
  ) {
    findings.push(
      `${documentationDesignPaths.documentationCss}: ${category} must contain table scrolling inside .showcasePropsScroll (max-width: 100%; overflow-x: auto).`,
    );
  }
  if (
    !hasDeclaration(
      documentationCssRoot,
      ".showcaseApiTable",
      "min-width",
      "",
    ) ||
    !hasDeclaration(
      documentationCssRoot,
      ".showcaseApiTable",
      "table-layout",
      "fixed",
    )
  ) {
    findings.push(
      `${documentationDesignPaths.documentationCss}: ${category} requires fixed-layout API tables with a bounded min-width.`,
    );
  }
  if (
    !hasDeclaration(
      showcaseCssRoot,
      ".showcaseTopbarActions",
      "display",
      "flex",
    )
  ) {
    findings.push(
      `${documentationDesignPaths.showcaseCss}: ${category} requires responsive topbar action wrapping.`,
    );
  }
  return findings;
}

/**
 * Validates padding, alignment, and API table contract presentation rules.
 *
 * @param documentationCssRoot - Parsed documentation.css root.
 * @returns Actionable alignment/padding findings.
 */
function inspectPaddingAndAlignment(documentationCssRoot) {
  const findings = [];
  const filePath = documentationDesignPaths.documentationCss;
  const category = "padding, alignment, and table rules";
  const checks = [
    [".showcasePropsTable th", "padding", "var(--nex-space-3)"],
    ['.showcaseApiTable th[data-align="left"]', "text-align", "left"],
    ['.showcaseApiTable th[data-align="left"]', "vertical-align", "top"],
    [
      '.showcaseApiTable th[data-align="left"]',
      "padding",
      "var(--nex-space-3)",
    ],
    ['.showcaseApiTable td[data-align="left"]', "text-align", "left"],
    [".showcaseApiTable code", "white-space", "normal"],
    [".showcaseApiTable code", "overflow-wrap", "anywhere"],
    [".showcaseApiTypeDetailCode", "white-space", "pre-wrap"],
  ];
  for (const [selector, property, value] of checks) {
    if (!hasDeclaration(documentationCssRoot, selector, property, value)) {
      findings.push(
        `${filePath}: ${category} requires ${selector} to declare ${property} with ${value}.`,
      );
    }
  }
  for (const column of [
    "property",
    "type",
    "default",
    "required",
    "description",
  ]) {
    if (
      !hasDeclaration(
        documentationCssRoot,
        `.showcaseApiTable col[data-column="${column}"]`,
        "width",
        "%",
      )
    ) {
      findings.push(
        `${filePath}: ${category} requires a column width for API table column ${column}.`,
      );
    }
  }
  return findings;
}

/**
 * Validates minimalist composition and restrained documentation decoration.
 *
 * @param files - Repository-relative source contents map.
 * @param documentationCssRoot - Parsed documentation.css root.
 * @returns Actionable minimalist-composition findings.
 */
function inspectMinimalistComposition(files, documentationCssRoot) {
  const findings = [];
  const category = "minimalist visual composition";
  for (const filePath of [
    documentationDesignPaths.showcaseCss,
    documentationDesignPaths.documentationCss,
  ]) {
    const normalized = normalize(files.get(filePath) ?? "");
    if (
      /box-shadow|linear-gradient|radial-gradient|conic-gradient|backdrop-filter|text-transform:\s*uppercase/iu.test(
        normalized,
      )
    ) {
      findings.push(
        `${filePath}: ${category} prohibits box shadows, gradients, backdrop filters, and uppercase transforms in documentation CSS.`,
      );
    }
  }
  if (
    !lacksProperties(documentationCssRoot, ".showcaseDocHeader", [
      "border",
      "background",
      "padding",
    ])
  ) {
    findings.push(
      `${documentationDesignPaths.documentationCss}: ${category} keeps documentation headers flat without border, background, or padding.`,
    );
  }
  return findings;
}

/**
 * Validates the manual visual review boundary and documentation design
 * document/skill references.
 *
 * @param files - Repository-relative source contents map.
 * @returns Actionable manual-review boundary findings.
 */
function inspectManualReviewBoundary(files) {
  const findings = [];
  const category = "manual visual review";
  requirePhrases(
    files.get(documentationDesignPaths.documentationDesignDoc) ?? "",
    documentationDesignPaths.documentationDesignDoc,
    category,
    [
      "## Manual visual review",
      "Visual gate: NOT VERIFIED — browser inspection unavailable",
      "Automated checks reject objective structural/style regressions only",
    ],
    findings,
  );
  requirePhrases(
    files.get(documentationDesignPaths.accessibilitySkill) ?? "",
    documentationDesignPaths.accessibilitySkill,
    category,
    ["manual visual review", "DOCUMENTATION_DESIGN.md"],
    findings,
  );
  requirePhrases(
    files.get(documentationDesignPaths.designGovernanceCheck) ?? "",
    documentationDesignPaths.designGovernanceCheck,
    category,
    [
      "documentationDesign",
      "requiredDocumentationDesignSections",
      "visualQualitySkill",
    ],
    findings,
  );
  return findings;
}

/**
 * Inspects repository source contents for measurable documentation design
 * invariants.
 *
 * @param inputFiles - Repository-relative paths mapped to file contents.
 * @returns Actionable findings; an empty array means documentation design is
 * compliant.
 */
export function inspectDocumentationDesign(inputFiles) {
  const files =
    inputFiles instanceof Map
      ? inputFiles
      : new Map(Object.entries(inputFiles));
  const findings = [];

  for (const filePath of Object.values(documentationDesignPaths)) {
    const content = files.get(filePath);
    if (typeof content !== "string" || content.trim().length === 0) {
      findings.push(
        `${filePath} is missing or empty; preserve the documentation design source contract.`,
      );
    }
  }

  const showcaseCssRoot = parseCss(
    files.get(documentationDesignPaths.showcaseCss) ?? "",
  );
  const documentationCssRoot = parseCss(
    files.get(documentationDesignPaths.documentationCss) ?? "",
  );
  if (showcaseCssRoot === null) {
    findings.push(
      `${documentationDesignPaths.showcaseCss}: stylesheet must parse as valid CSS.`,
    );
  }
  if (documentationCssRoot === null) {
    findings.push(
      `${documentationDesignPaths.documentationCss}: stylesheet must parse as valid CSS.`,
    );
  }

  findings.push(...inspectRouteBasedDocumentation(files));
  findings.push(...inspectNavigationAndOutline(files, showcaseCssRoot));
  findings.push(...inspectTypographyAndSpacing(files, documentationCssRoot));
  findings.push(...inspectContentSeparation(files, documentationCssRoot));
  findings.push(...inspectCompleteness(files));
  findings.push(...inspectThemeAccessibility(files));
  findings.push(
    ...inspectResponsiveLayout(files, showcaseCssRoot, documentationCssRoot),
  );
  findings.push(...inspectPaddingAndAlignment(documentationCssRoot));
  findings.push(...inspectMinimalistComposition(files, documentationCssRoot));
  findings.push(...inspectManualReviewBoundary(files));
  return findings;
}

/**
 * Reads the documentation design source files from the package root.
 *
 * @param rootDirectory - Package root containing documentation sources.
 *
 * @throws {Error} When a documentation source cannot be read for a reason other than absence.
 *
 * @returns Repository-relative file contents that could be read.
 */
function readDocumentationDesignFiles(rootDirectory) {
  const files = new Map();
  for (const filePath of Object.values(documentationDesignPaths)) {
    try {
      files.set(filePath, readFileSync(join(rootDirectory, filePath), "utf8"));
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "ENOENT"
      ) {
        continue;
      }
      throw error;
    }
  }
  return files;
}

/**
 * Runs documentation design validation and prints actionable findings.
 *
 * @param rootDirectory - Package root to validate; defaults to process cwd.
 * @param inputFiles - Optional repository-relative file snapshot.
 * @returns Zero when documentation design is compliant, otherwise one.
 */
export function runCheck(
  rootDirectory = process.cwd(),
  inputFiles = readDocumentationDesignFiles(rootDirectory),
) {
  const findings = inspectDocumentationDesign(inputFiles);
  if (findings.length > 0) {
    console.error("Documentation design violations were found:");
    for (const finding of findings) {
      console.error(finding);
    }
    return 1;
  }
  console.log(
    `Validated ${Object.keys(documentationDesignPaths).length} documentation design source invariants.`,
  );
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = runCheck();
}
