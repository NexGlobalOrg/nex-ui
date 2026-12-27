import { describe, expect, it } from "vitest";

import {
  createImplementationDraft,
  getAutomatedReleaseVersion,
  parseIndexEntries,
  validateAutomatedReleaseCommit,
  validateCommitTraceability,
  validateImplementationDocuments,
} from "./implementation-governance.mjs";

const recordPath = "docs/implementation-plan/0001-traceability-governance.md";
const recordId = "IMP-0001";
const recordTitle = "Traceability governance";

/**
 * Produces a complete record fixture with configurable metadata and sections.
 *
 * @param options - Metadata and section changes for the test case.
 * @param options.status - Lifecycle state written to test frontmatter.
 * @param options.sections - Number of numbered sections to generate.
 * @returns Markdown content with a valid YAML frontmatter block.
 */
function recordContent({ status = "IN_PROGRESS", sections = 39 } = {}) {
  const headings = Array.from({ length: sections }, (_, index) =>
    index === 38
      ? "## 39. Validation Plan"
      : `## ${index + 1}. Section ${index + 1}`,
  );
  return [
    "---",
    `id: ${recordId}`,
    `title: ${recordTitle}`,
    "repository: nex-ui",
    "area: governance",
    "type: governance",
    `status: ${status}`,
    "created: 2026-12-23",
    "updated: 2026-12-23",
    "completed: null",
    "related_implementations: []",
    "related_issues: []",
    "related_pull_requests: []",
    "related_decisions: []",
    "breaking_change: false",
    "affected_versions: []",
    "---",
    "",
    `# ${recordId} — ${recordTitle}`,
    "",
    ...headings,
    "",
  ].join("\n");
}

/**
 * Builds a valid documentation snapshot for traceability validation cases.
 *
 * @param options - Optional record status or changelog entry changes.
 * @returns Record and changelog files keyed by repository-relative path.
 */
function validSnapshot(options = {}) {
  const status = options.status ?? "IN_PROGRESS";
  const description =
    status === "PLANNED"
      ? "Planned governance for implementation records."
      : "Added validated implementation governance.";
  const entry = `- [${recordId} — ${recordTitle}](${recordPath}): ${description}`;
  const changelog = [
    "# Changelog",
    "",
    "## [Unreleased]",
    "",
    "### Changed",
    "",
    options.entry ?? entry,
    "",
  ].join("\n");
  return new Map([
    ["CHANGELOG.md", changelog],
    [recordPath, recordContent({ status, sections: options.sections ?? 39 })],
  ]);
}

describe("implementation document validation", () => {
  it("accepts a complete record linked from the Unreleased changelog", () => {
    expect(validateImplementationDocuments(validSnapshot())).toEqual([]);
  });

  it("requires a Validation Plan section in every record", () => {
    const snapshot = validSnapshot({ sections: 38 });

    expect(validateImplementationDocuments(snapshot).join("\n")).toContain(
      "missing required Validation Plan section",
    );
  });

  it("reports missing sections and a mismatched record link", () => {
    const snapshot = validSnapshot({ sections: 37 });
    snapshot.set(
      "CHANGELOG.md",
      snapshot
        .get("CHANGELOG.md")
        .replace(recordPath, "docs/implementation-plan/0002-other.md"),
    );

    const findings = validateImplementationDocuments(snapshot);

    expect(findings.join("\n")).toContain("missing required section");
    expect(findings.join("\n")).toContain("link does not resolve");
  });

  it("requires planned work to be identified in the changelog", () => {
    const snapshot = validSnapshot({
      status: "PLANNED",
      entry: `- [${recordId} — ${recordTitle}](${recordPath}): Adds governance tooling.`,
    });

    expect(validateImplementationDocuments(snapshot).join("\n")).toContain(
      "must be identified as planned",
    );
  });

  it("rejects duplicate identifiers rather than selecting one record", () => {
    const snapshot = validSnapshot();
    snapshot.set(
      "docs/implementation-plan/0001-another-name.md",
      recordContent(),
    );

    expect(validateImplementationDocuments(snapshot).join("\n")).toContain(
      "duplicate implementation identifier",
    );
  });
});

