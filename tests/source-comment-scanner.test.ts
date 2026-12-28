import { basename, join } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

const filesystem = vi.hoisted(() => new Map<string, string>());

vi.mock("node:fs/promises", () => ({
  readdir: async () =>
    [...filesystem.keys()].map((path) => ({
      name: basename(path),
      isDirectory: () => false,
      isFile: () => true,
    })),
  readFile: async (path: string) => filesystem.get(path),
}));

import { inspectSourceComments } from "@scripts/documentation/validate-source-comments.mjs";

const root = "/source-comments";

beforeEach(() => filesystem.clear());

describe("non-ESLint source comment scanner", () => {
  it("distinguishes CSS strings from actual comments", async () => {
    filesystem.set(
      join(root, "style.css"),
      '.example::before { content: "/* literal text */"; }',
    );
    await expect(inspectSourceComments(root)).resolves.toEqual([]);
  });

  it("detects CSS and HTML comments while leaving JavaScript to ESLint", async () => {
    filesystem.set(join(root, "source.ts"), "// checked by ESLint\n");
    filesystem.set(join(root, "style.css"), "/* style note */");
    filesystem.set(join(root, "page.html"), "<!-- note -->");
    const findings = await inspectSourceComments(root);
    expect(findings).toHaveLength(2);
    expect(findings.some((finding) => finding.includes("page.html:1"))).toBe(
      true,
    );
    expect(findings.some((finding) => finding.includes("style.css:1"))).toBe(
      true,
    );
  });

  it("distinguishes shell comments from multiline quoted text", async () => {
    filesystem.set(
      join(root, "script.sh"),
      '#!/usr/bin/env sh\necho "quoted text\n# this is string content\n"\n# actual source comment\n',
    );
    await expect(inspectSourceComments(root)).resolves.toEqual([
      "script.sh:5 contains a prohibited source comment or suppression directive.",
    ]);
  });
});
