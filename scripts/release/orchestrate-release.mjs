import { spawnSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { readFile } from "node:fs/promises";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { Errors, GitHub, Manifest } from "release-please";
import semver from "semver";

import { acceptedReleaseBaseline } from "./validate-release-metadata.mjs";

const TARGET_BRANCH = "main";
const CONFIG_FILE = "release-please-config.json";
const MANIFEST_FILE = ".release-please-manifest.json";
const PACKAGE_JSON_PATH = "package.json";
const DEFAULT_REPOSITORY = "NexGlobalOrg/nex-ui";
const PACKAGE_NAME = "@nexglobalorg/nex-ui";
const REGISTRY_METADATA_URL =
  "https://npm.pkg.github.com/@nexglobalorg%2Fnex-ui";
const HTTP_NOT_FOUND = 404;

/**
 * Writes one GitHub Actions step output.
 *
 * @param name - Output name consumed by downstream jobs.
 * @param value - Single-line output value.
 * @returns No value; appends to GITHUB_OUTPUT or prints locally.
 */
function writeActionOutput(name, value) {
  const outputPath = process.env.GITHUB_OUTPUT;
  if (outputPath === undefined || outputPath.length === 0) {
    console.log(`${name}=${value}`);
    return;
  }
  appendFileSync(outputPath, `${name}=${value}\n`, "utf8");
}

/**
 * Reads a required environment variable without logging its value.
 *
 * @param name - Environment variable required by the release step.
 * @returns The non-empty environment value.
 * @throws {Error} When the variable is absent or blank.
 */
function requireEnvironment(name) {
  const value = process.env[name];
  const hasValue = value !== undefined && value.trim().length > 0;
  if (!hasValue) {
    throw new Error(`Missing required environment variable: ${name}.`);
  }
  return value;
}

/**
 * Creates the Release Please manifest client for the repository main branch.
 *
 * @param token - GitHub token used for release API access.
 * @param repository - Owner/repository slug; defaults to the Actions repository.
 * @returns A Release Please manifest bound to main and committed config files.
 * @throws {Error} When the repository slug or GitHub token is invalid.
 */
export async function createReleaseManifest(
  token,
  repository = process.env.GITHUB_REPOSITORY ?? DEFAULT_REPOSITORY,
) {
  const [owner, repo] = repository.split("/");
  const hasValidRepository =
    owner !== undefined &&
    owner.length > 0 &&
    repo !== undefined &&
    repo.length > 0;
  if (!hasValidRepository) {
    throw new Error(`Invalid GitHub repository slug: ${repository}.`);
  }
  const github = await GitHub.create({ owner, repo, token });
  return Manifest.fromManifest(
    github,
    TARGET_BRANCH,
    CONFIG_FILE,
    MANIFEST_FILE,
  );
}

/**
 * Resolves the accepted release baseline from the package and manifest pair.
 *
 * @param options - Versions read from the checked-out repository.
 * @param options.packageVersion - Version declared in `package.json`.
 * @param options.manifestVersion - Baseline declared in the release manifest.
 * @returns The accepted baseline version.
 * @throws {Error} When either version is not an exact SemVer or they differ.
 */
export function resolveReleaseBaseline({ packageVersion, manifestVersion }) {
  const hasValidPackageVersion =
    typeof packageVersion === "string" &&
    semver.valid(packageVersion) === packageVersion;
  if (!hasValidPackageVersion) {
    throw new Error(
      `package.json version must be an exact SemVer string: ${String(packageVersion)}.`,
    );
  }
  if (manifestVersion !== packageVersion) {
    throw new Error(
      `Release baseline ${String(manifestVersion)} must equal package.json version ${packageVersion}.`,
    );
  }
  return packageVersion;
}

/**
 * Resolves the accepted release floor used by plan, publish, and finalize guards.
 *
 * @param options - Versions read from the checked-out repository.
 * @param options.packageVersion - Version declared in `package.json`.
 * @param options.manifestVersion - Baseline declared in the release manifest.
 * @param options.acceptedBaseline - Lowest version the repository accepts.
 * @returns The accepted release floor.
 * @throws {Error} When package/manifest metadata is invalid, mismatched, or
 * below the accepted floor.
 */
export function resolvePlanBaseline({
  packageVersion,
  manifestVersion,
  acceptedBaseline = acceptedReleaseBaseline,
}) {
  const packageBaseline = resolveReleaseBaseline({
    manifestVersion,
    packageVersion,
  });
  const hasValidAcceptedBaseline =
    typeof acceptedBaseline === "string" &&
    semver.valid(acceptedBaseline) === acceptedBaseline;
  if (!hasValidAcceptedBaseline) {
    throw new Error(
      `Accepted release baseline must be an exact SemVer string: ${String(acceptedBaseline)}.`,
    );
  }
  if (semver.lt(packageBaseline, acceptedBaseline)) {
    throw new Error(
      `Package version ${packageBaseline} must not be below the accepted baseline ${acceptedBaseline}.`,
    );
  }
  return acceptedBaseline;
}

/**
 * Requires a proposed release version to be valid and above the baseline.
 *
 * @param version - Proposed release version.
 * @param baseline - Accepted baseline version, or undefined when unknown.
 * @returns The validated version.
 * @throws {Error} When the version is invalid or would downgrade the baseline.
 */
export function assertReleaseAdvancesBaseline(version, baseline) {
  const hasValidVersion =
    typeof version === "string" && semver.valid(version) === version;
  if (!hasValidVersion) {
    throw new Error(
      `Proposed release version must be an exact SemVer string: ${String(version)}.`,
    );
  }
  const hasBaseline =
    typeof baseline === "string" && semver.valid(baseline) === baseline;
  if (hasBaseline && !semver.gt(version, baseline)) {
    throw new Error(
      `Proposed release version ${version} must be greater than the accepted baseline ${baseline}.`,
    );
  }
  return version;
}

/**
 * Evaluates eligible releases or updates the Release Please release PR.
 *
 * @param manifest - Release Please manifest client.
 * @param options - Evaluation mode and output writer.
 * @param options.dryRun - Whether to avoid release PR and release mutations.
 * @param options.output - Step-output writer; defaults to GitHub actions output.
 * @returns Release candidate or PR evaluation details.
 * @throws {Error} When multiple simultaneous candidate releases are found.
 */
export async function planRelease(manifest, options = {}) {
  const dryRun = options.dryRun === true;
  const output = options.output ?? writeActionOutput;
  if (options.baseline !== undefined) {
    output("baseline", options.baseline);
  }
  const releases = await manifest.buildReleases();
  if (releases.length > 1) {
    throw new Error("Expected at most one pending release candidate.");
  }
  const release = releases[0];
  if (release !== undefined) {
    const version = release.tag.version.toString();
    const tagName = release.tag.toString();
    assertReleaseAdvancesBaseline(version, options.baseline);
    output("has_release", "true");
    output("version", version);
    output("tag_name", tagName);
    console.log(
      `${dryRun ? "Dry run release candidate" : "Release candidate"}: ${tagName}`,
    );
    return { hasRelease: true, notes: release.notes, tagName, version };
  }
  const pullRequests = await manifest.buildPullRequests();
  if (pullRequests.length > 1) {
    throw new Error("Expected at most one Release Please pull request.");
  }
  const pullRequest = pullRequests[0];
  if (pullRequest !== undefined) {
    const version = pullRequest.version?.toString();
    if (version !== undefined) {
      assertReleaseAdvancesBaseline(version, options.baseline);
    }
    console.log(
      `${dryRun ? "Dry run release PR" : "Release PR"}: ${pullRequest.title.toString()}${version === undefined ? "" : ` (${version})`}`,
    );
    if (!dryRun) {
      const created = await manifest.createPullRequests();
      const pullRequestNumber = Array.isArray(created)
        ? created.find((value) => Number.isInteger(value) && value > 0)
        : undefined;
      const branchName = pullRequest.headRefName;
      if (typeof branchName === "string" && branchName.length > 0) {
        output("release_pr_branch", branchName);
      }
      if (pullRequestNumber !== undefined) {
        output("release_pr_number", String(pullRequestNumber));
      }
    }
  } else {
    console.log("No eligible release changes were found.");
  }
  output("has_release", "false");
  return { hasRelease: false };
}

/**
 * Verifies the checked-out package manifest matches the planned release.
 *
 * @param manifest - Parsed package manifest from the checked-out commit.
 * @param expected - Version, tag, and baseline determined by the plan job.
 * @param expected.version - Semantic version expected in package.json.
 * @param expected.tagName - Git tag expected for the version.
 * @param expected.baseline - Accepted baseline the version must exceed.
 * @returns No value; throws when package identity or version does not match.
 * @throws {Error} When package name, version, or tag synchronization fails.
 */
export function verifyReleaseVersion(manifest, { version, tagName, baseline }) {
  assertReleaseAdvancesBaseline(version, baseline);
  const expectedTag = `v${version}`;
  if (manifest.name !== PACKAGE_NAME) {
    throw new Error(`Unexpected package name: ${String(manifest.name)}.`);
  }
  if (manifest.version !== version) {
    throw new Error(
      `package.json version ${String(manifest.version)} does not match planned release ${version}.`,
    );
  }
  if (tagName !== expectedTag) {
    throw new Error(
      `Release tag ${tagName} does not match package version ${version}.`,
    );
  }
}

/**
 * Checks whether a package version already exists in GitHub Packages.
 *
 * @param version - Exact release version to query.
 * @param options - Registry fetch transport and authentication token.
 * @param options.token - GitHub token used to read package metadata.
 * @param options.fetchImpl - Optional fetch implementation for isolated tests.
 * @returns Whether the registry already exposes the version.
 * @throws {Error} When the registry returns an unexpected error or invalid body.
 */
export async function isVersionPublished(version, options) {
  const token = options.token;
  const hasToken = token !== undefined && token.trim().length > 0;
  if (!hasToken) {
    throw new Error("Missing token for GitHub Packages registry lookup.");
  }
  const fetchImpl = options.fetchImpl ?? fetch;
  const response = await fetchImpl(REGISTRY_METADATA_URL, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });
  if (response.status === HTTP_NOT_FOUND) {
    return false;
  }
  if (!response.ok) {
    throw new Error(
      `GitHub Packages lookup failed with HTTP ${response.status}.`,
    );
  }
  const body = await response.json();
  const versions = body?.versions;
  const hasVersions = typeof versions === "object" && versions !== null;
  return hasVersions && Object.hasOwn(versions, version);
}

