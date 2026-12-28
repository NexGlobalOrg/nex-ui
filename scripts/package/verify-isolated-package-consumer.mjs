import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

/**
 * Resolves the package root for the running CLI script.
 *
 * @returns Absolute path of the repository root directory.
 */
function getPackageRoot() {
  return fileURLToPath(new URL("../../", import.meta.url));
}
const packageManager = "pnpm";
const registryUrl = "https://npm.pkg.github.com";
const registryScope = "@nexglobalorg";

/**
 * Reads the requested published version from the command line.
 *
 * @param args - Command-line arguments without the node executable and script.
 * @returns Published version to verify, or undefined for packed verification.
 * @throws {Error} When --registry is present without a version value.
 */
export function readRegistryVersion(args) {
  const flagIndex = args.indexOf("--registry");
  if (flagIndex < 0) return undefined;
  const version = args[flagIndex + 1];
  if (version === undefined || version.startsWith("--")) {
    throw new Error("--registry requires a published package version.");
  }
  return version;
}

/**
 * Reads the token required to install from GitHub Packages.
 *
 * @returns Non-empty GitHub token.
 * @throws {Error} When no registry token is available.
 */
function readRegistryToken() {
  const token = process.env.NODE_AUTH_TOKEN ?? process.env.GITHUB_TOKEN;
  if (token === undefined || token.trim().length === 0) {
    throw new Error(
      "Registry verification requires NODE_AUTH_TOKEN or GITHUB_TOKEN.",
    );
  }
  return token;
}

/**
 * Builds and renders the packed Nex UI artifact in an isolated Vite consumer.
 *
 * @returns Nonzero when installation, type checking, or bundling fails.
 */
async function verifyConsumer() {
  const registryVersion = readRegistryVersion(process.argv.slice(2));
  const temporaryDirectory = await mkdtemp(join(tmpdir(), "nex-ui-consumer-"));
  const consumerDirectory = join(temporaryDirectory, "consumer");

  try {
    const archivePath =
      registryVersion === undefined
        ? await createPackageArchive(temporaryDirectory)
        : undefined;

    await writeConsumerFiles(consumerDirectory, archivePath ?? registryVersion);
    if (registryVersion !== undefined) {
      await writeRegistryConfiguration(consumerDirectory);
    }
    runCommand(
      packageManager,
      [
        "install",
        ...(registryVersion === undefined ? ["--prefer-offline"] : []),
        "--ignore-scripts",
        "--reporter=append-only",
      ],
      consumerDirectory,
    );
    if (registryVersion !== undefined) {
      await verifyInstalledRegistryVersion(consumerDirectory, registryVersion);
    }
    runCommand(packageManager, ["exec", "tsc", "--noEmit"], consumerDirectory);
    runCommand(packageManager, ["exec", "vite", "build"], consumerDirectory);
    await verifyBuiltStylesheet(consumerDirectory);
    runCommand("node", ["verify-runtime.mjs"], consumerDirectory);

    const packageMetadata = JSON.parse(
      await readFile(join(getPackageRoot(), "package.json"), "utf8"),
    );
    const archive = await readdir(temporaryDirectory).then((files) =>
      files.find((fileName) => fileName.endsWith(".tgz")),
    );

    console.log(
      registryVersion === undefined
        ? `Verified ${packageMetadata.name}@${packageMetadata.version} from packed artifact in an isolated unit-build consumer (${archive}).`
        : `Verified ${packageMetadata.name}@${registryVersion} from GitHub Packages in an isolated unit-build consumer.`,
    );

    return 0;
  } finally {
    await rm(temporaryDirectory, { force: true, recursive: true });
  }
}

/**
 * Packs the package into the supplied isolated consumer directory.
 *
 * @param destinationDirectory - Directory receiving the tarball.
 * @returns Absolute path to the generated package archive.
 */
async function createPackageArchive(destinationDirectory) {
  runCommand(
    packageManager,
    ["pack", "--pack-destination", destinationDirectory],
    getPackageRoot(),
  );

  const archive = (await readdir(destinationDirectory)).find((fileName) =>
    fileName.endsWith(".tgz"),
  );

  if (archive === undefined) {
    throw new Error("pnpm pack did not produce a consumer artifact.");
  }

  return join(destinationDirectory, archive);
}

/**
 * Writes the Vite app and package metadata used for consumer verification.
 *
 * @param consumerDirectory - Consumer project directory to populate.
 * @param packageSource - Local archive path or exact published version.
 * @returns Resolves after the consumer files have been written.
 */
