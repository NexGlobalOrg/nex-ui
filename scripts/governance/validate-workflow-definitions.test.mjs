import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { inspectWorkflowDefinitions } from "./validate-workflow-definitions.mjs";

const validWorkflow = `version: 1
name: valid-workflow
description: "Valid workflow"
entry: a
limits: { max_steps: 3, timeout_seconds: 600 }
nodes:
  a:
    agent: nex-preparation
    next: complete
`;

/**
 * Runs a validation against a temporary project containing workflow fixtures.
 *
 * @param files - Workflow file names mapped to their YAML contents.
 * @returns Findings reported by the official FlowGraph CLI.
 */
async function validateFixtures(files) {
  const directory = mkdtempSync(join(tmpdir(), "nex-ui-flowgraph-"));
  try {
    mkdirSync(join(directory, ".flowgraph"));
    for (const [name, content] of Object.entries(files)) {
      writeFileSync(join(directory, ".flowgraph", name), content);
    }
    return await inspectWorkflowDefinitions({ projectDirectory: directory });
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe("FlowGraph workflow validation", () => {
  it("accepts the repository workflows", async () => {
    const findings = await inspectWorkflowDefinitions();
    expect(findings).toEqual([]);
  });

  it("accepts a valid workflow fixture", async () => {
    const findings = await validateFixtures({
      "valid-workflow.yaml": validWorkflow,
    });
    expect(findings).toEqual([]);
  });

  it("rejects malformed YAML", async () => {
    const findings = await validateFixtures({
      "broken.yaml": `version: 1
name: broken
description: Broken: colon in plain scalar
entry: [unclosed
`,
    });
    expect(findings.join("\n")).toContain("broken");
  });

  it("rejects unrecognized schema keys", async () => {
    const findings = await validateFixtures({
      "bad-schema.yaml": `version: 1
name: bad-schema
entry: a
limits: { max_steps: 3, timeout_seconds: 600 }
nodes:
  a:
    agent: nex-preparation
    next: complete
    unknownField: true
`,
    });
    expect(findings.join("\n")).toContain('Unrecognized key: "unknownField"');
  });

  it("rejects unresolved route targets", async () => {
    const findings = await validateFixtures({
      "bad-route.yaml": `version: 1
name: bad-route
entry: a
limits: { max_steps: 3, timeout_seconds: 600 }
nodes:
  a:
    agent: nex-preparation
    routes: { approved: missing-node, blocked: fail }
`,
    });
    expect(findings.join("\n")).toContain(
      'transition target "missing-node" is neither a node nor a terminal',
    );
  });

  it("rejects invalid workflow references", async () => {
    const findings = await validateFixtures({
      "bad-call.yaml": `version: 1
name: bad-call
entry: call
limits: { max_steps: 3, timeout_seconds: 600 }
nodes:
  call:
    workflow: no-such-workflow
    routes: { complete: complete, fail: fail }
`,
    });
    expect(findings.join("\n")).toContain("workflow not found");
  });

  it("rejects recursive workflow calls", async () => {
    const findings = await validateFixtures({
      "bad-cycle.yaml": `version: 1
name: bad-cycle
entry: call
limits: { max_steps: 3, timeout_seconds: 600 }
nodes:
  call:
    workflow: bad-cycle
    routes: { complete: complete, fail: fail }
`,
    });
    expect(findings.join("\n")).toContain(
      'recursive workflow call to "bad-cycle"',
    );
  });

  it("reports a missing FlowGraph CLI binary", async () => {
    const findings = await inspectWorkflowDefinitions({
      projectDirectory: tmpdir(),
      binaryPath: "/nonexistent/flowgraph",
    });
    expect(findings.join("\n")).toContain("FlowGraph CLI binary not found");
  });

  it("reports when no workflows are discovered", async () => {
    const directory = mkdtempSync(join(tmpdir(), "nex-ui-flowgraph-empty-"));
    try {
      const findings = await inspectWorkflowDefinitions({
        projectDirectory: directory,
      });
      expect(findings.join("\n")).toContain("found no workflow definitions");
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