describe("commit traceability", () => {
  it("requires a record update in the staged commit and exactly one trailer", () => {
    const documents = validSnapshot();
    const record = {
      path: recordPath,
      metadata: { id: recordId, status: "IN_PROGRESS" },
    };
    const records = new Map([[recordId, record]]);
    const message =
      "chore(governance): establish traceable changes\n\nAdd the record validator and explain why it is required.";

    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-0001"],
        stagedPaths: new Set(),
        records,
      }),
    ).toContain(
      `${recordId}: its implementation record must be updated in this commit.`,
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-0001"],
        stagedPaths: new Set([recordPath]),
        records,
      }),
    ).toEqual([]);
    expect(
      validateCommitTraceability({
        message,
        trailers: [],
        stagedPaths: new Set([recordPath]),
        records,
      }).join("\n"),
    ).toContain("exactly one Implementation");
    expect(documents.has(recordPath)).toBe(true);
  });

  it("rejects malformed or unqualified cross-repository trailers", () => {
    const findings = validateCommitTraceability({
      message:
        "docs(governance): describe the implementation\n\nExplain the policy and validation results.",
      trailers: [
        "Implementation: IMP-0001",
        "Related-Implementation: another-repo:IMP-0002",
      ],
      stagedPaths: new Set([recordPath]),
      records: new Map([
        [recordId, { path: recordPath, metadata: { id: recordId } }],
      ]),
    });

    expect(findings.join("\n")).toContain("Invalid Related-Implementation");
  });
});

describe("automated release commit policy", () => {
  it("accepts the narrow Release Please release commit shape", () => {
    const message = "chore(release): release 0.2.0";
    const changedPaths = ["package.json", ".release-please-manifest.json"];
    expect(getAutomatedReleaseVersion(message)).toBe("0.2.0");
    expect(
      validateAutomatedReleaseCommit({
        message,
        changedPaths,
        packageVersion: "0.2.0",
        manifestVersion: "0.2.0",
      }),
    ).toEqual([]);
    expect(
      validateAutomatedReleaseCommit({
        message: "chore(release): release 0.2.0 (#12)",
        changedPaths,
        packageVersion: "0.2.0",
        manifestVersion: "0.2.0",
      }),
    ).toEqual([]);
  });

  it("rejects malformed release commits, mismatched versions, and extra files", () => {
    expect(
      getAutomatedReleaseVersion("chore(release): release latest"),
    ).toBeNull();
    expect(
      validateAutomatedReleaseCommit({
        message: "chore(release): release 0.2.0",
        changedPaths: ["package.json", "docs/other.md"],
        packageVersion: "0.2.1",
        manifestVersion: "0.1.0",
      }).join("\n"),
    ).toContain("package.json version 0.2.0");
    expect(
      validateAutomatedReleaseCommit({
        message: "chore(release): release 0.2.0",
        changedPaths: ["package.json", "docs/other.md"],
        packageVersion: "0.2.0",
        manifestVersion: "0.2.0",
      }).join("\n"),
    ).toContain("cannot change docs/other.md");
  });
});

describe("Git index and draft helpers", () => {
  it("parses staged blob identifiers without consulting worktree file contents", () => {
    const staged = parseIndexEntries(
      `100644 aabbcc 0\tCHANGELOG.md\0` +
        `100644 ddeeff 0\t${recordPath}\0` +
        "100644 112233 0\tREADME.md\0",
    );

    expect(staged).toEqual([
      { path: "CHANGELOG.md", objectId: "aabbcc" },
      { path: recordPath, objectId: "ddeeff" },
      { path: "README.md", objectId: "112233" },
    ]);
  });

  it("creates a planned draft with a matching record link", () => {
    const draft = createImplementationDraft({
      id: recordId,
      title: "Typed governance rules",
      area: "governance",
      type: "governance",
      category: "Changed",
      summary: "track the validation policy",
      template:
        '---\nid: IMP-0000\ntitle: "<descriptive title>"\nrepository: nex-ui\narea: "<architectural area>"\ntype: "<feature|fix|refactor|performance|documentation|dependency|tooling|governance>"\ncreated: YYYY-MM-DD\n---\n# IMP-0000 — <descriptive title>\n',
      date: "2026-12-23",
    });

    expect(draft.filename).toBe("0001-typed-governance-rules.md");
    expect(draft.record).toContain("id: IMP-0001");
    expect(draft.changelogEntry).toContain(
      "(docs/implementation-plan/0001-typed-governance-rules.md)",
    );
  });
});
