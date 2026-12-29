import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import process from "node:process";

import { afterEach, describe, expect, it } from "vitest";

import {
  createAffectedValidationPlan,
  expandAffectedFiles,
  getChangedFiles,
  getComprehensiveReason,
  getRequestedMode,
  parseDependencyCruiserGraph,
  resolveBaseline,
} from "./affected-module-validation.mjs";

/**
 * Temporary git fixtures created by affected-validation tests.
 *
 * @remarks
 * The cleanup hook removes every fixture directory after each test.
 */
const fixtureDirectories = [];

/**
 * Writes a fixture file relative to a temporary repository.
 *
 * @param root - Temporary repository root.
 *
 * @param relativePath - Relative file path.
 *
 * @param content - File content to write.
 *
 * @returns Nothing; creates parent directories and writes the file.
 */
function writeFixture(root, relativePath, content) {
  const path = join(root, relativePath);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, content);
}

/**
 * Creates an isolated temporary git repository.
 *
 * @returns Absolute repository root with an initial main commit.
 */
function createRepository() {
  const root = mkdtempSync(join(tmpdir(), "nex-ui-affected-validation-"));
  fixtureDirectories.push(root);
  runGit(root, ["init", "-b", "main"]);
  runGit(root, ["config", "user.name", "Affected Test"]);
  runGit(root, ["config", "user.email", "affected@example.test"]);
  writeFixture(root, "src/base.ts", "export const base = 1;\n");
  runGit(root, ["add", "."]);
  runGit(root, ["commit", "-m", "chore: baseline"]);
  return root;
}

/**
 * Runs one fixture Git command.
 *
 * @param root - Temporary repository root.
 *
 * @param arguments_ - Git arguments excluding executable.
 *
 * @returns Nothing; failure throws.
 */
function runGit(root, arguments_) {
  const environment = { ...process.env };
  for (const key of Object.keys(environment)) {
    if (key.startsWith("GIT_")) delete environment[key];
  }
  execFileSync("git", arguments_, {
    cwd: root,
    env: environment,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * Builds one synthetic dependency-cruiser JSON payload.
 *
 * @param edges - Source-to-target import pairs.
 *
 * @returns Serialized dependency-cruiser payload.
 */
function graphOutput(edges) {
  const modules = edges.map(([source, target]) => ({
    source,
    dependencies: [{ resolved: target }],
  }));
  return JSON.stringify({ modules });
}

afterEach(() => {
  for (const directory of fixtureDirectories.splice(0)) {
    rmSync(directory, { force: true, recursive: true });
  }
});

describe("affected module detection", () => {
  it("collects committed, staged, unstaged, and untracked changes", () => {
    const root = createRepository();
    runGit(root, ["checkout", "-b", "feature/affected"]);
    writeFixture(root, "src/committed.ts", "export const committed = 1;\n");
    runGit(root, ["add", "src/committed.ts"]);
    runGit(root, ["commit", "-m", "feat: committed"]);
    writeFixture(root, "src/staged.ts", "export const staged = 1;\n");
    runGit(root, ["add", "src/staged.ts"]);
    writeFixture(root, "src/base.ts", "export const base = 2;\n");
    writeFixture(root, "src/untracked.ts", "export const untracked = 1;\n");
    expect(resolveBaseline(root)).toBe("main");
    expect(getChangedFiles(root, "main")).toEqual([
      "src/base.ts",
      "src/committed.ts",
      "src/staged.ts",
      "src/untracked.ts",
    ]);
  });

  it("requires comprehensive validation for configuration, custom rules, and public APIs", () => {
    expect(getComprehensiveReason(["eslint.config.mjs"])).toContain(
      "configuration",
    );
    expect(
      getComprehensiveReason(["packages/eslint-plugin-nex-ui/src/index.js"]),
    ).toContain("custom ESLint");
    expect(getComprehensiveReason(["src/tokens/colors.ts"])).toContain(
      "public API",
    );
    expect(
      getComprehensiveReason(["src/components/actions/button.component.tsx"]),
    ).toBeNull();
  });

  it("resolves canonical affected-validation modes", () => {
    expect(getRequestedMode([])).toBe("quality");
    expect(getRequestedMode(["--base", "main"])).toBe("quality");
    expect(getRequestedMode(["lint"])).toBe("lint");
    expect(getRequestedMode(["test", "--base", "main"])).toBe("test");
    expect(getRequestedMode(["quality"])).toBe("quality");
    expect(getRequestedMode(["unsupported"])).toBeNull();
  });

  it("ignores inherited Git hook environment when resolving fixture baselines", () => {
    const root = createRepository();
    const previousGitDir = process.env.GIT_DIR;
    process.env.GIT_DIR = join(process.cwd(), ".git");
    try {
      expect(resolveBaseline(root)).toBe("main");
    } finally {
      if (previousGitDir === undefined) {
        delete process.env.GIT_DIR;
      } else {
        process.env.GIT_DIR = previousGitDir;
      }
    }
  });

  it("expands transitive dependents and computes affected targets", () => {
    const graph = parseDependencyCruiserGraph(
      graphOutput([
        ["src/a.ts", "src/b.ts"],
        ["src/c.ts", "src/b.ts"],
        ["src/d.ts", "src/c.ts"],
        ["src/d.test.tsx", "src/d.ts"],
      ]),
    );
    expect(expandAffectedFiles(["src/b.ts"], graph)).toEqual([
      "src/a.ts",
      "src/b.ts",
      "src/c.ts",
      "src/d.test.tsx",
      "src/d.ts",
    ]);
    const plan = createAffectedValidationPlan(
      ["src/b.ts", "src/d.test.tsx", "src/styles.css"],
      graph,
    );
    expect(plan.eslintTargets).toEqual(
      expect.arrayContaining(["src/a.ts", "src/d.test.tsx", "src/d.ts"]),
    );
    expect(plan.stylelintTargets).toEqual(["src/styles.css"]);
    expect(plan.relatedSeeds).toEqual(["src/b.ts", "src/styles.css"]);
    expect(plan.changedTests).toEqual(["src/d.test.tsx"]);
  });
});
