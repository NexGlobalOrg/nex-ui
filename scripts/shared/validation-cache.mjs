import { createHash } from "node:crypto";
import { globSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";

/**
 * Working directory used to resolve cache-key inputs.
 *
 * @remarks
 * Package scripts run from the repository root; tests can pass their own root.
 */
const packageRoot = process.cwd();
/**
 * Relative directory containing ignored validation caches.
 *
 * @remarks
 * Cache directories are local-only and never committed.
 */
const cacheRoot = ".cache/validation";
/**
 * Length of the hex digest retained in cache names.
 *
 * @remarks
 * A truncated digest keeps path names short while remaining collision-safe.
 */
const cacheKeyLength = 16;
/**
 * Inputs that determine each tool cache namespace.
 *
 * @remarks
 * Patterns include configuration, custom rule source, dependency manifests,
 * lockfiles, tool manifests, and shared package configuration. Ordinary source
 * files are intentionally left to each tool's own file hash.
 */
const cacheDefinitions = {
  eslint: {
    directory: false,
    extension: "eslintcache",
    patterns: [
      "scripts/shared/validation-cache.mjs",
      "eslint.config.mjs",
      "package.json",
      "pnpm-lock.yaml",
      "tsconfig.json",
      "tsconfig.build.json",
      "packages/eslint-plugin-nex-ui/src/**/*",
      "packages/eslint-plugin-nex-ui/package.json",
      "node_modules/eslint/package.json",
      "node_modules/typescript/package.json",
      "node_modules/eslint-plugin-jsdoc/package.json",
      "node_modules/typescript-eslint/package.json",
    ],
  },
  stylelint: {
    directory: false,
    extension: "stylelintcache",
    patterns: [
      "scripts/shared/validation-cache.mjs",
      "stylelint.config.mjs",
      "package.json",
      "pnpm-lock.yaml",
      "node_modules/stylelint/package.json",
      "node_modules/stylelint-config-standard/package.json",
    ],
  },
  prettier: {
    directory: false,
    extension: "prettiercache",
    patterns: [
      "scripts/shared/validation-cache.mjs",
      ".prettierignore",
      "prettier.config.*",
      "package.json",
      "pnpm-lock.yaml",
      "node_modules/prettier/package.json",
    ],
  },
  vitest: {
    directory: true,
    extension: "",
    patterns: [
      "scripts/shared/validation-cache.mjs",
      "vitest.config.ts",
      "vite.config.ts",
      "tests/setup.ts",
      "tsconfig.json",
      "package.json",
      "pnpm-lock.yaml",
      "node_modules/vitest/package.json",
      "node_modules/vite/package.json",
      "node_modules/@vitejs/plugin-react/package.json",
    ],
  },
};

/**
 * Stores one cache definition.
 *
 * @remarks
 * File tools resolve a cache file path while directory tools receive a cache
 * directory path.
 */
/**
 * Hashes all files matched by validation cache input patterns.
 *
 * @remarks
 * Missing patterns contribute a stable marker, so adding or removing an input
 * changes the key. File contents and relative paths are hashed in sorted order.
 *
 * @param patterns - Glob patterns relative to the root directory.
 *
 * @param rootDirectory - Directory used to resolve input globs.
 *
 * @returns Truncated SHA-256 digest identifying the cache namespace.
 */
export function hashValidationInputs(patterns, rootDirectory = packageRoot) {
  const hash = createHash("sha256");
  for (const pattern of patterns) {
    const files = globSync(pattern, { cwd: rootDirectory })
      .filter((file) => statSync(join(rootDirectory, file)).isFile())
      .map((file) => file.replaceAll("\\", "/"))
      .sort();
    const hasMatches = files.length > 0;
    if (!hasMatches) {
      hash.update(`missing:${pattern}\0`);
      continue;
    }
    for (const file of files) {
      hash.update(`file:${file}\0`);
      hash.update(readFileSync(join(rootDirectory, file)));
      hash.update("\0");
    }
  }
  return hash.digest("hex").slice(0, cacheKeyLength);
}

/**
 * Resolves and creates the ignored cache path for one validation tool.
 *
 * @remarks
 * The returned path changes whenever any declared invalidation input changes.
 *
 * @param cacheName - Cache identifier such as eslint, stylelint, prettier, or vitest.
 *
 * @param options - Optional root and definition overrides for focused tests.
 *
 * @param options.rootDirectory - Directory containing configuration inputs.
 *
 * @param options.definitions - Cache definition map keyed by cache name.
 *
 * @returns Absolute cache file or directory path after ensuring it exists.
 *
 * @throws {Error} When the cache name has no definition.
 */
export function resolveValidationCachePath(
  cacheName,
  { rootDirectory = packageRoot, definitions = cacheDefinitions } = {},
) {
  const definition = definitions[cacheName];
  if (definition === undefined) {
    throw new Error(`Unknown validation cache: ${cacheName}`);
  }
  const key = hashValidationInputs(definition.patterns, rootDirectory);
  const cacheNameWithKey = `${cacheName}-${key}`;
  const cachePath = definition.directory
    ? join(rootDirectory, cacheRoot, cacheNameWithKey)
    : join(
        rootDirectory,
        cacheRoot,
        `${cacheNameWithKey}.${definition.extension}`,
      );
  if (definition.directory) {
    mkdirSync(cachePath, { recursive: true });
  } else {
    mkdirSync(dirname(cachePath), { recursive: true });
  }
  return cachePath;
}

/**
 * Prints the resolved cache path when run as a CLI script.
 *
 * @remarks
 * Package scripts consume this output in tool cache-location arguments.
 *
 * @returns Nothing; prints the path or sets a failing exit code.
 */
function runCli() {
  const cacheName = process.argv[2];
  if (cacheName === undefined || cacheName === "") {
    console.error(
      "Usage: node scripts/shared/validation-cache.mjs <cache-name>",
    );
    process.exitCode = 1;
    return;
  }
  try {
    console.log(resolveValidationCachePath(cacheName));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

const entryPath = process.argv[1];
if (
  entryPath !== undefined &&
  import.meta.url === pathToFileURL(entryPath).href
) {
  runCli();
}
