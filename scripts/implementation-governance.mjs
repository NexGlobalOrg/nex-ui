import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { readdir, readFile, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { parse as parseYaml } from "yaml";

const rootDirectory = process.cwd();
const recordDirectory = "docs/implementation-plan";
const recordRepository = "nex-ui";
const implementationPattern = /^IMP-(\d{4})$/;
const recordFilenamePattern = /^(\d{4})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const validStatuses = new Set([
  "PLANNED",
  "IN_PROGRESS",
  "BLOCKED",
  "COMPLETED",
  "CANCELLED",
  "SUPERSEDED",
]);
const validTypes = new Set([
  "feature",
  "fix",
  "refactor",
  "performance",
  "architecture",
  "dependency",
  "tooling",
  "documentation",
  "governance",
  "release",
]);
const changelogCategories = new Set([
  "Added",
  "Changed",
  "Deprecated",
  "Removed",
  "Fixed",
  "Security",
]);
const requiredSections = Array.from(
  { length: 38 },
  (_, index) => `## ${index + 1}. `,
);
const validationPlanPattern = /^## \d+\. Validation Plan\s*$/m;
const automatedReleaseSubjectPattern =
  /^chore\(release\): release (\d+\.\d+\.\d+)(?: \(#\d+\))?$/;
const automatedReleaseFiles = new Set([
  "package.json",
  ".release-please-manifest.json",
]);

/**
 * Validates implementation records and their Unreleased changelog references.
 *
 * @remarks
 * The supplied file map is the complete view being validated. Callers can
 * provide worktree files for lint or index blobs for staged-snapshot checks.
 *
 * @param inputFiles - Repository-relative paths and their exact contents.
 * @returns Actionable governance findings; an empty array means the view passes.
 */
export function validateImplementationDocuments(inputFiles) {
  const files =
    inputFiles instanceof Map
      ? inputFiles
      : new Map(Object.entries(inputFiles));
  const findings = [];
  const records = new Map();
  const recordPrefix = `${recordDirectory}/`;

  for (const [filePath, contents] of files) {
    if (!filePath.startsWith(recordPrefix)) continue;
    const name = basename(filePath);
    if (name === "README.md" || name === "TEMPLATE.md") continue;
    if (!name.endsWith(".md")) continue;
    const parsed = parseImplementationRecord(filePath, contents, findings);
    if (!parsed) continue;
    if (records.has(parsed.metadata.id)) {
      findings.push(
        `${filePath}: duplicate implementation identifier ${parsed.metadata.id}.`,
      );
    } else {
      records.set(parsed.metadata.id, parsed);
    }
  }

  for (const record of records.values()) {
    const relatedItems = Array.isArray(record.metadata.related_implementations)
      ? record.metadata.related_implementations
      : [];
    for (const related of relatedItems) {
      const localReference = related.includes(":")
        ? related === `${recordRepository}:${record.metadata.id}`
        : records.has(related);
      if (!localReference && !isQualifiedImplementationReference(related)) {
        findings.push(
          `${record.path}: invalid related implementation reference ${related}.`,
        );
      } else if (!related.includes(":") && !records.has(related)) {
        findings.push(
          `${record.path}: related implementation ${related} does not exist.`,
        );
      }
    }
  }

  const changelogPath = "CHANGELOG.md";
  const changelog = files.get(changelogPath);
  if (typeof changelog !== "string") {
    findings.push("CHANGELOG.md is missing from the validated snapshot.");
    return findings;
  }

  validateChangelog(changelog, records, files, findings);
  return findings;
}

/**
 * Parses and validates one implementation record's metadata and section shape.
 *
 * @param filePath - Repository-relative record path.
 * @param contents - Complete Markdown document content.
 * @param findings - Shared diagnostics collected by the caller.
 * @returns Parsed record metadata and body, or undefined when frontmatter fails.
 */
function parseImplementationRecord(filePath, contents, findings) {
  const frontmatter = contents.match(
    /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/,
  );
  if (!frontmatter) {
    findings.push(`${filePath}: YAML frontmatter is required.`);
    return undefined;
  }

  let metadata;
  try {
    metadata = parseYaml(frontmatter[1]);
  } catch (error) {
    findings.push(`${filePath}: invalid YAML frontmatter: ${error.message}`);
    return undefined;
  }
  if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
    findings.push(`${filePath}: frontmatter must be a mapping.`);
    return undefined;
  }

  const filename = basename(filePath);
  const filenameMatch = filename.match(recordFilenamePattern);
  const idMatch =
    typeof metadata.id === "string"
      ? metadata.id.match(implementationPattern)
      : undefined;
  if (!filenameMatch) {
    findings.push(
      `${filePath}: use the ####-descriptive-kebab-case-title.md filename form.`,
    );
  }
  if (!idMatch) {
    findings.push(`${filePath}: id must use the IMP-#### format.`);
  } else if (filenameMatch && filenameMatch[1] !== idMatch[1]) {
    findings.push(`${filePath}: filename prefix must match ${metadata.id}.`);
  }

  requireText(metadata.title, "title", filePath, findings);
  if (metadata.repository !== recordRepository) {
    findings.push(`${filePath}: repository must be ${recordRepository}.`);
  }
  if (
    typeof metadata.area !== "string" ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(metadata.area)
  ) {
    findings.push(`${filePath}: area must be a lowercase architectural slug.`);
  }
  if (!validTypes.has(metadata.type)) {
    findings.push(
      `${filePath}: type must be one of ${[...validTypes].join(", ")}.`,
    );
  }
  if (!validStatuses.has(metadata.status)) {
    findings.push(`${filePath}: status is not a supported lifecycle value.`);
  }
  const created = normalizeDate(metadata.created);
  const updated = normalizeDate(metadata.updated);
  const completed =
    metadata.completed === null ? null : normalizeDate(metadata.completed);
  for (const [field, value] of [
    ["created", created],
    ["updated", updated],
  ]) {
    if (!value)
      findings.push(`${filePath}: ${field} must be an actual YYYY-MM-DD date.`);
  }
  if (metadata.completed !== null && !completed) {
    findings.push(
      `${filePath}: completed must be null or an actual YYYY-MM-DD date.`,
    );
  }
  if (created && updated && updated < created) {
    findings.push(`${filePath}: updated cannot precede created.`);
  }
  if (metadata.status === "COMPLETED" && !completed) {
    findings.push(
      `${filePath}: completed records require an actual completion date.`,
    );
  }
  if (metadata.status !== "COMPLETED" && completed) {
    findings.push(
      `${filePath}: completed date is only valid for COMPLETED records.`,
    );
  }
  for (const field of [
    "related_implementations",
    "related_issues",
    "related_pull_requests",
    "related_decisions",
    "affected_versions",
  ]) {
    if (
      !Array.isArray(metadata[field]) ||
      metadata[field].some((item) => typeof item !== "string")
    ) {
      findings.push(`${filePath}: ${field} must be an array of strings.`);
    }
  }
  if (typeof metadata.breaking_change !== "boolean") {
    findings.push(`${filePath}: breaking_change must be boolean.`);
  }

  const body = frontmatter[2];
  if (idMatch && typeof metadata.title === "string") {
    const expectedHeading = `# ${metadata.id} — ${metadata.title}`;
    if (!body.split(/\r?\n/).includes(expectedHeading)) {
      findings.push(
        `${filePath}: first-level heading must match the identifier and title.`,
      );
    }
  }
  for (const section of requiredSections) {
    const match = body.match(new RegExp(`^${escapeRegExp(section)}(.+)$`, "m"));
    if (!match)
      findings.push(
        `${filePath}: missing required section beginning "${section}".`,
      );
  }
  if (!validationPlanPattern.test(body)) {
    findings.push(
      `${filePath}: missing required Validation Plan section (for example "## 39. Validation Plan").`,
    );
  }
  if (
    metadata.status === "COMPLETED" &&
    /<[^>]+>|\b(?:TODO|TBD)\b/i.test(body)
  ) {
    findings.push(
      `${filePath}: completed records cannot retain template placeholders.`,
    );
  }

  return {
    path: filePath,
    metadata,
    body,
  };
}

/**
 * Checks Unreleased entries, implementation links, and record-to-changelog parity.
 *
 * @param changelog - Changelog Markdown from the selected repository snapshot.
 * @param records - Valid records indexed by identifier.
 * @param files - All available files in the selected snapshot.
 * @param findings - Shared diagnostics collected by the caller.
 * @returns No value; appends cross-file findings.
 */
function validateChangelog(changelog, records, files, findings) {
  const lines = changelog.split(/\r?\n/);
  const unreleasedStart = lines.findIndex((line) =>
    /^## \[Unreleased\]\s*$/.test(line),
  );
  if (unreleasedStart < 0) {
    findings.push("CHANGELOG.md must contain a ## [Unreleased] section.");
    return;
  }
  const nextRelease = lines.findIndex(
    (line, index) => index > unreleasedStart && /^## /.test(line),
  );
  const unreleased = lines.slice(
    unreleasedStart + 1,
    nextRelease < 0 ? lines.length : nextRelease,
  );
  const entries = [];
  let category;
  for (let index = 0; index < unreleased.length; index += 1) {
    const line = unreleased[index];
    const heading = line.match(/^### (.+)$/);
    if (heading) {
      category = heading[1];
      if (!changelogCategories.has(category)) {
        findings.push(
          `CHANGELOG.md: unsupported Unreleased category ${category}.`,
        );
      }
      continue;
    }
    const entry = line.match(
      /^- \[(IMP-\d{4}) — ([^\]]+)\]\(([^)]+)\):\s*(.*)$/,
    );
    if (entry) {
      const summaryParts = [entry[4].trim()];
      while (
        index + 1 < unreleased.length &&
        /^\s{2,}\S/.test(unreleased[index + 1])
      ) {
        summaryParts.push(unreleased[index + 1].trim());
        index += 1;
      }
      entries.push({
        id: entry[1],
        title: entry[2],
        link: entry[3],
        description: summaryParts.filter(Boolean).join(" "),
        category,
      });
    } else if (/^- \[IMP-\d{4}\b/.test(line)) {
      findings.push(`CHANGELOG.md: malformed implementation entry: ${line}`);
    }
  }

  const counts = new Map();
  for (const entry of entries) {
    counts.set(entry.id, (counts.get(entry.id) ?? 0) + 1);
    const record = records.get(entry.id);
    if (!record) {
      findings.push(`CHANGELOG.md: ${entry.id} has no implementation record.`);
      continue;
    }
    if (entry.title !== record.metadata.title) {
      findings.push(
        `CHANGELOG.md: ${entry.id} title does not match its record.`,
      );
    }
    if (!entry.category)
      findings.push(`CHANGELOG.md: ${entry.id} must be under a category.`);
    if (
      !entry.description ||
      /^(?:todo|tbd|planned change)$/i.test(entry.description)
    ) {
      findings.push(
        `CHANGELOG.md: ${entry.id} requires a meaningful change summary.`,
      );
    }
    if (
      record.metadata.status === "PLANNED" &&
      !/\bplanned\b/i.test(entry.description)
    ) {
      findings.push(
        `CHANGELOG.md: planned record ${entry.id} must be identified as planned.`,
      );
    }
    if (
      entry.link.startsWith("/") ||
      entry.link.includes("\\") ||
      entry.link.split("/").includes("..")
    ) {
      findings.push(
        `CHANGELOG.md: ${entry.id} link must stay within the repository.`,
      );
      continue;
    }
    const linkedPath = resolve(
      dirname(join(rootDirectory, "CHANGELOG.md")),
      entry.link,
    );
    const relativePath = relative(rootDirectory, linkedPath)
      .split(sep)
      .join("/");
    if (!files.has(relativePath)) {
      findings.push(
        `CHANGELOG.md: ${entry.id} link does not resolve to ${relativePath}.`,
      );
    } else if (relativePath !== record.path) {
      findings.push(
        `CHANGELOG.md: ${entry.id} link points to a different implementation record.`,
      );
    }
  }

  for (const record of records.values()) {
    if (["CANCELLED", "SUPERSEDED"].includes(record.metadata.status)) continue;
    if ((counts.get(record.metadata.id) ?? 0) !== 1) {
      findings.push(
        `CHANGELOG.md: ${record.metadata.id} must have exactly one Unreleased entry.`,
      );
    }
  }
  for (const [id, count] of counts) {
    if (count > 1)
      findings.push(
        `CHANGELOG.md: ${id} appears more than once in Unreleased.`,
      );
  }
}

/**
 * Reads the release version encoded in an automated Release Please subject.
 *
 * @param message - Full commit message text.
 * @returns The semantic version, or null for non-release commits.
 */
export function getAutomatedReleaseVersion(message) {
  const subject = message.trimEnd().split(/\r?\n/u)[0] ?? "";
  const match = subject.match(automatedReleaseSubjectPattern);
  return match?.[1] ?? null;
}

/**
 * Validates a narrowly defined automated Release Please commit.
 *
 * @remarks
 * Release Please writes a single title-only commit to its release PR. This
 * policy accepts only the exact release subject, exact release-manifest files,
 * and matching package/manifest versions; all other commits retain the ordinary
 * commitlint and implementation-record rules.
 *
 * @param options - Commit message, changed files, and release version values.
 * @param options.message - Full release commit message.
 * @param options.changedPaths - Repository-relative changed file paths.
 * @param options.packageVersion - Version parsed from commit package.json.
 * @param options.manifestVersion - Version parsed from release manifest.
 * @returns Actionable release-commit findings.
 */
export function validateAutomatedReleaseCommit({
  message,
  changedPaths,
  packageVersion,
  manifestVersion,
}) {
  const version = getAutomatedReleaseVersion(message);
  if (version === null) return [];
  const findings = [];
  if (packageVersion !== version) {
    findings.push(
      `Automated release commit requires package.json version ${version}.`,
    );
  }
  if (manifestVersion !== version) {
    findings.push(
      `Automated release commit requires .release-please-manifest.json version ${version}.`,
    );
  }
  const changed = new Set(changedPaths);
  for (const requiredPath of automatedReleaseFiles) {
    if (!changed.has(requiredPath)) {
      findings.push(`Automated release commit must update ${requiredPath}.`);
    }
  }
  for (const changedPath of changed) {
    if (!automatedReleaseFiles.has(changedPath)) {
      findings.push(`Automated release commit cannot change ${changedPath}.`);
    }
  }
  return findings;
}

/**
 * Validates one commit's implementation trailer and staged record update.
 *
 * @param options - Commit message, parsed Git trailers, staged paths, and records.
 * @param options.message - Full commit message including its subject and body.
 * @param options.trailers - Canonical trailer lines parsed by Git.
 * @param options.stagedPaths - Paths changed in the index for this commit.
 * @param options.records - Valid implementation records in the staged tree.
 * @returns Actionable commit-traceability findings.
 */
export function validateCommitTraceability({
  message,
  trailers,
  stagedPaths,
  records,
}) {
  const findings = [];
  const lines = message.trimEnd().split(/\r?\n/);
  const subject = lines[0] ?? "";
  const bodyLines = lines.slice(1).filter((line) => !trailers.includes(line));
  const body = bodyLines.join("\n").trim();
  if (!body || /^(?:todo|tbd|describe the change)\.?$/i.test(body)) {
    findings.push("Commit message requires a meaningful body.");
  }
  const implementationTrailers = trailers
    .map((trailer) => trailer.match(/^Implementation:\s*(\S+)\s*$/))
    .filter(Boolean);
  if (implementationTrailers.length !== 1) {
    findings.push(
      "Commit message requires exactly one Implementation: IMP-#### trailer.",
    );
  }
  const identifier = implementationTrailers[0]?.[1];
  if (!identifier || !implementationPattern.test(identifier)) {
    findings.push("Implementation trailer must use the IMP-#### format.");
    return findings;
  }
  const record = records.get(identifier);
  if (!record) {
    findings.push(
      `Commit references ${identifier}, but that record is absent from the staged snapshot.`,
    );
    return findings;
  }
  const expectedPath = record.path;
  if (!stagedPaths.has(expectedPath)) {
    findings.push(
      `${identifier}: its implementation record must be updated in this commit.`,
    );
  }
  for (const trailer of trailers) {
    if (!trailer.startsWith("Related-Implementation:")) continue;
    const value = trailer.slice("Related-Implementation:".length).trim();
    if (!isQualifiedImplementationReference(value)) {
      findings.push(`Invalid Related-Implementation trailer: ${trailer}`);
    }
  }
  if (!subject.trim()) findings.push("Commit subject cannot be empty.");
  return findings;
}

/**
 * Parses Git index entries and returns the blob identifiers for the workspace files.
 *
 * @param indexOutput - NUL-delimited output of `git ls-files --stage --full-name`.
 * @param workspacePrefix - Optional repository path prefix owned by this package.
 * @returns Stage-zero index entries with workspace-relative paths.
 */
export function parseIndexEntries(indexOutput, workspacePrefix = "") {
  const entries = [];
  for (const item of indexOutput.split("\0").filter(Boolean)) {
    const match = item.match(/^\d+ ([0-9a-f]+) ([0-3])\t([\s\S]+)$/);
    if (!match) continue;
    const [, objectId, stageText, repositoryPath] = match;
    if (stageText !== "0") continue;
    if (workspacePrefix && !repositoryPath.startsWith(workspacePrefix))
      continue;
    entries.push({
      path: workspacePrefix
        ? repositoryPath.slice(workspacePrefix.length)
        : repositoryPath,
      objectId,
    });
  }
  return entries;
}

/**
 * Creates a record draft and matching planning entry from the canonical template.
 *
 * @param options - Record metadata, template content, and date.
 * @param options.id - Allocated repository-local implementation identifier.
 * @param options.title - User-authored implementation title.
 * @param options.area - Lowercase architectural owner slug.
 * @param options.type - Implementation category from the repository schema.
 * @param options.category - Keep a Changelog category for the planning entry.
 * @param options.summary - User-authored concise reason for the planned entry.
 * @param options.template - Canonical implementation-record template.
 * @param options.date - Actual creation date in ISO calendar form.
 * @returns Generated record path, record Markdown, and changelog entry.
 */
export function createImplementationDraft({
  id,
  title,
  area,
  type,
  category,
  summary,
  template,
  date,
}) {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const filename = `${id.slice(4)}-${slug}.md`;
  const recordPath = `${recordDirectory}/${filename}`;
  const record = template
    .replaceAll("IMP-0000", id)
    .replaceAll("<descriptive title>", title)
    .replaceAll("nex-ui", recordRepository)
    .replaceAll("<architectural area>", area)
    .replaceAll(
      "<feature|fix|refactor|performance|documentation|dependency|tooling|governance>",
      type,
    )
    .replaceAll("YYYY-MM-DD", date);
  const changelogEntry = `- [${id} — ${title}](${recordPath}): Planned: ${summary.trim()}`;
  return { filename, recordPath, record, changelogEntry, category };
}

/**
 * Reads record and changelog content from the current worktree.
 *
 * @returns Map of the changelog and implementation-record files.
 */
async function readWorktreeDocuments() {
  const files = new Map();
  const changelogPath = join(rootDirectory, "CHANGELOG.md");
  try {
    files.set("CHANGELOG.md", await readFile(changelogPath, "utf8"));
  } catch (error) {
    if (error.code === "ENOENT") return files;
    throw error;
  }
  const directoryPath = join(rootDirectory, recordDirectory);
  for (const name of await listMarkdownFiles(directoryPath)) {
    const absolutePath = join(directoryPath, name);
    files.set(
      `${recordDirectory}/${name}`,
      await readFile(absolutePath, "utf8"),
    );
  }
  return files;
}

/**
 * Recursively lists Markdown file names beneath the implementation directory.
 *
 * @param directoryPath - Directory whose Markdown descendants are requested.
 * @param parent - Relative path accumulated during recursion.
 * @returns Relative Markdown file paths in stable lexical order.
 */
async function listMarkdownFiles(directoryPath, parent = "") {
  const results = [];
  let entries;
  try {
    entries = await readdir(join(directoryPath, parent), {
      withFileTypes: true,
    });
  } catch (error) {
    if (error.code === "ENOENT") return results;
    throw error;
  }
  for (const entry of entries) {
    const relativePath = join(parent, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await listMarkdownFiles(directoryPath, relativePath)));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      results.push(relativePath);
    }
  }
  return results.sort();
}

