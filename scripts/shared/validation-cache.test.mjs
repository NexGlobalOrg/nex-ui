import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import {
  hashValidationInputs,
  resolveValidationCachePath,
} from "./validation-cache.mjs";

/**
 * Temporary directories created by the focused cache tests.
 *
 * @remarks
 * Every test removes its directory in the shared cleanup hook.
 */
const temporaryDirectories = [];

/**
 * Writes one fixture file below a temporary root.
 *
 * @param root - Temporary root directory.
 *
 * @param relativePath - Repository-relative fixture path.
 *
 * @param content - File content to write.
 *
 * @returns Nothing; creates parent directories and writes the file.
 */
function writeFixture(root, relativePath, content) {
  const path = join(root, relativePath);
  mkdirSync(join(root, relativePath, ".."), { recursive: true });
  writeFileSync(path, content);
}

/**
 * Creates an isolated temporary fixture root.
 *
 * @returns Absolute path of the created directory.
 */
function createFixtureRoot() {
  const root = mkdtempSync(join(tmpdir(), "nex-ui-validation-cache-"));
  temporaryDirectories.push(root);
  return root;
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    rmSync(directory, { recursive: true, force: true });
  }
});

describe("validation cache keys", () => {
  it("changes when config, custom rule, or dependency files change", () => {
    const root = createFixtureRoot();
    writeFixture(root, "eslint.config.mjs", "export default [];\n");
    writeFixture(root, "packages/rules/rule.mjs", "export const rule = 1;\n");
    writeFixture(root, "pnpm-lock.yaml", "lockfileVersion: 9\n");
    const patterns = [
      "eslint.config.mjs",
      "packages/rules/**/*",
      "pnpm-lock.yaml",
      "missing.config.*",
    ];
    const initial = hashValidationInputs(patterns, root);
    expect(hashValidationInputs(patterns, root)).toBe(initial);
    writeFixture(root, "packages/rules/rule.mjs", "export const rule = 2;\n");
    const changedRule = hashValidationInputs(patterns, root);
    expect(changedRule).not.toBe(initial);
    writeFixture(root, "eslint.config.mjs", "export default [1];\n");
    const changedConfig = hashValidationInputs(patterns, root);
    expect(changedConfig).not.toBe(changedRule);
    writeFixture(root, "pnpm-lock.yaml", "lockfileVersion: 10\n");
    expect(hashValidationInputs(patterns, root)).not.toBe(changedConfig);
  });

  it("creates distinct ignored cache paths for file and directory caches", () => {
    const root = createFixtureRoot();
    writeFixture(root, "package.json", "{}\n");
    const definitions = {
      eslint: {
        directory: false,
        extension: "eslintcache",
        patterns: ["package.json"],
      },
      vitest: { directory: true, extension: "", patterns: ["package.json"] },
    };
    const eslintPath = resolveValidationCachePath("eslint", {
      rootDirectory: root,
      definitions,
    });
    const vitestPath = resolveValidationCachePath("vitest", {
      rootDirectory: root,
      definitions,
    });
    expect(eslintPath).toContain(".cache/validation/eslint-");
    expect(eslintPath.endsWith(".eslintcache")).toBe(true);
    expect(vitestPath).toContain(".cache/validation/vitest-");
    expect(eslintPath).not.toBe(vitestPath);
  });

  it("rejects unknown cache definitions", () => {
    expect(() => resolveValidationCachePath("unknown")).toThrow(
      "Unknown validation cache",
    );
  });
});
