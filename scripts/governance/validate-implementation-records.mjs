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
const implementationPattern = /^IMP-(\d{3})$/;
const recordFilenamePattern = /^(\d{3})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;
const validStatuses = new Set([
  "PLANNED",
  "IN_PROGRESS",
  "LOCALLY_VALIDATED",
  "AWAITING_DELIVERY",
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
const generatedFooterToken = "Co-authored-by";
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
    if (["README.md", "TEMPLATE.md", "AGENTS.md"].includes(name)) continue;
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

  validateRemediationMetadata(records, findings);
  validateActiveSequencing(records, findings);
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
      `${filePath}: use the ###-descriptive-kebab-case-title.md filename form.`,
    );
  }
  if (!idMatch) {
    findings.push(`${filePath}: id must use the IMP-### format.`);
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
  validateLifecycleEvidence(filePath, metadata, body, findings);

  return {
    path: filePath,
    metadata,
    body,
  };
}

/**
 * Extracts a numbered section body from an implementation record.
 *
 * @param body - Markdown body after the frontmatter.
 * @param number - Required numbered section prefix.
 * @returns Trimmed section body, or an empty string when absent.
 */
function numberedSection(body, number) {
  const match = body.match(
    new RegExp(`^## ${number}\\. [^\\n]*\\n\\n([\\s\\S]*?)(?=\\n## |$)`, "m"),
  );
  return match?.[1]?.trim() ?? "";
}

/**
 * Enforces evidence and blocker requirements for lifecycle states.
 *
 * @param filePath - Record path used in diagnostics.
 * @param metadata - Parsed record metadata.
 * @param body - Markdown body after the frontmatter.
 * @param findings - Shared validation diagnostics.
 * @returns No value; appends lifecycle evidence findings.
 */
function validateLifecycleEvidence(filePath, metadata, body, findings) {
  const { status } = metadata;
  if (
    status === "LOCALLY_VALIDATED" ||
    status === "AWAITING_DELIVERY" ||
    status === "COMPLETED"
  ) {
    for (const [number, label] of [
      ["29", "Actual Unit Test Results"],
      ["30", "Quality Gate Results"],
    ]) {
      const section = numberedSection(body, number);
      if (
        !section ||
        /\b(?:pending execution|pending final|not executed|not run|todo|tbd)\b/i.test(
          section,
        )
      ) {
        findings.push(
          `${filePath}: ${status} requires completed ${label} evidence in section ${number}.`,
        );
      }
    }
  }
  if (
    status === "AWAITING_DELIVERY" &&
    !/\b(?:await(?:ing)?\s+delivery|delivery|pull request|commit)\b/i.test(body)
  ) {
    findings.push(
      `${filePath}: AWAITING_DELIVERY must record the pending delivery action or blocker.`,
    );
  }
  if (status === "BLOCKED") {
    if (!/block|bloque/i.test(body)) {
      findings.push(`${filePath}: BLOCKED records must state the blocker.`);
    }
    if (
      !/(?:action|resolve|requires|needs|pending|authorization|authorized|awaiting|until|available|external|manual|cannot|without|restore|approval)/i.test(
        body,
      )
    ) {
      findings.push(
        `${filePath}: BLOCKED records must state the required resolution action or pending dependency.`,
      );
    }
  }
  if (status === "COMPLETED") {
    const pullRequests = Array.isArray(metadata.related_pull_requests)
      ? metadata.related_pull_requests
      : [];
    if (pullRequests.length === 0) {
      findings.push(
        `${filePath}: COMPLETED requires at least one related pull request.`,
      );
    }
    const outcome = numberedSection(body, 38);
    for (const [pattern, evidence] of [
      [/\breview(?:ed)?\b/i, "independent review"],
      [/\bmerge(?:d)?\b/i, "merge"],
      [/\bpost[- ]merge\b/i, "post-merge validation"],
    ]) {
      if (!pattern.test(outcome)) {
        findings.push(
          `${filePath}: COMPLETED requires ${evidence} evidence in section 38.`,
        );
      }
    }
  }
}

/**
 * Reports whether a lifecycle status is an active implementation.
 *
 * @param status - Validated lifecycle status value.
 * @returns Whether the status represents unfinished active work.
 */
function isActiveStatus(status) {
  return new Set([
    "IN_PROGRESS",
    "LOCALLY_VALIDATED",
    "AWAITING_DELIVERY",
    "BLOCKED",
  ]).has(status);
}

/**
 * Validates optional remediation metadata and its declared blocker targets.
 *
 * @remarks
 * Remediation is intentionally narrow: it can precede unrelated later work
 * only when it explicitly targets every earlier active blocker and carries a
 * substantive reason. Targets must be earlier local records, which prevents
 * self-reference and circular remediation chains.
 *
 * @param records - Parsed implementation records indexed by identifier.
 * @param findings - Shared validation diagnostics.
 * @returns No value; appends remediation metadata findings.
 */