/**
 * Reads the exact implementation records and changelog represented by the Git index.
 *
 * @returns The staged document map and paths changed in the index.
 */
function readStagedDocuments() {
  const indexOutput = execFileSync(
    "git",
    ["ls-files", "--stage", "--full-name", "-z"],
    { cwd: rootDirectory, encoding: "utf8" },
  );
  const entries = parseIndexEntries(indexOutput);
  const files = new Map();
  const relevantPaths = entries.filter(
    ({ path }) =>
      path === "CHANGELOG.md" || path.startsWith(`${recordDirectory}/`),
  );
  for (const entry of relevantPaths) {
    const contents = execFileSync("git", ["cat-file", "blob", entry.objectId], {
      cwd: rootDirectory,
      encoding: "utf8",
    });
    files.set(entry.path, contents);
  }
  const changedPaths = execFileSync(
    "git",
    ["diff", "--cached", "--name-only", "-z"],
    { cwd: rootDirectory, encoding: "utf8" },
  );
  return {
    files,
    stagedPaths: new Set(changedPaths.split("\0").filter(Boolean)),
  };
}

/**
 * Converts a commit message into Git's canonical parsed trailer lines.
 *
 * @param message - Full commit message text.
 * @returns Parsed trailer lines emitted by `git interpret-trailers`.
 */
