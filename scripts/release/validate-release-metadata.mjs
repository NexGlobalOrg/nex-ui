import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import semver from "semver";

/**
 * Lowest release version the repository accepts.
 *
 * @remarks
 * Raise this constant when a higher version is published or explicitly
 * accepted; it prevents a silent downgrade of the package and manifest pair.
 */
export const acceptedReleaseBaseline = "0.13.0";

/**
 * Expected Release Please pull request title pattern for this repository.
 */
export const releasePullRequestTitlePattern =
  "chore(release): release ${version}";

/**
 * Reads version headings from CHANGELOG.md release sections.
 *
 * @param changelog - Complete CHANGELOG.md Markdown.
 * @returns Version strings declared by `## X.Y.Z` headings in file order.
 */
export function changelogVersionHeadings(changelog) {
  const headings = [];
  for (const line of String(changelog ?? "").split(/\r?\n/u)) {
    const match = /^## (\S+)(?:\s+\(.+\))?\s*$/u.exec(line);
    if (!match) continue;
    if (match[1] === "[Unreleased]") continue;
    headings.push(match[1]);
  }
  return headings;
}

/**
 * Validates release metadata against the SemVer and baseline contract.
 *
 * @param options - Parsed release metadata and changelog sources.
 * @param options.packageJson - Parsed package.json contents.
 * @param options.manifest - Parsed `.release-please-manifest.json` contents.
 * @param options.config - Parsed `release-please-config.json` contents.
 * @param options.changelog - Complete CHANGELOG.md Markdown.
 * @returns Actionable findings; an empty array means the metadata is valid.
 */
export function validateReleaseMetadata({
  packageJson,
  manifest,
  config,
  changelog,
}) {
  const findings = [];
  const packageVersion = packageJson?.version;
  const packageName = packageJson?.name;
  const baseline = manifest?.["."];

  if (
    typeof packageVersion !== "string" ||
    semver.valid(packageVersion) !== packageVersion
  ) {
    findings.push(
      `package.json version must be an exact SemVer string: ${String(packageVersion)}.`,
    );
  }
  if (typeof baseline !== "string" || semver.valid(baseline) !== baseline) {
    findings.push(
      `Release Please manifest baseline must be an exact SemVer string: ${String(baseline)}.`,
    );
  }
  if (packageVersion !== baseline) {
    findings.push(
      `package.json version ${String(packageVersion)} must equal the release baseline ${String(baseline)}.`,
    );
  }
  if (
    typeof baseline === "string" &&
    semver.valid(baseline) === baseline &&
    semver.lt(baseline, acceptedReleaseBaseline)
  ) {
    findings.push(
      `Release baseline ${baseline} is below the accepted baseline ${acceptedReleaseBaseline}.`,
    );
  }

  const releasePackage = config?.packages?.["."] ?? {};
  if (releasePackage["package-name"] !== packageName) {
    findings.push(
      `Release Please package-name must match package.json name ${String(packageName)}.`,
    );
  }
  if (releasePackage["release-type"] !== "node") {
    findings.push("Release Please must use the node release type.");
  }
  if (releasePackage["include-v-in-tag"] !== true) {
    findings.push("Release tags must keep the v prefix.");
  }
  if (releasePackage["include-component-in-tag"] !== false) {
    findings.push("Release tags must not include a component prefix.");
  }
  if (releasePackage["skip-changelog"] !== true) {
    findings.push(
      "Release Please must not rewrite the implementation changelog.",
    );
  }
  if (
    releasePackage["pull-request-title-pattern"] !==
    releasePullRequestTitlePattern
  ) {
    findings.push(
      `Release pull request title pattern must remain ${releasePullRequestTitlePattern}.`,
    );
  }
  if (config?.["always-update"] !== true) {
    findings.push(
      "Release Please must always-update release pull requests so the branch stays current with main.",
    );
  }
  if (
    config?.["bootstrap-sha"] !== undefined &&
    !/^[0-9a-f]{40}$/u.test(String(config["bootstrap-sha"]))
  ) {
    findings.push("Release Please bootstrap-sha must be a full commit hash.");
  }

  for (const heading of changelogVersionHeadings(changelog)) {
    if (semver.valid(heading) !== heading) {
      findings.push(`CHANGELOG.md heading is not an exact SemVer: ${heading}.`);
      continue;
    }
    if (
      typeof packageVersion === "string" &&
      semver.valid(packageVersion) === packageVersion &&
      semver.gt(heading, packageVersion)
    ) {
      findings.push(
        `CHANGELOG.md heading ${heading} is newer than the package version ${packageVersion}.`,
      );
    }
  }

  return findings;
}

/**
 * Validates the repository release metadata files.
 *
 * @returns Actionable findings; an empty array means the repository is valid.
 */
export async function inspectReleaseMetadata() {
  const [packageJson, manifest, config, changelog] = await Promise.all([
    readFile("package.json", "utf8").then((value) => JSON.parse(value)),
    readFile(".release-please-manifest.json", "utf8").then((value) =>
      JSON.parse(value),
    ),
    readFile("release-please-config.json", "utf8").then((value) =>
      JSON.parse(value),
    ),
    readFile("CHANGELOG.md", "utf8"),
  ]);
  return validateReleaseMetadata({ packageJson, manifest, config, changelog });
}

/**
 * Reports findings and sets the process exit status when validation fails.
 *
 * @returns Resolves after reporting the release metadata result.
 */
async function main() {
  const findings = await inspectReleaseMetadata();
  if (findings.length > 0) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write("Release metadata matches the accepted baseline.\n");
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await main();
}
