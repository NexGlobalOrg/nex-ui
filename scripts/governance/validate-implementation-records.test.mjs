import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it, vi } from "vitest";

import {
  changelogEntryIds,
  createImplementationDraft,
  getAutomatedReleaseVersion,
  implementationReferences,
  parseIndexEntries,
  parseSquashCommitSections,
  stripGeneratedFooter,
  validateAutomatedReleaseCommit,
  validateCommitTraceability,
  validateImplementationDocuments,
} from "./validate-implementation-records.mjs";

const recordPath = "docs/implementation-plan/001-traceability-governance.md";
const recordId = "IMP-001";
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

/**
 * Adds observed test, quality, review, merge and post-merge evidence to a record.
 *
 * @param snapshot - Existing implementation snapshot.
 * @returns The updated snapshot.
 */
function addCompletionEvidence(snapshot) {
  const record = snapshot
    .get(recordPath)
    .replace("completed: null", "completed: 2026-12-24")
    .replace(
      "related_pull_requests: []",
      'related_pull_requests: ["https://github.com/example/repo/pull/123"]',
    )
    .replace(
      "## 29. Section 29",
      "## 29. Actual Unit Test Results\n\n`pnpm test` passed (1 test).",
    )
    .replace(
      "## 30. Section 30",
      "## 30. Quality Gate Results\n\n`pnpm quality` passed.",
    )
    .replace(
      "## 38. Section 38",
      "## 38. Final Outcome\n\nPR #123 reviewed and merged to main; post-merge checks passed.",
    );
  snapshot.set(recordPath, record);
  return snapshot;
}

/**
 * Adds a second numbered record to a validation snapshot.
 *
 * @remarks
 * The helper supports prospective sequencing and remediation cases without
 * changing the original fixture record.
 *
 * @param snapshot - Existing implementation snapshot.
 * @param options - Identifier, status, title, and optional remediation metadata.
 * @param options.id - IMP-### identifier for the added record.
 * @param options.status - Lifecycle status for the added record.
 * @param options.title - Title for the added record.
 * @param options.remediationOf - Optional remediation targets.
 * @param options.remediationReason - Optional remediation justification.
 * @returns The updated snapshot.
 */
function addLaterRecord(snapshot, options) {
  const title = options.title ?? "Second record";
  const path = `docs/implementation-plan/${options.id.slice(4)}-second.md`;
  const lines = recordContent({ status: options.status })
    .replaceAll(recordId, options.id)
    .replaceAll(recordTitle, title)
    .split("\n");
  const metadata = [];
  if (options.remediationOf !== undefined) {
    metadata.push(`remediation_of: [${options.remediationOf.join(", ")}]`);
  }
  if (options.remediationReason !== undefined) {
    metadata.push(
      `remediation_reason: ${JSON.stringify(options.remediationReason)}`,
    );
  }
  const insertion = lines.indexOf("breaking_change: false");
  if (metadata.length > 0 && insertion >= 0) {
    lines.splice(insertion, 0, ...metadata);
  }
  snapshot.set(path, lines.join("\n"));
  snapshot.set(
    "CHANGELOG.md",
    snapshot
      .get("CHANGELOG.md")
      .replace(
        "### Changed\n\n",
        `### Changed\n\n- [${options.id} — ${title}](${path}): Added second work.\n`,
      ),
  );
  return snapshot;
}

