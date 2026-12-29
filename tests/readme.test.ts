import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import process from "node:process";

import { describe, expect, it } from "vitest";

/**
 * Package manifest fields referenced by README validation.
 */
interface ReadmePackageManifest {
  /** Published package name used by imports and install commands. */
  readonly name: string;
  /** Current repository package version. */
  readonly version: string;
  /** Public package export map. */
  readonly exports: Record<string, unknown>;
  /** Available package scripts used by README commands. */
  readonly scripts: Record<string, string>;
}

/**
 * Width and height read from an image header.
 */
interface ImageDimensions {
  /** Image width in pixels. */
  readonly width: number;
  /** Image height in pixels. */
  readonly height: number;
}

/**
 * One local Markdown or HTML reference.
 */
interface LocalReference {
  /** Raw local target found in the document. */
  readonly target: string;
  /** Whether the target was referenced as an image or asset. */
  readonly isAsset: boolean;
}

/**
 * Optional filesystem overrides for local-reference tests.
 */
interface MarkdownReferenceResolvers {
  /** File existence checker override. */
  readonly fileExists?: (path: string) => boolean;
  /** File content reader override. */
  readonly readText?: (path: string) => string;
}

/**
 * One README screenshot reference.
 */
interface ScreenshotReference {
  /** Accessible alt text supplied by the README. */
  readonly alt: string;
  /** Repository-relative screenshot target. */
  readonly target: string;
}

/**
 * Input used to validate README screenshot documentation.
 */
interface ScreenshotManifestInput {
  /** README screenshot references with alt text. */
  readonly references: readonly ScreenshotReference[];
  /** Files present in the README screenshot directory. */
  readonly directoryFiles: readonly string[];
  /** Screenshot guide source. */
  readonly guideContent: string;
  /** Dimension reader returning null for invalid files. */
  readonly readDimensions: (target: string) => ImageDimensions | null;
}

/**
 * Grouped light and dark screenshot pair metadata.
 */
interface ScreenshotPair {
  /** Alternative text for the light screenshot. */
  light?: string;
  /** Alternative text for the dark screenshot. */
  dark?: string;
  /** Dimensions shared by the pair. */
  dimensions?: ImageDimensions;
}

const rootDirectory = process.cwd();
const readmePath = join(rootDirectory, "README.md");
const readme = readFileSync(readmePath, "utf8");
const packageJson = JSON.parse(
  readFileSync(join(rootDirectory, "package.json"), "utf8"),
) as ReadmePackageManifest;
const indexSource = readFileSync(join(rootDirectory, "src/index.ts"), "utf8");
const screenshotGuidePath = join(
  rootDirectory,
  "docs/engineering/screenshot-generation.md",
);
const screenshotRootDirectory = "docs/screenshots";
const readmeScreenshotDirectory = "docs/screenshots/readme";
const screenshotPattern =
  /^\.\/docs\/screenshots\/readme\/([a-z0-9]+(?:-[a-z0-9]+)*)-(light|dark)-(desktop|mobile)\.webp$/u;
const standardViewports = {
  desktop: { width: 1440, height: 1000 },
  mobile: { width: 390, height: 844 },
};
const excludedMarkdownDirectories = new Set([
  ".git",
  "coverage",
  "dist",
  "graphify-out",
  "node_modules",
  "storybook-static",
  "vendor",
]);
const allowedReadmeTags = new Set([
  "a",
  "br",
  "details",
  "div",
  "em",
  "img",
  "p",
  "picture",
  "source",
  "strong",
  "sub",
  "summary",
  "sup",
]);
/**
 * Verified public showcase documentation URL allowed in README links.
 *
 * @remarks
 * The README links to the GitHub Pages showcase in addition to repository paths.
 */
const showcaseSiteUrl = "https://nexglobalorg.github.io/nex-ui/";

const expectedNavAnchors = [
  "capabilities",
  "documentation",
  "installation",
  "component-gallery",
  "usage",
  "contributing",
];

/**
 * Reads WebP pixel dimensions from RIFF chunk headers without dependencies.
 *
 * @param buffer - Complete WebP file contents.
 * @returns Image dimensions, or null for an unsupported/malformed header.
 */
function readWebpDimensions(buffer: Buffer): ImageDimensions | null {
  if (
    buffer.length < 30 ||
    buffer.toString("ascii", 0, 4) !== "RIFF" ||
    buffer.toString("ascii", 8, 12) !== "WEBP"
  ) {
    return null;
  }
  const chunk = buffer.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width =
      1 +
      (buffer[24] ?? 0) +
      ((buffer[25] ?? 0) << 8) +
      ((buffer[26] ?? 0) << 16);
    const height =
      1 +
      (buffer[27] ?? 0) +
      ((buffer[28] ?? 0) << 8) +
      ((buffer[29] ?? 0) << 16);
    return { width, height };
  }
  if (chunk === "VP8 ") {
    if (buffer[23] !== 0x9d || buffer[24] !== 0x01 || buffer[25] !== 0x2a) {
      return null;
    }
    return {
      width: buffer.readUInt16LE(26) & 0x3fff,
      height: buffer.readUInt16LE(28) & 0x3fff,
    };
  }
  if (chunk === "VP8L") {
    if (buffer[20] !== 0x2f) return null;
    const bits = buffer.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
    };
  }
  return null;
}

/**
 * Extracts GitHub-style heading slugs from Markdown source.
 *
 * @param content - Markdown document.
 * @returns Heading slugs in document order.
 */
