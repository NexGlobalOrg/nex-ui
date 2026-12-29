import { execFileSync } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { dirname, isAbsolute, join, relative, resolve, sep } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";
import { parse as parseYaml } from "yaml";

const externalDirectories = new Set([
  ".git",
  "node_modules",
  "vendor",
  "vendored",
]);
const structuralFixtureDirectories = new Set([
  "fixtures",
  "__fixtures__",
  "testdata",
  "__snapshots__",
]);
const obsoleteStandaloneRootPaths = new Map([
  [
    "skills",
    "Repository-owned skills belong in .agents/skills; remove the obsolete root skills/ directory.",
  ],
  [
    "frontend",
    "Nex UI is a standalone package repository rooted at the repository root; do not create frontend/.",
  ],
  [
    ".opencode/skills",
    "OpenCode discovers .agents/skills through root opencode.jsonc; do not create .opencode/skills.",
  ],
  [
    ".github/skills",
    "Repository-owned skills live in .agents/skills; remove the legacy .github/skills directory.",
  ],
  [
    ".github/agents",
    "Repository-owned agent profiles live in .agents/agents; remove the legacy .github/agents directory.",
  ],
]);
const generatedDirectories = new Set([
  ".cache",
  ".husky/_",
  ".next",
  ".playwright-mcp",
  ".turbo",
  ".vite",
  "__generated__",
  "build",
  "coverage",
  "dist",
  "generated",
  "graphify-out",
  "playwright-report",
  "storybook-static",
  "temp",
  "test-results",
  "tmp",
]);
const requiredDocumentation = [
  "README.md",
  "docs/architecture/package-architecture.md",
  "docs/architecture/component-architecture.md",
  "docs/architecture/dependency-rules.md",
  "docs/architecture/public-api.md",
  "docs/design/component-inventory.md",
  "docs/design/design-tokens.md",
  "docs/design/documentation-design.md",
  "docs/design/theme-architecture.md",
  "docs/design/theme-customization.md",
  "docs/engineering/quality-gates.md",
  "docs/engineering/agent-governance.md",
  "docs/engineering/dependency-registry.md",
  "docs/engineering/implementation-workflow.md",
  "docs/engineering/repository-hygiene.md",
  "docs/engineering/source-code-documentation.md",
  "docs/engineering/implementation-traceability.md",
  "docs/engineering/skill-validation-traceability.md",
  "docs/distribution/package-build.md",
  "docs/distribution/local-development.md",
  "docs/distribution/release-process.md",
  "docs/distribution/showcase-deployment.md",
  ".agents/skills/README.md",
  ".agents/skills/SKILL_ACTIVATION.md",
  "docs/implementation-plan/TEMPLATE.md",
];
const requiredWorkflowTemplateMarkers = [
  "## 39. Validation Plan",
  "## 40. Mandatory Implementation Workflow",
  "1. Read applicable AGENTS.md files and skills.",
  "5. Obtain independent plan review before implementation.",
  "9. Run full canonical lint, formatting, typecheck, tests, coverage, architecture, security checks, builds and quality gates.",
  "13. Execute real Husky hooks; never use --no-verify or validation bypasses.",
  "17. Leave the pull request open for manual owner merge; never automatically merge.",
  "18. After owner merge, verify actual main CI, synchronize safely and finalize delivery evidence.",
];
const requiredPullRequestTemplateMarkers = [
  "## Change",
  "## Validation evidence",
  "## Independent review and merge ownership",
  "reviewed HEAD",
  "base freshness",
  "required CI checks",
  "Never automatically merge",
  "Implementation: IMP-###",
];
const requiredSkillSections = [
  "## Activation",
  "## Scope and ownership",
  "## Prerequisites",
  "## Implementation",
  "## Prohibited patterns",
  "## Related skills",
  "## Validation",
  "## Remediation",
  "## Definition of done",
  "## Evidence",
];
const requiredSkillReferenceLabels = [
  "Validation scripts",
  "Configuration files",
  "Regression tests",
];
const lifecycleActivationPhases = [
  "Initial analysis",
  "Architecture discovery",
  "Implementation planning",
  "Independent plan review",
  "Branch preparation",
  "Implementation",
  "Unit testing",
  "Independent implementation review",
  "Documentation",
  "Security review",
  "Canonical quality validation",
  "Commit preparation",
  "Pull request creation",
  "Independent PR review",
  "CI validation",
  "Post-merge verification",
];
const obsoleteSkillReferencePattern =
  /\.github\/(?:skills|agents)|\.opencode\/skills/i;