async function writeConsumerFiles(consumerDirectory, packageSource) {
  const dependency = packageSource.startsWith("/")
    ? `file:${packageSource}`
    : packageSource;
  await mkdir(join(consumerDirectory, "src"), { recursive: true });

  await writeFile(
    join(consumerDirectory, "package.json"),
    JSON.stringify(
      {
        name: "nex-ui-packed-consumer",
        private: true,
        type: "module",
        scripts: {
          build: "vite build",
          typecheck: "tsc --noEmit",
        },
        dependencies: {
          "@nexglobalorg/nex-ui": dependency,
          react: "18.3.1",
          "react-dom": "18.3.1",
        },
        devDependencies: {
          "@types/react": "18.3.18",
          "@types/react-dom": "18.3.5",
          typescript: "5.9.3",
          vite: "6.4.6",
        },
      },
      null,
      2,
    ),
  );
  await writeFile(
    join(consumerDirectory, "index.html"),
    [
      "<!doctype html>",
      '<html lang="en">',
      '  <head><meta charset="UTF-8"><title>Nex UI consumer</title></head>',
      "  <body>",
      '    <div id="root"></div>',
      '    <script type="module" src="/src/main.ts"></script>',
      "  </body>",
      "</html>",
    ].join("\n"),
  );
  await writeFile(
    join(consumerDirectory, "src/main.ts"),
    [
      'import { createElement } from "react";',
      'import { createRoot } from "react-dom/client";',
      'import { Button, MultiSelect, SkeletonGrid, SkeletonList, SkeletonRegion, SkeletonTable, SkeletonText, Switch, TextInput, ThemeProvider, ThemeSwitcher, parseThemeConfiguration, themeConfigurationToVariables, type MultiSelectOption, type ThemeConfiguration } from "@nexglobalorg/nex-ui";',
      'import { themeColorTokens } from "@nexglobalorg/nex-ui/theme-tokens";',
      'import "@nexglobalorg/nex-ui/styles.css";',
      "",
      'const statusOptions: readonly MultiSelectOption<"draft" | "sent">[] = [',
      '  { label: "Draft", value: "draft" },',
      '  { label: "Sent", value: "sent" },',
      "];",
      "",
      "const customTheme: ThemeConfiguration = {",
      "  colors: {",
      '    background: "#ffffff",',
      '    primary: "#1d4ed8",',
      "  },",
      '  density: "compact",',
      "};",
      "const generatedThemeVariables = themeConfigurationToVariables(",
      "  parseThemeConfiguration(customTheme),",
      ");",
      "const supportsThemeTokens =",
      '  themeColorTokens.includes("primary") &&',
      '  generatedThemeVariables["--nex-color-primary"] === "#1d4ed8" &&',
      '  generatedThemeVariables["--nex-density-scale"] ===',
      '    "var(--nex-density-scale-compact)";',
      "if (!supportsThemeTokens) {",
      '  throw new Error("Public theme tokens or custom theme variables are unavailable.");',
      "}",
      "",
      "const application = createElement(",
      "  ThemeProvider,",
      '  { initialMode: "light", storage: null, theme: customTheme },',
      "  createElement(",
      '    "main",',
      "    null,",
      "    createElement(ThemeSwitcher, {",
      '      label: "Theme",',
      '      labels: { light: "Light", dark: "Dark", system: "System" },',
      "    }),",
      '    createElement(Button, null, "Packed component"),',
      '    createElement(Switch, { label: "Notifications", defaultChecked: true }),',
      "    createElement(MultiSelect, {",
      '      defaultValue: ["draft"],',
      '      label: "Status",',
      '      name: "status",',
      "      options: statusOptions,",
      "    }),",
      '    createElement(TextInput, { "aria-label": "Work email", type: "email" }),',
      "    createElement(SkeletonRegion, {",
      '      label: "Loading dashboard",',
      "      children: createElement(SkeletonGrid, {",
      '        label: "Loading cards",',
      "        children: createElement(SkeletonText, { lines: 2 }),",
      "      }),",
      "    }),",
      '    createElement(SkeletonList, { label: "Loading envelopes", rows: 2 }),',
      '    createElement(SkeletonTable, { label: "Loading table", rows: 2, columns: [{ id: "title", label: "Title" }] }),',
      "  ),",
      ");",
      "",
      'createRoot(document.getElementById("root")!).render(application);',
      "",
    ].join("\n"),
  );
  await writeFile(
    join(consumerDirectory, "verify-runtime.mjs"),
    [
      'import { Button, ThemeProvider, parseThemeConfiguration, themeConfigurationToVariables } from "@nexglobalorg/nex-ui";',
      'import { themeColorTokens } from "@nexglobalorg/nex-ui/theme-tokens";',
      "",
      "const hasPublicComponents =",
      '  typeof Button !== "undefined" && typeof ThemeProvider === "function";',
      "const hasThemeToken =",
      '  Array.isArray(themeColorTokens) && themeColorTokens.includes("primary");',
      "const generatedThemeVariables = themeConfigurationToVariables(",
      '  parseThemeConfiguration({ colors: { primary: "#1d4ed8" } }),',
      ");",
      "if (",
      "  !hasPublicComponents ||",
      "  !hasThemeToken ||",
      '  generatedThemeVariables["--nex-color-primary"] !== "#1d4ed8"',
      ") {",
      '  throw new Error("Installed package public runtime exports failed verification.");',
      "}",
      'console.log("Verified installed package runtime exports.");',
      "",
    ].join("\n"),
  );
  await writeFile(
    join(consumerDirectory, "tsconfig.json"),
    JSON.stringify(
      {
        compilerOptions: {
          strict: true,
          target: "ES2022",
          module: "ESNext",
          moduleResolution: "Bundler",
          noEmit: true,
          types: ["vite/client"],
        },
        include: ["src"],
      },
      null,
      2,
    ),
  );
  await writeFile(
    join(consumerDirectory, "vite.config.ts"),
    'import { defineConfig } from "vite";\n\nexport default defineConfig({});\n',
  );
}