function extractHeadingSlugs(content: string): string[] {
  return [...content.matchAll(/^(#{1,6})\s+(.+)$/gmu)].map((match) =>
    headingSlug(match[2] ?? ""),
  );
}

/**
 * Extracts local Markdown and HTML references from one document.
 *
 * @param content - Markdown document with fenced and inline code stripped.
 * @returns Local link/asset targets in document order.
 */
function extractLocalReferences(content: string): LocalReference[] {
  const references: LocalReference[] = [];
  for (const match of content.matchAll(/!\[([^\]]*)\]\(([^)\s]+)[^)]*\)/gu)) {
    references.push({ target: match[2] ?? "", isAsset: true });
  }
  for (const match of content.matchAll(
    /(?<!!)\[([^\]]*)\]\(([^)\s]+)[^)]*\)/gu,
  )) {
    references.push({ target: match[2] ?? "", isAsset: false });
  }
  for (const match of content.matchAll(/(?:src|srcset|href)="([^"]+)"/gu)) {
    const target = (match[1] ?? "").split(/\s+/u)[0] ?? "";
    if (target.length > 0) {
      references.push({
        target,
        isAsset: /^src/u.test(match[0]),
      });
    }
  }
  return references;
}

/**
 * Checks whether a resolved path remains inside the repository root.
 *
 * @param rootDirectory - Absolute repository root.
 * @param candidate - Absolute candidate path.
 * @returns Whether the candidate is inside the repository.
 */
function isWithinDirectory(rootDirectory: string, candidate: string): boolean {
  const relation = relative(rootDirectory, candidate);
  return (
    relation === "" || (!relation.startsWith("..") && !relation.startsWith("/"))
  );
}

/**
 * Validates local links, assets, and heading fragments across Markdown files.
 *
 * @param entries - Repository-relative Markdown paths mapped to contents.
 * @param rootDirectory - Absolute repository root.
 * @param options - Optional resolver overrides for fixture tests.
 * @param options.fileExists - File existence checker.
 * @param options.readText - File content reader.
 * @returns Actionable local reference findings.
 */
function validateMarkdownReferenceSet(
  entries: ReadonlyMap<string, string>,
  rootDirectory: string,
  options: MarkdownReferenceResolvers = {},
): string[] {
  const fileExists = options.fileExists ?? existsSync;
  const readText =
    options.readText ?? ((path: string) => readFileSync(path, "utf8"));
  const normalizedEntries = new Map(
    [...entries].map(([filePath, content]) => [
      filePath.replaceAll("\\", "/"),
      content,
    ]),
  );
  const findings: string[] = [];
  for (const [filePath, content] of normalizedEntries) {
    const withoutCode = stripCode(content);
    const sourcePath = join(rootDirectory, filePath);
    const sourceHeadings = new Set(extractHeadingSlugs(content));
    for (const { target } of extractLocalReferences(withoutCode)) {
      if (
        target.startsWith("http://") ||
        target.startsWith("https://") ||
        target.startsWith("mailto:") ||
        target.startsWith("tel:") ||
        target.startsWith("data:")
      ) {
        continue;
      }
      if (target.startsWith("#")) {
        if (!sourceHeadings.has(decodeURIComponent(target.slice(1)))) {
          findings.push(
            `${filePath}: local anchor does not match a heading slug: ${target}.`,
          );
        }
        continue;
      }
      const [pathPart = "", fragment] = target.split("#");
      const decodedPath = decodeURIComponent(pathPart.split("?")[0] ?? "");
      if (decodedPath.length === 0) continue;
      const resolvedPath = resolve(dirname(sourcePath), decodedPath);
      if (!isWithinDirectory(rootDirectory, resolvedPath)) continue;
      if (!fileExists(resolvedPath)) {
        findings.push(`${filePath}: local target does not exist: ${target}.`);
        continue;
      }
      if (fragment !== undefined && resolvedPath.endsWith(".md")) {
        const targetRelative = relative(rootDirectory, resolvedPath).replaceAll(
          "\\",
          "/",
        );
        const targetContent =
          normalizedEntries.get(targetRelative) ?? readText(resolvedPath);
        const targetHeadings = new Set(extractHeadingSlugs(targetContent));
        if (!targetHeadings.has(decodeURIComponent(fragment))) {
          findings.push(
            `${filePath}: local anchor does not match a heading slug: ${target}.`,
          );
        }
      }
    }
  }
  return findings;
}

/**
 * Validates README screenshot naming, dimensions, pairing, alt text, guide
 * inventory, and orphaned files.
 *
 * @param input - Parsed screenshot references and directory/guide metadata.
 * @param input.references - README screenshot references with alt text.
 * @param input.directoryFiles - Files present in the readme screenshot directory.
 * @param input.guideContent - Screenshot guide source.
 * @param input.readDimensions - Dimension reader returning null for invalid files.
 * @returns Actionable screenshot findings.
 */
