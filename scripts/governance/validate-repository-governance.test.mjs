import { dirname, join } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

const filesystem = vi.hoisted(() => ({
  files: new Map(),
  directories: new Set(),
}));

vi.mock("node:fs/promises", () => ({
  readFile: async (path) => {
    if (filesystem.files.has(path)) return filesystem.files.get(path);
    throw Object.assign(new Error(`Missing ${path}`), { code: "ENOENT" });
  },
  readdir: async (path, options) => {
    if (!filesystem.directories.has(path)) {
      throw Object.assign(new Error(`Missing ${path}`), { code: "ENOENT" });
    }
    const children = new Map();
    for (const directory of filesystem.directories) {
      if (directory !== path && dirname(directory) === path)
        children.set(directory, true);
    }
    for (const file of filesystem.files.keys()) {
      if (dirname(file) === path) children.set(file, false);
    }
    return [...children].map(([child, directory]) => {
      const name = child.slice(path.length + 1);
      return options?.withFileTypes
        ? { name, isDirectory: () => directory, isFile: () => !directory }
        : name;
    });
  },
}));

import {
  inspectGovernance,
  inspectTrackedGeneratedArtifacts,
  validateDiscoveryConfiguration,
} from "./validate-repository-governance.mjs";

const root = "/governance";
const docs = [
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
  "docs/engineering/quality-gates.md",
  "docs/engineering/implementation-workflow.md",
  "docs/engineering/repository-hygiene.md",
  "docs/engineering/source-code-documentation.md",
  "docs/engineering/implementation-traceability.md",
  "docs/engineering/agent-governance.md",
  "docs/distribution/package-build.md",
  "docs/distribution/local-development.md",
  "docs/distribution/release-process.md",
  "docs/distribution/showcase-deployment.md",
];
/**
 * Creates the valid baseline governance registry used by the tests.
 *
 * @returns A fresh registry with the required test boundary.
 */
const config = () => ({
  maxLines: 200,
  specialized: {
    ".agents":
      "Repository AI skills and agent profiles are maintained with repository governance.",
    src: "Package source has distinct dependency and API responsibilities.",
  },
  moduleRoots: [],
  agentSystem: {
    harness: "vscode-copilot",
    agentsDirectory: ".agents/agents",
    skillsDirectory: ".agents/skills",
    inventory: "docs/engineering/agent-governance.md",
    maxDefinitionLines: 200,
    requiredSections: [
      "## Purpose and scope",
      "## Activation, inputs, and outputs",
      "## Skills and canonical sources",
      "## Permissions and boundaries",
      "## Procedure and validation",
      "## Completion, escalation, and handoff",
    ],
    allowedTools: ["read", "search", "edit", "execute", "agent", "web", "todo"],
    readOnlyAgents: ["governance-agent"],
    agents: ["governance-agent"],
    capabilities: [
      {
        id: "governance-validation",
        owner: "governance-agent",
        status: "implemented",
      },
    ],
  },
});

/**
 * Adds a directory and its ancestors to the in-memory filesystem.
 *
 * @param path - Relative directory path to create.
 * @returns No value; updates the shared virtual filesystem.
 */
function directory(path) {
  const absolute = join(root, path);
  let current = absolute;
  while (current.startsWith(root)) {
    filesystem.directories.add(current);
    if (current === root) break;
    current = dirname(current);
  }
}

/**
 * Writes a virtual file and creates its parent directories.
 *
 * @param path - Relative path of the virtual file.
 * @param content - File contents stored in the test filesystem.
 * @returns No value; updates the shared virtual filesystem.
 */
function write(path, content) {
  directory(dirname(path));
  filesystem.files.set(join(root, path), content);
}

/**
 * Serializes a governance registry into the virtual project.
 *
 * @param value - Registry object written to the project configuration.
 * @returns No value; stores the serialized registry.
 */
function configure(value) {
  write("agents.config.json", JSON.stringify(value));
}

/**
 * Asserts that governance inspection reports the requested finding.
 *
 * @param text - Finding text expected in the inspection output.
 * @returns Resolves after the expected finding is asserted.
 */
async function expectFinding(text) {
  const findings = await inspectGovernance(root);
  expect(findings.join("\n")).toContain(text);
}

