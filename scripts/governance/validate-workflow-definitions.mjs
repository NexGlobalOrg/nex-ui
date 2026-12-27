import { execFile } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

/**
 * Reports which workflow identifiers the FlowGraph validator marked invalid.
 *
 * @remarks
 * The standalone validator returns its own JSON verdicts; this helper never
 * parses workflow YAML itself.
 *
 * @param payload - Parsed JSON output from the FlowGraph CLI.
 * @returns Actionable findings for invalid or missing workflow verdicts.
 */
export function collectWorkflowFindings(payload) {
  const findings = [];
  if (
    payload === null ||
    typeof payload !== "object" ||
    !Array.isArray(payload.workflows)
  ) {
    return ["FlowGraph CLI returned an unexpected validation payload."];
  }
  if (payload.workflows.length === 0) {
    return [
      `FlowGraph CLI found no workflow definitions in ${String(payload.directory ?? ".flowgraph")}.`,
    ];
  }
  for (const workflow of payload.workflows) {
    if (workflow.valid === true) continue;
    const errors = Array.isArray(workflow.errors) ? workflow.errors : [];
    if (errors.length === 0) {
      findings.push(`workflows/${workflow.id}: invalid workflow definition.`);
      continue;
    }
    for (const error of errors) {
      findings.push(
        `workflows/${workflow.id}: ${error.path ?? "document"}: ${error.message ?? "invalid"}`,
      );
    }
  }
  return findings;
}

/**
 * Validates every repository workflow with the official FlowGraph CLI.
 *
 * @remarks
 * Validation uses only the pinned dependency and local files; it needs no
 * OpenCode service, credentials, or global configuration.
 *
 * @param options - Validation inputs.
 * @param options.projectDirectory - Project directory containing `.flowgraph`.
 * @param options.binaryPath - FlowGraph CLI executable to run.
 * @returns Actionable findings; an empty array means every workflow is valid.
 */
export async function inspectWorkflowDefinitions({
  projectDirectory = process.cwd(),
  binaryPath = resolve(process.cwd(), "node_modules/.bin/flowgraph"),
} = {}) {
  if (!existsSync(binaryPath)) {
    return [
      `FlowGraph CLI binary not found at ${binaryPath}; run pnpm install.`,
    ];
  }
  let stdout;
  try {
    const result = await execFileAsync(
      binaryPath,
      ["--project", projectDirectory, "list", "--json"],
      { cwd: process.cwd() },
    );
    stdout = result.stdout;
  } catch (error) {
    const detail = String(error.stderr ?? error.message ?? error).trim();
    return [`FlowGraph CLI validation failed: ${detail}`];
  }
  let payload;
  try {
    payload = JSON.parse(stdout);
  } catch {
    return [
      "FlowGraph CLI returned output that is not valid JSON; update the pinned version or report the incompatibility.",
    ];
  }
  return collectWorkflowFindings(payload);
}

/**
 * Reports findings and sets the process exit status when validation fails.
 *
 * @returns Resolves after reporting the workflow validation result.
 */
async function main() {
  const findings = await inspectWorkflowDefinitions();
  if (findings.length > 0) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write(
    "FlowGraph workflow definitions passed structural validation.\n",
  );
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await main();
}
