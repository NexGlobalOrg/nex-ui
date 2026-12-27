import { mkdtemp, readdir, readFile, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";

const packageRoot = process.cwd();
const expectedPackageName = "@nexglobalorg/nex-ui";
const expectedRepository = "https://github.com/NexGlobalOrg/nex-ui.git";
const expectedHomepage = "https://nexglobalorg.github.io/nex-ui/";
const expectedBugsUrl = "https://github.com/NexGlobalOrg/nex-ui/issues";
const expectedAuthorName = "NexGlobal";
const expectedAuthorUrl = "https://github.com/NexGlobalOrg";
const expectedRegistry = "https://npm.pkg.github.com";
const npmRegistryDomain = "npmjs.org";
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
const requiredWorkspaceFiles = [
  "LICENSE",
  "README.md",
  "dist/index.js",
  "dist/styles.css",
  "dist/theme-tokens.js",
  "dist/types/index.d.ts",
  "dist/types/themes/theme-tokens.d.ts",
];
const allowedExactPackedFiles = new Set([
  "package/LICENSE",
  "package/README.md",
  "package/package.json",
]);
const allowedProductionPatterns = [
  /^package\/dist\/[^/]+\.js$/u,
  /^package\/dist\/[^/]+\.css$/u,
  /^package\/dist\/types\/.+\.d\.ts$/u,
];
const forbiddenPackedPatterns = [
  { category: "source map", pattern: /\.map$/u },
  {
    category: "test artifact",
    pattern:
      /(?:^|\/)(?:__tests__|__mocks__|tests?|specs?|fixtures?)(?:\/|\.|$)/u,
  },
  { category: "environment file", pattern: /(?:^|\/)\.env(?:\.|$)/u },
  {
    category: "credential artifact",
    pattern: /\.(?:key|pem|p12|pfx|p8|crt|cer)$/u,
  },
  {
    category: "development artifact",
    pattern:
      /(?:^|\/)(?:docs?|implementation-plan|\.github|scripts|coverage|node_modules|storybook|showcase)(?:\/|$)/u,
  },
  {
    category: "development configuration",
    pattern:
      /(?:^|\/)(?:tsconfig[^/]*\.json|vite\.config\.[a-z]+|eslint\.config\.[a-z]+|stylelint\.config\.[a-z]+|vitest\.config\.[a-z]+|package-lock\.json|pnpm-lock\.yaml|yarn\.lock|\.npmrc|\.prettierignore|\.gitignore)$/u,
  },
  {
    category: "source artifact",
    pattern: /(?:\.(?:tsx|jsx|mjs|cjs)$)|(?<!\.d)\.ts$/u,
  },
];

/**
 * Reads one file from the generated package tarball as UTF-8 text.
 *
 * @param archivePath - Absolute path to the packed tarball.
 * @param fileName - Tarball entry name to extract.
 * @returns Extracted text content.
 * @throws {Error} When tar cannot read the entry.
 */
function readPackedFile(archivePath, fileName) {
  const result = spawnSync("tar", ["-xOf", archivePath, fileName], {
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(
      `Could not read ${fileName} from package tarball:\n${result.stderr}`,
    );
  }

  return result.stdout;
}

/**
 * Determines whether one tarball entry belongs to the production allowlist.
 *
 * @param fileName - Tarball entry name without a directory suffix.
 * @returns Whether the exact path or production artifact pattern is allowed.
 */
function isAllowedPackedFile(fileName) {
  if (allowedExactPackedFiles.has(fileName)) return true;
  return allowedProductionPatterns.some((pattern) => pattern.test(fileName));
}

/**
 * Classifies packed tarball entries against production and forbidden rules.
 *
 * @param packedFiles - File entries reported by tar for the package tarball.
 * @returns Actionable findings for missing, forbidden, or unexpected entries.
 */
export function inspectPackedFileSet(packedFiles) {
  const findings = [];

  for (const requiredFile of requiredPackedFiles) {
    if (!packedFiles.includes(requiredFile)) {
      findings.push(`Package tarball is missing ${requiredFile}.`);
    }
  }

  for (const fileName of packedFiles) {
    const forbidden = forbiddenPackedPatterns.find(({ pattern }) =>
      pattern.test(fileName),
    );
    if (forbidden !== undefined) {
      findings.push(
        `Forbidden ${forbidden.category} in package tarball: ${fileName}.`,
      );
      continue;
    }
    if (!isAllowedPackedFile(fileName)) {
      findings.push(`Unexpected file in package tarball: ${fileName}.`);
    }
  }

  return findings;
}

/**
 * Validates required production metadata in the packed package manifest.
 *
 * @param packageJson - Parsed package.json received by consumers.
 * @returns Actionable metadata and publishing-contract findings.
 */
export function validatePackageMetadata(packageJson) {
  const findings = [];
  /**
   * Adds a finding when a required text metadata field is blank.
   *
   * @param value - Candidate metadata value.
   * @param message - Finding emitted for an invalid value.
   * @returns No value; mutates the findings list.
   */
  const requireText = (value, message) => {
    if (typeof value !== "string" || value.trim().length === 0) {
      findings.push(message);
    }
  };

  if (packageJson.name !== expectedPackageName) {
    findings.push(`Package name must be ${expectedPackageName}.`);
  }
  if (
    typeof packageJson.version !== "string" ||
    !/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u.test(packageJson.version)
  ) {
    findings.push("Package version must be a valid semantic version.");
  }
  if (typeof packageJson.private === "boolean" && packageJson.private) {
    findings.push("Package must not be private.");
  }
  requireText(packageJson.description, "Package description is required.");
  const hasKeywords =
    Array.isArray(packageJson.keywords) &&
    packageJson.keywords.length > 0 &&
    packageJson.keywords.every(
      (keyword) => typeof keyword === "string" && keyword.trim().length > 0,
    );
  if (!hasKeywords) {
    findings.push("Package keywords must be a non-empty list of strings.");
  }
  if (packageJson.homepage !== expectedHomepage) {
    findings.push(
      "Package homepage must identify the verified Nex UI documentation site.",
    );
  }
  if (
    packageJson.repository?.type !== "git" ||
    packageJson.repository?.url !== expectedRepository
  ) {
    findings.push("Package repository must identify the Nex UI repository.");
  }
  if (packageJson.bugs?.url !== expectedBugsUrl) {
    findings.push("Package bugs URL must identify the Nex UI issues.");
  }
  if (
    packageJson.author?.name !== expectedAuthorName ||
    packageJson.author?.url !== expectedAuthorUrl
  ) {
    findings.push("Package author must identify the Nex UI owner.");
  }
  if (packageJson.license !== "UNLICENSED") {
    findings.push("Package license must remain UNLICENSED.");
  }
  if (packageJson.type !== "module") {
    findings.push("Package must declare type module.");
  }
  if (packageJson.publishConfig?.registry !== expectedRegistry) {
    findings.push("Package publish registry must be GitHub Packages.");
  }
  if (packageJson.publishConfig?.access !== "public") {
    findings.push("Package publishConfig must declare public access.");
  }
  if (referencesNpmRegistry(packageJson.publishConfig)) {
    findings.push(
      "Package publishConfig must not reference the npmjs registry.",
    );
  }
  const requiredFiles = ["dist", "README.md", "LICENSE"];
  if (
    !Array.isArray(packageJson.files) ||
    !requiredFiles.every((file) => packageJson.files.includes(file))
  ) {
    findings.push(
      "Package files allowlist must include dist, README.md, and LICENSE.",
    );
  }
  if (
    !Array.isArray(packageJson.sideEffects) ||
    !packageJson.sideEffects.includes("**/*.css")
  ) {
    findings.push("Package sideEffects must preserve CSS side effects.");
  }
  if (
    packageJson.peerDependencies?.react === undefined ||
    packageJson.peerDependencies?.["react-dom"] === undefined
  ) {
    findings.push("Package must declare React and React DOM peers.");
  }
  if (
    typeof packageJson.dependencies !== "object" ||
    packageJson.dependencies === null ||
    Object.keys(packageJson.dependencies).length === 0
  ) {
    findings.push("Package must declare production dependencies.");
  }
  requireText(packageJson.engines?.node, "Package must declare Node engines.");
  return findings;
}

/**
 * Reports whether publish configuration targets the npm registry host.
 *
 * @param configuration - Package publish configuration value to inspect.
 * @returns Whether any configuration key or string value uses the npm host.
 */
function referencesNpmRegistry(configuration) {
  if (typeof configuration !== "object" || configuration === null) return false;
  return Object.entries(configuration).some(([name, value]) =>
    [name, typeof value === "string" ? value : ""].some(usesNpmRegistryHost),
  );
}

/**
 * Compares resolved hostname labels instead of substring-matching a URL.
 *
 * @param text - Publish configuration key or string value to inspect.
 * @returns Whether the text resolves to the npm registry host.
 */
function usesNpmRegistryHost(text) {
  for (const candidate of [text, `https://${text}`]) {
    let hostname;
    try {
      hostname = new URL(candidate, "https://registry.invalid").hostname;
    } catch {
      continue;
    }
    const labelSuffix = hostname.split(".").slice(-2).join(".");
    if (labelSuffix === npmRegistryDomain) return true;
  }
  return false;
}

/**
 * Validates public export targets against the packed artifact file set.
 *
 * @param packageJson - Parsed package.json with the public export map.
 * @param packedFiles - File entries present in the package tarball.
 * @returns Actionable export-map or target-resolution findings.
 */
export function validateExportMap(packageJson, packedFiles) {
  const findings = [];
  const rootExport = packageJson.exports?.["."];
  const themeTokensExport = packageJson.exports?.["./theme-tokens"];
  const stylesheetExport = packageJson.exports?.["./styles.css"];

  if (
    rootExport?.import !== "./dist/index.js" ||
    rootExport?.types !== "./dist/types/index.d.ts"
  ) {
    findings.push(
      "Root export must expose ./dist/index.js and ./dist/types/index.d.ts.",
    );
  }
  if (
    themeTokensExport?.import !== "./dist/theme-tokens.js" ||
    themeTokensExport?.types !== "./dist/types/themes/theme-tokens.d.ts"
  ) {
    findings.push(
      "Theme-token export must expose ./dist/theme-tokens.js and ./dist/types/themes/theme-tokens.d.ts.",
    );
  }
  if (stylesheetExport !== "./dist/styles.css") {
    findings.push("Stylesheet export must expose ./dist/styles.css.");
  }

  const exportTargets = [
    rootExport?.import,
    rootExport?.types,
    themeTokensExport?.import,
    themeTokensExport?.types,
    stylesheetExport,
  ].filter((target) => typeof target === "string");
  for (const target of exportTargets) {
    const packedPath = `package/${target.replace(/^\.\//u, "")}`;
    if (!packedFiles.includes(packedPath)) {
      findings.push(
        `Package export target is missing from tarball: ${target}.`,
      );
    }
  }

  return findings;
}

/**
 * Validates packed README and license documentation content.
 *
 * @param packageJson - Parsed package.json used for identity checks.
 * @param readme - Packed README.md content.
 * @param license - Packed LICENSE content.
 * @returns Actionable documentation content findings.
 */
export function validateDocumentationFiles(packageJson, readme, license) {
  const findings = [];
  if (readme.trim().length === 0) {
    findings.push("Package README.md is empty.");
  }
  if (
    typeof packageJson.name === "string" &&
    !readme.includes(packageJson.name)
  ) {
    findings.push("Package README.md must mention the package name.");
  }
  if (license.trim().length === 0) {
    findings.push("Package LICENSE is empty.");
  }
  if (!license.includes("UNLICENSED")) {
    findings.push("Package LICENSE must state the UNLICENSED status.");
  }
  return findings;
}

/**
 * Verifies public build outputs and the exact allowlisted package tarball.
 *
 * @returns Nonzero when an expected artifact is missing, metadata is invalid,
 * or an unintended or forbidden file is present in the packed package.
 */
async function verifyPackage() {
  const packageJson = JSON.parse(
    await readFile(join(packageRoot, "package.json"), "utf8"),
  );
  const temporaryDirectory = await mkdtemp(join(tmpdir(), "nex-ui-package-"));

  try {
    for (const requiredFile of requiredWorkspaceFiles) {
      const filePath = join(packageRoot, requiredFile);
      const fileInfo = await stat(filePath).catch(() => undefined);

      if (fileInfo === undefined || !fileInfo.isFile() || fileInfo.size === 0) {
        throw new Error(`Missing or empty package artifact: ${requiredFile}.`);
      }
    }

    const packResult = spawnSync(
      "pnpm",
      ["pack", "--pack-destination", temporaryDirectory],
      {
        cwd: packageRoot,
        encoding: "utf8",
      },
    );

    if (packResult.status !== 0) {
      throw new Error(
        `pnpm pack failed:\n${packResult.stdout}\n${packResult.stderr}`,
      );
    }

    const packageFiles = await readdir(temporaryDirectory);
    const archiveName = packageFiles.find((fileName) =>
      fileName.endsWith(".tgz"),
    );

    if (archiveName === undefined) {
      throw new Error("pnpm pack did not produce a package tarball.");
    }

    const archivePath = join(temporaryDirectory, archiveName);
    const archiveListing = spawnSync("tar", ["-tzf", archivePath], {
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    });

    if (archiveListing.status !== 0) {
      throw new Error(
        `Could not inspect package tarball:\n${archiveListing.stderr}`,
      );
    }

    const packedFiles = archiveListing.stdout
      .split(/\r?\n/u)
      .filter(Boolean)
      .filter((fileName) => !fileName.endsWith("/"));
    const inspectionFindings = inspectPackedFileSet(packedFiles);
    if (inspectionFindings.length > 0) {
      throw new Error(inspectionFindings.join("\n"));
    }

    for (const requiredFile of requiredPackedFiles) {
      if (readPackedFile(archivePath, requiredFile).trim().length === 0) {
        throw new Error(`Packed package artifact is empty: ${requiredFile}.`);
      }
    }

    const packedPackageJson = JSON.parse(
      readPackedFile(archivePath, "package/package.json"),
    );
    if (
      packedPackageJson.name !== packageJson.name ||
      packedPackageJson.version !== packageJson.version
    ) {
      throw new Error(
        "Packed package identity does not match the source package manifest.",
      );
    }
    const metadataFindings = validatePackageMetadata(packedPackageJson);
    const exportFindings = validateExportMap(packedPackageJson, packedFiles);
    const documentationFindings = validateDocumentationFiles(
      packedPackageJson,
      readPackedFile(archivePath, "package/README.md"),
      readPackedFile(archivePath, "package/LICENSE"),
    );
    const allFindings = [
      ...metadataFindings,
      ...exportFindings,
      ...documentationFindings,
    ];
    if (allFindings.length > 0) {
      throw new Error(allFindings.join("\n"));
    }

    const { size } = await stat(archivePath);

    console.log(
      `Verified ${packedPackageJson.name}@${packedPackageJson.version}: ${packedFiles.length} production files, ${size} compressed bytes.`,
    );

    return 0;
  } finally {
    await rm(temporaryDirectory, { force: true, recursive: true });
  }
}

/**
 * Determines whether this module is the direct Node CLI entry point.
 *
 * @returns Whether process.argv points at this script.
 */
function isCliEntry() {
  if (process.argv[1] === undefined) return false;
  try {
    return fileURLToPath(import.meta.url) === process.argv[1];
  } catch {
    return false;
  }
}

if (isCliEntry()) {
  try {
    process.exitCode = await verifyPackage();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