const lifecycleActivationFixture = [
  "## Lifecycle activation",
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
  "./sample/SKILL.md",
].join("\n");
const validSkillFixture = [
  "---",
  "name: sample",
  "description: Sample skill.",
  "---",
  "## Activation",
  "## Scope and ownership",
  "## Prerequisites",
  "## Implementation",
  "## Prohibited patterns",
  "## Related skills",
  "## Validation",
  "Run `pnpm quality`.",
  "Validation scripts: `scripts/sample.mjs`.",
  "Configuration files: `package.json`.",
  "Regression tests: `tests/sample.test.mjs`.",
  "## Remediation",
  "## Definition of done",
  "## Evidence",
].join("\n");

beforeEach(() => {
  filesystem.files.clear();
  filesystem.directories.clear();
  directory(".");
  for (const doc of docs) write(doc, "Documentation.\n");
  write(
    "docs/implementation-plan/TEMPLATE.md",
    [
      "## 39. Validation Plan",
      "## 40. Mandatory Implementation Workflow",
      "1. Read applicable AGENTS.md files and skills.",
      "5. Obtain independent plan review before implementation.",
      "9. Run full canonical lint, formatting, typecheck, tests, coverage, architecture, security checks, builds and quality gates.",
      "13. Execute real Husky hooks; never use --no-verify or validation bypasses.",
      "17. Leave the pull request open for manual owner merge; never automatically merge.",
      "18. After owner merge, verify actual main CI, synchronize safely and finalize delivery evidence.",
    ].join("\n") + "\n",
  );
  write(
    ".github/PULL_REQUEST_TEMPLATE.md",
    [
      "## Change",
      "## Validation evidence",
      "## Independent review and merge ownership",
      "reviewed HEAD and base freshness; required CI checks pass.",
      "Never automatically merge; leave open for manual owner merge.",
      "Implementation: IMP-###",
    ].join("\n") + "\n",
  );
  write(
    "docs/engineering/agent-governance.md",
    "governance-agent governance-validation\n",
  );
  write("AGENTS.md", "Retain noInlineConfig and zero tolerated warnings.\n");
  write(
    "opencode.jsonc",
    JSON.stringify({ skills: ["./.agents/skills"] }) + "\n",
  );
  write(
    ".gitignore",
    [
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
    ].join("\n"),
  );
  write(
    "docs/engineering/skill-validation-traceability.md",
    "| Requirement | Owning skill | Enforcement | Positive and negative tests |\n## Automated vs semantic validation\n",
  );
  write("scripts/sample.mjs", "export {};\n");
  write("tests/sample.test.mjs", "export {};\n");
  write(".agents/AGENTS.md", "Native agent and skill ownership.\n");
  write("src/AGENTS.md", "Source instructions.\n");
  write("src/components/actions/Button.tsx", "export {};\n");
  write(".agents/skills/sample/SKILL.md", validSkillFixture);
  write(".agents/skills/README.md", "./sample/SKILL.md");
  write(".agents/skills/SKILL_ACTIVATION.md", lifecycleActivationFixture);
  write(
    ".agents/agents/governance-agent.agent.md",
    [
      "---",
      "name: Governance agent",
      "description: Reviews governance requirements and validates repository boundaries.",
      "target: github-copilot",
      "tools: ['read', 'search']",
      "skills: ['sample']",
      "---",
      "",
      "## Purpose and scope",
      "## Activation, inputs, and outputs",
      "## Skills and canonical sources",
      "## Permissions and boundaries",
      "## Procedure and validation",
      "## Completion, escalation, and handoff",
      "",
    ].join("\n"),
  );
  write(
    "package.json",
    JSON.stringify({
      name: "@nexglobalorg/nex-ui",
      description: "Accessible React components with semantic design tokens.",
      keywords: ["react", "ui-components"],
      homepage: "https://nexglobalorg.github.io/nex-ui/",
      repository: {
        type: "git",
        url: "https://github.com/NexGlobalOrg/nex-ui.git",
      },
      bugs: {
        url: "https://github.com/NexGlobalOrg/nex-ui/issues",
      },
      author: {
        name: "NexGlobal",
        url: "https://github.com/NexGlobalOrg",
      },
      license: "UNLICENSED",
      publishConfig: {
        registry: "https://npm.pkg.github.com",
        access: "public",
      },
      scripts: {
        quality:
          "pnpm check:source-comments && pnpm lint && pnpm typecheck && pnpm lint:styles && pnpm check:theme && pnpm lint:architecture && pnpm test:coverage && pnpm docs:check && pnpm format:check && pnpm build && pnpm package:verify && pnpm verify:consumer",
      },
    }),
  );
  configure(config());
});

