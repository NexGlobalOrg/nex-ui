import { describe, expect, it, vi } from "vitest";

import {
  designGovernancePaths,
  inspectDesignGovernance,
  requiredCompositionSections,
  requiredDocumentationDesignSections,
  requiredVisualIdentitySections,
  runCheck,
} from "./validate-design-governance.mjs";

/**
 * Builds a complete document map that satisfies every design governance rule.
 *
 * @returns Repository-relative design governance documents keyed by path.
 */
function createValidDocuments() {
  return {
    [designGovernancePaths.designIndex]: [
      "# Design governance",
      "composition-patterns.md",
      "responsive-components.md",
      "async-feedback.md",
      "visual-identity.md",
      "design quality requirements are canonical.",
      "Complete the visual self-review.",
    ].join("\n"),
    [designGovernancePaths.visualIdentity]: [
      "# Nex UI visual identity",
      ...requiredVisualIdentitySections.flatMap((heading) => [heading, ""]),
      "Resend reference: neutral surfaces, restrained accent, subtle borders, compact controls, intentional whitespace, typographic hierarchy and light and dark themes.",
    ].join("\n"),
    [designGovernancePaths.compositionPatterns]: [
      "# Shared composition patterns",
      ...requiredCompositionSections.flatMap((heading) => [heading, ""]),
      "Resend is a visual quality reference.",
      "AI-generated patterns are rejected by the visual quality gate.",
    ].join("\n"),
    [designGovernancePaths.responsiveComponents]: [
      "# Responsive components",
      "composition-patterns.md#design-quality-requirements",
      "Complete the visual",
      "self-review.",
    ].join("\n"),
    [designGovernancePaths.asyncFeedback]: [
      "# Asynchronous feedback",
      "composition-patterns.md#skeleton-to-content-structural-parity",
    ].join("\n"),
    [designGovernancePaths.documentationDesign]: [
      "# Documentation design standards",
      ...requiredDocumentationDesignSections.flatMap((heading) => [
        heading,
        "",
      ]),
      "Resend shadcn/ui Material UI Mantine Adobe Spectrum references cover persistent navigation and contextual table of contents.",
      "Typography and spacing cover prose, code, previews, property controls, Complete component documentation, Accessible light and dark themes, Responsive layouts, Padding, alignment, and table rules, Minimalist visual composition, Automated validation boundaries, and Manual visual review with Visual gate: NOT VERIFIED — browser inspection unavailable.",
    ].join("\n"),
    [designGovernancePaths.visualQualitySkill]: [
      "# Accessibility and visual quality",
      "docs/design/README.md",
      "docs/design/composition-patterns.md",
      "docs/design/documentation-design.md",
      "Inspect existing public components before composing.",
      "Record the visual self-review and documentation design manual visual review.",
      "docs/design/visual-identity.md",
      "Apply route-based, persistent navigation, contextual table of contents, prose, code, previews, and property controls; apply measurable visual standards, AI-generated UI anti-patterns, and the visual quality gate; record browser inspection limitations.",
      "Capture before-and-after screenshots when available, compare Storybook examples, and mark visually unverified runs.",
    ].join("\n"),
    [designGovernancePaths.componentDevelopmentSkill]: [
      "documentation-design.md route-based shared template playground architecture contract/completeness validation design:check docs:check",
    ].join("\n"),
    [designGovernancePaths.designSystemSkill]: [
      "documentation-design.md typography/spacing light and dark themes design:check docs:check",
    ].join("\n"),
    [designGovernancePaths.frontendArchitectureSkill]: [
      "documentation-design.md route-based shared template design:check docs:check",
    ].join("\n"),
    [designGovernancePaths.agents]: [
      "# Nex UI instructions",
      "docs/design/composition-patterns.md",
      "docs/design/visual-identity.md",
      "Inspect existing public components and complete a visual self-review.",
      "Use measurable visual standards, AI-generated UI anti-patterns, and the visual quality gate.",
      "before-and-after screenshots Storybook examples visually unverified",
    ].join("\n"),
  };
}

