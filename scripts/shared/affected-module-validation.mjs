import { execFileSync, spawnSync } from "node:child_process";
import process from "node:process";
import { pathToFileURL } from "node:url";

import { resolveValidationCachePath } from "./validation-cache.mjs";

/**
 * Glob source extensions treated as lintable or test-related source files.
 *
 * @remarks
 * Extension matching is used only after graph-based module detection.
 */
const lintableExtensions = /\.(?:cjs|js|jsx|mjs|mts|cts|ts|tsx)$/u;
/**
 * Glob test-file suffix treated as a direct Vitest target.
 *
 * @remarks
 * Changed test files are always executed even when no source import edge exists.
 */
const testFilePattern = /\.test\.(?:cjs|js|jsx|mjs|mts|cts|ts|tsx)$/u;
/**
 * Repository source path prefix used in dependency-cruiser graph paths.
 *
 * @remarks
 * It distinguishes graph-covered source files from root documentation or config.
 */
const graphSourcePrefix = /^(?:src|showcase)\//u;
/**
 * Rules that force comprehensive validation when incremental graph selection cannot establish correctness.
 *
 * @remarks
 * Configuration, custom lint rules, public APIs, and shared platform areas can
 * affect behavior outside a single changed file dependency graph.
 */
const comprehensiveRules = [
  {
    reason: "configuration or shared tooling change",
    pattern:
      /^(?:\.github\/|\.husky\/|AGENTS\.md$|README\.md$|dependency-cruiser\.cjs$|docs\/|eslint\.config\.|package\.json$|pnpm-lock\.yaml$|pnpm-workspace\.yaml$|prettier\.config\.|scripts\/|stylelint\.config\.|tests\/setup\.ts$|tsconfig.*\.json$|vite\.config\.|vitest\.config\.)/u,
  },
  {
    reason: "custom ESLint rule change",
    pattern: /^packages\/eslint-plugin-nex-ui\//u,
  },
  {
    reason: "public API, design token, or shared component-platform change",
    pattern:
      /^src\/(?:accessibility\/|adapters\/|index\.ts$|motion\/|providers\/|styles\.css$|themes\/|tokens\/)/u,
  },
];
/**
 * Root path prefixes whose changes can participate in affected validation.
 *
 * @remarks
 * Paths outside these owners are treated as unsupported and fall back to
 * comprehensive validation.
 */
const supportedSourcePrefix = /^(?:packages\/|showcase\/|src\/|tests\/)/u;
/**
 * Supported affected-validation modes.
 *
 * @remarks
 * Mode names mirror the canonical package scripts and comprehensive fallbacks.
 */
const validModes = new Set(["lint", "test", "quality"]);

/**
 * Normalizes one changed path to forward slashes without leading markers.
 *
 * @param filePath - Repository-relative path from Git or dependency-cruiser.
 *
 * @returns Normalized repository-relative path.
 */