describe("instruction governance", () => {
  it("requires sensitive and generated-artifact ignore patterns", async () => {
    write(".gitignore", "node_modules/\n");

    expect(await inspectGovernance(root)).toEqual(
      expect.arrayContaining([
        expect.stringContaining(
          "Root .gitignore must retain required hygiene pattern: .env",
        ),
        expect.stringContaining(
          "Root .gitignore must retain required hygiene pattern: /graphify-out/cache/",
        ),
        expect.stringContaining(
          "Root .gitignore must retain required hygiene pattern: .playwright-mcp/",
        ),
        expect.stringContaining(
          "Root .gitignore must retain required hygiene pattern: *.tsbuildinfo",
        ),
      ]),
    );
  });

  it("rejects broad ignore rules that hide intentional assets", async () => {
    const ignorePath = join(root, ".gitignore");
    filesystem.files.set(
      ignorePath,
      `${filesystem.files.get(ignorePath)}\ngraphify-out/\n`,
    );

    expect(await inspectGovernance(root)).toContain(
      "Root .gitignore must not apply broad exclusion that hides intentional assets: graphify-out/",
    );
  });
  it("rejects nested Graphify outputs outside the canonical repository root", async () => {
    write("packages/graphify-out/graph.json", "{}\n");

    expect(await inspectGovernance(root)).toContain(
      "Nested Graphify output packages/graphify-out must use the canonical repository-root graphify-out/.",
    );
  });

  it("detects tracked disposable generated artifacts while preserving intentional generated files", () => {
    const findings = inspectTrackedGeneratedArtifacts([
      "node_modules/pkg/index.js",
      "dist/index.js",
      "showcase/dist/index.html",
      "packages/eslint-plugin-nex-ui/coverage/lcov.info",
      "coverage/lcov.info",
      "test-results/report.json",
      "playwright-report/index.html",
      "storybook-static/index.html",
      ".playwright-mcp/session/trace.zip",
      "docs/screenshot/.DS_Store",
      "showcase/.cache/state.json",
      ".cache/state.json",
      ".vite/deps/chunk.js",
      ".turbo/cache.json",
      ".next/build-manifest.json",
      ".pnpm-store/v3/file",
      ".npm/_cacache/index",
      ".husky/_/pre-commit",
      "tsconfig.tsbuildinfo",
      "packages/example/tsconfig.tsbuildinfo",
      "package.tgz",
      "debug.log",
      "temp/output.tmp",
      "temp/build.out",
      ".playwright-local.png",
      "showcase/playwright-capture.png",
      "showcase/src/generated/component-reference.ts",
      "docs/screenshots/readme/example.webp",
      "fixtures/sample.json",
      "graphify-out/graph.json",
      "graphify-out/2026-12-25/graph.json",
      "package.json",
      "pnpm-lock.yaml",
    ]);

    expect(findings).toHaveLength(26);
    for (const finding of findings) {
      expect(finding).toContain("tracked generated or disposable artifact");
    }
    const report = findings.join("\n");
    expect(report).not.toContain(
      "showcase/src/generated/component-reference.ts",
    );
    expect(report).not.toContain("docs/screenshots/readme/example.webp");
    expect(report).not.toContain("fixtures/sample.json");
    expect(report).not.toContain("graphify-out/graph.json");
    expect(report).not.toContain("2026-12-25");
    expect(report).not.toContain("package.json");
    expect(report).not.toContain("pnpm-lock.yaml");
  });

  it("rejects browser automation dependencies and scripts", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.devDependencies ??= {};
    packageJson.devDependencies["playwright"] = "1.66.1";
    packageJson.scripts["test:e2e"] = "playwright test";
    filesystem.files.set(packagePath, JSON.stringify(packageJson));

    expect(await inspectGovernance(root)).toEqual(
      expect.arrayContaining([
        expect.stringContaining("Unit-only policy forbids testing dependency"),
        expect.stringContaining("Unit-only policy forbids testing script"),
      ]),
    );
  });

  it("finds prohibited test paths while allowing unrelated names", async () => {
    directory("tests/e2e");
    directory("e2e");
    directory("src/__integration__");
    directory("test-results");
    write("src/widget.integration.test.ts", "export {};\n");
    write("cypress.config.ts", "export {};\n");
    write("docs/integration-guide.md", "Integration guidance.\n");
    write("dist/generated.integration.test.ts", "export {};\n");

    const findings = await inspectGovernance(root);
    for (const path of [
      "tests/e2e",
      "e2e",
      "src/__integration__",
      "test-results",
      "src/widget.integration.test.ts",
      "cypress.config.ts",
    ]) {
      expect(findings).toContain(
        `Unit-only policy forbids testing-exclusive infrastructure: ${path}.`,
      );
    }
    expect(findings.join("\n")).not.toContain("integration-guide.md");
    expect(findings.join("\n")).not.toContain("generated.integration.test.ts");
  });

  it("requires exact lint and coverage commands in the quality pipeline", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.scripts.quality = packageJson.scripts.quality
      .replace("pnpm lint && ", "")
      .replace("pnpm test:coverage", "pnpm test:watch");
    write("package.json", JSON.stringify(packageJson));

    const findings = await inspectGovernance(root);
    expect(findings).toContain("Canonical quality command omits lint.");
    expect(findings).toContain(
      "Canonical quality command omits test:coverage.",
    );
  });

  it("validates OpenCode discovery configuration and rejects conflicting local sources", () => {
    expect(
      validateDiscoveryConfiguration('{"skills":["./.agents/skills"]}'),
    ).toEqual([]);
    expect(
      validateDiscoveryConfiguration(
        '{"skills":["./.agents/skills","./.agents/skills","./skills"]}',
      ),
    ).toEqual(
      expect.arrayContaining([
        "Root opencode.jsonc has duplicate skill source: ./.agents/skills",
        "Root opencode.jsonc has conflicting local skill source: ./skills",
      ]),
    );
    expect(validateDiscoveryConfiguration("{bad")).toEqual([
      expect.stringContaining("Root opencode.jsonc has invalid JSON"),
    ]);
    expect(
      validateDiscoveryConfiguration(
        '{"skills":["./.agents/skills"],"plugins":["example-opencode-plugin"]}',
      ),
    ).toContain(
      "Root opencode.jsonc may only contain repository-specific settings; shared orchestration key belongs at global or workspace level: plugins.",
    );
    expect(
      validateDiscoveryConfiguration(
        '{"skills":["./.agents/skills"],"mcp":{"servers":{"playwright":{}}}}',
      ),
    ).toContain(
      "Root opencode.jsonc must not duplicate shared global MCP server: playwright.",
    );
    expect(
      validateDiscoveryConfiguration(
        '{"$schema":"https://opencode.ai/config.json","skills":["./.agents/skills"],"mcp":{"servers":{"project-graphify":{}}}}',
      ),
    ).toEqual([]);
  });

  it("rejects unauthorized nested .github directories while allowing the root boundary", async () => {
    write("packages/example/.github/AGENTS.md", "Nested boundary.\n");
    write("tests/fixtures/.github/config.yml", "fixture: true\n");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Nested .github directory packages/example/.github is not allowed; GitHub configuration belongs only at the repository-root .github/.",
    );
    expect(findings).not.toContain("tests/fixtures/.github");
  });

  it("accepts the delivery standard templates and rejects missing review or manual-merge markers", async () => {
    expect((await inspectGovernance(root)).join("\n")).not.toContain(
      "missing required delivery marker",
    );
    write(
      "docs/implementation-plan/TEMPLATE.md",
      "## 39. Validation Plan\n## 40. Mandatory Implementation Workflow\n",
    );
    write(
      ".github/PULL_REQUEST_TEMPLATE.md",
      "## Change\nImplementation: IMP-###\n",
    );
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "docs/implementation-plan/TEMPLATE.md is missing required workflow marker: 17. Leave the pull request open for manual owner merge; never automatically merge.",
    );
    expect(findings).toContain(
      ".github/PULL_REQUEST_TEMPLATE.md is missing required delivery marker: Never automatically merge",
    );
    filesystem.files.delete(join(root, ".github/PULL_REQUEST_TEMPLATE.md"));
    expect((await inspectGovernance(root)).join("\n")).toContain(
      "Missing required pull request template: .github/PULL_REQUEST_TEMPLATE.md.",
    );
  });

  it("rejects obsolete standalone root paths", async () => {
    directory("skills");
    directory("frontend/src");
    directory(".opencode/skills");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain("Obsolete repository structure path skills/");
    expect(findings).toContain("Obsolete repository structure path frontend/");
    expect(findings).toContain(
      "Obsolete repository structure path .opencode/skills/",
    );
  });

  it("rejects duplicate skill identifiers and conflicting canonical skill roots", async () => {
    write(".opencode/skills/sample/SKILL.md", "duplicate");
    write(".agents/skills/other/SKILL.md", validSkillFixture);
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      ".opencode/skills/sample/SKILL.md: skills must be under .agents/skills.",
    );
    expect(findings).toContain("duplicate skill identifier sample");
  });

  it("rejects skill files outside the native skill directory", async () => {
    write(
      "other/sample/SKILL.md",
      filesystem.files.get(join(root, ".agents/skills/sample/SKILL.md")),
    );

    await expectFinding(
      "other/sample/SKILL.md: skills must be under .agents/skills.",
    );
  });

  it("rejects skills with missing required sections, obsolete guidance, or invalid commands", async () => {
    write(
      ".agents/skills/sample/SKILL.md",
      validSkillFixture
        .replace("## Evidence", "## Other")
        .replace(
          "Run `pnpm quality`.",
          "Run `pnpm missing-gate`. See .github/skills and FlowGraph.",
        ),
    );
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain("is missing ## Evidence.");
    expect(findings).toContain(
      'references unknown validation command "pnpm missing-gate".',
    );
    expect(findings).toContain("references an obsolete skill path");
    expect(findings).toContain(
      "must not reference obsolete FlowGraph guidance.",
    );
  });

  it("rejects missing or invalid skill reference declarations", async () => {
    write(
      ".agents/skills/sample/SKILL.md",
      validSkillFixture
        .replace(
          "Validation scripts: `scripts/sample.mjs`.",
          "Validation scripts: `scripts/missing.mjs`.",
        )
        .replace("Configuration files: `package.json`.", ""),
    );
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      ".agents/skills/sample/SKILL.md references missing validation scripts path scripts/missing.mjs.",
    );
    expect(findings).toContain(
      ".agents/skills/sample/SKILL.md is missing Configuration files declarations.",
    );
  });

  it("rejects missing lifecycle activation phases and traceability markers", async () => {
    write(
      ".agents/skills/SKILL_ACTIVATION.md",
      lifecycleActivationFixture.replace("Post-merge verification", "Done"),
    );
    write(
      "docs/engineering/skill-validation-traceability.md",
      "Documentation only.\n",
    );
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      'missing lifecycle phase "Post-merge verification"',
    );
    expect(findings).toContain(
      'docs/engineering/skill-validation-traceability.md is missing "Owning skill"',
    );
    expect(findings).toContain(
      'docs/engineering/skill-validation-traceability.md is missing "Automated vs semantic validation"',
    );
  });

  it("rejects missing traceability documentation", async () => {
    filesystem.files.delete(
      join(root, "docs/engineering/skill-validation-traceability.md"),
    );
    expect(await inspectGovernance(root)).toContain(
      "Missing required documentation: docs/engineering/skill-validation-traceability.md.",
    );
  });

  it("accepts inherited instructions and a justified boundary", async () => {
    expect(await inspectGovernance(root)).toEqual([]);
  });

  it("requires the verified package identity and registry", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.name = "@unverified/nex-ui";
    packageJson.private = true;
    packageJson.repository.url = "https://github.com/unverified/nex-ui.git";
    packageJson.publishConfig.registry = "https://registry.npmjs.org";
    write("package.json", JSON.stringify(packageJson));
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Package name must use the verified GitHub owner scope.",
    );
    expect(findings).toContain(
      "The package must be publishable from the verified GitHub repository.",
    );
    expect(findings).toContain(
      "Package repository must link to the verified Nex UI repository.",
    );
    expect(findings).toContain("Package registry must be GitHub Packages.");
  });

  it("requires complete GitHub Packages metadata and public access", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.description = " ";
    packageJson.keywords = [];
    packageJson.homepage = "https://github.com/unverified/nex-ui#readme";
    packageJson.repository.type = "svn";
    packageJson.bugs.url = "https://github.com/unverified/nex-ui/issues";
    packageJson.author = { name: "Unknown", url: "https://example.test" };
    packageJson.license = "MIT";
    packageJson.publishConfig.access = "restricted";
    packageJson.publishConfig["//registry.npmjs.org/:_authToken"] = "conflict";
    write("package.json", JSON.stringify(packageJson));
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Package description must be a non-empty string.",
    );
    expect(findings).toContain(
      "Package keywords must be a non-empty list of strings.",
    );
    expect(findings).toContain(
      "Package homepage must link to the verified Nex UI documentation site.",
    );
    expect(findings).toContain(
      "Package bugs URL must link to the verified Nex UI issues.",
    );
    expect(findings).toContain(
      "Package author must identify the verified Nex UI owner.",
    );
    expect(findings).toContain(
      "Package license must remain UNLICENSED until the owner chooses one.",
    );
    expect(findings).toContain(
      "Package publishConfig must declare public access.",
    );
    expect(findings).toContain(
      "Conflicting npmjs.com publishing configuration is not allowed.",
    );
  });

  it("matches npm registry configuration by host instead of URL substrings", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.publishConfig["//registry.npmjs.org/:_authToken"] = "conflict";
    filesystem.files.set(packagePath, JSON.stringify(packageJson));
    expect((await inspectGovernance(root)).join("\n")).toContain(
      "Conflicting npmjs.com publishing configuration is not allowed.",
    );

    delete packageJson.publishConfig["//registry.npmjs.org/:_authToken"];
    packageJson.publishConfig.registry = "https://npm.pkg.github.com/npmjs.org";
    filesystem.files.set(packagePath, JSON.stringify(packageJson));
    expect((await inspectGovernance(root)).join("\n")).not.toContain(
      "Conflicting npmjs.com publishing configuration is not allowed.",
    );
  });

  it("requires the root and newly discovered package or application boundaries", async () => {
    filesystem.files.delete(join(root, "AGENTS.md"));
    write("packages/new/package.json", "{}");
    write("apps/demo/package.json", "{}");
    await expectFinding("Missing required instruction boundary AGENTS.md");
    await expectFinding("packages/new/AGENTS.md");
    await expectFinding("apps/demo/AGENTS.md");
    write("packages/new/AGENTS.md", "Package contract.\n");
    write("apps/demo/AGENTS.md", "Application contract.\n");
    expect((await inspectGovernance(root)).join("\n")).not.toContain(
      "packages/new/AGENTS.md",
    );
  });

  it("discovers new registered modules and detects removed or renamed roots", async () => {
    directory("src/modules/envelopes");
    await expectFinding("src/modules/envelopes/AGENTS.md");
    write("src/modules/envelopes/AGENTS.md", "Module contract.\n");
    expect(await inspectGovernance(root)).toEqual([]);
    filesystem.files.delete(join(root, "src/modules/envelopes/AGENTS.md"));
    filesystem.directories.delete(join(root, "src/modules/envelopes"));
    filesystem.directories.delete(join(root, "src/modules"));
    configure({ ...config(), moduleRoots: ["src/renamed"] });
    await expectFinding("Stale or invalid module root src/renamed");
  });

  it("rejects redundant instructions and stale or unjustified registry entries", async () => {
    write("src/components/AGENTS.md", "Redundant.\n");
    await expectFinding("src/components/AGENTS.md: not a registered");
    configure({
      ...config(),
      specialized: {
        src: "",
        missing: "This boundary no longer exists in the project.",
      },
    });
    await expectFinding("Invalid specialized boundary src");
    await expectFinding("Stale specialized boundary missing");
  });

  it("checks capitalization, empty files and physical line limits", async () => {
    write("src/AGENTS.md", " \n");
    write("src/components/agents.md", "Misnamed.\n");
    await expectFinding("src/AGENTS.md is empty");
    await expectFinding("use the exact capitalization AGENTS.md");
    write("src/AGENTS.md", "line\n".repeat(200));
    expect((await inspectGovernance(root)).join("\n")).not.toContain(
      "physical lines",
    );
    write("src/AGENTS.md", "line\n".repeat(201));
    await expectFinding("201 physical lines");
    write(".agents/skills/sample/SKILL.md", "line\n".repeat(201));
    await expectFinding(
      ".agents/skills/sample/SKILL.md has 201 physical lines",
    );
  });

  it("checks documentation and skill references", async () => {
    write(
      "src/AGENTS.md",
      "[Missing](../docs/missing.md) and `.agents/skills/missing/SKILL.md`.\n",
    );
    await expectFinding(
      "broken documentation or skill reference ../docs/missing.md",
    );
    await expectFinding(
      "broken documentation or skill reference .agents/skills/missing/SKILL.md",
    );
    write(
      "src/AGENTS.md",
      "[Valid](../README.md) and `.agents/skills/sample/SKILL.md`.\n",
    );
    expect(await inspectGovernance(root)).toEqual([]);
  });

  it("rejects orphaned agent profiles and capabilities without registered owners", async () => {
    write(
      ".agents/agents/orphan.agent.md",
      "A profile absent from the capability registry.\n",
    );
    configure({
      ...config(),
      agentSystem: {
        ...config().agentSystem,
        capabilities: [
          {
            id: "governance-validation",
            owner: "missing-agent",
            status: "implemented",
          },
        ],
      },
    });

    await expectFinding(
      ".agents/agents/orphan.agent.md is not registered in agentSystem.agents.",
    );
    await expectFinding(
      "Capability governance-validation has no registered agent owner.",
    );
    await expectFinding("Agent governance-agent has no owned capability.");
  });

  it("validates agent tools, skill references, and mandatory sections", async () => {
    write(
      ".agents/agents/governance-agent.agent.md",
      [
        "---",
        "name: Governance agent",
        "description: Reviews governance requirements.",
        "target: github-copilot",
        "tools: ['read', 'unknown-tool']",
        "skills: ['missing-skill']",
        "---",
        "## Purpose and scope",
      ].join("\n"),
    );

    await expectFinding(
      ".agents/agents/governance-agent.agent.md must use tools from agentSystem.allowedTools.",
    );
    await expectFinding(
      ".agents/agents/governance-agent.agent.md must reference existing skills.",
    );
    await expectFinding(
      ".agents/agents/governance-agent.agent.md is missing ## Procedure and validation.",
    );
  });

  it("rejects malformed agent frontmatter", async () => {
    write(
      ".agents/agents/governance-agent.agent.md",
      "---\nname: [not valid\n---\n",
    );

    await expectFinding(
      ".agents/agents/governance-agent.agent.md has invalid YAML frontmatter:",
    );
  });

  it("allows documented credential placeholders but rejects literal credentials and secret files", async () => {
    const literalToken = ["literal-token-value-", "123456"].join("");
    const githubToken = ["ghp_", "abcdefghijklmnopqrstuvwxyz123456"].join("");
    const privateKey = ["-----BEGIN ", "RSA PRIVATE KEY-----"].join("");
    write(
      ".npmrc",
      [
        "@nexglobalorg:registry=https://npm.pkg.github.com",
        "//npm.pkg.github.com/:_authToken=${GH_PACKAGES_READ_TOKEN}",
      ].join("\n"),
    );
    expect(await inspectGovernance(root)).toEqual([]);

    write(
      ".npmrc",
      ["//npm.pkg.github.com/:_authToken=", literalToken].join(""),
    );
    let findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      ".npmrc:1: possible committed literal npm auth token",
    );
    expect(findings).not.toContain(literalToken);

    write(".npmrc", "@nexglobalorg:registry=https://npm.pkg.github.com");
    write("docs/github-token.md", ["token: ", githubToken].join(""));
    write("docs/private.md", privateKey);
    write("secrets/private.pem", "placeholder");
    write(".env", "TOKEN=value");
    findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "docs/github-token.md:1: possible committed GitHub token",
    );
    expect(findings).not.toContain(githubToken);
    expect(findings).toContain(
      "docs/private.md:1: possible committed private key",
    );
    expect(findings).toContain("secrets/private.pem: credential-bearing file");
    expect(findings).toContain(".env: credential-bearing file");
  });

  it("reports generated instructions but leaves external dependencies alone", async () => {
    write("dist/generated/AGENTS.md", "Generated.\n");
    write("graphify-out/cache/agents.md", "Generated.\n");
    write("node_modules/example/AGENTS.md", "Third party.\n");
    write("vendor/example/AGENTS.md", "Third party.\n");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "dist/generated/AGENTS.md: project instructions are prohibited",
    );
    expect(findings).toContain("graphify-out/cache/agents.md");
    expect(findings).not.toContain("node_modules");
    expect(findings).not.toContain("vendor");
  });
  it("requires dependency registry rows to match direct package dependencies", async () => {
    const packagePath = join(root, "package.json");
    const packageJson = JSON.parse(filesystem.files.get(packagePath));
    packageJson.dependencies = { "@floating-ui/react": "0.27.20" };
    write("package.json", JSON.stringify(packageJson));
    write("docs/engineering/dependency-registry.md", "Documentation.\n");

    let findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Dependency @floating-ui/react must be documented in docs/engineering/dependency-registry.md.",
    );

    const validRow =
      "| `@floating-ui/react` | `0.27.20` | Anchored overlay positioning | MIT; only `src/adapters/floating-ui-adapter.tsx` |";
    write(
      "docs/engineering/dependency-registry.md",
      `| Package | Version | Responsibility | License / import boundary |\n| --- | --- | --- | --- |\n${validRow}\n`,
    );
    expect(await inspectGovernance(root)).toEqual([]);

    write(
      "docs/engineering/dependency-registry.md",
      `| Package | Version | Responsibility | License / import boundary |\n| --- | --- | --- | --- |\n${validRow.replace("0.27.20", "0.27.19")}\n`,
    );
    findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Dependency registry version for @floating-ui/react must match package.json (0.27.20).",
    );

    write(
      "docs/engineering/dependency-registry.md",
      [
        "| Package | Version | Responsibility | License / import boundary |",
        "| --- | --- | --- | --- |",
        validRow,
        "| `stale-package` | `1.0.0` | Stale dependency | MIT; none |",
        "",
      ].join("\n"),
    );
    findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "Dependency registry lists stale-package, which is not a direct package.json dependency.",
    );
  });
});

