import { readFile } from "node:fs/promises";

import { Errors } from "release-please";
import semver from "semver";
import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";

import { getAutomatedReleaseVersion } from "../governance/validate-implementation-records.mjs";
import {
  assertReleaseAdvancesBaseline,
  finalizeRelease,
  isVersionPublished,
  planRelease,
  publishRelease,
  resolvePlanBaseline,
  resolveReleaseBaseline,
  verifyReleaseVersion,
} from "./orchestrate-release.mjs";
import {
  acceptedReleaseBaseline,
  validateReleaseMetadata,
} from "./validate-release-metadata.mjs";

/**
 * Reads and parses a repository JSON file.
 *
 * @param filePath - Repository-relative JSON path.
 * @returns Parsed JSON value.
 */
async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, "utf8"));
}

/**
 * Reads and parses the release workflow YAML.
 *
 * @returns Parsed workflow configuration.
 */
async function readReleaseWorkflow() {
  return parse(await readFile(".github/workflows/release.yml", "utf8"));
}

/**
 * Extracts command strings from one workflow job.
 *
 * @param job - Parsed workflow job.
 * @returns Executed shell commands in step order.
 */
function getJobCommands(job) {
  return job.steps.map((step) => step.run).filter(Boolean);
}

describe("release workflow pipeline", () => {
  it("triggers only from main pushes and explicit workflow dispatch", async () => {
    const workflow = await readReleaseWorkflow();

    expect(workflow.on.push.branches).toEqual(["main"]);
    expect(workflow.on.workflow_dispatch.inputs.dry_run).toMatchObject({
      default: true,
      type: "boolean",
    });
    expect(workflow.on.pull_request).toBeUndefined();
    expect(workflow.on.release).toBeUndefined();
    expect(workflow.permissions).toEqual({});
    expect(workflow.concurrency).toMatchObject({
      "cancel-in-progress": false,
    });
  });

  it("runs pinned setup, frozen install, and complete quality once before release planning", async () => {
    const workflow = await readReleaseWorkflow();
    const quality = workflow.jobs.quality;
    const commands = getJobCommands(quality);
    const setupActions = quality.steps
      .filter((step) => step.uses)
      .map((step) => step.uses);

    expect(setupActions).toEqual([
      expect.stringMatching(/^actions\/checkout@[0-9a-f]{40}$/u),
      expect.stringMatching(/^pnpm\/action-setup@[0-9a-f]{40}$/u),
      expect.stringMatching(/^actions\/setup-node@[0-9a-f]{40}$/u),
    ]);
    expect(quality.steps[2].with["node-version"]).toBe("24.18.0");
    expect(quality.steps[1].with.version).toBe("12.18.0");
    expect(
      commands.indexOf("pnpm install --frozen-lockfile"),
    ).toBeGreaterThanOrEqual(0);
    const commitLint = 'pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"';
    expect(commands).toContain(commitLint);
    expect(commands.indexOf(commitLint)).toBeGreaterThan(
      commands.indexOf("pnpm install --frozen-lockfile"),
    );
    expect(commands.indexOf("pnpm quality")).toBeGreaterThan(
      commands.indexOf(commitLint),
    );
    const commitStep = quality.steps.find((step) => step.run === commitLint);
    expect(commitStep.env.BASE_SHA).toContain("github.event.before");
    expect(commitStep.env.HEAD_SHA).toBe("${{ github.sha }}");
    expect(commitStep.env.DEFAULT_BRANCH).toBe(
      "${{ github.event.repository.default_branch }}",
    );
    expect(JSON.stringify(commitStep)).not.toMatch(/merge-base|cat-file -e/u);
    expect(quality.permissions).toEqual({ contents: "read" });
  });

  it("passes raw event values and the default branch to the validator", async () => {
    const commitLint = 'pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"';
    const defaultBranch = "${{ github.event.repository.default_branch }}";
    const workflows = [
      {
        file: ".github/workflows/quality.yml",
        base: "${{ github.event.pull_request.base.sha || github.event.before || '0000000000000000000000000000000000000000' }}",
        head: "${{ github.event.pull_request.head.sha || github.sha }}",
      },
      {
        file: ".github/workflows/pages.yml",
        base: "${{ github.event.before || github.sha }}",
        head: "${{ github.sha }}",
      },
    ];
    for (const workflowConfig of workflows) {
      const workflow = parse(await readFile(workflowConfig.file, "utf8"));
      const steps = Object.values(workflow.jobs).flatMap(
        (job) => job.steps ?? [],
      );
      const step = steps.find((candidate) => candidate.run === commitLint);
      expect(step, workflowConfig.file).toBeDefined();
      expect(step.env.BASE_SHA).toBe(workflowConfig.base);
      expect(step.env.HEAD_SHA).toBe(workflowConfig.head);
      expect(step.env.DEFAULT_BRANCH).toBe(defaultBranch);
      expect(JSON.stringify(step)).not.toMatch(/merge-base|cat-file -e/u);
    }
  });

  it("orders plan, build, verification, publish, then tag and release", async () => {
    const workflow = await readReleaseWorkflow();
    const { plan, publish, finalize } = workflow.jobs;
    const planCommands = getJobCommands(plan);
    const publishCommands = getJobCommands(publish);
    const finalizeCommands = getJobCommands(finalize);

    expect(plan.needs).toBe("quality");
    expect(publish.needs).toEqual(["quality", "plan"]);
    expect(finalize.needs).toEqual(["plan", "publish"]);
    expect(planCommands).toContain("pnpm install --frozen-lockfile");
    expect(planCommands).toContain("pnpm release:plan");
    expect(plan.outputs).toMatchObject({
      has_release: "${{ steps.plan.outputs.has_release }}",
      tag_name: "${{ steps.plan.outputs.tag_name }}",
      version: "${{ steps.plan.outputs.version }}",
    });
    expect(plan.permissions).toEqual({
      actions: "write",
      contents: "write",
      issues: "write",
      "pull-requests": "write",
    });

    const buildIndex = publishCommands.indexOf("pnpm build");
    const packageIndex = publishCommands.indexOf("pnpm package:verify");
    const consumerIndex = publishCommands.indexOf("pnpm verify:consumer");
    const publishIndex = publishCommands.indexOf("pnpm release:publish");
    expect(publishCommands).toContain("pnpm release:verify-version");
    expect(buildIndex).toBeGreaterThan(0);
    expect(packageIndex).toBeGreaterThan(buildIndex);
    expect(consumerIndex).toBeGreaterThan(packageIndex);
    expect(publishIndex).toBeGreaterThan(consumerIndex);
    expect(publish.permissions).toEqual({
      contents: "read",
      packages: "write",
    });
    expect(publish.env.NODE_AUTH_TOKEN).toBe("${{ secrets.GITHUB_TOKEN }}");

    expect(finalizeCommands).toContain("pnpm release:finalize");
    expect(finalize.permissions).toEqual({
      contents: "write",
      issues: "write",
      "pull-requests": "write",
    });
    expect(String(publish.if)).toContain("github.ref == 'refs/heads/main'");
    expect(String(finalize.if)).toContain(
      "needs.plan.outputs.has_release == 'true'",
    );
  });

  it("dispatches required checks for the release pull request branch", async () => {
    const workflow = await readReleaseWorkflow();
    const qualityWorkflow = parse(
      await readFile(".github/workflows/quality.yml", "utf8"),
    );
    const codeqlWorkflow = parse(
      await readFile(".github/workflows/codeql.yml", "utf8"),
    );
    const dispatchStep = workflow.jobs.plan.steps.find(
      (step) =>
        typeof step.run === "string" && step.run.includes("gh workflow run"),
    );

    expect(dispatchStep).toBeDefined();
    expect(dispatchStep.if).toContain("steps.plan.outputs.release_pr_branch");
    expect(dispatchStep.env.GH_TOKEN).toBe("${{ github.token }}");
    expect(dispatchStep.env.RELEASE_PR_BRANCH).toBe(
      "${{ steps.plan.outputs.release_pr_branch }}",
    );
    expect(dispatchStep.run).toContain(
      'gh workflow run quality.yml --repo "$GITHUB_REPOSITORY" --ref "$RELEASE_PR_BRANCH"',
    );
    expect(dispatchStep.run).toContain(
      'gh workflow run codeql.yml --repo "$GITHUB_REPOSITORY" --ref "$RELEASE_PR_BRANCH"',
    );
    expect(qualityWorkflow.on.workflow_dispatch).toBeDefined();
    expect(codeqlWorkflow.on.workflow_dispatch).toBeDefined();
  });

  it("pins every external action and avoids force-push or npmjs publishing", async () => {
    const workflowSource = await readFile(
      ".github/workflows/release.yml",
      "utf8",
    );
    const workflow = parse(workflowSource);
    const uses = Object.values(workflow.jobs)
      .flatMap((job) => job.steps)
      .map((step) => step.uses)
      .filter(Boolean);

    for (const action of uses) {
      expect(action).toMatch(
        /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+@[0-9a-f]{40}$/u,
      );
    }
    expect(workflowSource).not.toMatch(/force-push|publish.*npmjs/iu);
  });

  it("authorizes release pull requests through the short-lived repository token only", async () => {
    const workflow = await readReleaseWorkflow();
    const workflowSource = await readFile(
      ".github/workflows/release.yml",
      "utf8",
    );
    const tokenExpression =
      "${{ secrets.RELEASE_PLEASE_TOKEN || github.token }}";
    const planStep = workflow.jobs.plan.steps.find(
      (step) => step.id === "plan",
    );
    const finalizeStep = workflow.jobs.finalize.steps.find(
      (step) => step.run === "pnpm release:finalize",
    );

    expect(planStep.env.GITHUB_TOKEN).toBe(tokenExpression);
    expect(finalizeStep.env.GITHUB_TOKEN).toBe(tokenExpression);
    expect(workflow.permissions).toEqual({});
    expect(workflow.jobs.quality.permissions).toEqual({ contents: "read" });
    expect(workflow.jobs.publish.permissions).toEqual({
      contents: "read",
      packages: "write",
    });
    expect(workflowSource).not.toMatch(
      /gh pr review|--approve|ghp_|github_pat_/iu,
    );
  });
});