function normalizePath(filePath) {
  return filePath.replaceAll("\\", "/").replace(/^\.\//u, "");
}

/**
 * Splits one NUL-delimited Git path listing.
 *
 * @param output - Raw Git output with NUL-separated entries.
 *
 * @returns Sorted unique repository-relative paths.
 */
function splitGitPaths(output) {
  return output
    .split("\0")
    .map((entry) => normalizePath(entry.trim()))
    .filter(Boolean);
}

/**
 * Runs one Git command and returns its standard output.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param arguments_ - Git command arguments excluding the executable.
 *
 * @returns Trimmed command output.
 */
function runGit(repositoryRoot, arguments_) {
  const environment = { ...process.env };
  for (const key of Object.keys(environment)) {
    if (key.startsWith("GIT_")) delete environment[key];
  }
  return execFileSync("git", arguments_, {
    cwd: repositoryRoot,
    env: environment,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

/**
 * Resolves the repository root for the current working directory.
 *
 * @param cwd - Initial working directory.
 *
 * @returns Absolute repository root path.
 */
export function getRepositoryRoot(cwd = process.cwd()) {
  return runGit(cwd, ["rev-parse", "--show-toplevel"]);
}

/**
 * Resolves the comparison baseline for affected validation.
 *
 * @remarks
 * An explicit base wins; otherwise origin/main, main, and HEAD are tried.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param requestedBase - Optional explicit Git revision.
 *
 * @returns Resolved baseline revision.
 */
export function resolveBaseline(repositoryRoot, requestedBase) {
  if (requestedBase !== undefined && requestedBase !== "") {
    return requestedBase;
  }
  for (const candidate of ["origin/main", "main", "HEAD"]) {
    try {
      runGit(repositoryRoot, [
        "rev-parse",
        "--verify",
        "--quiet",
        `${candidate}^{commit}`,
      ]);
      return candidate;
    } catch {
      continue;
    }
  }
  return "HEAD";
}

/**
 * Collects committed, staged, unstaged, and untracked changed paths.
 *
 * @remarks
 * Committed changes compare the merge-base baseline with HEAD. Index and
 * working-tree diffs plus untracked paths are unioned so partial staging cannot
 * hide required validation.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param baseRef - Baseline Git revision.
 *
 * @returns Sorted unique repository-relative paths.
 */
export function getChangedFiles(repositoryRoot, baseRef) {
  const outputs = [
    runGit(repositoryRoot, [
      "diff",
      "--no-renames",
      "--name-only",
      "-z",
      `${baseRef}...HEAD`,
    ]),
    runGit(repositoryRoot, [
      "diff",
      "--cached",
      "--no-renames",
      "--name-only",
      "-z",
    ]),
    runGit(repositoryRoot, ["diff", "--no-renames", "--name-only", "-z"]),
    runGit(repositoryRoot, [
      "ls-files",
      "--others",
      "--exclude-standard",
      "-z",
    ]),
  ];
  const changed = new Set();
  for (const output of outputs) {
    for (const file of splitGitPaths(output)) {
      changed.add(file);
    }
  }
  return [...changed].sort();
}

/**
 * Returns why comprehensive validation is required for any changed path.
 *
 * @remarks
 * A null result means all changed paths are supported source owners and no
 * protected configuration or public API change is present.
 *
 * @param changedFiles - Repository-relative changed paths.
 *
 * @returns Reason string for comprehensive validation, or null when targeted.
 */
export function getComprehensiveReason(changedFiles) {
  for (const rawFile of changedFiles) {
    const file = normalizePath(rawFile);
    for (const rule of comprehensiveRules) {
      if (rule.pattern.test(file)) {
        return `${rule.reason}: ${file}`;
      }
    }
    if (!supportedSourcePrefix.test(file)) {
      return `unsupported changed path requires comprehensive validation: ${file}`;
    }
  }
  return null;
}

/**
 * Parses dependency-cruiser JSON output into reverse dependency edges.
 *
 * @remarks
 * Only resolved local modules are followed; core modules, unresolved imports,
 * and node_modules packages remain external to repository graph traversal.
 *
 * @param output - JSON output from dependency-cruiser.
 *
 * @returns Graph nodes and reverse dependent edges keyed by source path.
 */
export function parseDependencyCruiserGraph(output) {
  const parsed = JSON.parse(output);
  const nodes = new Set();
  const dependents = new Map();
  for (const module of parsed.modules ?? []) {
    const source = normalizePath(module.source ?? "");
    const hasSource = source !== "";
    if (!hasSource) continue;
    nodes.add(source);
    if (!dependents.has(source)) dependents.set(source, new Set());
    for (const dependency of module.dependencies ?? []) {
      const isUnresolved = dependency.coreModule || dependency.couldNotResolve;
      if (isUnresolved) continue;
      const target = normalizePath(dependency.resolved ?? "");
      const isExternal = target === "" || target.startsWith("node_modules/");
      if (isExternal || target === source) continue;
      const current = dependents.get(target) ?? new Set();
      current.add(source);
      dependents.set(target, current);
    }
  }
  return { nodes, dependents };
}

/**
 * Expands changed files with all transitive repository dependents.
 *
 * @param changedFiles - Changed repository-relative paths.
 *
 * @param graph - Parsed dependency-cruiser reverse graph.
 *
 * @returns Changed files plus transitive dependents, sorted for stable output.
 */
export function expandAffectedFiles(changedFiles, graph) {
  const affected = new Set(changedFiles.map(normalizePath));
  const queue = [...affected];
  for (let index = 0; index < queue.length; index += 1) {
    const current = queue[index];
    const next = graph.dependents.get(current);
    if (next === undefined) continue;
    for (const dependent of next) {
      if (!affected.has(dependent)) {
        affected.add(dependent);
        queue.push(dependent);
      }
    }
  }
  return [...affected].sort();
}

/**
 * Creates the affected validation plan from changes and the dependency graph.
 *
 * @param changedFiles - Repository-relative changed paths.
 *
 * @param graph - Parsed dependency-cruiser graph.
 *
 * @returns Graph-expanded files and concrete validation targets.
 */
export function createAffectedValidationPlan(changedFiles, graph) {
  const affectedFiles = expandAffectedFiles(changedFiles, graph);
  const eslintTargets = affectedFiles.filter((file) =>
    lintableExtensions.test(file),
  );
  const stylelintTargets = affectedFiles.filter((file) =>
    file.endsWith(".css"),
  );
  const changedTests = changedFiles
    .map(normalizePath)
    .filter((file) => testFilePattern.test(file));
  const relatedSeeds = changedFiles
    .map(normalizePath)
    .filter(
      (file) => graphSourcePrefix.test(file) && !testFilePattern.test(file),
    );
  return {
    affectedFiles,
    changedTests,
    eslintTargets,
    relatedSeeds,
    stylelintTargets,
  };
}

/**
 * Checks whether every changed graph source file exists in the parsed graph.
 *
 * @param changedFiles - Repository-relative changed paths.
 *
 * @param graph - Parsed dependency-cruiser graph.
 *
 * @returns First uncovered source path, or null when all are covered.
 */
export function findUncoveredSourceFile(changedFiles, graph) {
  for (const rawFile of changedFiles) {
    const file = normalizePath(rawFile);
    const isGraphSource = graphSourcePrefix.test(file);
    const isCovered = graph.nodes.has(file);
    if (isGraphSource && !isCovered) {
      return file;
    }
  }
  return null;
}

/**
 * Runs one canonical command and exits on failure.
 *
 * @param cwd - Working directory for the command.
 *
 * @param command - Executable name.
 *
 * @param arguments_ - Command arguments.
 *
 * @returns Nothing; exits the process with the child failure status.
 */
function runCommand(cwd, command, arguments_) {
  const result = spawnSync(command, arguments_, { cwd, stdio: "inherit" });
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

/**
 * Runs comprehensive validation through the canonical pipeline for the mode.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param mode - Canonical validation mode to delegate to pnpm.
 *
 * @returns Nothing; delegates success or failure to the pnpm script.
 */
function runComprehensive(repositoryRoot, mode) {
  console.log(
    `Affected validation: comprehensive fallback required (${mode}).`,
  );
  runCommand(repositoryRoot, "pnpm", [mode]);
}

/**
 * Runs affected lint validation only.
 *
 * @remarks
 * Governance and source-comment checks are shared with canonical lint.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param plan - Affected validation plan.
 *
 * @returns Nothing; exits on the first failing command.
 */
function runAffectedLint(repositoryRoot, plan) {
  runCommand(repositoryRoot, "pnpm", ["lint:governance"]);
  runCommand(repositoryRoot, "pnpm", ["check:source-comments"]);
  if (plan.eslintTargets.length > 0) {
    runCommand(repositoryRoot, "pnpm", [
      "exec",
      "eslint",
      "--max-warnings=0",
      "--cache",
      "--cache-strategy",
      "content",
      "--cache-location",
      resolveValidationCachePath("eslint"),
      ...plan.eslintTargets,
    ]);
  }
  if (plan.stylelintTargets.length > 0) {
    runCommand(repositoryRoot, "pnpm", [
      "exec",
      "stylelint",
      "--cache",
      "--cache-strategy",
      "content",
      "--cache-location",
      resolveValidationCachePath("stylelint"),
      ...plan.stylelintTargets,
    ]);
  }
}

/**
 * Runs affected unit tests only.
 *
 * @remarks
 * Vitest related covers source-graph tests; changed tests run directly.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param plan - Affected validation plan.
 *
 * @returns Nothing; exits on the first failing command.
 */
function runAffectedTests(repositoryRoot, plan) {
  const vitestCache = resolveValidationCachePath("vitest");
  if (plan.relatedSeeds.length > 0) {
    runCommand(repositoryRoot, "pnpm", [
      "exec",
      "vitest",
      "related",
      "--run",
      "--passWithNoTests",
      "--fsModuleCachePath",
      vitestCache,
      ...plan.relatedSeeds,
    ]);
  }
  if (plan.changedTests.length > 0) {
    runCommand(repositoryRoot, "pnpm", [
      "exec",
      "vitest",
      "run",
      "--fsModuleCachePath",
      vitestCache,
      ...plan.changedTests,
    ]);
  }
}

/**
 * Runs all affected quality checks.
 *
 * @param repositoryRoot - Repository working directory.
 *
 * @param plan - Affected validation plan.
 *
 * @returns Nothing; exits on the first failing command.
 */
function runAffectedQuality(repositoryRoot, plan) {
  runAffectedLint(repositoryRoot, plan);
  runCommand(repositoryRoot, "pnpm", ["typecheck"]);
  runAffectedTests(repositoryRoot, plan);
  runCommand(repositoryRoot, "pnpm", ["lint:architecture"]);
}

/**
 * Determines the requested affected-validation mode.
 *
 * @remarks
 * A first argument starting with a flag defaults to quality mode.
 *
 * @param arguments_ - CLI arguments after the script path.
 *
 * @returns Mode name, or null when the supplied mode is unsupported.
 */
export function getRequestedMode(arguments_) {
  const first = arguments_[0];
  const hasModeArgument = first !== undefined && !first.startsWith("--");
  if (!hasModeArgument) return "quality";
  return validModes.has(first) ? first : null;
}

/**
 * Runs the affected-validation CLI workflow.
 *
 * @returns Nothing; exits nonzero when detection or validation fails.
 */
function runCli() {
  const arguments_ = process.argv.slice(2);
  const mode = getRequestedMode(arguments_);
  const baseIndex = arguments_.indexOf("--base");
  const requestedBase = baseIndex >= 0 ? arguments_[baseIndex + 1] : undefined;
  const isMissingMode = mode === null;
  const isMissingBase = baseIndex >= 0 && requestedBase === undefined;
  if (isMissingMode || isMissingBase) {
    console.error(
      "Usage: node scripts/shared/affected-module-validation.mjs [lint|test|quality] [--base <ref>]",
    );
    process.exitCode = 1;
    return;
  }
  const cwd = process.cwd();
  let repositoryRoot;
  let baseRef;
  let changedFiles;
  try {
    repositoryRoot = getRepositoryRoot(cwd);
    baseRef = resolveBaseline(repositoryRoot, requestedBase);
    changedFiles = getChangedFiles(repositoryRoot, baseRef);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    runComprehensive(cwd, mode);
    return;
  }
  if (changedFiles.length === 0) {
    console.log("Affected validation: no changed files found.");
    return;
  }
  const comprehensiveReason = getComprehensiveReason(changedFiles);
  if (comprehensiveReason !== null) {
    console.log(`Affected validation: ${comprehensiveReason}`);
    runComprehensive(repositoryRoot, mode);
    return;
  }
  let graph;
  try {
    const output = execFileSync(
      "pnpm",
      [
        "exec",
        "depcruise",
        "-c",
        "dependency-cruiser.cjs",
        "--output-type",
        "json",
        "src",
        "showcase",
      ],
      {
        cwd: repositoryRoot,
        encoding: "utf8",
        maxBuffer: 50 * 1024 * 1024,
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    graph = parseDependencyCruiserGraph(output);
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    runComprehensive(repositoryRoot, mode);
    return;
  }
  const uncovered = findUncoveredSourceFile(changedFiles, graph);
  if (uncovered !== null) {
    console.log(
      `Affected validation: source path is not in the dependency graph: ${uncovered}`,
    );
    runComprehensive(repositoryRoot, mode);
    return;
  }
  const plan = createAffectedValidationPlan(changedFiles, graph);
  console.log(`Affected validation baseline: ${baseRef}`);
  console.log(`Changed files: ${changedFiles.length}`);
  console.log(`Affected files: ${plan.affectedFiles.length}`);
  if (mode === "lint") {
    runAffectedLint(repositoryRoot, plan);
  } else if (mode === "test") {
    runAffectedTests(repositoryRoot, plan);
  } else {
    runAffectedQuality(repositoryRoot, plan);
  }
  console.log(`Affected validation passed (${mode}).`);
}

const entryPath = process.argv[1];
if (
  entryPath !== undefined &&
  import.meta.url === pathToFileURL(entryPath).href
) {
  runCli();
}