const pnpmBuiltinCommands = new Set([
  "add",
  "dlx",
  "exec",
  "install",
  "run",
  "update",
  "why",
]);
const packageName = "@nexglobalorg/nex-ui";
const packageRepository = "https://github.com/NexGlobalOrg/nex-ui.git";
const packageHomepage = "https://nexglobalorg.github.io/nex-ui/";
const packageBugsUrl = "https://github.com/NexGlobalOrg/nex-ui/issues";
const packageAuthorName = "NexGlobal";
const packageAuthorUrl = "https://github.com/NexGlobalOrg";
const packageLicense = "UNLICENSED";
const packageRegistry = "https://npm.pkg.github.com";
const npmRegistryDomain = "npmjs.org";
const skillMetadataPattern = /^---\s*\n([\s\S]*?)\n---/;
const credentialTextExtensions = new Set([
  ".cjs",
  ".cts",
  ".html",
  ".js",
  ".json",
  ".jsx",
  ".md",
  ".mjs",
  ".mts",
  ".sh",
  ".ts",
  ".tsx",
  ".txt",
  ".yaml",
  ".yml",
]);
const credentialContentPatterns = [
  {
    category: "GitHub token",
    pattern:
      /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{20,}\b|\bgithub_pat_[A-Za-z0-9_]{20,}\b/u,
  },
  {
    category: "private key",
    pattern: /-----BEGIN [A-Z ]*PRIVATE KEY-----/u,
  },
  {
    category: "literal npm auth token",
    pattern: /(?:^|\/\/[^\s]*):_authToken\s*=\s*(?!\$\{)[^\s"'#]+/u,
  },
  {
    category: "literal NODE_AUTH_TOKEN",
    pattern: /\bNODE_AUTH_TOKEN\s*[:=]\s*(?!\$\{|\$\{\{)[A-Za-z0-9_-]{12,}/u,
  },
];

const requiredIgnorePatterns = [
  "node_modules/",
  "/.pnpm-store/",
  "/.npm/",
  "dist/",
  "*.tsbuildinfo",
  "storybook-static/",
  ".cache/",
  "/.husky/_/",
  ".vite/",
  ".turbo/",
  ".next/",
  "coverage/",
  "test-results/",
  "playwright-report/",
  ".playwright-mcp/",
  "*.tgz",
  "*.zip",
  "*.log",
  "*.tmp",
  "*.temp",
  "*.out",
  ".playwright-*.png",
  "playwright-*.png",
  ".env",
  ".env.*",
  "*.key",
  "*.pem",
  ".DS_Store",
  "/*/graphify-out/",
  "/graphify-out/20[0-9][0-9]-[0-9][0-9]-[0-9][0-9]/",
  "/graphify-out/cache/",
  "/graphify-out/.graphify_build_state.json",
  "/graphify-out/.graphify_partition_cache.json",
  "/graphify-out/.graphify_labels.pending.json",
];
const forbiddenIgnorePatterns = new Set([
  "/graphify-out/",
  "graphify-out/",
  "docs/",
  "src/",
  "docs/screenshots/",
]);

/**
 * Intentionally versioned generated artifacts accepted by governance.
 *
 * @remarks
 * The generated component reference and Graphify core outputs are tracked as
 * project contracts or deliberate repository knowledge.
 */
const intentionalTrackedGeneratedArtifacts = new Set([
  "showcase/src/generated/component-reference.ts",
]);
/**
 * Patterns for tracked disposable generated artifacts.
 *
 * @remarks
 * Dependencies, build output, coverage, caches, reports, runtime state,
 * TypeScript metadata, tarballs, logs, and temporary screenshots must not be
 * tracked.
 */
const trackedGeneratedArtifactPatterns = [
  /(?:^|\/)node_modules\//u,
  /(?:^|\/)dist\//u,
  /(?:^|\/)coverage\//u,
  /(?:^|\/)(?:test-results|playwright-report|storybook-static)\//u,
  /(?:^|\/)\.playwright-mcp\//u,
  /(?:^|\/)\.cache\//u,
  /(?:^|\/)\.vite\//u,
  /(?:^|\/)\.turbo\//u,
  /(?:^|\/)\.next\//u,
  /(?:^|\/)\.pnpm-store\//u,
  /(?:^|\/)\.npm\//u,
  /(?:^|\/)\.husky\/_\//u,
  /^graphify-out\/cache\//u,
  /^graphify-out\/\.graphify_(?:build_state|partition_cache)\.json$/u,
  /^graphify-out\/\.graphify_labels\.pending\.json$/u,
  /(?:^|\/)\.DS_Store$/u,
  /(?:^|\/)(?:Thumbs\.db|Desktop\.ini)$/u,
  /\.tsbuildinfo$/u,
  /(?:\.(?:log|out|tmp|temp|tgz|zip)|\.tar\.gz)$/u,
  /(?:^|\/)\.?playwright-[^/]*\.(?:png|jpe?g|webp)$/u,
];
/**
 * Reports tracked paths that are disposable generated artifacts.
 *
 * @param trackedPaths - Repository-relative paths reported by Git.
 * @returns Actionable findings for prohibited tracked artifacts.
 */
export function inspectTrackedGeneratedArtifacts(trackedPaths) {
  const findings = [];
  for (const path of trackedPaths) {
    const normalized = path.replaceAll("\\", "/");
    if (intentionalTrackedGeneratedArtifacts.has(normalized)) continue;
    if (
      normalized.startsWith("graphify-out/") &&
      !trackedGeneratedArtifactPatterns.some((pattern) =>
        pattern.test(normalized),
      )
    ) {
      continue;
    }
    if (
      trackedGeneratedArtifactPatterns.some((pattern) =>
        pattern.test(normalized),
      )
    ) {
      findings.push(
        `${normalized}: tracked generated or disposable artifact must be removed from version control.`,
      );
    }
  }
  return findings;
}
/**
 * Lists tracked repository paths when running against a real Git checkout.
 *
 * @param rootDirectory - Checkout path passed to Git as its working directory.
 * @returns Tracked paths, or an empty list when Git metadata is unavailable.
 */
function listTrackedRepositoryPaths(rootDirectory) {
  try {
    return execFileSync("git", ["ls-files", "-z"], {
      cwd: rootDirectory,
      encoding: "utf8",
    })
      .split("\0")
      .filter((path) => path !== "");
  } catch {
    return [];
  }
}

/**
 * Root OpenCode discovery configuration path and expected canonical skill source.
 *
 * @remarks
 * Copilot discovers `.agents/skills` natively; OpenCode requires explicit root
 * configuration referencing the same canonical tree.
 */
const discoveryConfigPath = "opencode.jsonc";
const canonicalSkillSource = "./.agents/skills";
const allowedProjectOpenCodeKeys = new Set(["$schema", "skills", "mcp"]);
const sharedGlobalMcpServerNames = new Set([
  "web-search",
  "playwright",
  "ms365",
]);
/**
 * Validates root OpenCode discovery configuration content.
 *
 * @param source - Root OpenCode configuration content.
 * @returns Findings for missing, invalid, duplicate, or conflicting skill sources.
 */
export function validateDiscoveryConfiguration(source) {
  let parsed;
  try {
    parsed = JSON.parse(
      source
        .replaceAll(/^\s*\/\/.*$/gmu, "")
        .replaceAll(/\/\*[\s\S]*?\*\//gu, "")
        .replaceAll(/,\s*([}\]])/gu, "$1"),
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return [`Root opencode.jsonc has invalid JSON: ${detail}`];
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
    return ["Root opencode.jsonc must be a JSON object."];
  }
  const findings = [];
  for (const key of Object.keys(parsed)) {
    if (!allowedProjectOpenCodeKeys.has(key)) {
      findings.push(
        `Root opencode.jsonc may only contain repository-specific settings; shared orchestration key belongs at global or workspace level: ${key}.`,
      );
    }
  }
  const sharedServers = parsed.mcp?.servers;
  if (
    sharedServers &&
    typeof sharedServers === "object" &&
    !Array.isArray(sharedServers)
  ) {
    for (const name of Object.keys(sharedServers)) {
      if (sharedGlobalMcpServerNames.has(name)) {
        findings.push(
          `Root opencode.jsonc must not duplicate shared global MCP server: ${name}.`,
        );
      }
    }
  }
  const skills = parsed.skills;
  if (!Array.isArray(skills)) {
    return [...findings, "Root opencode.jsonc must declare a skills array."];
  }
  const seen = new Set();
  let hasCanonical = false;
  for (const entry of skills) {
    if (typeof entry !== "string") {
      findings.push("Root opencode.jsonc skills entries must be strings.");
      continue;
    }
    if (seen.has(entry)) {
      findings.push(`Root opencode.jsonc has duplicate skill source: ${entry}`);
    }
    seen.add(entry);
    if (entry === canonicalSkillSource) {
      hasCanonical = true;
      continue;
    }
    if (entry.startsWith("http://") || entry.startsWith("https://")) continue;
    findings.push(
      `Root opencode.jsonc has conflicting local skill source: ${entry}`,
    );
  }
  if (!hasCanonical) {
    findings.push("Root opencode.jsonc must include ./.agents/skills.");
  }
  return findings;
}

/**
 * Validates the root Git ignore policy for required hygiene and intentional assets.
 *
 * @remarks
 * Required patterns protect dependencies, build outputs, caches, temporary
 * files, and credentials from version control. Broad exclusions that would
 * hide source, documentation, or intentional generated assets are rejected.
 *
 * @param source - Root `.gitignore` contents.
 * @returns Actionable ignore-policy findings.
 */
export function validateIgnorePolicy(source) {
  const entries = new Set(
    source
      .split(/\r?\n/u)
      .map((line) => line.trim())
      .filter((line) => line !== "" && !line.startsWith("#")),
  );
  if (entries.size === 0) {
    return ["Root .gitignore must declare repository hygiene patterns."];
  }
  const findings = [];
  for (const pattern of requiredIgnorePatterns) {
    if (!entries.has(pattern)) {
      findings.push(
        `Root .gitignore must retain required hygiene pattern: ${pattern}`,
      );
    }
  }
  for (const pattern of entries) {
    if (forbiddenIgnorePatterns.has(pattern)) {
      findings.push(
        `Root .gitignore must not apply broad exclusion that hides intentional assets: ${pattern}`,
      );
    }
  }
  return findings;
}

/**
 * Validates the package identity, GitHub Packages policy, and publication metadata.
 *
 * @remarks
 * Checks only package-manifest publishing configuration, deliberately allowing
 * documentation and audit commands to mention other registries.
 *
 * @param packageJson - Parsed package manifest.
 * @returns Actionable metadata and registry findings.
 */
function validatePackageManifest(packageJson) {
  const findings = [];
  if (packageJson.name !== packageName) {
    findings.push("Package name must use the verified GitHub owner scope.");
  }
  if (packageJson.private === true) {
    findings.push(
      "The package must be publishable from the verified GitHub repository.",
    );
  }
  if (
    typeof packageJson.description !== "string" ||
    packageJson.description.trim() === ""
  ) {
    findings.push("Package description must be a non-empty string.");
  }
  const hasKeywords =
    Array.isArray(packageJson.keywords) &&
    packageJson.keywords.length > 0 &&
    packageJson.keywords.every(
      (keyword) => typeof keyword === "string" && keyword.trim() !== "",
    );
  if (!hasKeywords) {
    findings.push("Package keywords must be a non-empty list of strings.");
  }
  if (packageJson.homepage !== packageHomepage) {
    findings.push(
      "Package homepage must link to the verified Nex UI documentation site.",
    );
  }
  if (
    packageJson.repository?.type !== "git" ||
    packageJson.repository?.url !== packageRepository
  ) {
    findings.push(
      "Package repository must link to the verified Nex UI repository.",
    );
  }
  if (packageJson.bugs?.url !== packageBugsUrl) {
    findings.push("Package bugs URL must link to the verified Nex UI issues.");
  }
  if (
    packageJson.author?.name !== packageAuthorName ||
    packageJson.author?.url !== packageAuthorUrl
  ) {
    findings.push("Package author must identify the verified Nex UI owner.");
  }
  if (packageJson.license !== packageLicense) {
    findings.push(
      "Package license must remain UNLICENSED until the owner chooses one.",
    );
  }
  if (packageJson.publishConfig?.registry !== packageRegistry) {
    findings.push("Package registry must be GitHub Packages.");
  }
  if (packageJson.publishConfig?.access !== "public") {
    findings.push("Package publishConfig must declare public access.");
  }
  if (referencesNpmRegistry(packageJson.publishConfig)) {
    findings.push(
      "Conflicting npmjs.com publishing configuration is not allowed.",
    );
  }
  return findings;
}

/**
 * Reports whether publish configuration targets the npm registry host.
 *
 * @param configuration - Package publish configuration value to inspect.
 * @returns Whether any configuration key or string value uses the npm host.
 */
function referencesNpmRegistry(configuration) {
  if (typeof configuration !== "object" || configuration === null) return false;
  return Object.entries(configuration).some(([name, value]) =>
    [name, typeof value === "string" ? value : ""].some(usesNpmRegistryHost),
  );
}

/**
 * Compares resolved hostname labels instead of substring-matching a URL.
 *
 * @param text - Publish configuration key or string value to inspect.
 * @returns Whether the text resolves to the npm registry host.
 */
function usesNpmRegistryHost(text) {
  for (const candidate of [text, `https://${text}`]) {
    let hostname;
    try {
      hostname = new URL(candidate, "https://registry.invalid").hostname;
    } catch {
      continue;
    }
    const labelSuffix = hostname.split(".").slice(-2).join(".");
    if (labelSuffix === npmRegistryDomain) return true;
  }
  return false;
}

/**
 * Collects every pnpm script reachable from one package script.
 *
 * @param scripts - Package script map from package.json.
 * @param name - Starting script name.
 * @returns Every script name reachable, including the starting script.
 */
function reachableScripts(scripts, name) {
  const seen = new Set();
  const queue = [name];
  while (queue.length > 0) {
    const current = queue.pop();
    if (seen.has(current)) continue;
    seen.add(current);
    for (const match of String(scripts[current] ?? "").matchAll(
      /pnpm\s+([A-Za-z0-9:_-]+)/gu,
    )) {
      queue.push(match[1]);
    }
  }
  return seen;
}

/**
 * Reads documented direct-dependency rows from the dependency registry.
 *
 * @remarks
 * Only four-column rows with backticked package and version cells are treated
 * as registry entries; prose and header rows are ignored.
 *
 * @param source - Complete dependency registry Markdown source.
 *
 * @returns A map from package name to its documented version and boundary data.
 */
function readDependencyRegistryEntries(source) {
  const entries = new Map();
  const rowPattern =
    /^\|\s*`([^`]+)`\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|$/u;
  for (const line of source.split(/\r?\n/u)) {
    const match = line.match(rowPattern);
    if (match === null) continue;
    const [, name, version, responsibility, boundary] = match;
    entries.set(name, {
      version: version.trim(),
      responsibility: responsibility.trim(),
      boundary: boundary.trim(),
    });
  }
  return entries;
}

/**
 * Validates that every direct package dependency is documented accurately.
 *
 * @remarks
 * The registry is the architectural record of third-party responsibility,
 * license, and import isolation; missing, stale, or mismatched rows hide
 * dependency ownership from review.
 *
 * @param packageJson - Parsed package manifest.
 *
 * @param registrySource - Complete dependency registry Markdown source.
 *
 * @returns Human-readable findings for registry omissions or stale entries.
 */
export function validateDependencyRegistry(packageJson, registrySource) {
  const findings = [];
  const entries = readDependencyRegistryEntries(registrySource);
  const declaredDependencies = new Map();
  for (const section of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
    "optionalDependencies",
  ]) {
    const dependencies = packageJson[section];
    if (dependencies === undefined || dependencies === null) continue;
    if (typeof dependencies !== "object" || Array.isArray(dependencies)) {
      continue;
    }
    for (const [name, version] of Object.entries(dependencies)) {
      if (typeof version !== "string") continue;
      const versions = declaredDependencies.get(name) ?? new Set();
      versions.add(version);
      declaredDependencies.set(name, versions);
    }
  }
  for (const [name, versions] of declaredDependencies) {
    const entry = entries.get(name);
    if (entry === undefined) {
      findings.push(
        `Dependency ${name} must be documented in docs/engineering/dependency-registry.md.`,
      );
      continue;
    }
    const documentedVersion = entry.version;
    const matchesVersion = [...versions].some((version) => {
      const normalized = version.replace(/^[~^]/u, "");
      return documentedVersion === version || documentedVersion === normalized;
    });
    if (!matchesVersion) {
      findings.push(
        `Dependency registry version for ${name} must match package.json (${[...versions].join(", ")}).`,
      );
    }
    if (entry.responsibility.length === 0 || entry.boundary.length === 0) {
      findings.push(
        `Dependency registry entry for ${name} must document responsibility and license/import boundary.`,
      );
    }
  }
  for (const name of entries.keys()) {
    if (!declaredDependencies.has(name)) {
      findings.push(
        `Dependency registry lists ${name}, which is not a direct package.json dependency.`,
      );
    }
  }
  return findings;
}

/**
 * Validates mandatory Nex UI governance docs, agent instructions, and skills.
 *
 * @param rootDirectory - Package root inspected for governance violations.
 * @returns Human-readable findings; an empty list means governance is complete.
 */
export async function inspectGovernance(rootDirectory) {
  const findings = [];
  const entries = await findProjectEntries(rootDirectory, rootDirectory);
  const agentEntries = entries.filter(({ path }) =>
    /(^|[/\\])agents\.md$/i.test(path),
  );
  const skillFiles = entries
    .filter(({ path, generated }) => !generated && path.endsWith("SKILL.md"))
    .map(({ path }) => path);
  const customAgentFiles = entries
    .filter(({ path, generated }) => !generated && path.endsWith(".agent.md"))
    .map(({ path }) => path);
  let config;
  try {
    config = JSON.parse(
      await readFile(join(rootDirectory, "agents.config.json"), "utf8"),
    );
  } catch {
    findings.push(
      "agents.config.json is missing or invalid; restore the boundary registry.",
    );
    config = {};
  }
  if (!config || typeof config !== "object" || Array.isArray(config)) {
    findings.push(
      "agents.config.json must contain a boundary registry object.",
    );
    config = {};
  }
  if (
    config.maxLines !== 200 ||
    !config.specialized ||
    typeof config.specialized !== "object" ||
    Array.isArray(config.specialized) ||
    !Array.isArray(config.moduleRoots)
  ) {
    findings.push(
      "agents.config.json must define maxLines: 200, specialized boundaries and moduleRoots.",
    );
  }
  const specialized =
    config.specialized &&
    typeof config.specialized === "object" &&
    !Array.isArray(config.specialized)
      ? config.specialized
      : {};
  const requiredBoundaries = new Set(["."]);
  /**
   * Checks whether a registry path is a safe, non-root relative directory.
   *
   * @param path - Registry path to validate.
   * @returns Whether the path is a safe relative directory.
   */
  const isValidBoundary = (path) =>
    typeof path === "string" &&
    path !== "." &&
    !isAbsolute(path) &&
    path
      .split("/")
      .every((part) => part !== "" && part !== "." && part !== "..");
  for (const [path, reason] of Object.entries(specialized)) {
    if (
      !isValidBoundary(path) ||
      typeof reason !== "string" ||
      reason.trim().length < 20
    ) {
      findings.push(
        `Invalid specialized boundary ${path}: provide a valid directory and meaningful justification.`,
      );
      continue;
    }
    if (!(await directoryExists(join(rootDirectory, path)))) {
      findings.push(
        `Stale specialized boundary ${path}: restore or remove its registry entry.`,
      );
    }
    requiredBoundaries.add(path);
  }
  for (const { path, generated } of entries) {
    if (!generated && path.endsWith(`${sep}package.json`)) {
      requiredBoundaries.add(relative(rootDirectory, dirname(path)) || ".");
    }
  }
  const moduleRoots = new Set(
    Array.isArray(config.moduleRoots) ? config.moduleRoots : [],
  );
  if (await directoryExists(join(rootDirectory, "src/modules"))) {
    moduleRoots.add("src/modules");
  }
  for (const moduleRoot of moduleRoots) {
    if (
      !isValidBoundary(moduleRoot) ||
      !(await directoryExists(join(rootDirectory, moduleRoot)))
    ) {
      findings.push(
        `Stale or invalid module root ${moduleRoot}: update the boundary registry.`,
      );
      continue;
    }
    for (const entry of await readdir(join(rootDirectory, moduleRoot), {
      withFileTypes: true,
    })) {
      if (
        entry.isDirectory() &&
        !externalDirectories.has(entry.name) &&
        !generatedDirectories.has(entry.name)
      ) {
        requiredBoundaries.add(join(moduleRoot, entry.name));
      }
    }
  }

  for (const requiredFile of requiredDocumentation) {
    if (!(await fileExists(join(rootDirectory, requiredFile)))) {
      findings.push(`Missing required documentation: ${requiredFile}.`);
    }
  }

  findings.push(
    ...(await validateDocumentationStructure(entries, rootDirectory)),
  );

  for (const { path } of entries) {
    const relativePath = relative(rootDirectory, path);
    const segments = relativePath.split(sep);
    if (segments.at(-1) === "graphify-out" && segments.length > 1) {
      findings.push(
        `Nested Graphify output ${relativePath} must use the canonical repository-root graphify-out/.`,
      );
    }
  }

  for (const { path, generated } of entries) {
    if (generated) continue;
    const relativePath = relative(rootDirectory, path).split(sep).join("/");
    const segments = relativePath.split("/");
    if (segments.at(-1) !== ".github" || relativePath === ".github") continue;
    if (segments.some((segment) => structuralFixtureDirectories.has(segment))) {
      continue;
    }
    findings.push(
      `Nested .github directory ${relativePath} is not allowed; GitHub configuration belongs only at the repository-root .github/.`,
    );
  }

  for (const [obsoletePath, message] of obsoleteStandaloneRootPaths) {
    if (await directoryExists(join(rootDirectory, obsoletePath))) {
      findings.push(
        `Obsolete repository structure path ${obsoletePath}/: ${message}`,
      );
    }
  }

  const implementationTemplatePath = "docs/implementation-plan/TEMPLATE.md";
  if (await fileExists(join(rootDirectory, implementationTemplatePath))) {
    const implementationTemplate = await readFile(
      join(rootDirectory, implementationTemplatePath),
      "utf8",
    );
    for (const marker of requiredWorkflowTemplateMarkers) {
      if (!implementationTemplate.includes(marker)) {
        findings.push(
          `${implementationTemplatePath} is missing required workflow marker: ${marker}.`,
        );
      }
    }
  }

  const pullRequestTemplatePath = ".github/PULL_REQUEST_TEMPLATE.md";
  if (!(await fileExists(join(rootDirectory, pullRequestTemplatePath)))) {
    findings.push(
      `Missing required pull request template: ${pullRequestTemplatePath}.`,
    );
  } else {
    const pullRequestTemplate = await readFile(
      join(rootDirectory, pullRequestTemplatePath),
      "utf8",
    );
    for (const marker of requiredPullRequestTemplateMarkers) {
      if (!pullRequestTemplate.includes(marker)) {
        findings.push(
          `${pullRequestTemplatePath} is missing required delivery marker: ${marker}.`,
        );
      }
    }
  }

  for (const boundary of requiredBoundaries) {
    const requiredFile = join(boundary, "AGENTS.md");
    if (!(await fileExists(join(rootDirectory, requiredFile)))) {
      findings.push(
        `Missing required instruction boundary ${requiredFile}: add its AGENTS.md or correct the ownership registry.`,
      );
    }
  }

  for (const { path, generated } of agentEntries) {
    const fileName = relative(rootDirectory, path);
    const boundary = relative(rootDirectory, dirname(path)) || ".";
    if (path.split(sep).at(-1) !== "AGENTS.md") {
      findings.push(`${fileName}: use the exact capitalization AGENTS.md.`);
    }
    if (generated) {
      findings.push(
        `${fileName}: project instructions are prohibited in generated output; move guidance to its source owner.`,
      );
    } else if (!requiredBoundaries.has(boundary)) {
      findings.push(
        `${fileName}: not a registered instruction boundary; consolidate into an ancestor or register a justified specialized boundary.`,
      );
    }
  }
  for (const fileName of [
    ...agentEntries
      .filter((entry) => !entry.generated)
      .map((entry) => entry.path),
    ...skillFiles,
    ...customAgentFiles,
  ]) {
    const source = await readFile(fileName, "utf8");
    const lineCount =
      source === ""
        ? 0
        : source.split(/\r\n|\n|\r/).length -
          (/\r\n$|[\r\n]$/.test(source) ? 1 : 0);
    const relativeFileName = relative(rootDirectory, fileName);

    if (source.trim().length === 0) {
      findings.push(
        `${relativeFileName} is empty; provide actionable instructions.`,
      );
    }
    if (lineCount > 200) {
      findings.push(
        `${relativeFileName} has ${lineCount} physical lines; the maximum is 200.`,
      );
    }
    for (const target of instructionReferences(source)) {
      let cleanTarget;
      try {
        cleanTarget = decodeURI(target.split("#")[0]);
      } catch {
        findings.push(
          `${relativeFileName}: invalid documentation reference ${target}.`,
        );
        continue;
      }
      if (!cleanTarget) continue;
      let referenceBases;
      if (
        cleanTarget.startsWith(".github/") ||
        cleanTarget.startsWith(".agents/")
      ) {
        referenceBases = [rootDirectory];
      } else if (cleanTarget.startsWith(".")) {
        referenceBases = [dirname(fileName)];
      } else {
        referenceBases = [rootDirectory, dirname(fileName)];
      }
      const candidates = referenceBases.map((base) =>
        resolve(base, cleanTarget),
      );
      const valid = await Promise.all(candidates.map(fileExists));
      if (!valid.some(Boolean)) {
        findings.push(
          `${relativeFileName}: broken documentation or skill reference ${target}; correct the path.`,
        );
      }
    }
  }

  const skillNames = new Set();
  const skillNameSources = new Map();
  const referencedValidationCommands = [];

  for (const fileName of skillFiles) {
    const source = await readFile(fileName, "utf8");
    const relativeFileName = relative(rootDirectory, fileName);
    const skillPath = relativeFileName.split(sep);
    if (
      skillPath.length !== 4 ||
      skillPath[0] !== ".agents" ||
      skillPath[1] !== "skills" ||
      skillPath[3] !== "SKILL.md"
    ) {
      findings.push(
        `${relativeFileName}: skills must be under .agents/skills.`,
      );
      continue;
    }
    const metadata = source.match(skillMetadataPattern)?.[1];
    const name = metadata?.match(/^name:\s*([^\r\n]+)$/m)?.[1]?.trim();
    const description = metadata
      ?.match(/^description:\s*([^\r\n]+)$/m)?.[1]
      ?.trim();

    if (name === undefined || description === undefined) {
      findings.push(
        `${relativeFileName} must declare a skill name and description in frontmatter.`,
      );
      continue;
    }

    if (name !== skillPath[2]) {
      findings.push(`${relativeFileName} name must match its directory.`);
    }
    if (skillNameSources.has(name)) {
      findings.push(
        `${relativeFileName}: duplicate skill identifier ${name} also used by ${skillNameSources.get(name)}.`,
      );
    } else {
      skillNameSources.set(name, relativeFileName);
    }

    skillNames.add(name);

    for (const section of requiredSkillSections) {
      if (!source.includes(section)) {
        findings.push(`${relativeFileName} is missing ${section}.`);
      }
    }

    if (obsoleteSkillReferencePattern.test(source)) {
      findings.push(
        `${relativeFileName} references an obsolete skill path outside .agents/skills.`,
      );
    }
    if (/flowgraph/i.test(source)) {
      findings.push(
        `${relativeFileName} must not reference obsolete FlowGraph guidance.`,
      );
    }

    for (const label of requiredSkillReferenceLabels) {
      const declaration = source.match(
        new RegExp(`^${label}:\\s*(.+)$`, "m"),
      )?.[1];
      if (declaration === undefined) {
        findings.push(`${relativeFileName} is missing ${label} declarations.`);
        continue;
      }
      const referencedPaths = [...declaration.matchAll(/`([^`]+)`/g)].map(
        (match) => match[1],
      );
      if (referencedPaths.length === 0) {
        findings.push(
          `${relativeFileName} ${label} must reference at least one repository path.`,
        );
        continue;
      }
      for (const referencedPath of referencedPaths) {
        if (!(await fileExists(resolve(rootDirectory, referencedPath)))) {
          findings.push(
            `${relativeFileName} references missing ${label.toLowerCase()} path ${referencedPath}.`,
          );
        }
      }
    }

    const validationSection =
      source.match(/^## Validation\s*\n([\s\S]*?)(?=^## |$)/m)?.[1] ?? "";
    for (const match of validationSection.matchAll(
      /`pnpm\s+([a-z][a-z0-9:_-]*)/g,
    )) {
      const scriptName = match[1];
      if (!pnpmBuiltinCommands.has(scriptName)) {
        referencedValidationCommands.push({ relativeFileName, scriptName });
      }
    }

    const catalogEntry = `./${name}/SKILL.md`;

    for (const catalogPath of [
      ".agents/skills/README.md",
      ".agents/skills/SKILL_ACTIVATION.md",
    ]) {
      const catalog = await readFile(
        join(rootDirectory, catalogPath),
        "utf8",
      ).catch(() => "");

      if (!catalog.includes(catalogEntry)) {
        findings.push(`${catalogPath} does not activate ${name}.`);
      }
    }
  }

  if (skillNames.size === 0) {
    findings.push("At least one operational skill is required.");
  }

  const activationMatrix = await readFile(
    join(rootDirectory, ".agents/skills/SKILL_ACTIVATION.md"),
    "utf8",
  ).catch(() => "");
  if (!activationMatrix.includes("## Lifecycle activation")) {
    findings.push(
      ".agents/skills/SKILL_ACTIVATION.md must define lifecycle activation.",
    );
  }
  for (const phase of lifecycleActivationPhases) {
    if (!activationMatrix.toLowerCase().includes(phase.toLowerCase())) {
      findings.push(
        `.agents/skills/SKILL_ACTIVATION.md is missing lifecycle phase "${phase}".`,
      );
    }
  }

  const traceabilityDocument = await readFile(
    join(rootDirectory, "docs/engineering/skill-validation-traceability.md"),
    "utf8",
  ).catch(() => "");
  for (const marker of [
    "Owning skill",
    "Enforcement",
    "Positive and negative tests",
    "Automated vs semantic validation",
  ]) {
    if (!traceabilityDocument.includes(marker)) {
      findings.push(
        `docs/engineering/skill-validation-traceability.md is missing "${marker}".`,
      );
    }
  }

  findings.push(
    ...(await validateAgentSystem(
      rootDirectory,
      config.agentSystem,
      entries,
      skillNames,
    )),
  );

  const rootAgentPath = join(rootDirectory, "AGENTS.md");
  const rootAgent = await readFile(rootAgentPath, "utf8").catch(() => "");

  if (
    !rootAgent.includes("noInlineConfig") ||
    !rootAgent.includes("zero tolerated")
  ) {
    findings.push(
      "Root AGENTS.md must preserve the no-inline-config and zero-warning policy.",
    );
  }

  const packageJsonPath = join(rootDirectory, "package.json");
  const packageJson = JSON.parse(await readFile(packageJsonPath, "utf8"));
  const packageScripts = packageJson.scripts ?? {};
  for (const { relativeFileName, scriptName } of referencedValidationCommands) {
    if (!Object.hasOwn(packageScripts, scriptName)) {
      findings.push(
        `${relativeFileName} references unknown validation command "pnpm ${scriptName}".`,
      );
    }
  }

  findings.push(...validatePackageManifest(packageJson));
  const dependencyRegistry = await readFile(
    join(rootDirectory, "docs/engineering/dependency-registry.md"),
    "utf8",
  ).catch(() => "");
  findings.push(...validateDependencyRegistry(packageJson, dependencyRegistry));
  findings.push(...(await inspectCredentialHygiene(entries, rootDirectory)));

  const rootIgnore = await readFile(
    join(rootDirectory, ".gitignore"),
    "utf8",
  ).catch(() => "");
  findings.push(...validateIgnorePolicy(rootIgnore));
  const discoverySource = await readFile(
    join(rootDirectory, discoveryConfigPath),
    "utf8",
  ).catch(() => undefined);
  if (discoverySource === undefined) {
    findings.push(
      "Root opencode.jsonc is required for repository skill discovery.",
    );
  } else {
    findings.push(...validateDiscoveryConfiguration(discoverySource));
  }
  findings.push(
    ...inspectTrackedGeneratedArtifacts(
      listTrackedRepositoryPaths(rootDirectory),
    ),
  );

  if (Object.hasOwn(packageJson.scripts ?? {}, "publish")) {
    findings.push("Automatic package publication is not authorized.");
  }

  const qualityCommand = packageJson.scripts?.quality ?? "";
  const qualitySteps = reachableScripts(packageJson.scripts ?? {}, "quality");

  for (const mandatoryCheck of [
    "check:source-comments",
    "lint",
    "typecheck",
    "lint:styles",
    "check:theme",
    "lint:architecture",
    "test:coverage",
    "docs:check",
    "format:check",
    "build",
    "package:verify",
    "verify:consumer",
  ]) {
    if (!qualitySteps.has(mandatoryCheck)) {
      findings.push(`Canonical quality command omits ${mandatoryCheck}.`);
    }
  }
  if (
    /(?:^|\s)(?:test:e2e|e2e|integration|browser|playwright|cypress|puppeteer|selenium)(?:$|\s)/i.test(
      qualityCommand,
    )
  ) {
    findings.push(
      "Canonical quality command must remain unit-only and omit E2E, integration, browser, and visual automation.",
    );
  }

  const prohibitedDependencies = [
    "@axe-core/playwright",
    "@playwright/test",
    "playwright",
    "playwright-core",
    "cypress",
    "puppeteer",
    "selenium",
  ];
  for (const section of [
    "dependencies",
    "devDependencies",
    "peerDependencies",
  ]) {
    const dependencies = packageJson[section] ?? {};
    for (const dependency of Object.keys(dependencies)) {
      if (
        prohibitedDependencies.some((name) =>
          dependency.toLowerCase().includes(name),
        )
      ) {
        findings.push(
          `Unit-only policy forbids testing dependency ${dependency}.`,
        );
      }
    }
  }

  for (const scriptName of Object.keys(packageJson.scripts ?? {})) {
    if (/(?:^|:)e2e(?:$|:)|integration|browser|visual/i.test(scriptName)) {
      findings.push(`Unit-only policy forbids testing script ${scriptName}.`);
    }
  }

  for (const { path, generated } of entries) {
    const relativePath = relative(rootDirectory, path).replaceAll(sep, "/");
    const isTestingArtifact =
      relativePath === "test-results" || relativePath === "playwright-report";
    if (generated && !isTestingArtifact) continue;
    if (
      /^(?:playwright|cypress|wdio)\.config\./.test(relativePath) ||
      /^(?:e2e|integration|cypress)(?:\/|$)/i.test(relativePath) ||
      /(?:^|\/)(?:__e2e__|__integration__|integration-tests)(?:\/|$)/i.test(
        relativePath,
      ) ||
      /(?:^|\/)(?:tests?|__tests__)\/(?:e2e|integration)(?:\/|$)/i.test(
        relativePath,
      ) ||
      /(?:^|\/)[^/]+\.(?:e2e|integration)\.(?:test|spec)\.[cm]?[jt]sx?$/i.test(
        relativePath,
      ) ||
      isTestingArtifact
    ) {
      findings.push(
        `Unit-only policy forbids testing-exclusive infrastructure: ${relativePath}.`,
      );
    }
  }

  return findings;
}

/**
 * Validates documentation directory ownership, naming, empty directories, and internal references.
 *
 * @param entries - Project entries discovered by the repository inventory.
 * @param rootDirectory - Repository root used to resolve paths and references.
 * @returns Actionable documentation-structure findings.
 */
async function validateDocumentationStructure(entries, rootDirectory) {
  const findings = [];
  const allowedCategories = new Set([
    "architecture",
    "design",
    "distribution",
    "engineering",
    "implementation-plan",
    "screenshots",
  ]);
  const conventionalNames = new Set(["AGENTS.md", "README.md", "TEMPLATE.md"]);
  const docEntries = entries
    .filter(({ generated, path }) => {
      if (generated) return false;
      const rel = relative(rootDirectory, path).split(sep).join("/");
      return rel === "docs" || rel.startsWith("docs/");
    })
    .map(({ path }) => ({
      path,
      rel: relative(rootDirectory, path).split(sep).join("/"),
    }));
  const docFiles = docEntries.filter(({ rel }) => /\.[a-z0-9]+$/u.test(rel));
  for (const { rel } of docEntries) {
    if (rel === "docs") continue;
    const segments = rel.split("/");
    const category = segments[1];
    const isDirectoryEntry = !docFiles.some((item) => item.rel === rel);
    if (
      isDirectoryEntry &&
      segments.length >= 2 &&
      category &&
      !allowedCategories.has(category)
    ) {
      findings.push(
        `${rel}: documentation must use an enduring responsibility category under docs/: ${[...allowedCategories].join(", ")}.`,
      );
    }
    for (const segment of segments.slice(1)) {
      const name = segment.replace(/\.[a-z0-9]+$/iu, "");
      if (
        /^(?:19|20)\d{2}-\d{2}-\d{2}/u.test(name) ||
        /^\d{8}(?:[T_-]|$)/u.test(name) ||
        /^(?:audits?|snapshots?|temp|tmp|draft|wip|consolidation|readiness|milestone|phase-\d+)$/iu.test(
          name,
        )
      ) {
        findings.push(
          `${rel}: dated, temporary, audit-snapshot, or milestone documentation paths are prohibited.`,
        );
      }
    }
    const isDirectory = !docFiles.some((item) => item.rel === rel);
    if (isDirectory) {
      if (!docEntries.some((item) => item.rel.startsWith(`${rel}/`))) {
        findings.push(`${rel}: empty documentation directory is prohibited.`);
      }
    }
    if (!isDirectory) {
      const fileName = segments.at(-1) ?? "";
      const isPlan =
        category === "implementation-plan" &&
        /^\d{3}-[a-z0-9-]+\.md$/u.test(fileName);
      const isConventional = conventionalNames.has(fileName);
      const isKebab = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(?:md|webp|png|svg)$/u.test(
        fileName,
      );
      if (!isConventional && !isPlan && !isKebab) {
        findings.push(
          `${rel}: documentation filenames must use lowercase kebab-case (conventional names, numbered plans, and assets are preserved).`,
        );
      }
    }
  }
  for (const { path, rel } of docFiles) {
    if (!rel.endsWith(".md")) continue;
    let source;
    try {
      source = await readFile(path, "utf8");
    } catch {
      continue;
    }
    for (const match of source.matchAll(
      /!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/gu,
    )) {
      const target = match[1];
      if (
        !target ||
        /^(?:https?:|mailto:|#|skill:)/iu.test(target) ||
        target.startsWith("<")
      ) {
        continue;
      }
      let cleanTarget;
      try {
        cleanTarget = decodeURI(target.split("#")[0]);
      } catch {
        findings.push(`${rel}: invalid documentation reference ${target}.`);
        continue;
      }
      if (!cleanTarget) continue;
      const candidates = cleanTarget.startsWith(".")
        ? [resolve(rootDirectory, dirname(rel), cleanTarget)]
        : [
            resolve(rootDirectory, dirname(rel), cleanTarget),
            resolve(rootDirectory, cleanTarget),
          ];
      const normalizedRoot = resolve(rootDirectory);
      const internal = candidates.some(
        (candidate) =>
          candidate === normalizedRoot ||
          candidate.startsWith(`${normalizedRoot}${sep}`),
      );
      if (!internal) continue;
      const valid = await Promise.all(
        candidates.map(
          async (candidate) =>
            (await fileExists(candidate)) || (await directoryExists(candidate)),
        ),
      );
      if (!valid.some(Boolean)) {
        findings.push(
          `${rel}: broken documentation or asset reference ${target}.`,
        );
      }
    }
  }
  return findings;
}

/**
 * Validates custom-agent discovery, frontmatter, capabilities, and skill ownership.
 *
 * @param rootDirectory - Package root used to resolve registered paths.
 * @param agentSystem - Agent-system registry from `agents.config.json`.
 * @param entries - Discovered governance files and their generated status.
 * @param skillNames - Skill identifiers validated from their canonical files.
 * @returns Actionable findings for missing, orphaned, or invalid agent profiles.
 */
async function validateAgentSystem(
  rootDirectory,
  agentSystem,
  entries,
  skillNames,
) {
  const findings = [];
  if (!agentSystem || typeof agentSystem !== "object") {
    return ["agents.config.json must define an agentSystem registry."];
  }

  const {
    agentsDirectory,
    skillsDirectory,
    inventory,
    maxDefinitionLines,
    requiredSections,
    allowedTools,
    readOnlyAgents,
    agents,
    capabilities,
  } = agentSystem;

  if (agentsDirectory !== ".agents/agents") {
    findings.push("agentSystem.agentsDirectory must use .agents/agents.");
  }
  if (agentSystem.harness !== "vscode-copilot") {
    findings.push(
      "agentSystem.harness must identify vscode-copilot discovery.",
    );
  }
  if (skillsDirectory !== ".agents/skills") {
    findings.push("agentSystem.skillsDirectory must use .agents/skills.");
  }
  const resolvedInventory =
    typeof inventory === "string" ? resolve(rootDirectory, inventory) : "";
  const inventoryRelativePath =
    resolvedInventory === "" ? "" : relative(rootDirectory, resolvedInventory);
  const inventoryPathIsSafe =
    typeof inventory === "string" &&
    !isAbsolute(inventory) &&
    inventoryRelativePath !== ".." &&
    !inventoryRelativePath.startsWith(`..${sep}`);
  if (!inventoryPathIsSafe || !(await fileExists(resolvedInventory))) {
    findings.push(
      "agentSystem.inventory must reference an existing ecosystem inventory.",
    );
  }
  if (
    !Number.isInteger(maxDefinitionLines) ||
    maxDefinitionLines <= 0 ||
    maxDefinitionLines > 200
  ) {
    findings.push("agentSystem.maxDefinitionLines must be between 1 and 200.");
  }
  if (!Array.isArray(requiredSections) || requiredSections.length === 0) {
    findings.push(
      "agentSystem.requiredSections must list required profile sections.",
    );
  }
  if (
    !Array.isArray(allowedTools) ||
    allowedTools.length === 0 ||
    allowedTools.some((tool) => typeof tool !== "string" || tool.trim() === "")
  ) {
    findings.push("agentSystem.allowedTools must list supported tool names.");
  }
  if (!Array.isArray(agents) || agents.length === 0) {
    findings.push("agentSystem.agents must list registered profile names.");
  }
  if (
    !Array.isArray(readOnlyAgents) ||
    readOnlyAgents.some((name) => typeof name !== "string")
  ) {
    findings.push(
      "agentSystem.readOnlyAgents must list read-only profile names.",
    );
  }
  if (!Array.isArray(capabilities) || capabilities.length === 0) {
    findings.push(
      "agentSystem.capabilities must assign implemented capabilities to owners.",
    );
  }

  const agentNames = Array.isArray(agents) ? agents : [];
  const registeredNames = new Set();
  for (const name of agentNames) {
    if (typeof name !== "string" || !/^[a-z0-9-]+$/.test(name)) {
      findings.push(`Invalid agentSystem agent name: ${String(name)}.`);
    } else if (registeredNames.has(name)) {
      findings.push(`Agent ${name} is registered more than once.`);
    } else {
      registeredNames.add(name);
    }
  }
  for (const name of Array.isArray(readOnlyAgents) ? readOnlyAgents : []) {
    if (!registeredNames.has(name)) {
      findings.push(`Read-only agent ${String(name)} is not registered.`);
    }
  }

  const capabilityIds = new Set();
  const capabilityOwners = new Set();
  for (const capability of Array.isArray(capabilities) ? capabilities : []) {
    if (!capability || typeof capability !== "object") {
      findings.push("Every agent capability must be an object.");
      continue;
    }
    const { id, owner, status } = capability;
    if (typeof id !== "string" || !/^[a-z0-9-]+$/.test(id)) {
      findings.push("Every agent capability must have a kebab-case id.");
    } else if (capabilityIds.has(id)) {
      findings.push(`Capability ${id} is registered more than once.`);
    } else {
      capabilityIds.add(id);
    }
    if (!registeredNames.has(owner)) {
      findings.push(`Capability ${String(id)} has no registered agent owner.`);
    } else {
      capabilityOwners.add(owner);
    }
    if (status !== "implemented" && status !== "planned") {
      findings.push(`Capability ${String(id)} must be implemented or planned.`);
    }
  }
  for (const name of registeredNames) {
    if (!capabilityOwners.has(name)) {
      findings.push(`Agent ${name} has no owned capability.`);
    }
  }

  const agentFiles = entries
    .filter(
      ({ path, generated }) =>
        !generated &&
        relative(rootDirectory, path).startsWith(".agents/agents/") &&
        path.endsWith(".agent.md"),
    )
    .map(({ path }) => path);
  const misplacedAgentFiles = entries
    .filter(
      ({ path, generated }) =>
        !generated &&
        path.endsWith(".agent.md") &&
        !relative(rootDirectory, path).startsWith(".agents/agents/"),
    )
    .map(({ path }) => relative(rootDirectory, path));
  for (const relativePath of misplacedAgentFiles) {
    findings.push(`${relativePath} must be stored under .agents/agents/.`);
  }
  const discoveredNames = new Set();
  const displayNames = new Set();

  for (const fileName of agentFiles) {
    const relativePath = relative(rootDirectory, fileName);
    const profileName = relativePath
      .slice(`${agentsDirectory}/`.length)
      .replace(/\.agent\.md$/, "");

    if (!registeredNames.has(profileName)) {
      findings.push(`${relativePath} is not registered in agentSystem.agents.`);
    }
    discoveredNames.add(profileName);

    const source = await readFile(fileName, "utf8");
    const lineCount =
      source === ""
        ? 0
        : source.split(/\r\n|\n|\r/).length -
          (/\r\n$|[\r\n]$/.test(source) ? 1 : 0);
    if (
      Number.isInteger(maxDefinitionLines) &&
      lineCount > maxDefinitionLines
    ) {
      findings.push(
        `${relativePath} exceeds the ${maxDefinitionLines}-line agent definition limit.`,
      );
    }

    const frontmatter = source.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    if (frontmatter === null) {
      findings.push(`${relativePath} is missing YAML frontmatter.`);
      continue;
    }

    let metadata;
    try {
      metadata = parseYaml(frontmatter[1]);
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      findings.push(`${relativePath} has invalid YAML frontmatter: ${detail}`);
      continue;
    }
    if (!metadata || typeof metadata !== "object" || Array.isArray(metadata)) {
      findings.push(`${relativePath} frontmatter must be a YAML mapping.`);
      continue;
    }

    if (typeof metadata.name !== "string" || metadata.name.trim() === "") {
      findings.push(`${relativePath} must declare a non-empty agent name.`);
    } else if (displayNames.has(metadata.name)) {
      findings.push(`Agent display name "${metadata.name}" is duplicated.`);
    } else {
      displayNames.add(metadata.name);
    }
    if (
      typeof metadata.description !== "string" ||
      metadata.description.trim() === ""
    ) {
      findings.push(
        `${relativePath} must declare a non-empty agent description.`,
      );
    }
    if (metadata.target !== "github-copilot") {
      findings.push(`${relativePath} must target github-copilot.`);
    }
    if (
      !Array.isArray(metadata.tools) ||
      metadata.tools.length === 0 ||
      metadata.tools.some(
        (tool) => !Array.isArray(allowedTools) || !allowedTools.includes(tool),
      )
    ) {
      findings.push(
        `${relativePath} must use tools from agentSystem.allowedTools.`,
      );
    }
    if (
      readOnlyAgents?.includes(profileName) &&
      (!Array.isArray(metadata.tools) ||
        metadata.tools.length !== 2 ||
        !metadata.tools.includes("read") ||
        !metadata.tools.includes("search"))
    ) {
      findings.push(
        `${relativePath} is read-only and may use only read and search tools.`,
      );
    }
    if (
      !Array.isArray(metadata.skills) ||
      metadata.skills.length === 0 ||
      metadata.skills.some((skill) => !skillNames.has(skill))
    ) {
      findings.push(`${relativePath} must reference existing skills.`);
    }
    for (const section of Array.isArray(requiredSections)
      ? requiredSections
      : []) {
      if (typeof section === "string" && !source.includes(section)) {
        findings.push(`${relativePath} is missing ${section}.`);
      }
    }
  }

  for (const name of registeredNames) {
    if (!discoveredNames.has(name)) {
      findings.push(`Registered agent ${name} has no .agent.md definition.`);
    }
  }

  if (inventoryPathIsSafe && (await fileExists(resolvedInventory))) {
    const inventoryContent = await readFile(resolvedInventory, "utf8");
    for (const name of registeredNames) {
      if (!inventoryContent.includes(name)) {
        findings.push(`Agent ecosystem inventory omits ${name}.`);
      }
    }
    for (const capability of Array.isArray(capabilities) ? capabilities : []) {
      if (
        typeof capability?.id === "string" &&
        !inventoryContent.includes(capability.id)
      ) {
        findings.push(
          `Agent ecosystem inventory omits capability ${capability.id}.`,
        );
      }
    }
  }

  return findings;
}

/**
 * Extracts local Markdown references from project instruction text.
 *
 * @param source - Markdown or instruction text to inspect.
 * @returns Referenced Markdown paths, excluding external URLs and anchors.
 */
function instructionReferences(source) {
  const references = [];
  for (const match of source.matchAll(
    /\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)|`([^`\n]+\.md(?:#[^`\n]+)?)`/g,
  )) {
    const target = match[1] ?? match[2];
    if (/^(?:https?:|mailto:|#)/i.test(target) || !/\.md(?:#|$)/i.test(target))
      continue;
    if (match[2] && !target.includes("/")) continue;
    references.push(target);
  }
  return references;
}

/**
 * Recursively inventories project paths for governance and test-policy checks.
 *
 * @param directory - Directory whose entries are inspected.
 * @param rootDirectory - Repository root used to identify generated paths.
 * @param generated - Whether an ancestor is generated output.
 * @returns Sorted project paths with their generated status.
 */
async function findProjectEntries(directory, rootDirectory, generated = false) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nestedFiles = await Promise.all(
    entries
      .filter(
        (entry) => entry.isDirectory() && !externalDirectories.has(entry.name),
      )
      .map((entry) => {
        const path = join(directory, entry.name);
        const isGenerated =
          generated ||
          generatedDirectories.has(entry.name) ||
          generatedDirectories.has(relative(rootDirectory, path));
        return findProjectEntries(path, rootDirectory, isGenerated);
      }),
  );
  const localFiles = entries
    .filter((entry) => entry.isFile() || entry.isDirectory())
    .map((entry) => ({ path: join(directory, entry.name), generated }));

  return [...localFiles, ...nestedFiles.flat()].sort((a, b) =>
    a.path.localeCompare(b.path),
  );
}

/**
 * Checks whether a file can be read, treating missing paths as absent.
 *
 * @param fileName - Candidate file path.
 * @returns Whether the path is a readable file.
 */
async function fileExists(fileName) {
  try {
    await readFile(fileName);
    return true;
  } catch (error) {
    if (
      error.code === "ENOENT" ||
      error.code === "EISDIR" ||
      error.code === "ENOTDIR"
    ) {
      return false;
    }

    throw error;
  }
}

/**
 * Checks whether a directory can be enumerated.
 *
 * @param path - Candidate directory path.
 * @returns Whether the directory exists.
 */
async function directoryExists(path) {
  try {
    await readdir(path);
    return true;
  } catch (error) {
    if (error.code === "ENOENT" || error.code === "ENOTDIR") return false;
    throw error;
  }
}

/**
 * Detects credential-shaped paths and committed secret content in project files.
 *
 * @remarks
 * Generated directories and dependencies are excluded. Documented environment
 * placeholders such as `${GH_PACKAGES_READ_TOKEN}` and GitHub Actions secret
 * expressions are allowed; literal token assignments are rejected.
 *
 * @param entries - Project entries returned by the repository inventory.
 * @param rootDirectory - Repository root used for relative findings.
 * @returns Credential-hygiene findings with path and line context.
 */
export async function inspectCredentialHygiene(entries, rootDirectory) {
  const findings = [];

  for (const { path, generated } of entries) {
    if (generated) continue;
    const relativePath = relative(rootDirectory, path).split(sep).join("/");
    const baseName = relativePath.split("/").at(-1) ?? "";
    if (isCredentialFileName(baseName)) {
      findings.push(
        `${relativePath}: credential-bearing file is prohibited; keep secrets outside version control.`,
      );
    }
    if (!isCredentialTextFile(relativePath, baseName)) continue;
    let source;
    try {
      source = await readFile(path, "utf8");
    } catch (error) {
      if (error.code === "ENOENT" || error.code === "EISDIR") continue;
      throw error;
    }
    const lines = source.split(/\r?\n/u);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index] ?? "";
      const match = credentialContentPatterns.find(({ pattern }) =>
        pattern.test(line),
      );
      if (match !== undefined) {
        findings.push(
          `${relativePath}:${index + 1}: possible committed ${match.category}; use environment variables or secret placeholders.`,
        );
        break;
      }
    }
  }

  return findings;
}

/**
 * Determines whether a filename is a prohibited credential-bearing file.
 *
 * @param baseName - File basename without directories.
 * @returns Whether the file path itself must be rejected.
 */
function isCredentialFileName(baseName) {
  if (baseName === ".env") return true;
  if (/\.(?:pem|key|p12|pfx|p8|crt|cer)$/iu.test(baseName)) return true;
  return /^id_(?:rsa|ed25519|ecdsa)$/iu.test(baseName);
}

/**
 * Determines whether a file should be scanned for embedded credential strings.
 *
 * @param relativePath - Repository-relative path.
 * @param baseName - File basename.
 * @returns Whether the file is a credential-text candidate.
 */
function isCredentialTextFile(relativePath, baseName) {
  if (baseName === ".npmrc") return true;
  if (baseName === ".env" || baseName.startsWith(".env.")) return true;
  return credentialTextExtensions.has(
    relativePath.slice(relativePath.lastIndexOf(".")),
  );
}

/**
 * Runs governance validation for the current package directory.
 *
 * @returns Zero when governance is complete, otherwise one.
 */
async function runCheck() {
  const rootDirectory = process.cwd();
  const findings = await inspectGovernance(rootDirectory);

  if (findings.length > 0) {
    console.error("Nex UI governance violations were found:");

    for (const finding of findings) {
      console.error(finding);
    }

    return 1;
  }

  console.log("Nex UI governance documentation and skills are complete.");
  return 0;
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  process.exitCode = await runCheck();
}