describe("implementation document validation", () => {
  it("accepts a complete record linked from the Unreleased changelog", () => {
    expect(validateImplementationDocuments(validSnapshot())).toEqual([]);
  });

  it("enforces implementation record filename, repository ownership, and heading alignment", () => {
    const snapshot = validSnapshot();
    const misnamedPath = "docs/implementation-plan/002-wrong-prefix.md";
    const content = snapshot
      .get(recordPath)
      .replace("repository: nex-ui", "repository: another-repository")
      .replace(
        "# IMP-001 — Traceability governance",
        "# IMP-002 — Traceability governance",
      );
    snapshot.delete(recordPath);
    snapshot.set(misnamedPath, content);
    snapshot.set(
      "CHANGELOG.md",
      snapshot.get("CHANGELOG.md").replaceAll(recordPath, misnamedPath),
    );
    const findings = validateImplementationDocuments(snapshot).join("\n");
    expect(findings).toContain("filename prefix must match IMP-001");
    expect(findings).toContain("repository must be nex-ui");
    expect(findings).toContain("first-level heading must match");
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
        .replace(recordPath, "docs/implementation-plan/002-other.md"),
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

  it("accepts locally validated and awaiting-delivery records with evidence", () => {
    for (const status of ["LOCALLY_VALIDATED", "AWAITING_DELIVERY"]) {
      const snapshot = validSnapshot({ status });
      snapshot.set(
        recordPath,
        snapshot
          .get(recordPath)
          .replace(
            "## 29. Section 29",
            "## 29. Actual Unit Test Results\n\nAll tests passed.",
          )
          .replace(
            "## 30. Section 30",
            "## 30. Quality Gate Results\n\npnpm quality exit 0.",
          )
          .replace(
            "## 38. Section 38",
            "## 38. Final Outcome\n\nAwaiting delivery of the validated change.",
          ),
      );
      expect(validateImplementationDocuments(snapshot)).toEqual([]);
    }
  });

  it("requires local validation evidence for locally validated and awaiting-delivery states", () => {
    for (const status of ["LOCALLY_VALIDATED", "AWAITING_DELIVERY"]) {
      const findings = validateImplementationDocuments(
        validSnapshot({ status }),
      ).join("\n");
      expect(findings).toContain(
        `${status} requires completed Actual Unit Test Results evidence`,
      );
      expect(findings).toContain(
        `${status} requires completed Quality Gate Results evidence`,
      );
    }
  });

  it("requires blocker and resolution details for blocked records", () => {
    const findings = validateImplementationDocuments(
      validSnapshot({ status: "BLOCKED" }),
    ).join("\n");
    expect(findings).toContain("BLOCKED records must state the blocker");
    expect(findings).toContain(
      "BLOCKED records must state the required resolution action",
    );
  });

  it("accepts completion only with local and observed delivery evidence", () => {
    const snapshot = addCompletionEvidence(
      validSnapshot({ status: "COMPLETED" }),
    );
    expect(validateImplementationDocuments(snapshot)).toEqual([]);
  });

  it("rejects status-only completion without test, quality, PR, review, merge or post-merge evidence", () => {
    const findings = validateImplementationDocuments(
      validSnapshot({ status: "COMPLETED" }),
    ).join("\n");
    expect(findings).toContain(
      "COMPLETED requires completed Actual Unit Test Results evidence",
    );
    expect(findings).toContain(
      "COMPLETED requires completed Quality Gate Results evidence",
    );
    expect(findings).toContain(
      "COMPLETED requires at least one related pull request",
    );
    expect(findings).toContain(
      "COMPLETED requires independent review evidence",
    );
    expect(findings).toContain("COMPLETED requires merge evidence");
    expect(findings).toContain(
      "COMPLETED requires post-merge validation evidence",
    );
  });

  it("rejects duplicate identifiers rather than selecting one record", () => {
    const snapshot = validSnapshot();
    snapshot.set(
      "docs/implementation-plan/001-another-name.md",
      recordContent(),
    );

    expect(validateImplementationDocuments(snapshot).join("\n")).toContain(
      "duplicate implementation identifier",
    );
  });

  it("blocks later active and completed work behind an active implementation", () => {
    const active = addLaterRecord(validSnapshot({ status: "IN_PROGRESS" }), {
      id: "IMP-002",
      status: "IN_PROGRESS",
    });
    expect(validateImplementationDocuments(active).join("\n")).toContain(
      "cannot start IMP-002 while IMP-001 is IN_PROGRESS",
    );

    const completed = addLaterRecord(validSnapshot({ status: "IN_PROGRESS" }), {
      id: "IMP-002",
      status: "COMPLETED",
    });
    expect(validateImplementationDocuments(completed).join("\n")).toContain(
      "cannot complete IMP-002 while IMP-001 is IN_PROGRESS",
    );
  });

  it("allows documented remediation of every earlier active blocker", () => {
    const snapshot = addLaterRecord(validSnapshot({ status: "IN_PROGRESS" }), {
      id: "IMP-002",
      status: "IN_PROGRESS",
      title: "Governance remediation",
      remediationOf: ["IMP-001"],
      remediationReason:
        "Resolves the governance blocker recorded in IMP-001 without a circular dependency.",
    });

    expect(validateImplementationDocuments(snapshot)).toEqual([]);
  });

  it("rejects self, missing, and unsubstantiated remediation metadata", () => {
    const selfAndMissing = addLaterRecord(
      validSnapshot({ status: "IN_PROGRESS" }),
      {
        id: "IMP-002",
        status: "IN_PROGRESS",
        remediationOf: ["IMP-002", "IMP-003"],
        remediationReason: "Attempts to resolve an active governance blocker.",
      },
    );
    const findings = validateImplementationDocuments(selfAndMissing).join("\n");
    expect(findings).toContain("remediation cannot target its own record");
    expect(findings).toContain("remediation target IMP-003 does not exist");

    const missingReason = addLaterRecord(
      validSnapshot({ status: "IN_PROGRESS" }),
      {
        id: "IMP-002",
        status: "IN_PROGRESS",
        remediationOf: ["IMP-001"],
        remediationReason: "short",
      },
    );
    expect(validateImplementationDocuments(missingReason).join("\n")).toContain(
      "requires a substantive remediation_reason",
    );
  });
});

describe("commit traceability", () => {
  it("requires a record update in the staged commit and an implementation trailer", () => {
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
        trailers: ["Implementation: IMP-001"],
        stagedPaths: new Set(),
        records,
      }),
    ).toContain(
      `${recordId}: its implementation record must be updated in this commit.`,
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-001"],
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
    ).toContain("at least one Implementation");
    expect(documents.has(recordPath)).toBe(true);
  });

  it("rejects malformed or unqualified cross-repository trailers", () => {
    const findings = validateCommitTraceability({
      message:
        "docs(governance): describe the implementation\n\nExplain the policy and validation results.",
      trailers: [
        "Implementation: IMP-001",
        "Related-Implementation: another-repo:IMP-002",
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
    for (const version of ["0.13.1", "0.14.0", "1.0.0"]) {
      expect(
        validateAutomatedReleaseCommit({
          message: `chore(release): release ${version}`,
          changedPaths,
          packageVersion: version,
          manifestVersion: version,
        }),
      ).toEqual([]);
    }
  });

  it("rejects malformed release commits, mismatched versions, and extra files", () => {
    expect(
      getAutomatedReleaseVersion("chore(release): release latest"),
    ).toBeNull();
    expect(
      validateAutomatedReleaseCommit({
        message: "chore(release): release 01.2.3",
        changedPaths: ["package.json", ".release-please-manifest.json"],
        packageVersion: "01.2.3",
        manifestVersion: "01.2.3",
      }).join("\n"),
    ).toContain("requires an exact SemVer version: 01.2.3");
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
        changedPaths: ["package.json"],
        packageVersion: "0.2.0",
        manifestVersion: "0.2.0",
      }).join("\n"),
    ).toContain(
      "Automated release commit must update .release-please-manifest.json.",
    );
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

describe("release pull request message policy", () => {
  it("accepts a narrow automated release pull request without an implementation trailer", async () => {
    const documents = new Map(validSnapshot());
    documents.set("package.json", JSON.stringify({ version: "0.2.0" }));
    documents.set(
      ".release-please-manifest.json",
      JSON.stringify({ ".": "0.2.0" }),
    );
    const directory = mkdtempSync(join(tmpdir(), "nex-ui-release-pr-"));
    const messagePath = join(directory, "message.txt");
    writeFileSync(
      messagePath,
      "chore(release): release 0.2.0\n\nRelease notes for the demo package.\n",
      "utf8",
    );
    vi.resetModules();
    vi.doMock("node:child_process", () => ({
      execFileSync: (command, args) => {
        if (command === "pnpm") return "";
        if (args[0] === "ls-tree")
          return [
            ...documents.keys(),
            "package.json",
            ".release-please-manifest.json",
          ]
            .map((path) => `${path}\0`)
            .join("");
        if (args[0] === "show") {
          const path = String(args[1]).slice(String(args[1]).indexOf(":") + 1);
          return documents.get(path);
        }
        if (args[0] === "diff")
          return "package.json\n.release-please-manifest.json\n";
        if (args[0] === "interpret-trailers") return "";
        throw new Error(`Unexpected command: ${args.join(" ")}`);
      },
      spawnSync: (_command, args) => {
        if (args[0] === "rev-parse") {
          return {
            status: 0,
            stderr: "",
            stdout: `${String(args.at(-1)).replace("^{commit}", "")}\n`,
          };
        }
        if (args[0] === "merge-base") {
          return { status: 0, stderr: "", stdout: "base-commit\n" };
        }
        if (args[0] === "rev-list") {
          return { status: 0, stderr: "", stdout: "head\n" };
        }
        throw new Error(`Unexpected command: ${args.join(" ")}`);
      },
    }));
    try {
      const module = await import("./validate-implementation-records.mjs");
      const findings = await module.validatePullRequest({
        base: "base",
        head: "head",
        messagePath,
      });
      expect(findings).toEqual([]);
    } finally {
      rmSync(directory, { force: true, recursive: true });
      vi.doUnmock("node:child_process");
      vi.resetModules();
    }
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
        '---\nid: IMP-000\ntitle: "<descriptive title>"\nrepository: nex-ui\narea: "<architectural area>"\ntype: "<feature|fix|refactor|performance|documentation|dependency|tooling|governance>"\ncreated: YYYY-MM-DD\n---\n# IMP-000 — <descriptive title>\n',
      date: "2026-12-23",
    });

    expect(draft.filename).toBe("001-typed-governance-rules.md");
    expect(draft.record).toContain("id: IMP-001");
    expect(draft.changelogEntry).toContain(
      "(docs/implementation-plan/001-typed-governance-rules.md)",
    );
  });
});

describe("GitHub squash merge traceability", () => {
  const secondRecordPath = "docs/implementation-plan/002-second-record.md";
  const secondRecordId = "IMP-002";

  /**
   * Builds records and changelog identifiers for multi-reference cases.
   *
   * @returns Records map and changelog identifiers for two implementation records.
   */
  function twoRecordContext() {
    const records = new Map([
      [recordId, { path: recordPath, metadata: { id: recordId } }],
      [
        secondRecordId,
        { path: secondRecordPath, metadata: { id: secondRecordId } },
      ],
    ]);
    const changelogIds = changelogEntryIds(
      [
        "# Changelog",
        "",
        "## [Unreleased]",
        "",
        "### Changed",
        "",
        `- [${recordId} — ${recordTitle}](${recordPath}): Completed: validated.`,
        `- [${secondRecordId} — Second record](${secondRecordPath}): Completed: validated.`,
        "",
        "## [1.0.0]",
        "- [IMP-003 — Old](docs/implementation-plan/003-old.md): Released.",
      ].join("\n"),
    );
    return { records, changelogIds };
  }

  it("accepts the PR title and body squash shape with multiple references", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "Describe the policy change and why it applies to every merge method.",
      "",
      "Implementation: IMP-001",
      "Implementation: IMP-002",
    ].join("\n");
    const findings = validateCommitTraceability({
      message,
      trailers: ["Implementation: IMP-001", "Implementation: IMP-002"],
      stagedPaths: new Set([recordPath, secondRecordPath]),
      records,
      changelogIds,
    });
    expect(findings).toEqual([]);
    expect(parseSquashCommitSections(message)).toBeNull();
  });

  it("accepts GitHub multi-commit squash sections with one reference each", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "* feat(governance): land the squash policy",
      "",
      "Describe the first source commit and its validation evidence.",
      "",
      "Implementation: IMP-001",
      "",
      "* fix(governance): correct the trailer parser",
      "",
      "Describe the second source commit and its validation evidence.",
      "",
      "Implementation: IMP-002",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    const sections = parseSquashCommitSections(message);
    expect(sections?.map((section) => section.subject)).toEqual([
      "feat(governance): land the squash policy",
      "fix(governance): correct the trailer parser",
    ]);
    expect(
      validateCommitTraceability({
        message,
        trailers: [
          "Co-authored-by: Example <example@users.noreply.github.com>",
        ],
        stagedPaths: new Set([recordPath, secondRecordPath]),
        records,
        changelogIds,
      }),
    ).toEqual([]);
  });

  it("rejects squash sections without references or with invalid ones", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "* feat(governance): land the squash policy",
      "",
      "Describe the first source commit without any trailer.",
      "",
      "* fix(governance): correct the trailer parser",
      "",
      "Describe the malformed reference below.",
      "",
      "Implementation: IMP-12",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    const findings = validateCommitTraceability({
      message,
      trailers: [],
      stagedPaths: new Set([recordPath, secondRecordPath]),
      records,
      changelogIds,
    }).join("\n");
    expect(findings).toContain(
      'Squash commit section "* feat(governance): land the squash policy" requires an Implementation',
    );
    expect(findings).toContain(
      "Invalid Implementation trailer: Implementation: IMP-12",
    );
  });

  it("rejects unknown, unchanged and unreleased implementation references", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "* feat(governance): land the squash policy",
      "",
      "Describe the source commit and its references.",
      "",
      "Implementation: IMP-001",
      "Implementation: IMP-002",
      "Implementation: IMP-099",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    const unchanged = validateCommitTraceability({
      message,
      trailers: [],
      stagedPaths: new Set([recordPath]),
      records,
      changelogIds,
    }).join("\n");
    expect(unchanged).toContain(
      "IMP-002: its implementation record must be updated in this commit.",
    );
    expect(unchanged).toContain(
      "Commit references IMP-099, but that record is absent from the staged snapshot.",
    );
    const missingChangelog = validateCommitTraceability({
      message,
      trailers: [],
      stagedPaths: new Set([recordPath, secondRecordPath]),
      records,
      changelogIds: new Set(["IMP-001"]),
    }).join("\n");
    expect(missingChangelog).toContain(
      "IMP-002: no CHANGELOG.md Unreleased entry was found.",
    );
  });

  it("rejects repeated references and ordinary messages without trailers", () => {
    const { records, changelogIds } = twoRecordContext();
    const repeated = validateCommitTraceability({
      message:
        "feat(governance): land the squash policy\n\nDescribe the policy and its validation evidence.\n\nImplementation: IMP-001\nImplementation: IMP-001",
      trailers: ["Implementation: IMP-001", "Implementation: IMP-001"],
      stagedPaths: new Set([recordPath]),
      records,
      changelogIds,
    }).join("\n");
    expect(repeated).toContain(
      "Commit message lists the same implementation record more than once.",
    );
    const missing = validateCommitTraceability({
      message:
        "feat(governance): land the squash policy\n\nDescribe the policy and its validation evidence.",
      trailers: [],
      stagedPaths: new Set([recordPath]),
      records,
      changelogIds,
    }).join("\n");
    expect(missing).toContain(
      "Commit message requires at least one Implementation: IMP-### trailer.",
    );
  });

  it("ignores ordinary bodies that only look like a squash message", () => {
    expect(
      parseSquashCommitSections(
        "feat(governance): describe a list\n\n* first item\n* second item\n\nImplementation: IMP-001",
      ),
    ).toBeNull();
    expect(
      implementationReferences([
        "Implementation: IMP-001",
        "Implementation: invalid",
      ]).findings,
    ).toEqual(["Invalid Implementation trailer: Implementation: invalid"]);
  });

  it("reads pull request trailers placed above the generated GitHub footer", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "Describe the policy change and why it applies to every merge method.",
      "",
      "Implementation: IMP-001",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    expect(stripGeneratedFooter(message)).toBe(
      [
        "feat(governance): land the squash policy",
        "",
        "Describe the policy change and why it applies to every merge method.",
        "",
        "Implementation: IMP-001",
      ].join("\n"),
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-001"],
        stagedPaths: new Set([recordPath]),
        records,
        changelogIds,
      }),
    ).toEqual([]);
    const withoutImplementation = [
      "feat(governance): land the squash policy",
      "",
      "Describe the policy change and why it applies to every merge method.",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    expect(
      validateCommitTraceability({
        message: withoutImplementation,
        trailers: [],
        stagedPaths: new Set([recordPath]),
        records,
        changelogIds,
      }).join("\n"),
    ).toContain(
      "Commit message requires at least one Implementation: IMP-### trailer.",
    );
    expect(stripGeneratedFooter(`${message}\nNot a trailer line.`)).toContain(
      "---------",
    );
    expect(stripGeneratedFooter("Plain prose without a separator.")).toBe(
      "Plain prose without a separator.",
    );
  });

  it("ignores a generated co-author paragraph after the trailer block", () => {
    const { records, changelogIds } = twoRecordContext();
    const message = [
      "feat(governance): land the squash policy",
      "",
      "Describe the policy change and why it applies to every merge method.",
      "",
      "Implementation: IMP-001",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    expect(stripGeneratedFooter(message)).toBe(
      [
        "feat(governance): land the squash policy",
        "",
        "Describe the policy change and why it applies to every merge method.",
        "",
        "Implementation: IMP-001",
      ].join("\n"),
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-001"],
        stagedPaths: new Set([recordPath]),
        records,
        changelogIds,
      }),
    ).toEqual([]);
    const withoutImplementation = [
      "feat(governance): land the squash policy",
      "",
      "Describe the policy change and why it applies to every merge method.",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    expect(
      validateCommitTraceability({
        message: withoutImplementation,
        trailers: [],
        stagedPaths: new Set([recordPath]),
        records,
        changelogIds,
      }).join("\n"),
    ).toContain(
      "Commit message requires at least one Implementation: IMP-### trailer.",
    );
    const plainMessage = "feat(governance): keep the body";
    expect(stripGeneratedFooter(plainMessage)).toBe(plainMessage);
  });

  it("collects only Unreleased changelog identifiers", () => {
    const ids = changelogEntryIds(
      [
        "## [Unreleased]",
        "- [IMP-001 — One](docs/o.md): Completed: one.",
        "## [0.1.0]",
        "- [IMP-002 — Two](docs/t.md): Released: two.",
      ].join("\n"),
    );
    expect([...ids]).toEqual(["IMP-001"]);
  });
});