/**
 * Publishes the planned package version to GitHub Packages idempotently.
 *
 * @param options - Planned version, token, fetch transport, and command runner.
 * @param options.version - Release version already verified in package.json.
 * @param options.token - GitHub token for registry access.
 * @param options.fetchImpl - Optional fetch implementation for tests.
 * @param options.runCommand - Optional command runner for tests.
 * @returns Publication outcome, or a skip outcome when already published.
 * @throws {Error} When registry lookup or publication fails.
 */
export async function publishRelease(options) {
  assertReleaseAdvancesBaseline(options.version, options.baseline);
  const token =
    options.token ?? process.env.NODE_AUTH_TOKEN ?? process.env.GITHUB_TOKEN;
  const isPublished = await isVersionPublished(options.version, {
    fetchImpl: options.fetchImpl,
    token,
  });
  if (isPublished) {
    console.log(
      `${PACKAGE_NAME}@${options.version} is already published; skipping publish.`,
    );
    return { published: false, skipped: true };
  }
  const runCommand = options.runCommand ?? runCommandSync;
  runCommand("pnpm", ["publish", "--no-git-checks", "--access", "public"]);
  console.log(`${PACKAGE_NAME}@${options.version} published.`);
  return { published: true, skipped: false };
}

/**
 * Creates the Git tag and GitHub Release after successful publication.
 *
 * @param manifest - Release Please manifest client.
 * @param options - Expected release metadata and dry-run mode.
 * @param options.version - Version determined by the plan job.
 * @param options.tagName - Tag determined by the plan job.
 * @param options.dryRun - Whether to report without mutating GitHub.
 * @returns Created releases or a skip/duplicate outcome.
 * @throws {Error} When the candidate mismatches or GitHub creation fails.
 */
