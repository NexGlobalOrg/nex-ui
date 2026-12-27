import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, describe, expect, it } from "vitest";

import { verifyShowcaseArtifact } from "./verify-showcase-artifact.mjs";

const directories = [];

/**
 * Creates a deployable showcase artifact fixture.
 *
 * @param options - Optional overrides for index and asset content.
 * @returns Artifact directory path.
 */
async function createArtifact(options = {}) {
  const directory = await mkdtemp(join(tmpdir(), "nex-ui-showcase-"));
  directories.push(directory);
  await mkdir(join(directory, "assets"));
  await mkdir(join(directory, "branding"));
  const index =
    options.index ??
    [
      "<html><head>",
      '<script type="module" src="/nex-ui/assets/index.js"></script>',
      '<link rel="stylesheet" href="/nex-ui/assets/index.css">',
      '<link rel="icon" href="/nex-ui/branding/nex-ui-icon-light.svg">',
      '</head><body><div id="root"></div></body></html>',
    ].join("\n");
  await writeFile(join(directory, "index.html"), index);
  await writeFile(join(directory, "404.html"), options.fallback ?? index);
  await writeFile(join(directory, ".nojekyll"), "");
  await writeFile(join(directory, "assets", "index.js"), "");
  await writeFile(join(directory, "assets", "index.css"), "");
  await writeFile(
    join(directory, "branding", "nex-ui-icon-light.svg"),
    "<svg></svg>",
  );
  return directory;
}

afterEach(async () => {
  for (const directory of directories.splice(0)) {
    await rm(directory, { force: true, recursive: true });
  }
});

describe("showcase artifact verification", () => {
  it("accepts a deployable artifact under the production base path", async () => {
    const directory = await createArtifact();
    await expect(verifyShowcaseArtifact(directory)).resolves.toEqual([]);
  });

  it("rejects missing files and a mismatched 404 fallback", async () => {
    const directory = await createArtifact({ fallback: "<html></html>" });
    await rm(join(directory, ".nojekyll"));
    const findings = (await verifyShowcaseArtifact(directory)).join("\n");

    expect(findings).toContain("is missing .nojekyll");
    expect(findings).toContain("404.html must be an exact copy of index.html");
  });

  it("rejects wrong base paths and missing referenced assets", async () => {
    const directory = await createArtifact({
      index: [
        '<html><body><div id="root"></div>',
        '<script src="/assets/index.js"></script>',
        '<link rel="stylesheet" href="/nex-ui/assets/missing.css">',
        "</body></html>",
      ].join("\n"),
    });
    const findings = (await verifyShowcaseArtifact(directory)).join("\n");

    expect(findings).toContain("must use the production base path /nex-ui/");
    expect(findings).toContain(
      "references a missing asset: /nex-ui/assets/missing.css",
    );
  });
});