function validateScreenshotManifest(input: ScreenshotManifestInput): string[] {
  const findings: string[] = [];
  const seenTargets = new Set<string>();
  for (const { alt, target } of input.references) {
    const match = target.match(screenshotPattern);
    if (match === null) {
      findings.push(
        `README screenshot must use docs/screenshots/readme/surface-theme-viewport.webp naming: ${target}.`,
      );
      continue;
    }
    if (seenTargets.has(target)) {
      findings.push(
        `README screenshot is referenced more than once: ${target}.`,
      );
      continue;
    }
    seenTargets.add(target.replace(/^\.\//u, ""));
    const theme = match[2] ?? "";
    const viewport = match[3] ?? "";
    const fileName = target.split("/").at(-1) ?? "";
    if (alt.trim().length < 20 || !new RegExp(theme, "iu").test(alt)) {
      findings.push(
        `README screenshot alt text must describe the view and ${theme} theme: ${target}.`,
      );
    }
    const dimensions = input.readDimensions(target);
    const expected =
      standardViewports[viewport as keyof typeof standardViewports];
    if (dimensions === null) {
      findings.push(`README screenshot is not a valid WebP image: ${target}.`);
    } else if (
      expected !== undefined &&
      (dimensions.width !== expected.width ||
        dimensions.height !== expected.height)
    ) {
      findings.push(
        `README screenshot must be ${expected.width}x${expected.height} for ${viewport}: ${target} is ${dimensions.width}x${dimensions.height}.`,
      );
    }
    if (!input.guideContent.includes(fileName)) {
      findings.push(
        `README screenshot is not listed in docs/engineering/screenshot-generation.md: ${fileName}.`,
      );
    }
  }
  const grouped = new Map<string, ScreenshotPair>();
  for (const { alt, target } of input.references) {
    const match = target.match(screenshotPattern);
    if (match === null) continue;
    const key = `${match[1] ?? ""}-${match[3] ?? ""}`;
    const entry = grouped.get(key) ?? {};
    const dimensions = input.readDimensions(target);
    if (dimensions !== null) entry.dimensions = dimensions;
    if (match[2] === "light") entry.light = alt;
    if (match[2] === "dark") entry.dark = alt;
    grouped.set(key, entry);
  }
  for (const [key, entry] of grouped) {
    if (entry.light === undefined || entry.dark === undefined) {
      findings.push(`README screenshot ${key} is missing its light/dark pair.`);
    } else if (entry.light === entry.dark) {
      findings.push(
        `README light/dark screenshot pair ${key} must have distinct alt text.`,
      );
    }
  }
  for (const fileName of input.directoryFiles) {
    if (!fileName.endsWith(".webp")) {
      findings.push(
        `docs/screenshots/readme must contain only WebP screenshots: ${fileName}.`,
      );
      continue;
    }
    if (!seenTargets.has(`${readmeScreenshotDirectory}/${fileName}`)) {
      findings.push(
        `docs/screenshots/readme contains an unreferenced screenshot: ${fileName}.`,
      );
    }
  }
  return findings;
}

/**
 * Collects repository-relative Markdown files for reference validation.
 *
 * @param root - Absolute repository root.
 * @param directory - Repository-relative directory to traverse.
 * @returns Map of relative paths to Markdown contents.
 */
function collectMarkdownFiles(
  root: string,
  directory: string,
): Map<string, string> {
  const files = new Map<string, string>();
  const absoluteDirectory = join(root, directory);
  if (!existsSync(absoluteDirectory)) return files;
  for (const entry of readdirSync(absoluteDirectory, {
    withFileTypes: true,
  })) {
    if (entry.isDirectory()) {
      if (excludedMarkdownDirectories.has(entry.name)) continue;
      const nested = collectMarkdownFiles(
        root,
        directory.length > 0 ? join(directory, entry.name) : entry.name,
      );
      for (const [filePath, content] of nested) files.set(filePath, content);
    } else if (entry.name.endsWith(".md")) {
      const relativePath = (
        directory.length > 0 ? join(directory, entry.name) : entry.name
      ).replaceAll("\\", "/");
      files.set(relativePath, readFileSync(join(root, relativePath), "utf8"));
    }
  }
  return files;
}

/**
 * Removes fenced and inline code so HTML/link scans ignore code examples.
 *
 * @param content - README Markdown source.
 * @returns README source without code segments.
 */
function stripCode(content: string): string {
  return content.replace(/```[\s\S]*?```/gu, "").replace(/`[^`\n]*`/gu, "");
}

/**
 * Converts a Markdown heading into an approximate GitHub anchor slug.
 *
 * @param heading - Heading text without leading hash markers.
 * @returns Lowercase GitHub-style anchor identifier.
 */
function headingSlug(heading: string): string {
  return heading
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/gu, "-");
}

/**
 * Reads one HTML attribute value from a raw tag attribute string.
 *
 * @param attributes - Raw attribute text inside an HTML tag.
 * @param name - Attribute name to read.
 * @returns Attribute value, or null when absent.
 */
function readAttribute(attributes: string, name: string): string | null {
  const pattern = new RegExp(
    `(?:^|\\s)${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>]+))`,
    "iu",
  );
  const match = attributes.match(pattern);
  if (match === null) return null;
  return match[1] ?? match[2] ?? match[3] ?? null;
}

/**
 * Checks whether a repository-relative target exists as a file or directory.
 *
 * @param target - Relative path with optional query/hash removed.
 * @returns Whether the target exists on disk.
 */
function repositoryTargetExists(target: string): boolean {
  const cleanTarget = decodeURIComponent(target.split(/[?#]/, 1)[0] ?? "");
  const resolved = join(rootDirectory, cleanTarget.replace(/^\.\//u, ""));
  return existsSync(resolved);
}

/**
 * Validates README links, anchors, assets, HTML, badges, commands, package
 * references, and required content.
 *
 * @param content - README Markdown source to validate.
 * @returns Actionable finding messages; empty when README is valid.
 */
function validateReadme(content: string): string[] {
  const findings: string[] = [];
  const withoutCode = stripCode(content);
  const headings = [...content.matchAll(/^(#{1,6})\s+(.+)$/gmu)].map(
    (match) => ({
      level: match[1]?.length ?? 0,
      text: match[2]?.trim() ?? "",
    }),
  );
  if (headings.some((heading) => heading.level === 1)) {
    findings.push(
      "README must not include a redundant level-one project title.",
    );
  }
  const headingSlugOrder = headings.map((heading) => headingSlug(heading.text));
  const headingSlugs = new Set(headingSlugOrder);
  const firstDuplicateHeading = headingSlugOrder.find(
    (slug, index) => headingSlugOrder.indexOf(slug) !== index,
  );
  if (firstDuplicateHeading !== undefined) {
    findings.push(
      `README contains duplicate heading anchor: ${firstDuplicateHeading}.`,
    );
  }
  const requiredAnchors = [
    "capabilities",
    "documentation",
    "installation",
    "component-gallery",
    "usage",
    "contributing",
  ];
  for (const anchor of requiredAnchors) {
    if (!headingSlugs.has(anchor)) {
      findings.push(
        `README is missing the required "${anchor}" heading anchor.`,
      );
    }
  }

  /**
   * Validates one href/src/link target found in Markdown or HTML.
   *
   * @param target - Raw link or asset target.
   * @param isAsset - Whether the target must resolve to a local image/asset.
   * @returns No value; appends actionable findings.
   */
  const validateTarget = (target: string, isAsset: boolean): void => {
    if (target.startsWith("#")) {
      const anchor = target.slice(1);
      if (!headingSlugs.has(anchor)) {
        findings.push(`README anchor ${target} does not match a heading slug.`);
      }
      return;
    }
    if (/^https?:\/\//u.test(target)) {
      const isAllowedExternalUrl =
        target.startsWith("https://github.com/NexGlobalOrg/nex-ui/") ||
        target === showcaseSiteUrl;
      if (!isAllowedExternalUrl) {
        findings.push(`README uses an unexpected external URL: ${target}.`);
        return;
      }
      const workflowMatch = target.match(
        /\/actions\/workflows\/([\w.-]+\.yml)/u,
      );
      if (workflowMatch?.[1] !== undefined) {
        const workflowPath = join(
          rootDirectory,
          ".github",
          "workflows",
          workflowMatch[1],
        );
        if (!existsSync(workflowPath)) {
          findings.push(
            `README references missing workflow .github/workflows/${workflowMatch[1]}.`,
          );
        }
      }
      return;
    }
    if (!repositoryTargetExists(target)) {
      findings.push(
        `README ${isAsset ? "asset" : "link"} target does not exist: ${target}.`,
      );
      return;
    }
    if (
      isAsset &&
      statSync(join(rootDirectory, target.replace(/^\.\//u, ""))).isDirectory()
    ) {
      findings.push(`README asset target must be a file: ${target}.`);
    }
  };

  for (const match of content.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/gu)) {
    if ((match[1] ?? "").trim().length === 0) {
      findings.push(`README image is missing alt text: ${match[2] ?? ""}.`);
    }
    if (match[2] !== undefined) validateTarget(match[2], true);
  }
  for (const match of content.matchAll(/(?<!!)\[([^\]]*)\]\(([^)]+)\)/gu)) {
    if ((match[1] ?? "").trim().length === 0) {
      findings.push(`README link is missing link text: ${match[2] ?? ""}.`);
    }
    if (match[2] !== undefined) validateTarget(match[2], false);
  }

  for (const match of withoutCode.matchAll(
    /<(\/?)([a-zA-Z][\w-]*)([^>]*)>/gu,
  )) {
    const tagName = (match[2] ?? "").toLowerCase();
    if (!allowedReadmeTags.has(tagName)) {
      findings.push(`README uses unsupported HTML tag <${tagName}>.`);
      continue;
    }
    const attributes = match[3] ?? "";
    if (/(?:^|\s)(?:on\w+|style)\s*=/iu.test(attributes)) {
      findings.push(
        `README HTML tag <${tagName}> uses a prohibited attribute.`,
      );
    }
    if (match[1] === "") {
      const href = readAttribute(attributes, "href");
      const src = readAttribute(attributes, "src");
      const srcset = readAttribute(attributes, "srcset");
      if (href !== null) validateTarget(href, false);
      if (src !== null) validateTarget(src, true);
      if (srcset !== null) validateTarget(srcset, true);
    }
  }

  const pictureBlocks = [
    ...withoutCode.matchAll(/<picture>([\s\S]*?)<\/picture>/gu),
  ];
  if (pictureBlocks.length !== 1) {
    findings.push(
      `README must contain exactly one centered logo picture block, found ${pictureBlocks.length}.`,
    );
  } else {
    const picture = pictureBlocks[0]?.[1] ?? "";
    const sources = [...picture.matchAll(/<source\s+([^>]*)>/gu)];
    const images = [...picture.matchAll(/<img\s+([^>]*)>/gu)];
    if (sources.length !== 1 || images.length !== 1) {
      findings.push(
        "README logo picture must contain one light/dark source and one fallback image.",
      );
    } else {
      const sourceAttributes = sources[0]?.[1] ?? "";
      const imageAttributes = images[0]?.[1] ?? "";
      const media = readAttribute(sourceAttributes, "media") ?? "";
      const darkSrcset = readAttribute(sourceAttributes, "srcset") ?? "";
      const lightSrc = readAttribute(imageAttributes, "src") ?? "";
      const alt = readAttribute(imageAttributes, "alt") ?? "";
      const width = Number(readAttribute(imageAttributes, "width"));
      const height = Number(readAttribute(imageAttributes, "height"));
      if (!media.includes("prefers-color-scheme: dark")) {
        findings.push(
          "README logo source must switch on prefers-color-scheme: dark.",
        );
      }
      if (!darkSrcset.includes("nex-ui-logo-dark.svg")) {
        findings.push("README logo must use the dark SVG.");
      }
      if (!lightSrc.includes("nex-ui-logo-light.svg")) {
        findings.push("README logo must use the light SVG.");
      }
      if (alt !== "Nex UI") {
        findings.push("README logo alt text must be exactly Nex UI.");
      }
      if (width < 100 || height <= 0) {
        findings.push(
          "README logo dimensions must be at least 100px wide and positive.",
        );
      }
      const svgSource = readFileSync(
        join(rootDirectory, "showcase/public/branding/nex-ui-logo-light.svg"),
        "utf8",
      );
      const viewBox = svgSource.match(
        /viewBox="0 0 (\d+(?:\.\d+)?) (\d+(?:\.\d+)?)"/u,
      );
      if (viewBox !== null) {
        const expectedRatio = Number(viewBox[1]) / Number(viewBox[2]);
        if (Math.abs(width / height - expectedRatio) > 0.01) {
          findings.push(
            "README logo width/height must preserve the SVG aspect ratio.",
          );
        }
      }
    }
  }
  const logoAltCount = (content.match(/alt="Nex UI"/gu) ?? []).length;
  if (logoAltCount !== 1) {
    findings.push(
      `README must contain exactly one Nex UI logo alt attribute, found ${logoAltCount}.`,
    );
  }

  const heroMatch = content.match(
    /^<div align="center">\n([\s\S]*?)\n<\/div>\n/u,
  );
  const hero = heroMatch?.[1] ?? "";
  if (heroMatch === null) {
    findings.push(
      "README must open with one centered div hero identity block.",
    );
  }
  if ((content.match(/<div align="center">/gu) ?? []).length !== 1) {
    findings.push(
      "README must contain exactly one centered div hero identity block.",
    );
  }
  if (hero.length > 0) {
    if (!hero.includes("<picture>")) {
      findings.push(
        "README hero block must contain the light/dark logo picture.",
      );
    }
    const heroParagraphs = [...hero.matchAll(/<p>([\s\S]*?)<\/p>/gu)];
    const descriptionIndex = heroParagraphs.findIndex(
      (match) =>
        !(match[0] ?? "").includes("<img") &&
        !/^\s*<a\s+href="#/u.test(match[1] ?? ""),
    );
    const descriptionText = (
      descriptionIndex >= 0 ? (heroParagraphs[descriptionIndex]?.[1] ?? "") : ""
    )
      .replace(/<[^>]*>/gu, " ")
      .replace(/\s+/gu, " ")
      .trim();
    if (descriptionText.length < 30) {
      findings.push(
        "README hero block must contain a concise description paragraph.",
      );
    }
    const badgeParagraphIndex = heroParagraphs.findIndex((match) =>
      /<img\s+[^>]*src="https:\/\//u.test(match[0] ?? ""),
    );
    const navParagraphIndex = heroParagraphs.findIndex(
      (match) =>
        ((match[0] ?? "").match(/<a\b[^>]*href="#/gu) ?? []).length >= 2,
    );
    if (navParagraphIndex < 0) {
      findings.push(
        "README hero block must contain a navigation row of local section links.",
      );
    } else {
      if (
        descriptionIndex >= 0 &&
        badgeParagraphIndex >= 0 &&
        (badgeParagraphIndex < descriptionIndex ||
          navParagraphIndex < badgeParagraphIndex)
      ) {
        findings.push(
          "README hero block must order description, badges, then navigation.",
        );
      }
      const navAnchors = [
        ...(heroParagraphs[navParagraphIndex]?.[0] ?? "").matchAll(
          /<a\b[^>]*href="#([^"]+)"/gu,
        ),
      ].map((match) => match[1] ?? "");
      const seenNavAnchors = new Set<string>();
      let lastHeadingIndex = -1;
      for (const anchor of navAnchors) {
        if (seenNavAnchors.has(anchor)) {
          findings.push(
            `README navigation contains duplicate anchor #${anchor}.`,
          );
          continue;
        }
        seenNavAnchors.add(anchor);
        const headingIndex = headingSlugOrder.indexOf(anchor);
        if (headingIndex < 0) {
          findings.push(
            `README navigation anchor #${anchor} does not match a heading slug.`,
          );
        } else if (headingIndex < lastHeadingIndex) {
          findings.push(
            `README navigation links must follow README heading order: #${anchor}.`,
          );
        } else {
          lastHeadingIndex = headingIndex;
        }
      }
      for (const anchor of expectedNavAnchors) {
        if (!seenNavAnchors.has(anchor)) {
          findings.push(
            `README navigation is missing the required #${anchor} link.`,
          );
        }
      }
    }
    const heroBadgeImages = [...hero.matchAll(/<img\s+([^>]*)>/gu)]
      .map((match) => match[1] ?? "")
      .filter((attributes) =>
        (readAttribute(attributes, "src") ?? "").startsWith("https://"),
      );
    if (heroBadgeImages.length > 4) {
      findings.push("README must not use more than four badges.");
    }
    for (const attributes of heroBadgeImages) {
      const src = readAttribute(attributes, "src") ?? "";
      const alt = readAttribute(attributes, "alt") ?? "";
      const isWorkflowBadge = src.startsWith(
        "https://github.com/NexGlobalOrg/nex-ui/actions/workflows/",
      );
      const isStaticBadge = src.startsWith("https://img.shields.io/badge/");
      if (!isWorkflowBadge && !isStaticBadge) {
        findings.push(`README badge uses an unsupported source: ${src}.`);
      }
      if (alt.trim().length === 0) {
        findings.push(`README badge is missing alt text: ${src}.`);
      }
    }
  }

  const screenshotReferences = [
    ...content.matchAll(
      /!\[([^\]]*)\]\((\.\/docs\/screenshots\/readme\/[^)]+)\)/gu,
    ),
  ].map((match) => ({ alt: match[1] ?? "", target: match[2] ?? "" }));
  for (const match of content.matchAll(/!\[[^\]]*\]\(([^)]+)\)/gu)) {
    const target = match[1] ?? "";
    if (
      target.startsWith("./docs/screenshots/") &&
      !target.startsWith("./docs/screenshots/readme/")
    ) {
      findings.push(
        `README screenshots must live under docs/screenshots/readme/: ${target}.`,
      );
    }
  }
  if (!existsSync(screenshotGuidePath)) {
    findings.push(
      "README screenshot guide docs/engineering/screenshot-generation.md is missing.",
    );
  }
  const screenshotDirectoryPath = join(
    rootDirectory,
    readmeScreenshotDirectory,
  );
  const screenshotDirectoryFiles = existsSync(screenshotDirectoryPath)
    ? readdirSync(screenshotDirectoryPath, { withFileTypes: true })
        .filter((entry) => entry.isFile())
        .map((entry) => entry.name)
        .sort()
    : [];
  const screenshotRootPath = join(rootDirectory, screenshotRootDirectory);
  if (existsSync(screenshotRootPath)) {
    for (const entry of readdirSync(screenshotRootPath, {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory()) {
        findings.push(
          `docs/screenshots must not contain loose screenshot files: ${entry.name}.`,
        );
      }
    }
  }
  findings.push(
    ...validateScreenshotManifest({
      references: screenshotReferences,
      directoryFiles: screenshotDirectoryFiles,
      guideContent: existsSync(screenshotGuidePath)
        ? readFileSync(screenshotGuidePath, "utf8")
        : "",
      readDimensions: (target: string) => {
        const filePath = join(rootDirectory, target.replace(/^\.\//u, ""));
        if (!existsSync(filePath) || statSync(filePath).isDirectory()) {
          return null;
        }
        return readWebpDimensions(readFileSync(filePath));
      },
    }),
  );

  const workflowLinks = new Set<string>();
  for (const match of withoutCode.matchAll(
    /href="(https:\/\/github\.com\/NexGlobalOrg\/nex-ui\/actions\/workflows\/[^"]+)"/gu,
  )) {
    const link = match[1] ?? "";
    const workflowMatch = link.match(/\/actions\/workflows\/([\w.-]+\.yml)/u);
    if (workflowMatch?.[1] !== undefined) {
      workflowLinks.add(workflowMatch[1]);
      if (
        !existsSync(
          join(rootDirectory, ".github", "workflows", workflowMatch[1]),
        )
      ) {
        findings.push(
          `README badge links to missing workflow ${workflowMatch[1]}.`,
        );
      }
    }
  }
  for (const workflow of ["quality.yml", "codeql.yml"]) {
    if (!workflowLinks.has(workflow)) {
      findings.push(`README must link the ${workflow} workflow badge.`);
    }
  }
  for (const match of withoutCode.matchAll(
    /<img\s+([^>]*actions\/workflows\/[^>]*)>/gu,
  )) {
    const attributes = match[1] ?? "";
    const src = readAttribute(attributes, "src") ?? "";
    const alt = readAttribute(attributes, "alt") ?? "";
    if (!src.includes("/badge.svg")) {
      findings.push(
        `README workflow badge must use a workflow badge endpoint: ${src}.`,
      );
    }
    if (alt.trim().length === 0) {
      findings.push(`README workflow badge is missing alt text: ${src}.`);
    }
  }

  for (const match of content.matchAll(/```([\w-]*)\n([\s\S]*?)```/gu)) {
    const language = match[1] ?? "";
    const code = match[2] ?? "";
    if (language === "sh" || language === "bash" || language === "") {
      for (const rawLine of code.split(/\r?\n/u)) {
        const line = rawLine.trim();
        if (!line.startsWith("pnpm ")) continue;
        const command = line.split(/\s+/u)[1] ?? "";
        const builtInCommands = new Set([
          "add",
          "install",
          "audit",
          "exec",
          "dlx",
          "run",
        ]);
        if (
          !builtInCommands.has(command) &&
          packageJson.scripts[command] === undefined
        ) {
          findings.push(
            `README uses unknown pnpm script "${command}" in: ${line}.`,
          );
        }
      }
    }
    if (language === "tsx") {
      for (const importMatch of code.matchAll(
        /import\s+([\s\S]*?)\s+from\s+"([^"]+)";/gu,
      )) {
        const imported = importMatch[1] ?? "";
        const moduleName = importMatch[2] ?? "";
        if (moduleName === packageJson.name) {
          for (const nameMatch of imported.matchAll(/[A-Z][A-Za-z0-9]*/gu)) {
            const name = nameMatch[0];
            const exportPattern = new RegExp(
              `export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`,
              "u",
            );
            if (!exportPattern.test(indexSource)) {
              findings.push(
                `README usage imports "${name}" which is not exported by ${packageJson.name}.`,
              );
            }
          }
        } else if (moduleName === `${packageJson.name}/styles.css`) {
          if (!Object.hasOwn(packageJson.exports, "./styles.css")) {
            findings.push(
              "README imports styles.css but package.json has no ./styles.css export.",
            );
          }
        } else {
          findings.push(
            `README usage imports unexpected module "${moduleName}".`,
          );
        }
      }
      for (const jsxMatch of code.matchAll(/<([A-Z][A-Za-z0-9]*)\b/gu)) {
        const name = jsxMatch[1] ?? "";
        if (
          !new RegExp(`export\\s*\\{[^}]*\\b${name}\\b[^}]*\\}`, "u").test(
            indexSource,
          )
        ) {
          findings.push(
            `README usage JSX uses unexported component "${name}".`,
          );
        }
      }
    }
  }

  const requiredContent = [
    packageJson.name,
    "@nexglobalorg/nex-ui/styles.css",
    "NexSignVault",
    "read:packages",
    "GH_PACKAGES_READ_TOKEN",
    "https://npm.pkg.github.com",
    "pnpm quality",
    "pnpm storybook",
    "docs/design/component-inventory.md",
    "docs/engineering/documentation-standards.md",
    "docs/engineering/screenshot-generation.md",
    "CONTRIBUTING.md",
    "SECURITY.md",
    "No license has been assigned to this project",
    "UNLICENSED",
    "showcase/public/branding",
  ];
  for (const marker of requiredContent) {
    if (!content.includes(marker)) {
      findings.push(`README is missing required reference/content: ${marker}.`);
    }
  }
  for (const installCommand of [
    "pnpm add @nexglobalorg/nex-ui@X.Y.Z",
    "npm install @nexglobalorg/nex-ui@X.Y.Z",
  ]) {
    if (!content.includes(installCommand)) {
      findings.push(
        `README must document the install command with the X.Y.Z release placeholder: ${installCommand}.`,
      );
    }
  }
  for (const match of content.matchAll(
    /(?:pnpm add|npm install) @nexglobalorg\/nex-ui@([^\s`]+)/gu,
  )) {
    const version = match[1] ?? "";
    if (version !== "X.Y.Z") {
      findings.push(
        `README install commands must use the X.Y.Z release placeholder instead of a hardcoded version: ${version}.`,
      );
    }
  }
  if (/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(content)) {
    findings.push("README must not contain decorative emoji.");
  }
  if (
    /\b(?:robust|seamless|cutting-edge|revolutionary|game-changing|powerful|world-class|best-in-class|state-of-the-art|unparalleled|transformative)\b/iu.test(
      content,
    )
  ) {
    findings.push("README contains generic marketing language.");
  }
  if (/\b(?:TODO|TBD)\b|lorem ipsum/iu.test(content)) {
    findings.push("README contains placeholder text.");
  }

  const exportedComponents = new Set<string>();
  for (const match of indexSource.matchAll(
    /export\s*\{([^}]*)\}\s*from\s*"@\/(?:components|providers)\/[^"]+"/gu,
  )) {
    for (const rawName of (match[1] ?? "").split(",")) {
      const name = rawName.replace(/\btype\s+/u, "").trim();
      if (/^[A-Z][A-Za-z0-9]*$/u.test(name)) {
        exportedComponents.add(name);
      }
    }
  }
  for (const component of exportedComponents) {
    if (!content.includes(`\`${component}\``)) {
      findings.push(
        `README capability list omits implemented public component ${component}.`,
      );
    }
  }

  return findings;
}