export async function finalizeRelease(manifest, options = {}) {
  const dryRun = options.dryRun === true;
  const releases = await manifest.buildReleases();
  if (releases.length > 1) {
    throw new Error("Expected at most one pending release candidate.");
  }
  const release = releases[0];
  if (release === undefined) {
    console.log("No pending release candidate; release already finalized.");
    return { created: [], skipped: true };
  }
  const version = release.tag.version.toString();
  const tagName = release.tag.toString();
  if (options.version !== undefined && options.version !== version) {
    throw new Error(
      `Pending release ${version} does not match planned version ${options.version}.`,
    );
  }
  if (options.tagName !== undefined && options.tagName !== tagName) {
    throw new Error(
      `Pending release tag ${tagName} does not match planned tag ${options.tagName}.`,
    );
  }
  assertReleaseAdvancesBaseline(version, options.baseline);
  if (dryRun) {
    console.log(
      `Dry run: would create tag ${tagName} and GitHub Release with notes.`,
    );
    return { created: [], skipped: true, tagName, version };
  }
  try {
    const created = await manifest.createReleases();
    console.log(`Created release ${tagName}.`);
    return { created, skipped: false, tagName, version };
  } catch (error) {
    const isDuplicateRelease = error instanceof Errors.DuplicateReleaseError;
    if (isDuplicateRelease) {
      console.log(
        `Release ${tagName} already exists; reconciled release PR state.`,
      );
      return { created: [], duplicate: true, skipped: true, tagName, version };
    }
    throw error;
  }
}

