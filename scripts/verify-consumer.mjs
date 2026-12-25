import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { fileURLToPath } from "node:url";

const packageRoot = fileURLToPath(new URL("../", import.meta.url));
const packageManager = "pnpm";

/**
 * Builds and renders the packed Nex UI artifact in an isolated Vite consumer.
 *
 * @returns Nonzero when installation, type checking, or bundling fails.
 */
async function verifyConsumer() {
  const temporaryDirectory = await mkdtemp(join(tmpdir(), "nex-ui-consumer-"));
  const consumerDirectory = join(temporaryDirectory, "consumer");

  try {
    const archivePath = await createPackageArchive(temporaryDirectory);

    await writeConsumerFiles(consumerDirectory, archivePath);
    runCommand(
      packageManager,
      [
        "install",
        "--prefer-offline",
        "--ignore-scripts",
        "--reporter=append-only",
      ],
      consumerDirectory,
    );
    runCommand(packageManager, ["exec", "tsc", "--noEmit"], consumerDirectory);
    runCommand(packageManager, ["exec", "vite", "build"], consumerDirectory);

    const packageMetadata = JSON.parse(
      await readFile(join(packageRoot, "package.json"), "utf8"),
    );
    const archive = await readdir(temporaryDirectory).then((files) =>
      files.find((fileName) => fileName.endsWith(".tgz")),
    );

    console.log(
      `Verified ${packageMetadata.name}@${packageMetadata.version} from packed artifact in an isolated unit-build consumer (${archive}).`,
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
    packageRoot,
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
 * @param archivePath - Local package archive installed by the consumer.
 * @returns Resolves after the consumer files have been written.
 */
async function writeConsumerFiles(consumerDirectory, archivePath) {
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
          "@gabrielalmeidaflores/nex-ui": `file:${archivePath}`,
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
      'import { Button, MultiSelect, SkeletonGrid, SkeletonList, SkeletonRegion, SkeletonTable, SkeletonText, Switch, TextInput, ThemeProvider, ThemeSwitcher, type MultiSelectOption } from "@gabrielalmeidaflores/nex-ui";',
      'import "@gabrielalmeidaflores/nex-ui/styles.css";',
      "",
      'const statusOptions: readonly MultiSelectOption<"draft" | "sent">[] = [',
      '  { label: "Draft", value: "draft" },',
      '  { label: "Sent", value: "sent" },',
      "];",
      "",
      "const application = createElement(",
      "  ThemeProvider,",
      '  { initialMode: "light", storage: null },',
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
 * Runs a command synchronously and raises an error for unsuccessful exits.
 *
 * @param command - Executable to launch.
 * @param args - Command-line arguments.
 * @param cwd - Working directory for the process.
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

try {
  process.exitCode = await verifyConsumer();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