function validateRemediationMetadata(records, findings) {
  for (const record of records.values()) {
    const targets = record.metadata.remediation_of;
    const reason = record.metadata.remediation_reason;
    if (targets === undefined && reason === undefined) continue;
    if (targets !== undefined) {
      if (
        !Array.isArray(targets) ||
        targets.some((target) => typeof target !== "string")
      ) {
        findings.push(
          `${record.path}: remediation_of must be an array of IMP-### identifiers.`,
        );
        continue;
      }
      if (new Set(targets).size !== targets.length) {
        findings.push(
          `${record.path}: remediation_of cannot contain duplicate targets.`,
        );
      }
      for (const targetId of targets) {
        if (!implementationPattern.test(targetId)) {
          findings.push(
            `${record.path}: remediation target ${targetId} must use the IMP-### format.`,
          );
          continue;
        }
        const target = records.get(targetId);
        if (!target) {
          findings.push(
            `${record.path}: remediation target ${targetId} does not exist.`,
          );
          continue;
        }
        if (targetId === record.metadata.id) {
          findings.push(
            `${record.path}: remediation cannot target its own record.`,
          );
          continue;
        }
        if (Number(targetId.slice(4)) >= Number(record.metadata.id.slice(4))) {
          findings.push(
            `${record.path}: remediation target ${targetId} must precede ${record.metadata.id} to avoid circular dependencies.`,
          );
          continue;
        }
        if (!isActiveStatus(target.metadata.status)) {
          findings.push(
            `${record.path}: remediation target ${targetId} must remain an active implementation.`,
          );
        }
      }
    }
    const hasTargets = Array.isArray(targets) && targets.length > 0;
    if (
      hasTargets &&
      (typeof reason !== "string" ||
        reason.trim().length < 20 ||
        /\b(?:TODO|TBD)\b/i.test(reason))
    ) {
      findings.push(
        `${record.path}: remediation_of requires a substantive remediation_reason of at least 20 characters.`,
      );
    }
    if (!hasTargets && typeof reason === "string" && reason.trim().length > 0) {
      findings.push(
        `${record.path}: remediation_reason requires remediation_of targets.`,
      );
    }
  }
}

/**
 * Enforces strict prospective sequencing while allowing documented remediation.
 *
 * @remarks
 * Later active or completed records cannot bypass an earlier active record
 * unless their remediation_of names every earlier active blocker. Planned
 * queues remain allowed; completed records still have independent evidence
 * requirements.
 *
 * @param records - Parsed implementation records indexed by identifier.
 * @param findings - Shared validation diagnostics.
 * @returns No value; appends sequencing findings.
 */