describe("README", () => {
  it("passes all structure, link, asset, badge, command, and package checks", () => {
    expect(validateReadme(readme)).toEqual([]);
  });

  it("requires lifecycle-compatible install placeholders instead of hardcoded versions", () => {
    expect(
      validateReadme(readme.replaceAll("X.Y.Z", "0.1.0")).join("\n"),
    ).toContain(
      "README install commands must use the X.Y.Z release placeholder instead of a hardcoded version: 0.1.0.",
    );
    expect(
      validateReadme(
        readme.replace(
          "pnpm add @nexglobalorg/nex-ui@X.Y.Z",
          "pnpm add @nexglobalorg/nex-ui",
        ),
      ).join("\n"),
    ).toContain(
      "README must document the install command with the X.Y.Z release placeholder: pnpm add @nexglobalorg/nex-ui@X.Y.Z.",
    );
  });

  it("rejects broken links, anchors, and local assets", () => {
    expect(
      validateReadme(
        readme.replace(
          "./docs/design/component-inventory.md",
          "./docs/design/MISSING.md",
        ),
      ).join("\n"),
    ).toContain("link target does not exist");
    expect(
      validateReadme(
        readme.replace('href="#usage"', 'href="#missing-section"'),
      ).join("\n"),
    ).toContain("does not match a heading slug");
    expect(
      validateReadme(
        readme.replace(
          "./docs/screenshots/readme/component-documentation-light-desktop.webp",
          "./docs/screenshots/readme/missing.webp",
        ),
      ).join("\n"),
    ).toContain("asset target does not exist");
  });

  it("rejects duplicate branding, bad logo markup/dimensions, and unsupported HTML", () => {
    expect(validateReadme(`# Nex UI\n\n${readme}`).join("\n")).toContain(
      "redundant level-one project title",
    );
    expect(
      validateReadme(readme.replace('width="188"', 'width="80"')).join("\n"),
    ).toContain("at least 100px wide");
    expect(
      validateReadme(readme.replace('height="76"', 'height="20"')).join("\n"),
    ).toContain("preserve the SVG aspect ratio");
    expect(
      validateReadme(`${readme}\n<script>alert(1)</script>\n`).join("\n"),
    ).toContain("unsupported HTML tag <script>");
  });

  it("rejects broken workflow badges, unknown scripts, and package API drift", () => {
    expect(
      validateReadme(
        readme.replace(
          "workflows/codeql.yml/badge.svg",
          "workflows/missing.yml/badge.svg",
        ),
      ).join("\n"),
    ).toContain("missing workflow");
    expect(
      validateReadme(readme.replace("pnpm quality", "pnpm not-a-script")).join(
        "\n",
      ),
    ).toContain('unknown pnpm script "not-a-script"');
    expect(
      validateReadme(
        readme.replaceAll("@nexglobalorg/nex-ui", "@wrong/nex-ui"),
      ).join("\n"),
    ).toContain("unexpected module");
  });

  it("rejects missing required technical content and marketing language", () => {
    expect(
      validateReadme(
        readme.replace(
          "No license has been assigned to this project; the package manifest records\n`UNLICENSED` until the owner chooses a license.",
          "",
        ),
      ).join("\n"),
    ).toContain("No license has been assigned to this project");
    expect(
      validateReadme(`${readme}\nNex UI is a powerful, seamless library.`).join(
        "\n",
      ),
    ).toContain("generic marketing language");
  });
});

