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
    ).toContain("at least one Implementation");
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
        if (args[0] === "merge-base") return "base-commit\n";
        if (args[0] === "diff")
          return "package.json\n.release-please-manifest.json\n";
        if (args[0] === "interpret-trailers") return "";
        throw new Error(`Unexpected command: ${args.join(" ")}`);
      },
      spawnSync: () => ({ status: 0, stderr: "", stdout: "" }),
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

describe("GitHub squash merge traceability", () => {
  const secondRecordPath = "docs/implementation-plan/0002-second-record.md";
  const secondRecordId = "IMP-0002";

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
        "- [IMP-0003 — Old](docs/implementation-plan/0003-old.md): Released.",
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
      "Implementation: IMP-0001",
      "Implementation: IMP-0002",
    ].join("\n");
    const findings = validateCommitTraceability({
      message,
      trailers: ["Implementation: IMP-0001", "Implementation: IMP-0002"],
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
      "Implementation: IMP-0001",
      "",
      "* fix(governance): correct the trailer parser",
      "",
      "Describe the second source commit and its validation evidence.",
      "",
      "Implementation: IMP-0002",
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
      "Implementation: IMP-0001",
      "Implementation: IMP-0002",
      "Implementation: IMP-0099",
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
      "IMP-0002: its implementation record must be updated in this commit.",
    );
    expect(unchanged).toContain(
      "Commit references IMP-0099, but that record is absent from the staged snapshot.",
    );
    const missingChangelog = validateCommitTraceability({
      message,
      trailers: [],
      stagedPaths: new Set([recordPath, secondRecordPath]),
      records,
      changelogIds: new Set(["IMP-0001"]),
    }).join("\n");
    expect(missingChangelog).toContain(
      "IMP-0002: no CHANGELOG.md Unreleased entry was found.",
    );
  });

  it("rejects repeated references and ordinary messages without trailers", () => {
    const { records, changelogIds } = twoRecordContext();
    const repeated = validateCommitTraceability({
      message:
        "feat(governance): land the squash policy\n\nDescribe the policy and its validation evidence.\n\nImplementation: IMP-0001\nImplementation: IMP-0001",
      trailers: ["Implementation: IMP-0001", "Implementation: IMP-0001"],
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
      "Commit message requires at least one Implementation: IMP-#### trailer.",
    );
  });

  it("ignores ordinary bodies that only look like a squash message", () => {
    expect(
      parseSquashCommitSections(
        "feat(governance): describe a list\n\n* first item\n* second item\n\nImplementation: IMP-0001",
      ),
    ).toBeNull();
    expect(
      implementationReferences([
        "Implementation: IMP-0001",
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
      "Implementation: IMP-0001",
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
        "Implementation: IMP-0001",
      ].join("\n"),
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-0001"],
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
      "Commit message requires at least one Implementation: IMP-#### trailer.",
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
      "Implementation: IMP-0001",
      "",
      "Co-authored-by: Example <example@users.noreply.github.com>",
    ].join("\n");
    expect(stripGeneratedFooter(message)).toBe(
      [
        "feat(governance): land the squash policy",
        "",
        "Describe the policy change and why it applies to every merge method.",
        "",
        "Implementation: IMP-0001",
      ].join("\n"),
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-0001"],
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
      "Commit message requires at least one Implementation: IMP-#### trailer.",
    );
    const plainMessage = "feat(governance): keep the body";
    expect(stripGeneratedFooter(plainMessage)).toBe(plainMessage);
  });

  it("collects only Unreleased changelog identifiers", () => {
    const ids = changelogEntryIds(
      [
        "## [Unreleased]",
        "- [IMP-0001 — One](docs/o.md): Completed: one.",
        "## [0.1.0]",
        "- [IMP-0002 — Two](docs/t.md): Released: two.",
      ].join("\n"),
    );
    expect([...ids]).toEqual(["IMP-0001"]);
  });
});

describe("historical GitHub squash regression fixtures", () => {
  const record0096 = "docs/implementation-plan/0096-x.md";
  const record0098 = "docs/implementation-plan/0098-y.md";
  const records = new Map([
    ["IMP-0096", { path: record0096, metadata: { id: "IMP-0096" } }],
    ["IMP-0098", { path: record0098, metadata: { id: "IMP-0098" } }],
  ]);

  it("accepts the historical multi-commit squash commit 2f3473d", () => {
    const message = [
      "feat(design-system): merge complete design system experience (#15)",
      "",
      "* feat(design-system): merge complete design system experience",
      "",
      "Integrate the published feature branch into main.",
      "",
      "Implementation: IMP-0096",
      "",
      "* fix(scripts): match npm registry configuration by URL host",
      "",
      "Replace the substring scans of serialized publish configuration.",
      "",
      "Implementation: IMP-0098",
      "",
      "---------",
      "",
      "Co-authored-by: Gabriel <186773289+GabrielAlmeidaFlores@users.noreply.github.com>",
    ].join("\n");
    const sections = parseSquashCommitSections(message);

    expect(sections?.map((section) => section.subject)).toEqual([
      "feat(design-system): merge complete design system experience",
      "fix(scripts): match npm registry configuration by URL host",
    ]);
    expect(
      validateCommitTraceability({
        message,
        trailers: [
          "Co-authored-by: Gabriel <186773289+GabrielAlmeidaFlores@users.noreply.github.com>",
        ],
        stagedPaths: new Set([record0096, record0098]),
        records,
      }),
    ).toEqual([]);
    expect(stripGeneratedFooter(message)).not.toContain("---------");
  });

  it("accepts the historical single-commit squash with a co-author paragraph", () => {
    const message = [
      "fix(governance): strip trailing generated co-author footer (#17)",
      "",
      "GitHub appends its generated co-author trailer as a separate paragraph",
      "when the pull request contains a single commit.",
      "",
      "Implementation: IMP-0096",
      "",
      "Co-authored-by: Gabriel <186773289+GabrielAlmeidaFlores@users.noreply.github.com>",
    ].join("\n");

    expect(parseSquashCommitSections(message)).toBeNull();
    expect(stripGeneratedFooter(message)).toBe(
      [
        "fix(governance): strip trailing generated co-author footer (#17)",
        "",
        "GitHub appends its generated co-author trailer as a separate paragraph",
        "when the pull request contains a single commit.",
        "",
        "Implementation: IMP-0096",
      ].join("\n"),
    );
    expect(
      validateCommitTraceability({
        message,
        trailers: ["Implementation: IMP-0096"],
        stagedPaths: new Set([record0096]),
        records,
      }),
    ).toEqual([]);
  });

  it("still rejects the same shapes without a valid implementation reference", () => {
    const message = [
      "fix(governance): strip trailing generated co-author footer (#17)",
      "",
      "A body without any implementation reference.",
      "",
      "Co-authored-by: Gabriel <186773289+GabrielAlmeidaFlores@users.noreply.github.com>",
    ].join("\n");

    expect(
      validateCommitTraceability({
        message,
        trailers: [],
        stagedPaths: new Set([record0096]),
        records,
      }).join("\n"),
    ).toContain(
      "Commit message requires at least one Implementation: IMP-#### trailer.",
    );
  });
});