describe("inspectDesignGovernance", () => {
  it("accepts canonical documents that state every requirement", () => {
    const findings = inspectDesignGovernance(createValidDocuments());

    expect(findings).toEqual([]);
  });

  it("matches phrases wrapped across Markdown lines", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.responsiveComponents] =
      "composition-patterns.md#design-quality-requirements\nvisual\nself-review";

    expect(inspectDesignGovernance(documents)).toEqual([]);
  });

  it("reports a missing or empty required document", () => {
    const documents = createValidDocuments();
    delete documents[designGovernancePaths.asyncFeedback];
    documents[designGovernancePaths.designIndex] = "   ";

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.asyncFeedback} is missing or empty; preserve the canonical design governance documents.`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.designIndex} is missing or empty; preserve the canonical design governance documents.`,
    );
  });

  it("reports missing documentation design sections and reference phrases", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.documentationDesign] = [
      "# Documentation design standards",
      "Resend only without the required sections or references.",
    ].join("\n");

    const findings = inspectDesignGovernance(documents).join("\n");

    expect(findings).toContain(
      'is missing the required design governance section "## Manual visual review"',
    );
    expect(findings).toContain(
      'is missing the required design governance reference "shadcn/ui"',
    );
    expect(findings).toContain(
      'is missing the required design governance reference "Automated validation boundaries"',
    );
  });

  it("reports a skill that omits documentation design references", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.componentDevelopmentSkill] =
      "route-based shared template";
    documents[designGovernancePaths.visualQualitySkill] = documents[
      designGovernancePaths.visualQualitySkill
    ]
      .replace("documentation-design.md", "")
      .replace("manual visual review", "");

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.componentDevelopmentSkill} is missing the required design governance reference "documentation-design.md".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "manual visual review".`,
    );
  });

  it("reports missing visual identity sections and reference phrases", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.visualIdentity] = [
      "# Nex UI visual identity",
      "## Core visual principles",
      "Resend reference without required sections.",
    ].join("\n");

    const findings = inspectDesignGovernance(documents).join("\n");

    expect(findings).toContain(
      'is missing the required design governance section "## Reference analysis: Resend"',
    );
    expect(findings).toContain(
      'is missing the required design governance reference "neutral surfaces"',
    );
  });

  it("reports a skill that omits screenshot evidence and visually unverified reporting", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.visualQualitySkill] = documents[
      designGovernancePaths.visualQualitySkill
    ]
      .replace("before-and-after screenshots", "")
      .replace("visually unverified", "");

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "before-and-after screenshots".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "visually unverified".`,
    );
  });

  it("reports AGENTS instructions that omit Storybook comparison evidence", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.agents] = documents[
      designGovernancePaths.agents
    ].replace("Storybook examples", "");

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.agents} is missing the required design governance reference "Storybook examples".`,
    );
  });

  it("reports missing and duplicated composition requirement sections", () => {
    const documents = createValidDocuments();
    const heading = "### Visual hierarchy";
    documents[designGovernancePaths.compositionPatterns] = documents[
      designGovernancePaths.compositionPatterns
    ]
      .replace(`${heading}\n`, "")
      .replace(
        "### Information density",
        "### Information density\n### Information density",
      );

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.compositionPatterns} is missing the required design governance section "${heading}".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.compositionPatterns} duplicates the design governance section "### Information density".`,
    );
  });

  it("reports missing acceptable and unacceptable example sections", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.compositionPatterns] =
      "# Shared composition patterns";

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.compositionPatterns} is missing the required design governance section "### Acceptable composition".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.compositionPatterns} is missing the required design governance section "### Unacceptable composition".`,
    );
  });

  it("reports a skill that drops pattern inspection and self-review", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.visualQualitySkill] = [
      "# Accessibility and visual quality",
      "docs/design/README.md",
      "docs/design/composition-patterns.md",
    ].join("\n");

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "existing public components".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "visual self-review".`,
    );
  });

  it("reports a skill missing measurable visual gate instructions", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.visualQualitySkill] = [
      "docs/design/README.md",
      "docs/design/composition-patterns.md",
      "Inspect existing public components before composing.",
      "Record the visual self-review.",
    ].join("\n");

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.visualQualitySkill} is missing the required design governance reference "visual quality gate".`,
    );
  });

  it("reports an AGENTS file that omits the canonical design gate", () => {
    const documents = createValidDocuments();
    documents[designGovernancePaths.agents] = "# Nex UI instructions";

    const findings = inspectDesignGovernance(documents);

    expect(findings).toContain(
      `${designGovernancePaths.agents} is missing the required design governance reference "docs/design/composition-patterns.md".`,
    );
    expect(findings).toContain(
      `${designGovernancePaths.agents} is missing the required design governance reference "visual self-review".`,
    );
  });
});

describe("design governance checker process", () => {
  it("returns a failing code and prints findings for an invalid snapshot", () => {
    const errorMessage = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    const result = runCheck(process.cwd(), new Map());

    expect(result).toBe(1);
    expect(errorMessage).toHaveBeenCalledWith(
      "Design governance violations were found:",
    );
    errorMessage.mockRestore();
  });

  it("validates the current package documents", () => {
    const successMessage = vi
      .spyOn(console, "log")
      .mockImplementation(() => undefined);

    const result = runCheck();

    expect(result).toBe(0);
    expect(successMessage).toHaveBeenCalledOnce();
    expect(successMessage).toHaveBeenCalledWith(
      expect.stringContaining("composition quality requirements"),
    );
    successMessage.mockRestore();
  });
});