describe("documentation structure policy", () => {
  it("rejects dated audit snapshot paths and uppercase documentation filenames", async () => {
    write(
      "docs/audits/2026-12-23-consolidation-readiness/report.md",
      "Snapshot.\n",
    );
    write("docs/engineering/UPPER_NAME.md", "Legacy.\n");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain(
      "documentation must use an enduring responsibility category",
    );
    expect(findings).toContain(
      "dated, temporary, audit-snapshot, or milestone documentation paths are prohibited",
    );
    expect(findings).toContain(
      "documentation filenames must use lowercase kebab-case",
    );
  });

  it("rejects prohibited documentation categories, empty directories, and broken internal references", async () => {
    write(
      "docs/engineering/guide.md",
      "See [missing](./missing-guide.md) and ![asset](../screenshots/readme/missing.webp).\n",
    );
    directory("docs/engineering/empty-folder");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).toContain("empty documentation directory is prohibited");
    expect(findings).toContain(
      "broken documentation or asset reference ./missing-guide.md",
    );
    expect(findings).toContain(
      "broken documentation or asset reference ../screenshots/readme/missing.webp",
    );
    write("docs/engineering/guide.md", "Documentation.\n");
  });

  it("allows conventional names, numbered plans, lowercase kebab-case docs and preserved assets", async () => {
    write("docs/engineering/kebab-case-guide.md", "Documentation.\n");
    write("docs/implementation-plan/003-valid-plan.md", "Plan.\n");
    write("docs/screenshots/readme/overview-light-desktop.webp", "asset");
    const findings = (await inspectGovernance(root)).join("\n");
    expect(findings).not.toContain(
      "documentation filenames must use lowercase kebab-case",
    );
    expect(findings).not.toContain(
      "dated, temporary, audit-snapshot, or milestone documentation paths are prohibited",
    );
  });
});