describe("centralized commit-range resolution", () => {
  /**
   * Creates a deterministic Git mock pair for range-resolution tests.
   *
   * @param options - Revisions, refs, merge bases, commit lists, and files.
   * @returns Mocked child-process functions plus recorded command calls.
   */
  function createGitHarness(options = {}) {
    const headRevision = options.headRevision ?? "head";
    const headSha = options.headSha ?? "head-sha";
    const revisions = { [headRevision]: headSha, ...(options.revisions ?? {}) };
    const knownShas = new Set([
      headSha,
      ...Object.values(revisions).filter(Boolean),
      ...(options.knownShas ?? []),
    ]);
    const refs = options.refs ?? {};
    const revLists = options.revLists ?? {};
    const failures = options.failures ?? {};
    const spawnCalls = [];
    const execCalls = [];
    const snapshot = options.snapshot ?? validSnapshot();
    const treePaths = options.treePaths ?? [...snapshot.keys()];
    const spawnSync = vi.fn((_command, args) => {
      const key = args.join(" ");
      spawnCalls.push(key);
      /**
       * Formats a mocked child-process result.
       *
       * @param status - Exit status.
       * @param stdout - Standard output text.
       * @param stderr - Standard error text.
       * @returns Mocked process result.
       */
      const respond = (status, stdout = "", stderr = "") => ({
        status,
        stdout,
        stderr,
      });
      if (failures[key])
        return respond(failures[key].status, "", failures[key].stderr);
      if (args[0] === "rev-parse") {
        const revision = String(args.at(-1)).replace("^{commit}", "");
        if (Object.hasOwn(revisions, revision)) {
          const resolved = revisions[revision];
          return resolved ? respond(0, `${resolved}\n`) : respond(1);
        }
        if (Object.hasOwn(refs, revision)) {
          const resolved = refs[revision];
          return resolved ? respond(0, `${resolved}\n`) : respond(1);
        }
        return knownShas.has(revision)
          ? respond(0, `${revision}\n`)
          : respond(1);
      }
      if (args[0] === "show-ref") {
        const ref = String(args.at(-1));
        return refs[ref] ? respond(0) : respond(1);
      }
      if (args[0] === "merge-base") {
        const sha = options.mergeBase?.(args[1], args[2]) ?? null;
        return sha ? respond(0, `${sha}\n`) : respond(1);
      }
      if (args[0] === "rev-list") {
        const list = revLists[args.at(-1)] ?? [];
        return respond(0, list.length ? `${list.join("\n")}\n` : "");
      }
      throw new Error(`Unexpected spawnSync git ${key}`);
    });
    const execFileSync = vi.fn((command, args, processOptions = {}) => {
      execCalls.push([command, ...args].join(" "));
      if (command === "pnpm") return "";
      if (args[0] === "ls-tree") {
        return treePaths.map((path) => `${path}\0`).join("");
      }
      if (args[0] === "show") {
        if (args[1] === "-s") {
          return options.messages?.[args[3]] ?? options.message ?? "";
        }
        const spec = String(args[1]);
        return snapshot.get(spec.slice(spec.indexOf(":") + 1)) ?? "";
      }
      if (args[0] === "diff-tree") {
        const paths = options.changedPaths?.[args.at(-1)] ?? [];
        return paths.map((path) => `${path}\n`).join("");
      }
      if (args[0] === "diff") {
        const paths =
          options.diffPaths?.(args[2], args[3]) ?? options.diff ?? [];
        return paths.map((path) => `${path}\n`).join("");
      }
      if (args[0] === "interpret-trailers") {
        return String(processOptions.input ?? "").includes("Implementation:")
          ? "Implementation: IMP-001\n"
          : "";
      }
      throw new Error(`Unexpected execFileSync ${command} ${args.join(" ")}`);
    });
    return { execFileSync, execCalls, spawnCalls, spawnSync };
  }

  /**
   * Imports the validator with mocked Git child-process functions.
   *
   * @param harness - Mock pair created by `createGitHarness`.
   * @param callback - Test body receiving the imported module.
   * @returns The callback result.
   */
  async function withHarness(harness, callback) {
    vi.resetModules();
    const mockImplementation = {
      execFileSync: harness.execFileSync,
      spawnSync: harness.spawnSync,
    };
    vi.doMock("node:child_process", () => mockImplementation);
    try {
      const module = await import("./validate-implementation-records.mjs");
      return await callback(module);
    } finally {
      vi.doUnmock("node:child_process");
      vi.resetModules();
    }
  }

  const validMessage = [
    "fix(governance): harden the commit range",
    "",
    "Resolve missing bases and validate the complete reachable history.",
    "",
    "Implementation: IMP-001",
  ].join("\n");

  /**
   * Builds a harness whose listed commits pass traceability validation.
   *
   * @param options - Harness overrides for a resolution scenario.
   * @returns Configured Git mock harness.
   */
  function validHarness(options = {}) {
    const snapshot = validSnapshot();
    const commitShas = options.commits ?? ["head-sha"];
    const changedPaths = Object.fromEntries(
      commitShas.map((commit) => [commit, [recordPath]]),
    );
    return createGitHarness({
      changedPaths,
      message: validMessage,
      messages: options.messages,
      snapshot,
      ...options,
    });
  }

  it("validates full reachable history from an all-zero base including the root", async () => {
    const harness = validHarness({
      commits: ["root-sha", "head-sha"],
      revLists: { "head-sha": ["root-sha", "head-sha"] },
    });
    await withHarness(harness, async (module) => {
      const resolution = module.resolveCommitRange(
        "0000000000000000000000000000000000000000",
        "head",
      );
      expect(resolution).toMatchObject({
        base: null,
        commits: ["root-sha", "head-sha"],
        source: "full-history",
      });
      expect(await module.validateCommitRange("0000", "head")).toEqual([]);
    });
    expect(harness.spawnCalls).toContain("rev-list --reverse head-sha");
    expect(
      harness.spawnCalls.some((call) => call.startsWith("merge-base")),
    ).toBe(false);
  });

  it("rejects omitted or empty bases as malformed arguments", async () => {
    const harness = createGitHarness();
    await withHarness(harness, async (module) => {
      expect(() => module.resolveCommitRange(undefined, "head")).toThrow(
        /base commit is required/u,
      );
      expect(() => module.resolveCommitRange("", "head")).toThrow(
        /base commit is required/u,
      );
      expect(() => module.resolveCommitRange("   ", "head")).toThrow(
        /base commit is required/u,
      );
      expect(() => module.resolveCommitRange(42, "head")).toThrow(
        /base commit is required/u,
      );
      expect(() => module.resolveCommitRange("0000", "")).toThrow(
        /head commit is required/u,
      );
    });
  });

  it("uses the default-branch merge base for a missing non-zero base", async () => {
    const harness = validHarness({
      mergeBase: (first, second) =>
        first === "main-sha" && second === "head-sha" ? "base-sha" : null,
      refs: { "refs/remotes/origin/main": "main-sha" },
      revisions: { "old-base": null },
      revLists: { "base-sha..head-sha": ["head-sha"] },
    });
    await withHarness(harness, async (module) => {
      const resolution = module.resolveCommitRange("old-base", "head");
      expect(resolution).toMatchObject({
        base: "base-sha",
        commits: ["head-sha"],
        source: "merge-base",
      });
      expect(await module.validateCommitRange("old-base", "head")).toEqual([]);
    });
    expect(harness.spawnCalls).toContain(
      "show-ref --verify --quiet refs/remotes/origin/main",
    );
    expect(harness.spawnCalls).toContain("merge-base main-sha head-sha");
  });

  it("supports explicit and environment default branches with local ref fallback", async () => {
    const harness = validHarness({
      mergeBase: (first, second) =>
        first === "trunk-sha" && second === "head-sha" ? "base-sha" : null,
      refs: { "refs/heads/trunk": "trunk-sha" },
      revisions: { "old-base": null },
      revLists: { "base-sha..head-sha": ["head-sha"] },
    });
    await withHarness(harness, async (module) => {
      expect(
        module.resolveCommitRange("old-base", "head", {
          defaultBranch: "trunk",
        }),
      ).toMatchObject({ base: "base-sha", source: "merge-base" });
      vi.stubEnv("DEFAULT_BRANCH", "trunk");
      try {
        expect(module.resolveCommitRange("old-base", "head")).toMatchObject({
          base: "base-sha",
          source: "merge-base",
        });
      } finally {
        vi.unstubAllEnvs();
      }
      expect(() =>
        module.resolveCommitRange("old-base", "head", {
          defaultBranch: "bad branch",
        }),
      ).toThrow(/Invalid default branch name/u);
    });
  });

  it("falls back to complete history when no default ref or merge base exists", async () => {
    const harness = validHarness({
      commits: ["root-sha", "head-sha"],
      revisions: { "old-base": null },
      revLists: { "head-sha": ["root-sha", "head-sha"] },
    });
    await withHarness(harness, async (module) => {
      expect(module.resolveCommitRange("old-base", "head")).toMatchObject({
        base: null,
        commits: ["root-sha", "head-sha"],
        source: "full-history",
      });
      expect(await module.validateCommitRange("old-base", "head")).toEqual([]);
    });
    expect(harness.spawnCalls).toContain("rev-list --reverse head-sha");
  });

  it("falls back to complete history when merge-base..head is empty", async () => {
    const harness = validHarness({
      commits: ["root-sha", "head-sha"],
      mergeBase: () => "head-sha",
      refs: { "refs/remotes/origin/main": "main-sha" },
      revisions: { "old-base": null },
      revLists: {
        "head-sha": ["root-sha", "head-sha"],
        "head-sha..head-sha": [],
      },
    });
    await withHarness(harness, async (module) => {
      expect(module.resolveCommitRange("old-base", "head")).toMatchObject({
        commits: ["root-sha", "head-sha"],
        source: "full-history",
      });
    });
    expect(harness.spawnCalls).toContain("rev-list --reverse head-sha");
  });

  it("validates the head commit itself when a resolved range is empty", async () => {
    const harness = validHarness({
      revisions: { base: "head-sha" },
      revLists: { "head-sha..head-sha": [] },
    });
    await withHarness(harness, async (module) => {
      expect(module.resolveCommitRange("base", "head")).toMatchObject({
        base: "head-sha",
        commits: ["head-sha"],
        source: "head-commit",
      });
      expect(await module.validateCommitRange("base", "head")).toEqual([]);
    });
    expect(harness.execCalls).toContain(
      "git diff-tree --root --no-commit-id --name-only -r head-sha",
    );
  });

  it("validates head history for a resolvable unrelated base", async () => {
    const harness = validHarness({
      revisions: { base: "other-sha" },
      revLists: { "other-sha..head-sha": ["head-sha"] },
    });
    await withHarness(harness, async (module) => {
      expect(module.resolveCommitRange("base", "head")).toMatchObject({
        base: "other-sha",
        commits: ["head-sha"],
        source: "range",
      });
    });
  });

  it("resolves new-branch pushes through tracking ref, default merge base, then full history", async () => {
    const trackingHarness = validHarness({
      knownShas: ["local-sha", "tracking-sha"],
      refs: { "refs/remotes/upstream/topic": "tracking-sha" },
      revisions: { local: "local-sha" },
      revLists: { "tracking-sha..local-sha": ["local-sha"] },
      commits: ["local-sha"],
    });
    await withHarness(trackingHarness, async (module) => {
      expect(
        await module.validatePushUpdates(
          "refs/heads/topic local refs/heads/topic 0000",
          "upstream",
        ),
      ).toEqual([]);
    });
    expect(trackingHarness.spawnCalls).toContain(
      "show-ref --verify --quiet refs/remotes/upstream/topic",
    );
    expect(trackingHarness.spawnCalls).toContain(
      "rev-list --reverse tracking-sha..local-sha",
    );

    const mergeBaseHarness = validHarness({
      commits: ["local-sha"],
      knownShas: ["local-sha"],
      mergeBase: (first, second) =>
        first === "main-sha" && second === "local-sha" ? "common-sha" : null,
      refs: { "refs/remotes/origin/main": "main-sha" },
      revisions: { local: "local-sha" },
      revLists: { "common-sha..local-sha": ["local-sha"] },
    });
    await withHarness(mergeBaseHarness, async (module) => {
      expect(
        await module.validatePushUpdates(
          "refs/heads/topic local refs/heads/topic 0000",
          "upstream",
        ),
      ).toEqual([]);
    });
    expect(mergeBaseHarness.spawnCalls).toContain(
      "merge-base main-sha local-sha",
    );

    const fullHistoryHarness = validHarness({
      commits: ["root-sha", "local-sha"],
      knownShas: ["local-sha"],
      revisions: { local: "local-sha" },
      revLists: { "local-sha": ["root-sha", "local-sha"] },
    });
    await withHarness(fullHistoryHarness, async (module) => {
      expect(
        await module.validatePushUpdates(
          "refs/heads/topic local refs/heads/topic 0000",
          "upstream",
        ),
      ).toEqual([]);
    });
    expect(fullHistoryHarness.spawnCalls).toContain(
      "rev-list --reverse local-sha",
    );
  });

  it("uses the remote tip as the exact ancestor range for an ordinary push", async () => {
    const harness = validHarness({
      commits: ["local-sha"],
      knownShas: ["local-sha", "old-sha"],
      revisions: { local: "local-sha" },
      revLists: { "old-sha..local-sha": ["local-sha"] },
    });
    await withHarness(harness, async (module) => {
      expect(
        await module.validatePushUpdates(
          "refs/heads/topic local refs/heads/topic old-sha",
          "origin",
        ),
      ).toEqual([]);
    });
    expect(harness.spawnCalls).toContain(
      "rev-list --reverse old-sha..local-sha",
    );
  });

  it("validates pull requests with merge-base changed paths", async () => {
    const directory = mkdtempSync(join(tmpdir(), "nex-ui-pr-"));
    const messagePath = join(directory, "message.txt");
    writeFileSync(messagePath, validMessage, "utf8");
    const harness = createGitHarness({
      diff: [recordPath],
      mergeBase: (first, second) =>
        first === "base-sha" && second === "head-sha" ? "base-sha" : null,
      revisions: { base: "base-sha" },
      snapshot: validSnapshot(),
    });
    try {
      await withHarness(harness, async (module) => {
        expect(
          await module.validatePullRequest({
            base: "base",
            head: "head",
            messagePath,
          }),
        ).toEqual([]);
      });
    } finally {
      rmSync(directory, { force: true, recursive: true });
    }
    expect(harness.execCalls).toContain(
      "git diff --name-only base-sha head-sha",
    );
  });

  it("resolves a missing pull request base through the default-branch fallback", async () => {
    const directory = mkdtempSync(join(tmpdir(), "nex-ui-pr-fallback-"));
    const messagePath = join(directory, "message.txt");
    writeFileSync(messagePath, validMessage, "utf8");
    const harness = createGitHarness({
      diff: [recordPath],
      mergeBase: (first, second) =>
        first === "main-sha" && second === "head-sha" ? "pr-base-sha" : null,
      refs: { "refs/remotes/origin/main": "main-sha" },
      revisions: { "old-base": null },
      revLists: { "pr-base-sha..head-sha": ["head-sha"] },
      snapshot: validSnapshot(),
    });
    try {
      await withHarness(harness, async (module) => {
        expect(
          await module.validatePullRequest({
            base: "old-base",
            head: "head",
            messagePath,
          }),
        ).toEqual([]);
      });
    } finally {
      rmSync(directory, { force: true, recursive: true });
    }
    expect(harness.execCalls).toContain(
      "git diff --name-only pr-base-sha head-sha",
    );
  });

  it("fails closed when a pull request has no merge base", async () => {
    const directory = mkdtempSync(join(tmpdir(), "nex-ui-pr-unrelated-"));
    const messagePath = join(directory, "message.txt");
    writeFileSync(
      messagePath,
      [
        "fix(governance): harden the commit range",
        "",
        "Resolve missing bases without skipping validation.",
      ].join("\n"),
      "utf8",
    );
    const harness = createGitHarness({
      mergeBase: () => null,
      revisions: { base: "other-sha" },
      snapshot: validSnapshot(),
    });
    try {
      await withHarness(harness, async (module) => {
        await expect(
          module.validatePullRequest({
            base: "base",
            head: "head",
            messagePath,
          }),
        ).rejects.toThrow(/no merge base exists/u);
      });
    } finally {
      rmSync(directory, { force: true, recursive: true });
    }
    expect(harness.execCalls.some((call) => call.startsWith("git diff "))).toBe(
      false,
    );
  });

  it("keeps validating GitHub squash sections inside a resolved range", async () => {
    const squashMessage = [
      "feat(governance): land the change",
      "",
      "* fix(governance): missing trailer",
      "",
      "Describe the source commit without a reference.",
      "",
      "---------",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    const harness = validHarness({
      message: squashMessage,
      revisions: { base: "base-sha" },
      revLists: { "base-sha..head-sha": ["head-sha"] },
    });
    await withHarness(harness, async (module) => {
      const findings = (await module.validateCommitRange("base", "head")).join(
        "\n",
      );
      expect(findings).toContain(
        'Squash commit section "* fix(governance): missing trailer" requires an Implementation',
      );
    });
  });

  it("throws on missing head, unexpected Git status, and rev-list failures", async () => {
    const missingHead = createGitHarness({ revisions: { missing: null } });
    await withHarness(missingHead, async (module) => {
      expect(() => module.resolveCommitRange("base", "missing")).toThrow(
        /Could not resolve head commit "missing"/u,
      );
    });

    const statusFailure = validHarness({
      failures: {
        "show-ref --verify --quiet refs/remotes/origin/main": {
          status: 2,
          stderr: "repository unavailable",
        },
      },
      revisions: { "old-base": null },
    });
    await withHarness(statusFailure, async (module) => {
      expect(() => module.resolveCommitRange("old-base", "head")).toThrow(
        /show-ref --verify --quiet refs\/remotes\/origin\/main failed: repository unavailable/u,
      );
    });

    const revListFailure = validHarness({
      failures: {
        "rev-list --reverse base-sha..head-sha": {
          status: 128,
          stderr: "invalid revision range",
        },
      },
      revisions: { base: "base-sha" },
    });
    await withHarness(revListFailure, async (module) => {
      expect(() => module.resolveCommitRange("base", "head")).toThrow(
        /rev-list --reverse base-sha\.\.head-sha failed: invalid revision range/u,
      );
    });
  });

  it("still reports findings for an invalid commit inside a resolved range", async () => {
    const invalidMessage = [
      "fix(governance): missing the reference",
      "",
      "Describe a commit without its implementation trailer.",
    ].join("\n");
    const harness = validHarness({
      changedPaths: {
        "bad-sha": [recordPath],
        "head-sha": [recordPath],
      },
      messages: { "bad-sha": invalidMessage, "head-sha": validMessage },
      revisions: { base: "base-sha" },
      revLists: { "base-sha..head-sha": ["bad-sha", "head-sha"] },
    });
    await withHarness(harness, async (module) => {
      const findings = (await module.validateCommitRange("base", "head")).join(
        "\n",
      );
      expect(findings).toContain(
        "bad-sha: Commit message requires at least one Implementation: IMP-### trailer.",
      );
    });
  });

  it("enforces the two-argument range CLI and DEFAULT_BRANCH environment contract", async () => {
    const harness = validHarness({
      mergeBase: (first, second) =>
        first === "trunk-sha" && second === "head-sha" ? "base-sha" : null,
      refs: { "refs/remotes/origin/trunk": "trunk-sha" },
      revisions: { "old-base": null },
      revLists: { "base-sha..head-sha": ["head-sha"] },
    });
    await withHarness(harness, async (module) => {
      await expect(
        module.main(["range", "--", "base", "head", "extra"]),
      ).rejects.toThrow(/range <base-sha> <head-sha>/u);
      await expect(module.main(["range", "--", "", "head"])).rejects.toThrow(
        /range <base-sha> <head-sha>/u,
      );
      await expect(module.main(["range", "--", "base"])).rejects.toThrow(
        /range <base-sha> <head-sha>/u,
      );
      await expect(
        module.main(["pr", "--", "base", "head", "message.txt", "extra"]),
      ).rejects.toThrow(/pr <base-sha> <head-sha> <message-file>/u);
      await expect(
        module.main(["push-range", "--", "origin", "extra"]),
      ).rejects.toThrow(/push-range <remote-name>/u);
      const output = vi
        .spyOn(process.stdout, "write")
        .mockImplementation(() => true);
      vi.stubEnv("DEFAULT_BRANCH", "trunk");
      try {
        await module.main(["range", "--", "old-base", "head"]);
      } finally {
        vi.unstubAllEnvs();
        output.mockRestore();
      }
    });
    expect(harness.spawnCalls).toContain(
      "show-ref --verify --quiet refs/remotes/origin/trunk",
    );
  });
});
