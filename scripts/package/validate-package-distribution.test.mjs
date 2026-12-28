import { readFile } from "node:fs/promises";

import { describe, expect, it } from "vitest";

import {
  inspectPackedFileSet,
  validateDocumentationFiles,
  validateExportMap,
  validatePackageMetadata,
} from "./validate-package-distribution.mjs";

const requiredPackedFiles = [
  "package/LICENSE",
  "package/README.md",
  "package/package.json",
  "package/dist/index.js",
  "package/dist/styles.css",
  "package/dist/theme-tokens.js",
  "package/dist/types/index.d.ts",
  "package/dist/types/themes/theme-tokens.d.ts",
];

/**
 * Reads the current repository package manifest.
 *
 * @returns Parsed package.json object.
 */
async function readPackageJson() {
  return JSON.parse(await readFile("package.json", "utf8"));
}

describe("package tarball allowlist", () => {
  it("accepts only the production artifact set and direct build chunks", () => {
    expect(
      inspectPackedFileSet([
        ...requiredPackedFiles,
        "package/dist/theme-tokens-C3GM3B3I.js",
        "package/dist/types/components/actions/button.component.d.ts",
      ]),
    ).toEqual([]);
  });

  it("rejects missing, unexpected, and forbidden tarball entries", () => {
    const findings = inspectPackedFileSet([
      ...requiredPackedFiles.filter((file) => file !== "package/LICENSE"),
      "package/CHANGELOG.md",
      "package/dist/index.js.map",
      "package/dist/types/test/example.d.ts",
      "package/dist/source.ts",
      "package/.env",
      "package/scripts/package/validate-package-distribution.mjs",
      "package/docs/implementation-plan/0056-example.md",
    ]).join("\n");

    expect(findings).toContain("missing package/LICENSE");
    expect(findings).toContain(
      "Unexpected file in package tarball: package/CHANGELOG.md",
    );
    expect(findings).toContain(
      "Forbidden source map in package tarball: package/dist/index.js.map",
    );
    expect(findings).toContain(
      "Forbidden test artifact in package tarball: package/dist/types/test/example.d.ts",
    );
    expect(findings).toContain(
      "Forbidden source artifact in package tarball: package/dist/source.ts",
    );
    expect(findings).toContain(
      "Forbidden environment file in package tarball: package/.env",
    );
    expect(findings).toContain(
      "Forbidden development artifact in package tarball: package/scripts/package/validate-package-distribution.mjs",
    );
    expect(findings).toContain(
      "Forbidden development artifact in package tarball: package/docs/implementation-plan/0056-example.md",
    );
  });
});

describe("packed package metadata and exports", () => {
  it("accepts the current production metadata and export map", async () => {
    const packageJson = await readPackageJson();

    expect(validatePackageMetadata(packageJson)).toEqual([]);
    expect(
      validateExportMap(packageJson, [
        ...requiredPackedFiles,
        "package/dist/theme-tokens-C3GM3B3I.js",
      ]),
    ).toEqual([]);
  });

  it("rejects missing metadata, wrong license, and registry drift", async () => {
    const packageJson = await readPackageJson();
    const invalid = {
      ...packageJson,
      author: { name: "", url: "" },
      bugs: { url: "https://example.test/issues" },
      description: " ",
      files: ["dist"],
      homepage: "https://example.test",
      keywords: [],
      license: "MIT",
      peerDependencies: {},
      publishConfig: {
        access: "restricted",
        registry: "https://registry.npmjs.org",
      },
      sideEffects: [],
      type: "commonjs",
    };
    const findings = validatePackageMetadata(invalid).join("\n");

    expect(findings).toContain("Package description is required.");
    expect(findings).toContain(
      "Package keywords must be a non-empty list of strings.",
    );
    expect(findings).toContain(
      "Package homepage must identify the verified Nex UI documentation site.",
    );
    expect(findings).toContain(
      "Package author must identify the Nex UI owner.",
    );
    expect(findings).toContain("Package license must remain UNLICENSED.");
    expect(findings).toContain("Package must declare type module.");
    expect(findings).toContain(
      "Package publish registry must be GitHub Packages.",
    );
    expect(findings).toContain(
      "Package publishConfig must declare public access.",
    );
    expect(findings).toContain(
      "Package files allowlist must include dist, README.md, and LICENSE.",
    );
    expect(findings).toContain(
      "Package sideEffects must preserve CSS side effects.",
    );
    expect(findings).toContain(
      "Package must declare React and React DOM peers.",
    );
  });

  it("matches npm registry configuration by host instead of URL substrings", async () => {
    const packageJson = await readPackageJson();
    const npmRegistryConfiguration = validatePackageMetadata({
      ...packageJson,
      publishConfig: {
        ...packageJson.publishConfig,
        "//registry.npmjs.org/:_authToken": "secret",
      },
    }).join("\n");
    expect(npmRegistryConfiguration).toContain(
      "Package publishConfig must not reference the npmjs registry.",
    );

    const githubPackagesPath = validatePackageMetadata({
      ...packageJson,
      publishConfig: {
        ...packageJson.publishConfig,
        registry: `${packageJson.publishConfig.registry}/npmjs.org`,
      },
    }).join("\n");
    expect(githubPackagesPath).not.toContain(
      "Package publishConfig must not reference the npmjs registry.",
    );
  });

  it("rejects missing export targets and absent packed files", async () => {
    const packageJson = await readPackageJson();
    const missingThemeExport = {
      ...packageJson,
      exports: {
        ".": packageJson.exports["."],
        "./styles.css": packageJson.exports["./styles.css"],
      },
    };
    const exportFindings = validateExportMap(
      missingThemeExport,
      requiredPackedFiles,
    ).join("\n");
    expect(exportFindings).toContain(
      "Theme-token export must expose ./dist/theme-tokens.js and ./dist/types/themes/theme-tokens.d.ts.",
    );

    const missingTargetFindings = validateExportMap(
      packageJson,
      requiredPackedFiles.filter((file) => file !== "package/dist/index.js"),
    ).join("\n");
    expect(missingTargetFindings).toContain(
      "Package export target is missing from tarball: ./dist/index.js.",
    );
  });
});

describe("packed documentation content", () => {
  it("accepts a named README and explicit UNLICENSED license", async () => {
    const packageJson = await readPackageJson();

    expect(
      validateDocumentationFiles(
        packageJson,
        "# @nexglobalorg/nex-ui",
        "UNLICENSED\n\nNo license is granted.",
      ),
    ).toEqual([]);
  });

  it("rejects empty documentation or missing UNLICENSED status", async () => {
    const packageJson = await readPackageJson();
    const findings = validateDocumentationFiles(
      packageJson,
      "",
      "Proprietary notice.",
    ).join("\n");

    expect(findings).toContain("Package README.md is empty.");
    expect(findings).toContain(
      "Package LICENSE must state the UNLICENSED status.",
    );
  });
});
