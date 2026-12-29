import { describe, expect, it } from "vitest";

import {
  acceptedReleaseBaseline,
  changelogVersionHeadings,
  validateReleaseMetadata,
} from "./validate-release-metadata.mjs";

/**
 * Builds consistent release metadata fixtures for one version.
 *
 * @param version - Package and manifest version used by the fixture.
 * @returns Parsed package, manifest, configuration, and changelog sources.
 */
function validMetadata(version = acceptedReleaseBaseline) {
  return {
    packageJson: { name: "@nexglobalorg/nex-ui", version },
    manifest: { ".": version },
    config: {
      "always-update": true,
      packages: {
        ".": {
          "include-component-in-tag": false,
          "include-v-in-tag": true,
          "package-name": "@nexglobalorg/nex-ui",
          "pull-request-title-pattern": "chore(release): release ${version}",
          "release-type": "node",
          "skip-changelog": true,
        },
      },
    },
    changelog: [
      "# Changelog",
      "",
      "## [Unreleased]",
      "",
      "- entry",
      "",
      "## 0.3.1 (unreleased)",
      "",
      "- older entry",
      "",
      "## 0.1.0",
      "",
      "- first entry",
      "",
    ].join("\n"),
  };
}

describe("release metadata validation", () => {
  it("accepts consistent package, manifest, configuration, and changelog metadata", () => {
    expect(validateReleaseMetadata(validMetadata())).toEqual([]);
    for (const version of ["0.13.1", "0.14.0", "1.0.0", "0.14.0-rc.1"]) {
      expect(validateReleaseMetadata(validMetadata(version))).toEqual([]);
    }
  });

  it("rejects invalid SemVer and disagreeing baselines", () => {
    for (const invalidVersion of ["0.13", "01.2.3", "1.2.3.4", "latest"]) {
      const metadata = validMetadata(invalidVersion);
      const findings = validateReleaseMetadata({
        ...metadata,
        manifest: { ".": invalidVersion },
      }).join("\n");

      expect(findings).toContain(
        `package.json version must be an exact SemVer string: ${invalidVersion}.`,
      );
      expect(findings).toContain(
        `Release Please manifest baseline must be an exact SemVer string: ${invalidVersion}.`,
      );
    }
    const findings = validateReleaseMetadata({
      ...validMetadata("0.13"),
      manifest: { ".": "0.1" },
    }).join("\n");

    expect(findings).toContain(
      "package.json version must be an exact SemVer string: 0.13.",
    );
    expect(findings).toContain(
      "Release Please manifest baseline must be an exact SemVer string: 0.1.",
    );
    expect(findings).toContain(
      "package.json version 0.13 must equal the release baseline 0.1.",
    );
  });

  it("rejects package and manifest versions that disagree for valid increments", () => {
    for (const [packageVersion, manifestVersion] of [
      ["0.13.1", "0.13.0"],
      ["0.14.0", "0.13.1"],
      ["1.0.0", "0.14.0"],
    ]) {
      const metadata = validMetadata(packageVersion);
      metadata.manifest = { ".": manifestVersion };
      expect(validateReleaseMetadata(metadata).join("\n")).toContain(
        `package.json version ${packageVersion} must equal the release baseline ${manifestVersion}.`,
      );
    }
  });

  it("rejects a baseline below the accepted release version", () => {
    const findings = validateReleaseMetadata(validMetadata("0.12.0")).join(
      "\n",
    );

    expect(findings).toContain(
      `Release baseline 0.12.0 is below the accepted baseline ${acceptedReleaseBaseline}.`,
    );
  });

  it("rejects inconsistent Release Please configuration", () => {
    const metadata = validMetadata();
    metadata.config.packages["."]["package-name"] = "@other/nex-ui";
    metadata.config.packages["."]["release-type"] = "python";
    metadata.config.packages["."]["include-v-in-tag"] = false;
    metadata.config.packages["."]["include-component-in-tag"] = true;
    metadata.config.packages["."]["skip-changelog"] = false;
    metadata.config.packages["."]["pull-request-title-pattern"] =
      "release ${version}";
    metadata.config["bootstrap-sha"] = "not-a-sha";
    metadata.config["always-update"] = false;
    const findings = validateReleaseMetadata(metadata).join("\n");

    expect(findings).toContain(
      "Release Please package-name must match package.json name @nexglobalorg/nex-ui.",
    );
    expect(findings).toContain(
      "Release Please must use the node release type.",
    );
    expect(findings).toContain("Release tags must keep the v prefix.");
    expect(findings).toContain(
      "Release tags must not include a component prefix.",
    );
    expect(findings).toContain(
      "Release Please must not rewrite the implementation changelog.",
    );
    expect(findings).toContain(
      "Release pull request title pattern must remain chore(release): release ${version}.",
    );
    expect(findings).toContain(
      "Release Please bootstrap-sha must be a full commit hash.",
    );
    expect(findings).toContain(
      "Release Please must always-update release pull requests so the branch stays current with main.",
    );
  });

  it("rejects invalid or future changelog version headings", () => {
    const metadata = validMetadata();
    metadata.changelog = [
      "# Changelog",
      "",
      "## 0.14.0",
      "",
      "## 0.13",
      "",
      "## 0.13.0",
      "",
    ].join("\n");
    const findings = validateReleaseMetadata(metadata).join("\n");

    expect(findings).toContain(
      "CHANGELOG.md heading 0.14.0 is newer than the package version 0.13.0.",
    );
    expect(findings).toContain(
      "CHANGELOG.md heading is not an exact SemVer: 0.13.",
    );
    expect(changelogVersionHeadings(metadata.changelog)).toEqual([
      "0.14.0",
      "0.13",
      "0.13.0",
    ]);
    expect(changelogVersionHeadings("## [Unreleased]\n## 0.1.0\n")).toEqual([
      "0.1.0",
    ]);
  });
});