describe("README screenshots", () => {
  it("reads WebP dimensions and validates the current screenshot manifest", () => {
    const dimensions = readWebpDimensions(
      readFileSync(
        join(
          rootDirectory,
          "docs/screenshots/readme/component-documentation-light-desktop.webp",
        ),
      ),
    );
    expect(dimensions).toEqual({ width: 1440, height: 1000 });
    expect(readWebpDimensions(Buffer.from("not-a-webp"))).toBeNull();
  });

  it("rejects unpaired, oversized, unreferenced, undocumented, or poorly described screenshots", () => {
    const findings = validateScreenshotManifest({
      references: [
        {
          alt: "Example screenshot",
          target: "./docs/screenshots/readme/example-light-desktop.webp",
        },
      ],
      directoryFiles: [
        "example-light-desktop.webp",
        "orphan-dark-desktop.webp",
        "example-light-desktop.png",
      ],
      guideContent: "SCREENSHOT_GENERATION",
      readDimensions: () => ({ width: 1280, height: 1000 }),
    }).join("\n");
    expect(findings).toContain("missing its light/dark pair");
    expect(findings).toContain(
      "unreferenced screenshot: orphan-dark-desktop.webp",
    );
    expect(findings).toContain("only WebP screenshots");
    expect(findings).toContain("must be 1440x1000 for desktop");
    expect(findings).toContain(
      "not listed in docs/engineering/screenshot-generation.md",
    );
    expect(findings).toContain(
      "alt text must describe the view and light theme",
    );
  });

  it("rejects inconsistent pairs, alt text, and naming in screenshot manifests", () => {
    const findings = validateScreenshotManifest({
      references: [
        {
          alt: "Nex UI example light desktop screenshot",
          target: "./docs/screenshots/readme/example-light-desktop.webp",
        },
        {
          alt: "Nex UI example light desktop screenshot",
          target: "./docs/screenshots/readme/example-dark-desktop.webp",
        },
      ],
      directoryFiles: [
        "example-light-desktop.webp",
        "example-dark-desktop.webp",
      ],
      guideContent: "example-light-desktop.webp example-dark-desktop.webp",
      readDimensions: () => ({ width: 1440, height: 1000 }),
    }).join("\n");
    expect(findings).toContain("must have distinct alt text");
    expect(
      validateScreenshotManifest({
        references: [
          {
            alt: "Nex UI example light desktop screenshot",
            target: "./docs/screenshots/readme/example-light.png",
          },
        ],
        directoryFiles: [],
        guideContent: "",
        readDimensions: () => null,
      }).join("\n"),
    ).toContain("surface-theme-viewport.webp naming");
  });

  it("rejects hero, navigation, badge, and screenshot regressions in README", () => {
    expect(
      validateReadme(
        readme.replace(
          'href="#capabilities">Capabilities</a>',
          'href="#capabilities-missing">Capabilities</a>',
        ),
      ).join("\n"),
    ).toContain("missing the required #capabilities link");
    expect(
      validateReadme(readme.replace('<div align="center">', "<div>")).join(
        "\n",
      ),
    ).toContain("centered div hero identity block");
    expect(
      validateReadme(
        readme.replace(
          "https://github.com/NexGlobalOrg/nex-ui/actions/workflows/quality.yml/badge.svg?branch=main",
          "https://example.test/badge.svg",
        ),
      ).join("\n"),
    ).toContain("unsupported source");
    expect(
      validateReadme(
        readme.replace(
          "component-documentation-dark-desktop.webp",
          "component-documentation-dark.webp",
        ),
      ).join("\n"),
    ).toContain("surface-theme-viewport.webp naming");
    expect(
      validateReadme(
        readme.replace("in the light desktop theme showing", "showing"),
      ).join("\n"),
    ).toContain("alt text must describe the view and light theme");
    expect(validateReadme(`${readme}\nTBD`).join("\n")).toContain(
      "placeholder text",
    );
  });
});