function parseGitTrailers(message) {
  const output = execFileSync("git", ["interpret-trailers", "--parse"], {
    cwd: rootDirectory,
    input: message,
    encoding: "utf8",
  });
  return output.split(/\r?\n/).filter(Boolean);
}

/**
 * Reads and parses one JSON file from a committed Git tree.
 *
 * @param commit - Commit whose tree contains the file.
 * @param filePath - Repository-relative file path.
 * @returns Parsed JSON object, or undefined when the file is absent/invalid.
 */
function readCommitJson(commit, filePath) {
  try {
    const content = execFileSync("git", ["show", `${commit}:${filePath}`], {
      cwd: rootDirectory,
      encoding: "utf8",
    });
    return JSON.parse(content);
  } catch {
    return undefined;
  }
}

/**
 * Validates every commit in a supplied base-to-head range against the head tree.
 *
 * @param base - Base commit SHA, or an all-zero SHA for an initial history.
 * @param head - Head commit SHA being reviewed.
 * @returns Actionable commit-range findings.
 */
export async function validateCommitRange(base, head) {
  const headFiles = readTreeDocuments(head);
  const records = recordsFromDocuments(headFiles);
  const findings = validateImplementationDocuments(headFiles);
  const range = /^0+$/.test(base) ? head : `${base}..${head}`;
  const commits = execFileSync("git", ["rev-list", "--reverse", range], {
    cwd: rootDirectory,
    encoding: "utf8",
  })
    .trim()
    .split(/\r?\n/)
    .filter(Boolean);
  for (const commit of commits) {
    const message = execFileSync("git", ["show", "-s", "--format=%B", commit], {
      cwd: rootDirectory,
      encoding: "utf8",
    });
    const changed = execFileSync(
      "git",
      ["diff-tree", "--root", "--no-commit-id", "--name-only", "-r", commit],
      { cwd: rootDirectory, encoding: "utf8" },
    );
    const changedPaths = changed.split(/\r?\n/u).filter(Boolean);
    if (getAutomatedReleaseVersion(message) !== null) {
      const packageJson = readCommitJson(commit, "package.json");
      const releaseManifest = readCommitJson(
        commit,
        ".release-please-manifest.json",
      );
      const releaseFindings = validateAutomatedReleaseCommit({
        changedPaths,
        manifestVersion: releaseManifest?.["."],
        message,
        packageVersion: packageJson?.["version"],
      });
      findings.push(
        ...releaseFindings.map(
          (finding) => `${commit.slice(0, 12)}: ${finding}`,
        ),
      );
      continue;
    }
    execFileSync("pnpm", ["exec", "commitlint"], {
      cwd: rootDirectory,
      input: message,
      encoding: "utf8",
      stdio: ["pipe", "pipe", "pipe"],
    });
    const trailers = parseGitTrailers(message);
    const result = validateCommitTraceability({
      message,
      trailers,
      stagedPaths: new Set(changedPaths),
      records,
    });
    findings.push(
      ...result.map((finding) => `${commit.slice(0, 12)}: ${finding}`),
    );
  }
  return findings;
}

