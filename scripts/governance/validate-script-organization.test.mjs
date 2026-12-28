import { describe, expect, it } from "vitest";

import {
  validateScriptOrganization,
  validateScriptPath,
} from "./validate-script-organization.mjs";

describe("script path validation", () => {
  it("accepts categorized kebab-case scripts, tests, and declarations", () => {
    expect(
      validateScriptPath("governance/validate-repository-governance.mjs"),
    ).toEqual([]);
    expect(validateScriptPath("shared/validation-cache.mjs")).toEqual([]);
    expect(
      validateScriptPath("governance/validate-workflow-policy.test.mjs"),
    ).toEqual([]);
    expect(validateScriptPath("design/validate-theme-tokens.d.mts")).toEqual(
      [],
    );
    expect(validateScriptPath("AGENTS.md")).toEqual([]);
  });

  it("rejects root executables, unknown directories, and deep nesting", () => {
    expect(validateScriptPath("validate-root.mjs").join("\n")).toContain(
      "must not live in the scripts root",
    );
    expect(validateScriptPath("misc/validate-thing.mjs").join("\n")).toContain(
      "not an approved category",
    );
    expect(
      validateScriptPath("governance/nested/validate-thing.mjs").join("\n"),
    ).toContain("Keep script nesting shallow");
    expect(
      validateScriptPath("Documentation/validate-thing.mjs").join("\n"),
    ).toContain("Script directory must use kebab-case");
  });

  it("rejects non-kebab names, generic names, and other extensions", () => {
    expect(
      validateScriptPath("governance/validate_thing.mjs").join("\n"),
    ).toContain("Script file name must use kebab-case");
    expect(validateScriptPath("governance/utils.mjs").join("\n")).toContain(
      "generic name",
    );
    expect(
      validateScriptPath("governance/check-skills.mjs").join("\n"),
    ).toContain("generic name");
    expect(validateScriptPath("governance/main.mjs").join("\n")).toContain(
      "generic name",
    );
    expect(
      validateScriptPath("governance/validate-thing.js").join("\n"),
    ).toContain("must end in .mjs or .ts");
  });
});

describe("script inventory validation", () => {
  const paths = [
    "AGENTS.md",
    "governance/validate-orphan.mjs",
    "governance/validate-workflow-policy.mjs",
    "governance/validate-workflow-policy.test.mjs",
    "shared/validation-cache.mjs",
    "design/validate-theme-tokens.d.mts",
  ];
  const scriptTexts = new Map([
    [
      "governance/validate-workflow-policy.mjs",
      'import "../shared/validation-cache.mjs";',
    ],
    ["shared/validation-cache.mjs", "export const cache = true;"],
    [
      "governance/validate-workflow-policy.test.mjs",
      'import "./validate-workflow-policy.mjs";',
    ],
    ["design/validate-theme-tokens.d.mts", "export {};"],
  ]);
  const configurationText =
    '{"lint": "node scripts/governance/validate-workflow-policy.mjs"}';

  it("accepts a complete, referenced inventory", () => {
    expect(
      validateScriptOrganization({
        configurationText,
        paths: paths.filter(
          (path) => path !== "governance/validate-orphan.mjs",
        ),
        scriptTexts,
      }),
    ).toEqual([]);
  });

  it("reports configuration references to missing scripts", () => {
    const findings = validateScriptOrganization({
      configurationText: `${configurationText} node scripts/governance/validate-missing.mjs`,
      paths,
      scriptTexts,
    }).join("\n");

    expect(findings).toContain(
      "Configuration references a missing script: scripts/governance/validate-missing.mjs.",
    );
  });

  it("reports orphaned scripts but ignores tests and declarations", () => {
    const findings = validateScriptOrganization({
      configurationText: "{}",
      paths,
      scriptTexts,
    }).join("\n");

    expect(findings).toContain(
      "Script is not referenced by configuration or code: scripts/governance/validate-orphan.mjs.",
    );
    expect(findings).not.toContain("validate-workflow-policy.test.mjs");
    expect(findings).not.toContain("validate-theme-tokens.d.mts");
    expect(findings).not.toContain("scripts/shared/validation-cache.mjs");
  });
});