/**
 * Runs one external command synchronously and fails on non-zero exit.
 *
 * @param command - Executable to run.
 * @param args - Arguments passed to the executable.
 * @returns No value; throws when the command fails.
 * @throws {Error} When the command exits non-zero or cannot be started.
 */
function runCommandSync(command, args) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    env: process.env,
    stdio: "inherit",
  });
  if (result.error !== undefined) {
    throw result.error;
  }
  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed with exit status ${String(result.status)}.`,
    );
  }
}

/**
 * Reads the accepted release floor from the checked-out repository files.
 *
 * @returns The validated accepted release floor.
 * @throws {Error} When package.json and the release manifest disagree or the
 * package version is below the accepted release floor.
 */
async function readReleaseBaseline() {
  const [packageJson, manifest] = await Promise.all([
    readFile(PACKAGE_JSON_PATH, "utf8").then((value) => JSON.parse(value)),
    readFile(MANIFEST_FILE, "utf8").then((value) => JSON.parse(value)),
  ]);
  return resolvePlanBaseline({
    manifestVersion: manifest["."],
    packageVersion: packageJson.version,
  });
}

/**
 * Executes one release-pipeline command from environment configuration.
 *
 * @returns No value; throws on invalid command, missing configuration, or
 * failed release operation.
 */
async function runCli() {
  const command = process.argv[2];
  const dryRun =
    process.argv.includes("--dry-run") ||
    process.env.RELEASE_DRY_RUN === "true";

  if (command === "verify-version") {
    const packageJson = JSON.parse(await readFile(PACKAGE_JSON_PATH, "utf8"));
    verifyReleaseVersion(packageJson, {
      baseline: process.env.RELEASE_BASELINE,
      tagName: requireEnvironment("RELEASE_TAG"),
      version: requireEnvironment("RELEASE_VERSION"),
    });
    console.log(
      `Verified ${PACKAGE_NAME}@${packageJson.version} matches ${process.env.RELEASE_TAG}.`,
    );
    return;
  }

  if (command === "plan") {
    const token =
      process.env.GITHUB_TOKEN ??
      process.env.RELEASE_PLEASE_TOKEN ??
      process.env.GH_TOKEN;
    if (token === undefined || token.length === 0) {
      throw new Error("A GitHub token is required for release planning.");
    }
    const manifest = await createReleaseManifest(token);
    const baseline = await readReleaseBaseline();
    await planRelease(manifest, { baseline, dryRun });
    return;
  }

  if (command === "publish") {
    const version = requireEnvironment("RELEASE_VERSION");
    const tagName = requireEnvironment("RELEASE_TAG");
    const packageJson = JSON.parse(await readFile(PACKAGE_JSON_PATH, "utf8"));
    const baseline = process.env.RELEASE_BASELINE;
    verifyReleaseVersion(packageJson, { baseline, tagName, version });
    await publishRelease({ baseline, version });
    return;
  }

  if (command === "finalize") {
    const token =
      process.env.GITHUB_TOKEN ??
      process.env.RELEASE_PLEASE_TOKEN ??
      process.env.GH_TOKEN;
    if (token === undefined || token.length === 0) {
      throw new Error("A GitHub token is required for release finalization.");
    }
    const manifest = await createReleaseManifest(token);
    await finalizeRelease(manifest, {
      baseline: process.env.RELEASE_BASELINE,
      dryRun,
      tagName: process.env.RELEASE_TAG,
      version: process.env.RELEASE_VERSION,
    });
    return;
  }

  throw new Error(
    "Usage: orchestrate-release.mjs <plan|verify-version|publish|finalize> [--dry-run]",
  );
}

const isCliEntry =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === process.argv[1];

if (isCliEntry) {
  try {
    await runCli();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