/**
 * Writes the scoped GitHub Packages registry configuration for the consumer.
 *
 * @param consumerDirectory - Consumer project directory to populate.
 * @returns Resolves after the configuration file has been written.
 */
async function writeRegistryConfiguration(consumerDirectory) {
  readRegistryToken();
  await writeFile(
    join(consumerDirectory, ".npmrc"),
    [
      `${registryScope}:registry=${registryUrl}`,
      `${registryUrl.replace("https:", "")}/:_authToken=${"${NODE_AUTH_TOKEN}"}`,
      "",
    ].join("\n"),
  );
}

/**
 * Confirms the installed package is the exact published version requested.
 *
 * @param consumerDirectory - Consumer project directory to inspect.
 * @param version - Published version requested from the registry.
 * @returns Resolves when the installed package version matches.
 */
async function verifyInstalledRegistryVersion(consumerDirectory, version) {
  const installed = JSON.parse(
    await readFile(
      join(consumerDirectory, "node_modules/@nexglobalorg/nex-ui/package.json"),
      "utf8",
    ),
  );
  if (installed.version !== version) {
    throw new Error(
      `Installed ${String(installed.version)} does not match published version ${version}.`,
    );
  }
}

/**
 * Recursively lists files under one directory.
 *
 * @param directory - Directory to traverse.
 * @returns Absolute file paths in traversal order.
 */
async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const entryPath = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(entryPath)));
    } else if (entry.isFile()) {
      files.push(entryPath);
    }
  }
  return files;
}

/**
 * Verifies the consumer build emitted public Nex UI theme styles.
 *
 * @param consumerDirectory - Build directory containing Vite output.
 * @returns No value; throws when CSS is missing public theme tokens.
 */
async function verifyBuiltStylesheet(consumerDirectory) {
  const outputFiles = await listFiles(join(consumerDirectory, "dist"));
  const cssFiles = outputFiles.filter((fileName) => fileName.endsWith(".css"));
  if (cssFiles.length === 0) {
    throw new Error("Vite consumer build did not emit a CSS bundle.");
  }
  const cssContent = (
    await Promise.all(cssFiles.map((fileName) => readFile(fileName, "utf8")))
  ).join("\n");
  for (const token of [
    "--nex-theme",
    "--nex-color-background",
    "--nex-color-primary",
  ]) {
    if (!cssContent.includes(token)) {
      throw new Error(
        `Consumer stylesheet does not contain public theme token ${token}.`,
      );
    }
  }
}

/**
 * Runs a command synchronously and raises an error for unsuccessful exits.
 *
 * @param command - Executable to launch.
 * @param args - Command-line arguments.
 * @param cwd - Working directory for the process.
 *
 * @throws {Error} When the command exits with a nonzero status.
 *
 * @returns No value; throws when the command exits unsuccessfully.
 */
function runCommand(command, args, cwd) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(
      `${command} ${args.join(" ")} failed in ${cwd}:\n${result.stdout}\n${result.stderr}`,
    );
  }
}

const isCliEntry =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;

if (isCliEntry) {
  try {
    process.exitCode = await verifyConsumer();
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  }
}