/**
 * Reads record and changelog blobs from one committed tree.
 *
 * @param commit - Commit whose tree is the source of truth.
 * @returns Map of the committed changelog and implementation records.
 */
function readTreeDocuments(commit) {
  const paths = execFileSync(
    "git",
    ["ls-tree", "-r", "--name-only", "-z", commit],
    {
      cwd: rootDirectory,
      encoding: "utf8",
    },
  );
  const files = new Map();
  for (const path of paths
    .split("\0")
    .filter(
      (item) =>
        item === "CHANGELOG.md" || item.startsWith(`${recordDirectory}/`),
    )) {
    files.set(
      path,
      execFileSync("git", ["show", `${commit}:${path}`], {
        cwd: rootDirectory,
        encoding: "utf8",
      }),
    );
  }
  return files;
}

/**
 * Parses the four-column ref updates supplied to a Git pre-push hook.
 *
 * @param input - Newline-delimited local and remote ref/SHA tuples.
 * @returns Parsed ref updates, excluding malformed lines.
 */
export function parsePushRefUpdates(input) {
  return input
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.trim().split(/\s+/))
    .filter((parts) => parts.length === 4)
    .map(([localRef, localSha, remoteRef, remoteSha]) => ({
      localRef,
      localSha,
      remoteRef,
      remoteSha,
    }));
}

