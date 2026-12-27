import { readdir, readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import process from "node:process";
import { pathToFileURL } from "node:url";

const showcaseDirectory = "showcase/dist";
const showcaseBase = "/nex-ui/";
const requiredRootFiles = ["index.html", "404.html", ".nojekyll"];

/**
 * Lists repository-relative asset paths referenced by the HTML document.
 *
 * @param html - Production index HTML source.
 * @returns Absolute-from-root asset URLs declared by the document.
 */
export function referencedAssetPaths(html) {
  return [...html.matchAll(/(?:src|href)="([^"]+)"/gu)]
    .map((match) => match[1])
    .filter((value) => value.startsWith("/"));
}

/**
 * Validates the production showcase artifact for GitHub Pages deployment.
 *
 * @param directory - Build output directory containing the artifact.
 * @param base - Production base path the site is published under.
 * @returns Actionable findings; an empty array means the artifact is deployable.
 */
export async function verifyShowcaseArtifact(
  directory = showcaseDirectory,
  base = showcaseBase,
) {
  const findings = [];
  const entries = new Set(await readdir(directory));
  for (const name of requiredRootFiles) {
    if (!entries.has(name)) {
      findings.push(`Showcase artifact is missing ${name}.`);
    }
  }
  if (!entries.has("assets")) {
    findings.push("Showcase artifact is missing the assets directory.");
    return findings;
  }
  if (!entries.has("branding")) {
    findings.push("Showcase artifact is missing the branding directory.");
  }
  const indexHtml = await readFile(join(directory, "index.html"), "utf8").catch(
    () => "",
  );
  if (!indexHtml.includes('id="root"')) {
    findings.push("Showcase index.html must mount the application root.");
  }
  const referenced = referencedAssetPaths(indexHtml);
  if (referenced.length === 0) {
    findings.push("Showcase index.html must reference built assets.");
  }
  for (const reference of referenced) {
    if (!reference.startsWith(base)) {
      findings.push(
        `Showcase asset ${reference} must use the production base path ${base}.`,
      );
      continue;
    }
    const relativePath = reference.slice(base.length);
    const assetExists = await readFile(join(directory, relativePath)).then(
      () => true,
      () => false,
    );
    if (!assetExists) {
      findings.push(`Showcase references a missing asset: ${reference}.`);
    }
  }
  const assets = await readdir(join(directory, "assets"));
  if (!assets.some((file) => file.endsWith(".js"))) {
    findings.push("Showcase artifact has no JavaScript bundle.");
  }
  if (!assets.some((file) => file.endsWith(".css"))) {
    findings.push("Showcase artifact has no CSS bundle.");
  }
  const fallback = await readFile(join(directory, "404.html"), "utf8").catch(
    () => "",
  );
  if (fallback !== indexHtml) {
    findings.push(
      "Showcase 404.html must be an exact copy of index.html for deep links.",
    );
  }
  return findings;
}

/**
 * Reports findings and sets the process exit status when validation fails.
 *
 * @returns Resolves after reporting the showcase artifact result.
 */
async function main() {
  const findings = await verifyShowcaseArtifact();
  if (findings.length > 0) {
    for (const finding of findings) process.stderr.write(`- ${finding}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write("Showcase artifact is deployable under /nex-ui/.\n");
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  await main();
}
