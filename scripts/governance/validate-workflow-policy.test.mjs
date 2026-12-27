import { describe, expect, it } from "vitest";

import { validateWorkflowSource } from "./validate-workflow-policy.mjs";

/**
 * Builds a compliant workflow fixture with optional job changes.
 *
 * @param options - Overrides for the jobs and trigger sections.
 * @returns Workflow YAML source.
 */
function workflowSource(options = {}) {
  const jobs = options.jobs ?? {
    quality: {
      permissions: { contents: "read" },
      "runs-on": "ubuntu-latest",
      steps: [],
      "timeout-minutes": 20,
    },
  };
  const document = {
    name: "Fixture",
    on: "on" in options ? options.on : { push: { branches: ["main"] } },
    jobs,
  };
  if ("permissions" in options) {
    document.permissions = options.permissions;
  } else {
    document.permissions = { contents: "read" };
  }
  if ("concurrency" in options) {
    document.concurrency = options.concurrency;
  } else {
    document.concurrency = {
      group: "fixture-${{ github.ref }}",
      "cancel-in-progress": true,
    };
  }
  if (document.permissions === null) delete document.permissions;
  if (document.concurrency === null) delete document.concurrency;
  return JSON.stringify(document, null, 2);
}

describe("workflow Actions policy", () => {
  it("accepts pinned actions with version comments and least privilege", () => {
    const source = `${workflowSource()}\n# uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7\n`;
    expect(validateWorkflowSource("fixture.yml", source)).toEqual([]);
  });

  it("rejects floating tags, missing comments, and unpinned actions", () => {
    const source = [
      "name: Fixture",
      "on:",
      "  push:",
      "    branches: [main]",
      "permissions:",
      "  contents: read",
      "concurrency:",
      "  group: fixture",
      "jobs:",
      "  quality:",
      "    permissions:",
      "      contents: read",
      "    runs-on: ubuntu-latest",
      "    timeout-minutes: 20",
      "    steps:",
      "      - uses: actions/checkout@v4",
      "      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce",
    ].join("\n");
    const findings = validateWorkflowSource("fixture.yml", source).join("\n");

    expect(findings).toContain(
      "action actions/checkout@v4 must be pinned to a 40-character commit SHA.",
    );
    expect(findings).toContain("must keep a # vN version comment.");
  });

  it("rejects unsafe triggers, missing concurrency, and weak jobs", () => {
    const source = workflowSource({
      jobs: {
        deploy: { "runs-on": "macos-latest", steps: [] },
      },
      on: { pull_request_target: {}, push: { branches: ["main"] } },
      permissions: null,
      concurrency: null,
    });
    const findings = validateWorkflowSource("fixture.yml", source).join("\n");

    expect(findings).toContain("declare top-level permissions explicitly.");
    expect(findings).toContain("pull_request_target triggers are not allowed.");
    expect(findings).toContain("push workflows must declare concurrency.");
    expect(findings).toContain("job deploy must declare permissions.");
    expect(findings).toContain("job deploy must declare timeout-minutes.");
    expect(findings).toContain("job deploy must run on ubuntu-latest.");
  });

  it("reports invalid YAML without throwing", () => {
    expect(validateWorkflowSource("broken.yml", "on: [")[0]).toContain(
      "invalid YAML",
    );
  });
});