function validateActiveSequencing(records, findings) {
  const ordered = [...records.values()].sort(
    (left, right) =>
      Number(left.metadata.id.slice(4)) - Number(right.metadata.id.slice(4)),
  );
  for (let index = 0; index < ordered.length; index += 1) {
    const record = ordered[index];
    if (
      !isActiveStatus(record.metadata.status) &&
      record.metadata.status !== "COMPLETED"
    ) {
      continue;
    }
    const earlierActive = ordered
      .slice(0, index)
      .filter((candidate) => isActiveStatus(candidate.metadata.status));
    if (earlierActive.length === 0) continue;
    const targets = Array.isArray(record.metadata.remediation_of)
      ? new Set(record.metadata.remediation_of)
      : new Set();
    const unmet = earlierActive.filter(
      (candidate) => !targets.has(candidate.metadata.id),
    );
    if (unmet.length === 0) continue;
    const action =
      record.metadata.status === "COMPLETED" ? "complete" : "start";
    findings.push(
      `${record.path}: cannot ${action} ${record.metadata.id} while ${unmet[0].metadata.id} is ${unmet[0].metadata.status}; finish earlier work or declare remediation_of for every earlier active record with remediation_reason.`,
    );
  }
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
      /^- \[(IMP-\d{3}) — ([^\]]+)\]\(([^)]+)\):\s*(.*)$/,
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
    } else if (/^- \[IMP-\d{3}\b/.test(line)) {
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
 * Validates one commit's implementation references and staged record updates.
 *
 * @remarks
 * Regular commits and GitHub squash-merge commits share one contract: at least
 * one `Implementation: IMP-###` reference, and every referenced record must
 * exist in the validated snapshot, be changed in the same commit, and publish an
 * Unreleased changelog entry. GitHub's multi-commit squash format is read
 * section by section so each listed source commit keeps its own reference.
 *
 * @param options - Commit message, parsed Git trailers, staged paths, and records.
 * @param options.message - Full commit message including its subject and body.
 * @param options.trailers - Canonical trailer lines parsed by Git.
 * @param options.stagedPaths - Paths changed in the index for this commit.
 * @param options.records - Valid implementation records in the staged tree.
 * @param options.changelogIds - Implementation identifiers with Unreleased changelog entries.
 * @returns Actionable commit-traceability findings.
 */
export function validateCommitTraceability({
  message,
  trailers,
  stagedPaths,
  records,
  changelogIds,
}) {
  const findings = [];
  const lines = message.trimEnd().split(/\r?\n/);
  const subject = lines[0] ?? "";
  const bodyLines = lines.slice(1).filter((line) => !trailers.includes(line));
  const body = bodyLines.join("\n").trim();
  if (!body || /^(?:todo|tbd|describe the change)\.?$/i.test(body)) {
    findings.push("Commit message requires a meaningful body.");
  }
  const identifiers = [];
  const squashSections = parseSquashCommitSections(message);
  if (squashSections) {
    for (const section of squashSections) {
      const sectionReferences = implementationReferences(section.lines);
      findings.push(...sectionReferences.findings);
      if (sectionReferences.identifiers.length === 0) {
        findings.push(
          `Squash commit section "* ${section.subject}" requires an Implementation: IMP-### trailer.`,
        );
      }
      identifiers.push(...sectionReferences.identifiers);
    }
  } else {
    const trailerReferences = implementationReferences(trailers);
    findings.push(...trailerReferences.findings);
    if (trailerReferences.identifiers.length === 0) {
      findings.push(
        "Commit message requires at least one Implementation: IMP-### trailer.",
      );
    }
    identifiers.push(...trailerReferences.identifiers);
  }
  for (const identifier of validateImplementationReferences({
    identifiers,
    records,
    stagedPaths,
    changelogIds,
  })) {
    findings.push(identifier);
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
 * Splits a GitHub multi-commit squash message into its source commit sections.
 *
 * @remarks
 * GitHub lists every source commit message as a `* subject` block inside the
 * squash body and appends generated trailers after a `---------` separator.
 * Messages that do not match that exact shape are treated as ordinary commits.
 *
 * @param message - Complete commit message text.
 * @returns Parsed source commit sections, or null for an ordinary message.
 */
export function parseSquashCommitSections(message) {
  const lines = message.replace(/\r\n/g, "\n").trimEnd().split("\n");
  if (lines.length < 4 || lines[1].trim() !== "") return null;
  const separatorIndex = lines.findIndex(
    (line, index) => index > 1 && /^-{3,}$/.test(line.trim()),
  );
  if (separatorIndex < 0) return null;
  const footerIsTrailers = lines
    .slice(separatorIndex + 1)
    .every(
      (line) => line.trim() === "" || /^[A-Za-z][A-Za-z0-9-]*:\s+\S/.test(line),
    );
  if (!footerIsTrailers) return null;
  const sections = [];
  for (const line of lines.slice(2, separatorIndex)) {
    if (/^\* \S/.test(line)) {
      sections.push({ subject: line.slice(2).trim(), lines: [] });
      continue;
    }
    if (sections.length === 0) {
      if (line.trim() === "") continue;
      return null;
    }
    sections[sections.length - 1].lines.push(line);
  }
  if (sections.length === 0) return null;
  return sections;
}

/**
 * Extracts implementation references from trailer or squash section lines.
 *
 * @param lines - Trailer lines or squash section lines to inspect.
 * @returns Valid identifiers plus findings for malformed references.
 */
export function implementationReferences(lines) {
  const identifiers = [];
  const findings = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("Implementation:")) continue;
    const value = trimmed.slice("Implementation:".length).trim();
    if (!implementationPattern.test(value)) {
      findings.push(`Invalid Implementation trailer: ${trimmed}`);
      continue;
    }
    identifiers.push(value);
  }
  return { identifiers, findings };
}

/**
 * Validates every referenced implementation identifier against the snapshot.
 *
 * @param options - References, validated records, changed paths, and changelog identifiers.
 * @param options.identifiers - Implementation identifiers named by the commit.
 * @param options.records - Valid implementation records in the validated snapshot.
 * @param options.stagedPaths - Paths changed by the validated commit.
 * @param options.changelogIds - Implementation identifiers with Unreleased changelog entries.
 * @returns Actionable findings for missing, repeated, or unlinked references.
 */
export function validateImplementationReferences({
  identifiers,
  records,
  stagedPaths,
  changelogIds,
}) {
  const findings = [];
  if (identifiers.length === 0) return findings;
  const unique = [...new Set(identifiers)];
  if (unique.length !== identifiers.length) {
    findings.push(
      "Commit message lists the same implementation record more than once.",
    );
  }
  for (const identifier of unique) {
    const record = records.get(identifier);
    if (!record) {
      findings.push(
        `Commit references ${identifier}, but that record is absent from the staged snapshot.`,
      );
      continue;
    }
    if (!stagedPaths.has(record.path)) {
      findings.push(
        `${identifier}: its implementation record must be updated in this commit.`,
      );
    }
    if (changelogIds && !changelogIds.has(identifier)) {
      findings.push(
        `${identifier}: no CHANGELOG.md Unreleased entry was found.`,
      );
    }
  }
  return findings;
}

/**
 * Collects implementation identifiers with Unreleased changelog entries.
 *
 * @param changelog - Complete CHANGELOG.md contents.
 * @returns Identifiers listed inside the Unreleased section.
 */
export function changelogEntryIds(changelog) {
  const identifiers = new Set();
  const lines = String(changelog ?? "").split(/\r?\n/);
  const start = lines.findIndex((line) => /^## \[Unreleased\]\s*$/.test(line));
  if (start < 0) return identifiers;
  const end = lines.findIndex(
    (line, index) => index > start && /^## /.test(line),
  );
  for (const line of lines.slice(start + 1, end < 0 ? lines.length : end)) {
    const entry = line.match(/^- \[(IMP-\d{3}) — /);
    if (entry) identifiers.add(entry[1]);
  }
  return identifiers;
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
    .replaceAll("IMP-000", id)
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
    input: stripGeneratedFooter(message),
    encoding: "utf8",
  });
  return output.split(/\r?\n/).filter(Boolean);
}

/**
 * Removes the generated GitHub footer from a squash commit message.
 *
 * @remarks
 * GitHub appends a `---------` separator and generated trailers after the pull
 * request body, which hides pull request trailers from Git's trailer parser.
 * Only a separator followed exclusively by trailer lines is removed, so
 * ordinary commit bodies stay untouched.
 *
 * @param message - Complete commit message text.
 * @returns The message without the generated footer, otherwise the original.
 */
export function stripGeneratedFooter(message) {
  const lines = message.replaceAll("\r\n", "\n").trimEnd().split("\n");
  const separatorIndex = lines.findIndex(
    (line, index) => index > 0 && /^-{3,}$/.test(line.trim()),
  );
  if (
    separatorIndex > 0 &&
    isTrailerOnlyFooter(lines.slice(separatorIndex + 1))
  ) {
    return lines.slice(0, separatorIndex).join("\n").trimEnd();
  }
  const footerStart = trailingGeneratedFooterStart(lines);
  if (footerStart < 0) return message;
  return lines.slice(0, Math.max(footerStart, 1)).join("\n").trimEnd();
}

/**
 * Reports whether footer lines are only blank lines and trailers.
 *
 * @param lines - Footer lines that follow the GitHub separator.
 * @returns Whether the footer contains only blank and trailer lines.
 */
function isTrailerOnlyFooter(lines) {
  return lines.every(
    (line) => line.trim() === "" || /^[A-Za-z][A-Za-z0-9-]*:\s+\S/.test(line),
  );
}

/**
 * Finds where trailing GitHub generated trailer paragraphs begin.
 *
 * @remarks
 * GitHub appends its generated co-author trailer as a separate trailing
 * paragraph after the pull request body, so walking trailing paragraphs keeps
 * pull request trailers in the last parsed paragraph.
 *
 * @param lines - Message lines of the commit message.
 * @returns Index of the first generated footer line, or -1 when absent.
 */
function trailingGeneratedFooterStart(lines) {
  let footerStart = -1;
  let end = lines.length;
  while (end > 0) {
    const start = lastParagraphStart(lines, end);
    if (start === end) return footerStart;
    if (!lines.slice(start, end).every(isGeneratedFooterLine)) {
      return footerStart;
    }
    footerStart = start;
    end = start - 1;
  }
  return footerStart;
}

/**
 * Finds the first line of the last non-empty paragraph before an index.
 *
 * @param lines - Message lines of the commit message.
 * @param end - Exclusive end index to scan backwards from.
 * @returns Index of the paragraph start, or the requested end index when empty.
 */
function lastParagraphStart(lines, end) {
  let cursor = end;
  while (cursor > 0 && lines[cursor - 1].trim() === "") cursor -= 1;
  const paragraphEnd = cursor;
  while (cursor > 0 && lines[cursor - 1].trim() !== "") cursor -= 1;
  return cursor === paragraphEnd ? end : cursor;
}

/**
 * Reports whether one line is the GitHub generated co-author trailer.
 *
 * @param line - Message line to inspect.
 * @returns Whether the line is a generated footer trailer line.
 */
function isGeneratedFooterLine(line) {
  const match = /^([A-Za-z][A-Za-z0-9-]*):\s+\S/.exec(line);
  return match !== null && match[1] === generatedFooterToken;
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
 * Runs a Git query without shell evaluation while capturing status and output.
 *
 * @remarks
 * Resolution distinguishes an absent ref (exit status 1) from an unexpected
 * Git failure so hooks and CI never turn broken history into silent success.
 *
 * @param arguments_ - Git arguments passed verbatim after the executable.
 * @returns Captured process status, standard output, and standard error.
 * @throws {Error} When Git cannot be spawned.
 */
function runGit(arguments_) {
  const result = spawnSync("git", arguments_, {
    cwd: rootDirectory,
    encoding: "utf8",
  });
  if (result.error) {
    throw new Error(
      `Could not run git ${arguments_.join(" ")}: ${result.error.message}`,
    );
  }
  return result;
}

/**
 * Formats an unexpected Git failure with the command that produced it.
 *
 * @param result - Failed subprocess result.
 * @param command - Human-readable Git command description.
 * @returns Error containing the command context and original diagnostic.
 */
function gitCommandFailure(result, command) {
  const diagnostic = result.stderr?.trim() || `exit ${result.status}`;
  return new Error(`${command} failed: ${diagnostic}`);
}

/**
 * Normalizes and validates the configured default branch name.
 *
 * @remarks
 * The explicit argument wins over `DEFAULT_BRANCH`, with `main` as the final
 * fallback. Invalid ref names fail loudly instead of being passed to Git.
 *
 * @param explicitDefaultBranch - Optional branch name supplied by the caller.
 * @returns Safe default branch name without a `refs/heads/` prefix.
 * @throws {Error} When the configured branch name is not a safe ref name.
 */
function normalizeDefaultBranch(explicitDefaultBranch) {
  const candidate = [explicitDefaultBranch, process.env.DEFAULT_BRANCH].find(
    (value) => typeof value === "string" && value.trim() !== "",
  );
  if (!candidate) return "main";
  const branch = candidate.trim().replace(/^refs\/heads\//u, "");
  if (
    !branch ||
    branch.startsWith("-") ||
    branch.startsWith("/") ||
    branch.endsWith("/") ||
    branch.endsWith(".lock") ||
    branch.includes("..") ||
    /[\s~^:?*[\\]/u.test(branch)
  ) {
    throw new Error(`Invalid default branch name: ${candidate}.`);
  }
  return branch;
}

/**
 * Resolves one revision to a full commit identifier.
 *
 * @param revision - Commit SHA or ref name to verify.
 * @param label - Context label used in diagnostics.
 * @returns Full commit SHA, or null when the revision is absent.
 * @throws {Error} When the revision is empty or Git exits unexpectedly.
 */
function resolveCommitSha(revision, label) {
  if (typeof revision !== "string" || revision.trim() === "") {
    throw new Error(`${label} revision is required.`);
  }
  const spec = `${revision.trim()}^{commit}`;
  const result = runGit(["rev-parse", "--verify", "--quiet", spec]);
  if (result.status === 0 && result.stdout.trim() !== "") {
    return result.stdout.trim();
  }
  if (result.status === 0 || result.status === 1) return null;
  throw gitCommandFailure(result, `git rev-parse --verify --quiet ${spec}`);
}

/**
 * Reports whether a local or remote-tracking ref currently exists.
 *
 * @param ref - Full ref name such as `refs/remotes/origin/main`.
 * @returns Whether Git resolves the ref.
 * @throws {Error} When `show-ref` exits with an unexpected status.
 */
function refExists(ref) {
  const result = runGit(["show-ref", "--verify", "--quiet", ref]);
  if (result.status === 0) return true;
  if (result.status === 1) return false;
  throw gitCommandFailure(result, `git show-ref --verify --quiet ${ref}`);
}

/**
 * Finds the common ancestor of two commits using Git's merge-base query.
 *
 * @param first - First commit identifier or ref.
 * @param second - Second commit identifier or ref.
 * @returns Merge-base SHA, or null when the histories are unrelated.
 * @throws {Error} When `merge-base` exits with an unexpected status.
 */
function findMergeBaseCommit(first, second) {
  const result = runGit(["merge-base", first, second]);
  if (result.status === 0 && result.stdout.trim() !== "") {
    return result.stdout.trim();
  }
  if (result.status === 1) return null;
  throw gitCommandFailure(result, `git merge-base ${first} ${second}`);
}

/**
 * Lists commits in chronological order for one revision or range.
 *
 * @param revisionOrRange - Single revision such as `head` or `base..head`.
 * @returns Nonempty commit identifiers in oldest-first order.
 * @throws {Error} When `rev-list` fails.
 */
function listRangeCommits(revisionOrRange) {
  const result = runGit(["rev-list", "--reverse", revisionOrRange]);
  if (result.status !== 0) {
    throw gitCommandFailure(
      result,
      `git rev-list --reverse ${revisionOrRange}`,
    );
  }
  return result.stdout
    .split(/\r?\n/u)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Resolves a validated set of commits for a required base and head pair.
 *
 * @remarks
 * Resolution precedence is deterministic and fail-closed: an unresolvable head
 * throws; an omitted or empty base is malformed; only an explicit all-zero base
 * validates complete reachable history including the root commit; a resolvable
 * non-zero base validates `base..head`; a missing non-zero base tries the merge
 * base with `origin/<default-branch>` then local `<default-branch>` before
 * falling back to complete reachable history. An empty resolved range validates
 * the head commit itself, and unexpected Git failures throw with context.
 *
 * @param base - Required base commit SHA or ref, or an explicit all-zero SHA.
 * @param head - Required head commit SHA or ref being reviewed.
 * @param options - Optional resolution settings.
 * @param options.defaultBranch - Explicit default branch name for fallback.
 * @returns Resolved base, head, chronological commits, and resolution source.
 * @throws {Error} When arguments are malformed, the head is unresolvable, or Git fails unexpectedly.
 */
export function resolveCommitRange(base, head, options = {}) {
  const defaultBranch = normalizeDefaultBranch(options.defaultBranch);
  if (typeof base !== "string" || base.trim() === "") {
    throw new Error(
      "A non-empty base commit is required to resolve a commit range.",
    );
  }
  if (typeof head !== "string" || head.trim() === "") {
    throw new Error("A head commit is required to resolve a commit range.");
  }
  const resolvedHead = resolveCommitSha(head, "Head");
  if (!resolvedHead) {
    throw new Error(
      `Could not resolve head commit "${head}" with git rev-parse --verify --quiet ${head.trim()}^{commit}.`,
    );
  }
  const trimmedBase = base.trim();
  if (/^0+$/u.test(trimmedBase)) {
    const commits = listRangeCommits(resolvedHead);
    return {
      base: null,
      head: resolvedHead,
      commits: commits.length > 0 ? commits : [resolvedHead],
      source: "full-history",
      defaultBranch,
    };
  }
  const resolvedBase = resolveCommitSha(trimmedBase, "Base");
  if (resolvedBase) {
    const commits = listRangeCommits(`${resolvedBase}..${resolvedHead}`);
    if (commits.length > 0) {
      return {
        base: resolvedBase,
        head: resolvedHead,
        commits,
        source: "range",
        defaultBranch,
      };
    }
    return {
      base: resolvedBase,
      head: resolvedHead,
      commits: [resolvedHead],
      source: "head-commit",
      defaultBranch,
    };
  }
  for (const ref of [
    `refs/remotes/origin/${defaultBranch}`,
    `refs/heads/${defaultBranch}`,
  ]) {
    if (!refExists(ref)) continue;
    const refSha = resolveCommitSha(ref, `Reference ${ref}`);
    if (!refSha) continue;
    const mergeBase = findMergeBaseCommit(refSha, resolvedHead);
    if (!mergeBase) continue;
    const commits = listRangeCommits(`${mergeBase}..${resolvedHead}`);
    if (commits.length > 0) {
      return {
        base: mergeBase,
        head: resolvedHead,
        commits,
        source: "merge-base",
        defaultBranch,
        reference: ref,
      };
    }
    const fullHistory = listRangeCommits(resolvedHead);
    return {
      base: null,
      head: resolvedHead,
      commits: fullHistory.length > 0 ? fullHistory : [resolvedHead],
      source: "full-history",
      defaultBranch,
      reference: ref,
    };
  }
  const commits = listRangeCommits(resolvedHead);
  return {
    base: null,
    head: resolvedHead,
    commits: commits.length > 0 ? commits : [resolvedHead],
    source: "full-history",
    defaultBranch,
  };
}

/**
 * Validates every commit in a supplied base-to-head range against the head tree.
 *
 * @param base - Required base commit SHA or explicit all-zero SHA.
 * @param head - Required head commit SHA being reviewed.
 * @param options - Optional resolution settings.
 * @param options.defaultBranch - Explicit default branch name for fallback.
 * @returns Actionable commit-range findings.
 */
export async function validateCommitRange(base, head, options = {}) {
  const resolution = resolveCommitRange(base, head, options);
  const headFiles = readTreeDocuments(resolution.head);
  const records = recordsFromDocuments(headFiles);
  const changelogIds = changelogEntryIds(headFiles.get("CHANGELOG.md"));
  const findings = validateImplementationDocuments(headFiles);
  for (const commit of resolution.commits) {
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
    for (const section of parseSquashCommitSections(message) ?? []) {
      execFileSync("pnpm", ["exec", "commitlint"], {
        cwd: rootDirectory,
        input: [section.subject, "", ...section.lines].join("\n"),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "pipe"],
      });
    }
    const trailers = parseGitTrailers(message);
    const result = validateCommitTraceability({
      message,
      trailers,
      stagedPaths: new Set(changedPaths),
      records,
      changelogIds,
    });
    findings.push(
      ...result.map((finding) => `${commit.slice(0, 12)}: ${finding}`),
    );
  }
  return findings;
}

/**
 * Lists every path in one committed tree.
 *
 * @param commit - Commit whose complete tree paths are requested.
 * @returns Repository-relative paths in Git tree order.
 */
function listHeadTreePaths(commit) {
  const output = execFileSync(
    "git",
    ["ls-tree", "-r", "--name-only", "-z", commit],
    {
      cwd: rootDirectory,
      encoding: "utf8",
    },
  );
  return output.split("\0").filter(Boolean);
}

/**
 * Collects changed paths for a pull request using merge-base semantics.
 *
 * @remarks
 * Changed paths come from the merge base of the PR base and head. An
 * unresolvable base uses the resolver's default-branch merge-base fallback, and
 * when no merge base exists at all every head-tree path is treated as changed
 * so traceability is enforced instead of skipped.
 *
 * @param resolution - Resolved commit range for the pull request.
 * @returns Repository-relative changed paths for the future squash commit.
 */
function collectPullRequestChangedPaths(resolution) {
  let comparisonBase = null;
  if (resolution.source === "range" || resolution.source === "head-commit") {
    comparisonBase = findMergeBaseCommit(resolution.base, resolution.head);
  } else if (resolution.source === "merge-base") {
    comparisonBase = resolution.base;
  }
  if (!comparisonBase) return listHeadTreePaths(resolution.head);
  const changed = execFileSync(
    "git",
    ["diff", "--name-only", comparisonBase, resolution.head],
    { cwd: rootDirectory, encoding: "utf8" },
  );
  return changed.split(/\r?\n/u).filter(Boolean);
}

/**
 * Validates a pull request title and body as its future squash commit message.
 *
 * @remarks
 * Pull requests are merged with the PR title and body as the squash message, so
 * the same Commitlint and implementation-traceability contract applies before
 * the merge happens.
 *
 * @param options - Base and head revisions plus the message file path.
 * @param options.base - Pull request base commit identifier.
 * @param options.head - Pull request head commit identifier.
 * @param options.messagePath - File containing the title and body message.
 * @param options.defaultBranch - Optional explicit default branch fallback.
 * @returns Actionable findings for the pull request message and its changes.
 */
export async function validatePullRequest({
  base,
  head,
  messagePath,
  defaultBranch,
}) {
  const message = await readFile(resolve(process.cwd(), messagePath), "utf8");
  const resolution = resolveCommitRange(base, head, { defaultBranch });
  const headFiles = readTreeDocuments(resolution.head);
  const records = recordsFromDocuments(headFiles);
  const changelogIds = changelogEntryIds(headFiles.get("CHANGELOG.md"));
  const findings = validateImplementationDocuments(headFiles);
  execFileSync("pnpm", ["exec", "commitlint"], {
    cwd: rootDirectory,
    input: message,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
  });
  const changedPaths = collectPullRequestChangedPaths(resolution);
  if (getAutomatedReleaseVersion(message) !== null) {
    findings.push(
      ...validateAutomatedReleaseCommit({
        changedPaths,
        manifestVersion: readCommitJson(
          resolution.head,
          ".release-please-manifest.json",
        )?.["."],
        message,
        packageVersion: readCommitJson(resolution.head, "package.json")?.[
          "version"
        ],
      }),
    );
    return findings;
  }
  findings.push(
    ...validateCommitTraceability({
      message,
      trailers: parseGitTrailers(message),
      stagedPaths: new Set(changedPaths),
      records,
      changelogIds,
    }),
  );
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
 * Resolves the base SHA for one pre-push ref update.
 *
 * @remarks
 * Existing remote tips are used directly. New branches resolve their
 * remote-tracking ref, then the merge base with the default-branch remote or
 * local ref, and finally fall back to the all-zero SHA so the shared resolver
 * validates complete reachable history.
 *
 * @param update - Parsed local-to-remote ref update.
 * @param remoteName - Remote name supplied by Git.
 * @param options - Optional resolution settings.
 * @param options.defaultBranch - Explicit default branch fallback.
 * @returns Base revision for the shared commit-range resolver.
 * @throws {Error} When the default branch, head, or Git lookup fails.
 */
function resolvePushBase(update, remoteName, options = {}) {
  if (!/^0+$/u.test(update.remoteSha)) return update.remoteSha;
  const remoteBranch = update.remoteRef.replace(/^refs\/heads\//u, "");
  const trackingRef = `refs/remotes/${remoteName}/${remoteBranch}`;
  if (refExists(trackingRef)) {
    const trackingSha = resolveCommitSha(
      trackingRef,
      `Reference ${trackingRef}`,
    );
    if (trackingSha) return trackingSha;
  }
  const defaultBranch = normalizeDefaultBranch(options.defaultBranch);
  const resolvedLocal = resolveCommitSha(update.localSha, "Head");
  if (!resolvedLocal) {
    throw new Error(
      `Could not resolve head commit "${update.localSha}" with git rev-parse --verify --quiet ${update.localSha}^{commit}.`,
    );
  }
  for (const ref of [
    `refs/remotes/origin/${defaultBranch}`,
    `refs/heads/${defaultBranch}`,
  ]) {
    if (!refExists(ref)) continue;
    const refSha = resolveCommitSha(ref, `Reference ${ref}`);
    if (!refSha) continue;
    const mergeBase = findMergeBaseCommit(refSha, resolvedLocal);
    if (mergeBase) return mergeBase;
  }
  return "0".repeat(40);
}

/**
 * Validates only commits that a pre-push update would send.
 *
 * @param input - Git pre-push stdin.
 * @param remoteName - Remote name passed to the hook.
 * @param options - Optional resolution settings.
 * @param options.defaultBranch - Explicit default branch fallback.
 * @returns Actionable findings for each outgoing commit range.
 */
export async function validatePushUpdates(input, remoteName, options = {}) {
  if (typeof remoteName !== "string" || remoteName.trim() === "") {
    throw new Error("A remote name is required to validate push updates.");
  }
  const findings = [];
  for (const update of parsePushRefUpdates(input)) {
    if (/^0+$/u.test(update.localSha)) continue;
    const base = resolvePushBase(update, remoteName, options);
    findings.push(
      ...(await validateCommitRange(base, update.localSha, options)),
    );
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
    if (["README.md", "TEMPLATE.md", "AGENTS.md"].includes(basename(filePath)))
      continue;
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
  const id = `IMP-${String(nextNumber).padStart(3, "0")}`;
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
 * @param arguments_ - Command-line arguments, defaulting to the process arguments.
 * @returns Resolves when the requested validation or generation succeeds.
 */
export async function main(arguments_ = process.argv.slice(2)) {
  const [command, ...rawArguments] = arguments_;
  const cliArguments =
    rawArguments[0] === "--" ? rawArguments.slice(1) : rawArguments;
  if (command === "validate") {
    const staged = cliArguments.includes("--staged");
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
    const messagePath = cliArguments.find(
      (argument) => !argument.startsWith("--"),
    );
    if (!messagePath)
      throw new Error(
        "Usage: validate-implementation-records.mjs commit <message-file>",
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
    if (
      cliArguments.length !== 2 ||
      cliArguments.some(
        (argument) => typeof argument !== "string" || argument.trim() === "",
      )
    )
      throw new Error(
        "Usage: validate-implementation-records.mjs range <base-sha> <head-sha>",
      );
    return report(await validateCommitRange(cliArguments[0], cliArguments[1]));
  }
  if (command === "pr") {
    if (
      cliArguments.length !== 3 ||
      cliArguments.some(
        (argument) => typeof argument !== "string" || argument.trim() === "",
      )
    )
      throw new Error(
        "Usage: validate-implementation-records.mjs pr <base-sha> <head-sha> <message-file>",
      );
    return report(
      await validatePullRequest({
        base: cliArguments[0],
        head: cliArguments[1],
        messagePath: cliArguments[2],
      }),
    );
  }
  if (command === "push-range") {
    if (cliArguments.length !== 1 || cliArguments[0].trim() === "")
      throw new Error(
        "Usage: validate-implementation-records.mjs push-range <remote-name>",
      );
    return report(
      await validatePushUpdates(readFileSync(0, "utf8"), cliArguments[0]),
    );
  }
  if (command === "new") {
    const options = parseOptions(cliArguments);
    await createRecord(options);
    return;
  }
  throw new Error(
    "Commands: validate [--staged], commit <message-file>, range <base> <head>, pr <base> <head> <message-file>, new --title ...",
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
  return /^(?:nex-ui|nexsignvault\/frontend):IMP-\d{3}$/.test(value);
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