describe("repository documentation", () => {
  it("validates all in-repository Markdown links, assets, and anchors", () => {
    const files = collectMarkdownFiles(rootDirectory, "");
    expect(validateMarkdownReferenceSet(files, rootDirectory)).toEqual([]);
  });

  it("rejects broken local links, assets, and anchors while ignoring code and cross-repository paths", () => {
    const files = new Map([
      [
        "docs/example.md",
        "![asset](./asset.png)\n[bad](./missing.md)\n[bad anchor](./other.md#missing)\n`[code](./ignored.md)`\n[cross](../../other-repo/file.md)\n",
      ],
      ["docs/other.md", "# Heading\n"],
    ]);
    const existing = new Set([
      join(rootDirectory, "docs/example.md"),
      join(rootDirectory, "docs/other.md"),
    ]);
    const findings = validateMarkdownReferenceSet(files, rootDirectory, {
      fileExists: (path) => existing.has(path),
      readText: (path) =>
        files.get(relative(rootDirectory, path).replaceAll("\\", "/")) ?? "",
    }).join("\n");
    expect(findings).toContain("local target does not exist: ./missing.md");
    expect(findings).toContain("local target does not exist: ./asset.png");
    expect(findings).toContain(
      "local anchor does not match a heading slug: ./other.md#missing",
    );
    expect(findings).not.toContain("ignored.md");
    expect(findings).not.toContain("other-repo");
  });
});
