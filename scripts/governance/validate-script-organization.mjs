import { readdir, readFile } from "node:fs/promises";
import { join, relative, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

/**
 * Approved responsibility directories directly under `scripts/`.
 */
export const allowedScriptDirectories = new Set([
  "build",
  "design",
  "documentation",
  "governance",
  "package",
  "release",
  "shared",
]);

const kebabCasePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const forbiddenNamePattern =
  /^(?:check|utils?|helpers?|common|main)(?:-|\.|$)/u;
const declarationFilePattern = /\.d\.mts$/u;
const testFilePattern = /\.test\.(?:mjs|ts)$/u;
const scriptFilePattern = /\.(?:mjs|mts|ts)$/u;
const referenceFilePattern = /^scripts\/[^\s"'`)]+$/u;

/**
 * Reports whether a script path needs a reference from configuration or code.
 *
 * @param path - Script path relative to `scripts/`.
 * @returns Whether the file must be referenced somewhere.
 */
function requiresReference(path) {
  const fileName = path.split("/").at(-1);
  if (fileName === "AGENTS.md") return false;
  if (declarationFilePattern.test(fileName)) return false;
  return !testFilePattern.test(fileName) ? true : false;
}

/**
 * Validates one script path against the organization and naming standard.
 *
 * @param path - Script path relative to `scripts/`.
 * @returns Findings for the path.
 */
export function validateScriptPath(path) {
  const findings = [];
  const segments = path.split("/");
  const fileName = segments.at(-1);
  if (segments.length === 1) {
    if (fileName !== "AGENTS.md") {
      findings.push(
        `Executable script must not live in the scripts root: scripts/${fileName}.`,
      );
    }
    return findings;
  }
  const directory = segments[0];
  if (!allowedScriptDirectories.has(directory)) {
    findings.push(
      `Script directory is not an approved category: scripts/${directory}.`,
    );
  }
  if (!kebabCasePattern.test(directory)) {
    findings.push(
      `Script directory must use kebab-case: scripts/${directory}.`,
    );
  }
  if (segments.length > 2) {
    findings.push(`Keep script nesting shallow: scripts/${path}.`);
  }
  if (fileName === "AGENTS.md") return findings;
  if (!scriptFilePattern.test(fileName)) {
    findings.push(`Script files must end in .mjs or .ts: scripts/${path}.`);
    return findings;
  }
  const stem = fileName
    .replace(/\.(?:mjs|mts|ts)$/u, "")
    .replace(/\.test$/u, "")
    .replace(/\.d$/u, "");
  if (!kebabCasePattern.test(stem)) {
    findings.push(`Script file name must use kebab-case: scripts/${path}.`);
  }
  if (forbiddenNamePattern.test(stem)) {
    findings.push(
      `Script name must state its action instead of a generic name: scripts/${path}.`,
    );
  }
  return findings;
}

/**
 * Validates the script inventory, references, and orphaned tooling.
 *
 * @param options - Inventory and text sources for validation.
 * @param options.paths - Script paths relative to `scripts/`.
 * @param options.configurationText - Concatenated configuration and hook text.
 * @param options.scriptTexts - Script path to source text map.
 * @returns Actionable findings; an empty array means the standard is met.
 */
export function validateScriptOrganization({
  paths,
  configurationText,
  scriptTexts,
}) {
  const findings = [];
  const known = new Set(paths);
  for (const path of paths) {
    findings.push(...validateScriptPath(path));
  }
  for (const match of configurationText.matchAll(
    /scripts\/[A-Za-z0-9_./-]+/gu,
  )) {
    const candidate = match[0].replace(/[.)]+$/u, "");
    if (!referenceFilePattern.test(candidate)) continue;
    const relativePath = candidate.slice("scripts/".length);
    if (
      !known.has(relativePath) &&
      !/[.](?:json|yaml|yml)$/u.test(relativePath)
    ) {
      findings.push(`Configuration references a missing script: ${candidate}.`);
    }
  }
  for (const path of paths) {
    if (!requiresReference(path)) continue;
    const fileName = path.split("/").at(-1);
    const otherTexts = [...scriptTexts.entries()]
      .filter(([other]) => other !== path)
      .map(([, text]) => text)
      .join("\n");
    if (!`${configurationText}\n${otherTexts}`.includes(fileName)) {
      findings.push(
        `Script is not referenced by configuration or code: scripts/${path}.`,
      );
    }
  }
  return findings;
}

/**
 * Reads the repository scripts and configuration for validation.
 *
 * @returns Findings for the repository scripts directory.
 */
export async function inspectScriptOrganization() {
  const directory = "scripts";
  const paths = [];
  const scriptTexts = new Map();
  /**
   * Recursively collects script paths and their sources.
   *
   * @param relativeDirectory - Directory to traverse.
   * @returns Resolves after collecting the directory entries.
   */
  const walk = async (relativeDirectory) => {
    const entries = await readdir(relativeDirectory, { withFileTypes: true });
    for (const entry of entries) {
      const path = relativeDirectory;
      const child = `${path}/${entry.name}`;
      if (entry.isDirectory()) {
        await walk(child);
        continue;
      }
      const scriptPath = relative(join(directory), child).split("\\").join("/");
      paths.push(scriptPath);
      scriptTexts.set(scriptPath, await readFile(child, "utf8"));
    }
  };
  await walk(directory);
  const configurationPaths = [
    "package.json",
    "vitest.config.ts",
    "tsconfig.json",
    "eslint.config.mjs",
    "stylelint.config.mjs",
    "dependency-cruiser.cjs",
    ".husky/pre-commit",
    ".husky/commit-msg",
    ".husky/pre-push",
  ];
  const configurationText = (
    await Promise.all(
      configurationPaths.map((path) => readFile(path, "utf8").catch(() => "")),
    )
  ).join("\n");
  return validateScriptOrganization({
    configurationText,
    paths: paths.sort(),
    scriptTexts,
  });
}

/**
 * Reports findings and sets the process exit status when validation fails.
 *
 * @returns Resolves after reporting the script organization result.
 */
async function main() {
  const findings = await inspectScriptOrganization();
  if (findings.length > 0) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    "Scripts follow the repository organization standard.\n",
  );
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await main();
}