describe("release configuration and policy", () => {
  it("keeps canonical package and manifest versions aligned with release policy", async () => {
    const manifest = await readJson(".release-please-manifest.json");
    const config = await readJson("release-please-config.json");
    const packageJson = await readJson("package.json");
    const changelog = await readFile("CHANGELOG.md", "utf8");
    const root = config.packages["."];

    expect(semver.valid(packageJson.version)).toBe(packageJson.version);
    expect(manifest).toEqual({ ".": packageJson.version });
    expect(semver.gte(packageJson.version, acceptedReleaseBaseline)).toBe(true);
    expect(
      validateReleaseMetadata({ packageJson, manifest, config, changelog }),
    ).toEqual([]);
    expect(config["bootstrap-sha"]).toBeUndefined();
    expect(config["always-update"]).toBe(true);
    expect(root).toMatchObject({
      "include-component-in-tag": false,
      "include-v-in-tag": true,
      "release-type": "node",
      "skip-changelog": true,
    });
    expect(root["package-name"]).toBe("@nexglobalorg/nex-ui");
    expect(root["changelog-sections"]).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ type: "feat" }),
        expect.objectContaining({ type: "fix" }),
        expect.objectContaining({ type: "perf" }),
        expect.objectContaining({ type: "revert" }),
        expect.objectContaining({ hidden: true, type: "docs" }),
        expect.objectContaining({ hidden: true, type: "refactor" }),
      ]),
    );
    expect(packageJson.devDependencies["release-please"]).toBe("17.13.1");
    expect(packageJson.scripts["release:dry-run"]).toBe(
      "node scripts/release/orchestrate-release.mjs plan --dry-run",
    );
  });

  it("gates publish on main-only release candidates and rejects dry-run mutations", async () => {
    const workflow = await readReleaseWorkflow();
    const plan = workflow.jobs.plan;
    const planStep = plan.steps.find(
      (step) => step.run === "pnpm release:plan",
    );
    const publish = workflow.jobs.publish;
    const finalize = workflow.jobs.finalize;

    expect(plan.if).toContain("github.ref == 'refs/heads/main'");
    expect(planStep.env.RELEASE_DRY_RUN).toContain("inputs.dry_run");
    expect(String(publish.if)).toContain("inputs.dry_run == true");
    expect(String(finalize.if)).toContain("inputs.dry_run == true");
  });
});