/**
 * Validates only commits that a pre-push update would send.
 *
 * @param input - Git pre-push stdin.
 * @param remoteName - Remote name passed to the hook.
 * @returns Actionable findings for each outgoing commit range.
 */
export async function validatePushUpdates(input, remoteName) {
  const findings = [];
  for (const update of parsePushRefUpdates(input)) {
    if (/^0+$/.test(update.localSha)) continue;
    let base = update.remoteSha;
    if (/^0+$/.test(base)) {
      const branchName = update.remoteRef.replace(/^refs\/heads\//, "");
      const trackingRef = `refs/remotes/${remoteName}/${branchName}`;
      const tracking = spawnSync(
        "git",
        ["show-ref", "--verify", "--quiet", trackingRef],
        {
          cwd: rootDirectory,
          encoding: "utf8",
        },
      );
      if (tracking.status === 0) {
        base = execFileSync("git", ["rev-parse", trackingRef], {
          cwd: rootDirectory,
          encoding: "utf8",
        }).trim();
      } else if (tracking.status !== 1) {
        throw new Error(
          `Could not inspect remote-tracking ref ${trackingRef}: ${tracking.stderr}`,
        );
      } else {
        const main = spawnSync(
          "git",
          ["show-ref", "--verify", "--quiet", "refs/remotes/origin/main"],
          {
            cwd: rootDirectory,
            encoding: "utf8",
          },
        );
        if (main.status === 0) {
          const mainSha = execFileSync(
            "git",
            ["rev-parse", "refs/remotes/origin/main"],
            {
              cwd: rootDirectory,
              encoding: "utf8",
            },
          ).trim();
          const mergeBase = spawnSync(
            "git",
            ["merge-base", update.localSha, mainSha],
            { cwd: rootDirectory, encoding: "utf8" },
          );
          if (mergeBase.status === 0) base = mergeBase.stdout.trim();
          else if (mergeBase.status === 1) base = "0".repeat(40);
          else throw new Error(`Could not find push base: ${mergeBase.stderr}`);
        } else if (main.status === 1) {
          base = "0".repeat(40);
        } else {
          throw new Error(`Could not inspect origin/main: ${main.stderr}`);
        }
      }
    }
    findings.push(...(await validateCommitRange(base, update.localSha)));
  }
  return findings;
}

/**
 * Indexes already validated records for commit trailer checks.
 *
 * @param files - Changelog and implementation-record contents.
 * @returns Record map keyed by local identifier.
 */
function recordsFromDocuments(files) {
  const records = new Map();
  for (const [filePath, contents] of files) {
    if (!filePath.startsWith(`${recordDirectory}/`)) continue;
    if (["README.md", "TEMPLATE.md"].includes(basename(filePath))) continue;
    const frontmatter = contents.match(
      /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/,
    );
    if (!frontmatter) continue;
    const metadata = parseYaml(frontmatter[1]);
    if (typeof metadata?.id === "string") {
      records.set(metadata.id, {
        path: filePath,
        metadata,
        body: frontmatter[2],
      });
    }
  }
  return records;
}

/**
 * Creates a small deterministic implementation record from command-line options.
 *
 * @param options - User-supplied title, architectural area, type, and summary.
 * @returns No value; writes the record and categorized Unreleased entry.
 */
async function createRecord(options) {
  const { title, area, type, category, summary } = options;
  if (!title || !area || !type || !category || !summary) {
    throw new Error(
      "Usage: implementation:new --title TITLE --area AREA --type TYPE --category CATEGORY --summary SUMMARY",
    );
  }
  if (!validTypes.has(type))
    throw new Error(`Unsupported implementation type: ${type}`);
  if (!changelogCategories.has(category))
    throw new Error(`Unsupported changelog category: ${category}`);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(area)) {
    throw new Error(
      "Implementation area must be a lowercase architectural slug.",
    );
  }
  const directoryPath = join(rootDirectory, recordDirectory);
  const existing = await listMarkdownFiles(directoryPath);
  const identifiers = existing
    .map((name) => name.match(recordFilenamePattern)?.[1])
    .filter(Boolean)
    .map(Number);
  const nextNumber = Math.max(0, ...identifiers) + 1;
  const id = `IMP-${String(nextNumber).padStart(4, "0")}`;
  const template = await readFile(join(directoryPath, "TEMPLATE.md"), "utf8");
  const changelog = await readFile(join(rootDirectory, "CHANGELOG.md"), "utf8");
  const draft = createImplementationDraft({
    id,
    title,
    area,
    type,
    category,
    summary,
    template,
    date: new Date().toISOString().slice(0, 10),
  });
  const recordAbsolutePath = join(rootDirectory, draft.recordPath);
  try {
    await readFile(recordAbsolutePath);
    throw new Error(`Refusing to overwrite ${draft.recordPath}.`);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const updatedChangelog = insertChangelogEntry(
    changelog,
    category,
    draft.changelogEntry,
  );
  await writeFile(recordAbsolutePath, draft.record, { flag: "wx" });
  await writeFile(join(rootDirectory, "CHANGELOG.md"), updatedChangelog);
  process.stdout.write(`${id}: ${draft.recordPath}\n`);
}

/**
 * Inserts one planning entry into the selected Unreleased changelog category.
 *
 * @param changelog - Existing changelog content.
 * @param category - Standard Keep a Changelog category.
 * @param entry - Record-linked planning entry.
 *
 * @throws {Error} When the changelog lacks a top-level Unreleased section.
 *
 * @returns Updated changelog content.
 */
function insertChangelogEntry(changelog, category, entry) {
  const lines = changelog.split(/\r?\n/);
  const start = lines.findIndex((line) => /^## \[Unreleased\]\s*$/.test(line));
  if (start < 0) throw new Error("CHANGELOG.md must contain ## [Unreleased].");
  const end = lines.findIndex(
    (line, index) => index > start && /^## /.test(line),
  );
  const boundary = end < 0 ? lines.length : end;
  const categoryIndex = lines.findIndex(
    (line, index) =>
      index > start && index < boundary && line === `### ${category}`,
  );
  if (categoryIndex >= 0) {
    lines.splice(categoryIndex + 1, 0, "", entry);
  } else {
    lines.splice(start + 1, 0, "", `### ${category}`, "", entry);
  }
  return `${lines.join("\n").replace(/\n+$/, "")}\n`;
}

/**
 * Runs the requested document, staged, commit, creation, or range operation.
 *
 * @returns Resolves when the requested validation or generation succeeds.
 */
async function main() {
  const [command, ...rawArguments] = process.argv.slice(2);
  const arguments_ =
    rawArguments[0] === "--" ? rawArguments.slice(1) : rawArguments;
  if (command === "validate") {
    const staged = arguments_.includes("--staged");
    const snapshot = staged
      ? readStagedDocuments()
      : { files: await readWorktreeDocuments() };
    const findings = validateImplementationDocuments(snapshot.files);
    if (staged) {
      const changed = snapshot.stagedPaths;
      if (changed.size === 0)
        findings.push("No staged changes are available to validate.");
    }
    return report(findings);
  }
  if (command === "commit") {
    const messagePath = arguments_.find(
      (argument) => !argument.startsWith("--"),
    );
    if (!messagePath)
      throw new Error(
        "Usage: implementation-governance.mjs commit <message-file>",
      );
    const message = await readFile(resolve(process.cwd(), messagePath), "utf8");
    const snapshot = readStagedDocuments();
    const findings = validateImplementationDocuments(snapshot.files);
    findings.push(
      ...validateCommitTraceability({
        message,
        trailers: parseGitTrailers(message),
        stagedPaths: snapshot.stagedPaths,
        records: recordsFromDocuments(snapshot.files),
      }),
    );
    return report(findings);
  }
  if (command === "range") {
    const [base, head] = arguments_;
    if (!base || !head)
      throw new Error(
        "Usage: implementation-governance.mjs range <base-sha> <head-sha>",
      );
    return report(await validateCommitRange(base, head));
  }
  if (command === "push-range") {
    const remoteName = arguments_[0];
    if (!remoteName)
      throw new Error(
        "Usage: implementation-governance.mjs push-range <remote-name>",
      );
    return report(
      await validatePushUpdates(readFileSync(0, "utf8"), remoteName),
    );
  }
  if (command === "new") {
    const options = parseOptions(arguments_);
    await createRecord(options);
    return;
  }
  throw new Error(
    "Commands: validate [--staged], commit <message-file>, range <base> <head>, new --title ...",
  );
}

/**
 * Parses named `--key value` options without evaluating shell expressions.
 *
 * @param arguments_ - Raw command-line arguments after the subcommand.
 *
 * @throws {Error} When an option flag is not followed by a value.
 *
 * @returns Option values keyed by their lowercase flag names.
 */
function parseOptions(arguments_) {
  const options = {};
  for (let index = 0; index < arguments_.length; index += 1) {
    const key = arguments_[index];
    if (!key.startsWith("--") || !arguments_[index + 1]) {
      throw new Error(`Expected a value after ${key}.`);
    }
    options[key.slice(2)] = arguments_[index + 1];
    index += 1;
  }
  return options;
}

/**
 * Prints governance findings and sets a failing process status when needed.
 *
 * @param findings - Diagnostics from the selected validation.
 * @returns No value; writes a concise result to standard output or error.
 */
function report(findings) {
  if (findings.length) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write("Implementation traceability checks passed.\n");
}

/**
 * Requires a nonempty metadata string and reports its owning record.
 *
 * @param value - Metadata value to inspect.
 * @param field - Frontmatter key being validated.
 * @param filePath - Record path used for diagnostics.
 * @param findings - Shared diagnostics collected by the caller.
 * @returns No value; appends a finding when the value is invalid.
 */
function requireText(value, field, filePath, findings) {
  if (typeof value !== "string" || !value.trim()) {
    findings.push(`${filePath}: ${field} must be a nonempty string.`);
  }
}

/**
 * Converts a YAML date or date string into a normalized calendar date.
 *
 * @param value - Parsed YAML metadata value.
 * @returns ISO date string, or undefined when the input is not a real date.
 */
function normalizeDate(value) {
  const text = value instanceof Date ? value.toISOString().slice(0, 10) : value;
  if (typeof text !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(text))
    return undefined;
  const date = new Date(`${text}T00:00:00.000Z`);
  return Number.isNaN(date.valueOf()) ||
    date.toISOString().slice(0, 10) !== text
    ? undefined
    : text;
}

/**
 * Checks the documented qualified syntax for cross-repository implementation links.
 *
 * @param value - Related implementation reference from metadata or a trailer.
 * @returns Whether the reference uses a known repository prefix and valid ID.
 */
function isQualifiedImplementationReference(value) {
  return /^(?:nex-ui|nexsignvault\/frontend):IMP-\d{4}$/.test(value);
}

/**
 * Escapes text before using it as a literal part of a regular expression.
 *
 * @param value - Literal string to escape.
 * @returns Regex-safe representation of the input.
 */
function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main().catch((error) => {
    process.stderr.write(`${error.message}\n`);
    process.exitCode = 1;
  });
}
