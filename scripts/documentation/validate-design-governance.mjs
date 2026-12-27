import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

/**
 * Repository-relative paths of the canonical design governance documents.
 *
 * @remarks
 * The validator treats these documents as one authority hierarchy so deleting
 * or renaming a requirement cannot silently pass.
 */
export const designGovernancePaths = {
  designIndex: "docs/design/README.md",
  visualIdentity: "docs/design/VISUAL_IDENTITY.md",
  compositionPatterns: "docs/design/COMPOSITION_PATTERNS.md",
  responsiveComponents: "docs/design/RESPONSIVE_COMPONENTS.md",
  asyncFeedback: "docs/design/ASYNC_FEEDBACK.md",
  documentationDesign: "docs/design/DOCUMENTATION_DESIGN.md",
  visualQualitySkill: ".github/skills/accessibility-visual-quality/SKILL.md",
  componentDevelopmentSkill: ".github/skills/component-development/SKILL.md",
  designSystemSkill: ".github/skills/design-system/SKILL.md",
  frontendArchitectureSkill: ".github/skills/frontend-architecture/SKILL.md",
  agents: "AGENTS.md",
};

/**
 * Requirement headings that must remain in the canonical composition patterns.
 *
 * @remarks
 * Each heading maps to one requested design quality requirement; stable
 * headings let the check report a missing or duplicated requirement precisely.
 */
export const requiredVisualIdentitySections = [
  "## Reference analysis: Resend",
  "## Core visual principles",
  "## Approved visual language",
  "### Acceptable examples",
  "### Unacceptable examples",
  "## Light and dark themes",
  "## Visual review checklist",
];

export const requiredDocumentationDesignSections = [
  "## Reference analysis",
  "## Route-based component documentation",
  "## Persistent navigation and contextual table of contents",
  "## Typography and spacing",
  "## Content separation and code presentation",
  "## Complete component documentation",
  "## Accessible light and dark themes",
  "## Responsive layouts",
  "## Padding, alignment, and table rules",
  "## Minimalist visual composition",
  "## Automated validation boundaries",
  "## Manual visual review",
];

export const requiredCompositionSections = [
  "## Design quality requirements",
  "### Dense task-first SaaS composition",
  "### Information density",
  "### Visual hierarchy",
  "### Cards, tables, lists and containers",
  "### Spacing, alignment and typography",
  "### Measurable visual standards",
  "### AI-generated UI anti-patterns",
  "### Measurable acceptance criteria",
  "### Button variants and action hierarchy",
  "### Accent color restraint",
  "### Responsive composition",
  "### Skeleton-to-content structural parity",
  "### Component dimensions",
  "### Theme compatibility",
  "### Public component reuse",
  "## Acceptable and unacceptable compositions",
  "### Unacceptable composition",
  "### Acceptable composition",
];

/**
 * Required references linking each design authority to the canonical source.
 *
 * @remarks
 * Phrases are matched against document content so discoverability and the
 * self-review boundary cannot disappear without an actionable failure.
 */
