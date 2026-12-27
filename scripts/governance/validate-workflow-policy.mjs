import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

import { parse } from "yaml";

const workflowDirectory = ".github/workflows";

/**
 * Validates one workflow source against the repository Actions policy.
 *
 * @param name - Workflow file name used in findings.
 * @param source - Complete workflow YAML source.
 * @returns Actionable findings; an empty array means the workflow complies.
 */
export function validateWorkflowSource(name, source) {
  const findings = [];
  let document;
  try {
    document = parse(source);
  } catch (error) {
    return [`${name}: invalid YAML: ${error.message}`];
  }
  if (!document || typeof document !== "object") {
    return [`${name}: workflow must be a mapping.`];
  }
  if (!document.permissions || typeof document.permissions !== "object") {
    findings.push(`${name}: declare top-level permissions explicitly.`);
  }
  const triggers = document.on ?? {};
  if (Object.hasOwn(triggers, "pull_request_target")) {
    findings.push(`${name}: pull_request_target triggers are not allowed.`);
  }
  if (Object.hasOwn(triggers, "push") && !document.concurrency) {
    findings.push(`${name}: push workflows must declare concurrency.`);
  }
  for (const line of source.split(/\r?\n/u)) {
    const match = /^\s*(?:- )?uses:\s*(\S+)(?:\s*#\s*(v\d+))?\s*$/u.exec(line);
    if (!match) continue;
    const [, reference, comment] = match;
    if (!/@[0-9a-f]{40}$/u.test(reference)) {
      findings.push(
        `${name}: action ${reference} must be pinned to a 40-character commit SHA.`,
      );
    }
    if (!comment) {
      findings.push(
        `${name}: action ${reference} must keep a # vN version comment.`,
      );
    }
  }
  for (const [jobName, job] of Object.entries(document.jobs ?? {})) {
    if (!job.permissions || typeof job.permissions !== "object") {
      findings.push(`${name}: job ${jobName} must declare permissions.`);
    }
    if (typeof job["timeout-minutes"] !== "number") {
      findings.push(`${name}: job ${jobName} must declare timeout-minutes.`);
    }
    if (job["runs-on"] !== "ubuntu-latest") {
      findings.push(`${name}: job ${jobName} must run on ubuntu-latest.`);
    }
  }
  return findings;
}

/**
 * Validates every repository workflow file.
 *
 * @param directory - Workflow directory relative to the repository root.
 * @returns Actionable findings for every workflow.
 */
export async function inspectWorkflows(directory = workflowDirectory) {
  const findings = [];
  const files = (await readdir(directory))
    .filter((fileName) => /\.ya?ml$/u.test(fileName))
    .sort();
  for (const fileName of files) {
    const source = await readFile(join(directory, fileName), "utf8");
    findings.push(...validateWorkflowSource(fileName, source));
  }
  return findings;
}

/**
 * Reports findings and sets the process exit status when validation fails.
 *
 * @returns Resolves after reporting the workflow validation result.
 */
async function main() {
  const findings = await inspectWorkflows();
  if (findings.length > 0) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write("Workflow actions are pinned and least-privilege.\n");
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await main();
}