describe("release orchestrator behavior", () => {
  it("returns a release candidate without creating tags in plan mode", async () => {
    const output = vi.fn();
    const manifest = {
      buildReleases: vi.fn().mockResolvedValue([
        {
          notes: "## Features\n- Add a component",
          tag: {
            toString: () => "v0.2.0",
            version: { toString: () => "0.2.0" },
          },
        },
      ]),
      buildPullRequests: vi.fn(),
      createPullRequests: vi.fn(),
    };

    await expect(planRelease(manifest, { output })).resolves.toMatchObject({
      hasRelease: true,
      tagName: "v0.2.0",
      version: "0.2.0",
    });
    expect(output).toHaveBeenCalledWith("has_release", "true");
    expect(output).toHaveBeenCalledWith("version", "0.2.0");
    expect(manifest.buildPullRequests).not.toHaveBeenCalled();
    expect(manifest.createPullRequests).not.toHaveBeenCalled();
  });

  it("opens or updates release PRs on non-release changes but not during dry-run", async () => {
    const manifest = {
      buildReleases: vi.fn().mockResolvedValue([]),
      buildPullRequests: vi.fn().mockResolvedValue([
        {
          title: { toString: () => "chore(release): release 0.2.0" },
          version: { toString: () => "0.2.0" },
        },
      ]),
      createPullRequests: vi.fn().mockResolvedValue([1]),
    };
    const output = vi.fn();

    await planRelease(manifest, { dryRun: true, output });
    expect(manifest.createPullRequests).not.toHaveBeenCalled();

    await planRelease(manifest, { output });
    expect(manifest.createPullRequests).toHaveBeenCalledOnce();
    expect(output).toHaveBeenLastCalledWith("has_release", "false");
  });

  it("verifies package version, tag synchronization, and idempotent publication", async () => {
    expect(() =>
      verifyReleaseVersion(
        { name: "@nexglobalorg/nex-ui", version: "0.2.0" },
        { tagName: "v0.2.0", version: "0.2.0" },
      ),
    ).not.toThrow();
    expect(() =>
      verifyReleaseVersion(
        { name: "@nexglobalorg/nex-ui", version: "0.2.1" },
        { tagName: "v0.2.0", version: "0.2.0" },
      ),
    ).toThrow("does not match planned release");

    const notFound = { ok: false, status: 404 };
    const existing = {
      json: async () => ({ versions: { "0.2.0": {} } }),
      ok: true,
      status: 200,
    };
    await expect(
      isVersionPublished("0.2.0", {
        fetchImpl: vi.fn().mockResolvedValue(notFound),
        token: "token",
      }),
    ).resolves.toBe(false);
    await expect(
      isVersionPublished("0.2.0", {
        fetchImpl: vi.fn().mockResolvedValue(existing),
        token: "token",
      }),
    ).resolves.toBe(true);

    const publishCommand = vi.fn();
    await expect(
      publishRelease({
        fetchImpl: vi.fn().mockResolvedValue(notFound),
        runCommand: publishCommand,
        token: "token",
        version: "0.2.0",
      }),
    ).resolves.toEqual({ published: true, skipped: false });
    expect(publishCommand).toHaveBeenCalledWith("pnpm", [
      "publish",
      "--no-git-checks",
      "--access",
      "public",
    ]);

    const skippedCommand = vi.fn();
    await expect(
      publishRelease({
        fetchImpl: vi.fn().mockResolvedValue(existing),
        runCommand: skippedCommand,
        token: "token",
        version: "0.2.0",
      }),
    ).resolves.toEqual({ published: false, skipped: true });
    expect(skippedCommand).not.toHaveBeenCalled();
  });

  it("verifies the published package from the registry on deterministic runners", async () => {
    const workflow = await readReleaseWorkflow();
    const publishCommands = getJobCommands(workflow.jobs.publish);
    const publishIndex = publishCommands.indexOf("pnpm release:publish");
    const verifyIndex = publishCommands.indexOf(
      'pnpm verify:consumer -- --registry "$RELEASE_VERSION"',
    );

    expect(verifyIndex).toBeGreaterThan(publishIndex);
    for (const job of Object.values(workflow.jobs)) {
      expect(job["runs-on"]).toBe("ubuntu-latest");
    }
  });

  it("uses the accepted release floor for a post-merge release candidate", () => {
    expect(
      resolvePlanBaseline({
        manifestVersion: "0.14.0",
        packageVersion: "0.14.0",
      }),
    ).toBe(acceptedReleaseBaseline);
    expect(() =>
      resolvePlanBaseline({
        manifestVersion: "0.12.0",
        packageVersion: "0.12.0",
      }),
    ).toThrow("must not be below the accepted baseline");
    expect(() =>
      resolvePlanBaseline({
        manifestVersion: "0.13.0",
        packageVersion: "0.14.0",
      }),
    ).toThrow("must equal package.json version");
  });

  it("reports the release pull request branch and number for required checks", async () => {
    const manifest = {
      buildReleases: vi.fn().mockResolvedValue([]),
      buildPullRequests: vi.fn().mockResolvedValue([
        {
          headRefName: "release-please--branches--main--components--nex-ui",
          title: { toString: () => "chore(release): release 0.14.0" },
          version: { toString: () => "0.14.0" },
        },
      ]),
      createPullRequests: vi.fn().mockResolvedValue([18]),
    };
    const output = vi.fn();

    await planRelease(manifest, { output });

    expect(output).toHaveBeenCalledWith(
      "release_pr_branch",
      "release-please--branches--main--components--nex-ui",
    );
    expect(output).toHaveBeenCalledWith("release_pr_number", "18");
    expect(output).toHaveBeenLastCalledWith("has_release", "false");
  });

  it("rejects invalid versions and proposals below the accepted baseline", async () => {
    expect(
      resolveReleaseBaseline({
        manifestVersion: "0.13.0",
        packageVersion: "0.13.0",
      }),
    ).toBe("0.13.0");
    expect(() =>
      resolveReleaseBaseline({
        manifestVersion: "0.1.0",
        packageVersion: "0.13.0",
      }),
    ).toThrow("must equal package.json version");
    expect(() =>
      resolveReleaseBaseline({
        manifestVersion: "0.13",
        packageVersion: "0.13",
      }),
    ).toThrow("must be an exact SemVer string");

    expect(assertReleaseAdvancesBaseline("0.13.1", "0.13.0")).toBe("0.13.1");
    expect(assertReleaseAdvancesBaseline("0.14.0-rc.1", "0.13.0")).toBe(
      "0.14.0-rc.1",
    );
    expect(() => assertReleaseAdvancesBaseline("0.2.0", "0.13.0")).toThrow(
      "must be greater than the accepted baseline 0.13.0",
    );
    expect(() => assertReleaseAdvancesBaseline("0.13.0", "0.13.0")).toThrow(
      "must be greater than the accepted baseline",
    );
    expect(() => assertReleaseAdvancesBaseline("v0.13.1", "0.13.0")).toThrow(
      "must be an exact SemVer string",
    );

    const downgradeManifest = {
      buildReleases: vi.fn().mockResolvedValue([
        {
          notes: "Release notes",
          tag: {
            toString: () => "v0.2.0",
            version: { toString: () => "0.2.0" },
          },
        },
      ]),
      buildPullRequests: vi.fn(),
      createPullRequests: vi.fn(),
    };
    const output = vi.fn();
    await expect(
      planRelease(downgradeManifest, { baseline: "0.13.0", output }),
    ).rejects.toThrow("must be greater than the accepted baseline 0.13.0");
    expect(output).toHaveBeenCalledWith("baseline", "0.13.0");
    expect(output).not.toHaveBeenCalledWith("has_release", "true");

    const advanceManifest = {
      buildReleases: vi.fn().mockResolvedValue([
        {
          notes: "Release notes",
          tag: {
            toString: () => "v0.13.1",
            version: { toString: () => "0.13.1" },
          },
        },
      ]),
      buildPullRequests: vi.fn(),
      createPullRequests: vi.fn(),
    };
    await expect(
      planRelease(advanceManifest, { baseline: "0.13.0", output }),
    ).resolves.toMatchObject({ tagName: "v0.13.1", version: "0.13.1" });

    const releasePullRequestManifest = {
      buildReleases: vi.fn().mockResolvedValue([]),
      buildPullRequests: vi.fn().mockResolvedValue([
        {
          title: { toString: () => "chore(release): release 0.2.0" },
          version: { toString: () => "0.2.0" },
        },
      ]),
      createPullRequests: vi.fn(),
    };
    await expect(
      planRelease(releasePullRequestManifest, { baseline: "0.13.0", output }),
    ).rejects.toThrow("must be greater than the accepted baseline");

    expect(() =>
      verifyReleaseVersion(
        { name: "@nexglobalorg/nex-ui", version: "0.13.1" },
        { baseline: "0.13.0", tagName: "v0.13.1", version: "0.13.1" },
      ),
    ).not.toThrow();
    expect(() =>
      verifyReleaseVersion(
        { name: "@nexglobalorg/nex-ui", version: "0.2.0" },
        { baseline: "0.13.0", tagName: "v0.2.0", version: "0.2.0" },
      ),
    ).toThrow("must be greater than the accepted baseline");

    const publishCommand = vi.fn();
    await expect(
      publishRelease({
        baseline: "0.13.0",
        fetchImpl: vi.fn(),
        runCommand: publishCommand,
        token: "token",
        version: "0.2.0",
      }),
    ).rejects.toThrow("must be greater than the accepted baseline");
    expect(publishCommand).not.toHaveBeenCalled();
  });

  it("creates release notes/tag only after publish and handles duplicate finalization", async () => {
    const manifest = {
      buildReleases: vi.fn().mockResolvedValue([
        {
          notes: "Release notes",
          tag: {
            toString: () => "v0.2.0",
            version: { toString: () => "0.2.0" },
          },
        },
      ]),
      createReleases: vi.fn().mockResolvedValue([{ version: "0.2.0" }]),
    };
    await expect(
      finalizeRelease(manifest, {
        dryRun: true,
        tagName: "v0.2.0",
        version: "0.2.0",
      }),
    ).resolves.toMatchObject({ skipped: true });
    expect(manifest.createReleases).not.toHaveBeenCalled();

    await expect(
      finalizeRelease(manifest, { tagName: "v0.2.0", version: "0.2.0" }),
    ).resolves.toMatchObject({ created: [{ version: "0.2.0" }] });
    expect(manifest.createReleases).toHaveBeenCalledOnce();

    const duplicateManifest = {
      buildReleases: vi.fn().mockResolvedValue([
        {
          notes: "",
          tag: {
            toString: () => "v0.2.0",
            version: { toString: () => "0.2.0" },
          },
        },
      ]),
      createReleases: vi
        .fn()
        .mockRejectedValue(
          new Errors.DuplicateReleaseError(new Error("exists"), "tagName"),
        ),
    };
    await expect(
      finalizeRelease(duplicateManifest, {
        tagName: "v0.2.0",
        version: "0.2.0",
      }),
    ).resolves.toMatchObject({ duplicate: true, skipped: true });
    expect(getAutomatedReleaseVersion("chore(release): release 0.2.0")).toBe(
      "0.2.0",
    );
  });
});