const requiredReferencePhrases = [
  {
    path: designGovernancePaths.designIndex,
    phrases: [
      "COMPOSITION_PATTERNS.md",
      "RESPONSIVE_COMPONENTS.md",
      "ASYNC_FEEDBACK.md",
      "VISUAL_IDENTITY.md",
      "design quality requirements",
      "visual self-review",
    ],
  },
  {
    path: designGovernancePaths.visualIdentity,
    phrases: [
      "Resend",
      "neutral surfaces",
      "restrained accent",
      "subtle borders",
      "compact",
      "intentional whitespace",
      "typographic hierarchy",
      "light and dark themes",
    ],
  },
  {
    path: designGovernancePaths.compositionPatterns,
    phrases: [
      "Resend",
      "AI-generated",
      "Measurable acceptance criteria",
      "visual quality gate",
    ],
  },
  {
    path: designGovernancePaths.responsiveComponents,
    phrases: [
      "COMPOSITION_PATTERNS.md#design-quality-requirements",
      "visual self-review",
    ],
  },
  {
    path: designGovernancePaths.asyncFeedback,
    phrases: ["COMPOSITION_PATTERNS.md#skeleton-to-content-structural-parity"],
  },
  {
    path: designGovernancePaths.documentationDesign,
    phrases: [
      "Resend",
      "shadcn/ui",
      "Material UI",
      "Mantine",
      "Adobe Spectrum",
      "persistent navigation",
      "contextual table of contents",
      "Typography and spacing",
      "prose",
      "code",
      "previews",
      "property controls",
      "Complete component documentation",
      "Accessible light and dark themes",
      "Responsive layouts",
      "Padding, alignment, and table rules",
      "Minimalist visual composition",
      "Automated validation boundaries",
      "Manual visual review",
      "Visual gate: NOT VERIFIED — browser inspection unavailable",
    ],
  },
  {
    path: designGovernancePaths.visualQualitySkill,
    phrases: [
      "docs/design/README.md",
      "docs/design/COMPOSITION_PATTERNS.md",
      "docs/design/VISUAL_IDENTITY.md",
      "DOCUMENTATION_DESIGN.md",
      "documentation design",
      "route-based",
      "persistent navigation",
      "contextual table of contents",
      "prose, code, previews, and property controls",
      "manual visual review",
      "existing public components",
      "visual self-review",
      "measurable visual standards",
      "AI-generated UI anti-patterns",
      "visual quality gate",
      "browser inspection",
      "before-and-after screenshots",
      "Storybook examples",
      "visually unverified",
    ],
  },
  {
    path: designGovernancePaths.componentDevelopmentSkill,
    phrases: [
      "DOCUMENTATION_DESIGN.md",
      "route-based",
      "shared template",
      "playground architecture",
      "contract/completeness validation",
      "design:check",
      "docs:check",
    ],
  },
  {
    path: designGovernancePaths.designSystemSkill,
    phrases: [
      "DOCUMENTATION_DESIGN.md",
      "typography/spacing",
      "light and dark themes",
      "design:check",
      "docs:check",
    ],
  },
  {
    path: designGovernancePaths.frontendArchitectureSkill,
    phrases: [
      "DOCUMENTATION_DESIGN.md",
      "route-based",
      "shared template",
      "design:check",
      "docs:check",
    ],
  },
  {
    path: designGovernancePaths.agents,
    phrases: [
      "docs/design/COMPOSITION_PATTERNS.md",
      "docs/design/VISUAL_IDENTITY.md",
      "existing public components",
      "visual self-review",
      "measurable visual standards",
      "AI-generated UI anti-patterns",
      "visual quality gate",
      "before-and-after screenshots",
      "Storybook examples",
      "visually unverified",
    ],
  },
];

/**
 * Normalizes supplied document contents into a path map.
 *
 * @param inputFiles - Repository-relative paths mapped to document contents.
 * @returns A Map with the same repository-relative keys and contents.
 */
function toFileMap(inputFiles) {
  return inputFiles instanceof Map
    ? inputFiles
    : new Map(Object.entries(inputFiles));
}

/**
 * Counts exact heading lines in a Markdown document.
 *
 * @param content - Complete Markdown document.
 * @param heading - Exact heading line to count.
 * @returns Number of lines equal to the heading after trimming.
 */
function countHeading(content, heading) {
  return content.split(/\r?\n/).filter((line) => line.trim() === heading)
    .length;
}

/**
 * Reports missing or duplicated required headings in one document.
 *
 * @param files - Document contents keyed by repository-relative path.
 * @param filePath - Document whose required headings are validated.
 * @param requiredSections - Exact headings that must appear once.
 * @returns Actionable findings for missing or duplicated headings.
 */
function inspectRequiredSections(files, filePath, requiredSections) {
  const content = files.get(filePath);
  if (typeof content !== "string") {
    return [];
  }

  const findings = [];
  for (const heading of requiredSections) {
    const occurrences = countHeading(content, heading);
    if (occurrences === 0) {
      findings.push(
        `${filePath} is missing the required design governance section "${heading}".`,
      );
    } else if (occurrences > 1) {
      findings.push(
        `${filePath} duplicates the design governance section "${heading}".`,
      );
    }
  }
  return findings;
}

/**
 * Reports required reference phrases absent from one document.
 *
 * @param files - Document contents keyed by repository-relative path.
 * @param referenceRequirement - Path and phrases that must appear in it.
 * @returns Actionable findings for each missing phrase.
 */
function inspectReferencePhrases(files, referenceRequirement) {
  const { path: filePath, phrases } = referenceRequirement;
  const content = files.get(filePath);
  if (typeof content !== "string") {
    return [];
  }

  const normalizedContent = content.replace(/\s+/g, " ");

  return phrases
    .filter((phrase) => !normalizedContent.includes(phrase))
    .map(
      (phrase) =>
        `${filePath} is missing the required design governance reference "${phrase}".`,
    );
}

/**
 * Validates the canonical design governance documents and their requirements.
 *
 * @remarks
 * The check protects explicit, objective structure only. It cannot evaluate
 * whether a rendered component or composition is visually successful; that
 * boundary remains the recorded visual self-review.
 *
 * @param inputFiles - Repository-relative paths mapped to document contents.
 * @returns Actionable findings; an empty array means design governance is
 * complete.
 */
export function inspectDesignGovernance(inputFiles) {
  const files = toFileMap(inputFiles);
  const findings = [];

  for (const filePath of Object.values(designGovernancePaths)) {
    const content = files.get(filePath);
    const hasContent = typeof content === "string" && content.trim().length > 0;
    if (!hasContent) {
      findings.push(
        `${filePath} is missing or empty; preserve the canonical design governance documents.`,
      );
    }
  }

  findings.push(
    ...inspectRequiredSections(
      files,
      designGovernancePaths.visualIdentity,
      requiredVisualIdentitySections,
    ),
  );

  findings.push(
    ...inspectRequiredSections(
      files,
      designGovernancePaths.documentationDesign,
      requiredDocumentationDesignSections,
    ),
  );

  findings.push(
    ...inspectRequiredSections(
      files,
      designGovernancePaths.compositionPatterns,
      requiredCompositionSections,
    ),
  );

  for (const referenceRequirement of requiredReferencePhrases) {
    findings.push(...inspectReferencePhrases(files, referenceRequirement));
  }

  return findings;
}

/**
 * Reads the canonical design governance documents from the package root.
 *
 * @param rootDirectory - Package root containing the governance documents.
 *
 * @throws {Error} When a document cannot be read for a reason other than absence.
 *
 * @returns Repository-relative document contents that could be read.
 */
function readDesignGovernanceFiles(rootDirectory) {
  const files = new Map();

  for (const filePath of Object.values(designGovernancePaths)) {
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
 * Runs design governance validation and prints its findings.
 *
 * @remarks
 * Missing documents, requirement sections, examples, and references return a
 * nonzero result to the calling quality pipeline.
 *
 * @param rootDirectory - Package root to validate; defaults to the current
 * working directory.
 * @param inputFiles - Optional repository-relative document snapshot.
 * @returns Zero when governance is complete, otherwise one.
 */
export function runCheck(
  rootDirectory = process.cwd(),
  inputFiles = readDesignGovernanceFiles(rootDirectory),
) {
  const findings = inspectDesignGovernance(inputFiles);

  if (findings.length > 0) {
    console.error("Design governance violations were found:");

    for (const finding of findings) {
      console.error(finding);
    }

    return 1;
  }

  console.log(
    `Validated ${Object.keys(designGovernancePaths).length} design governance documents and ${requiredCompositionSections.length} composition quality requirements.`,
  );
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = runCheck();
}
