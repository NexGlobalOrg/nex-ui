import { copyFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

/**
 * Groups stable showcase dependencies into cacheable production chunks.
 *
 * @remarks
 * Documentation content changes frequently while React, Floating UI, icons
 * and syntax highlighting remain stable, improving repeat-visit caching while
 * keeping the documentation application chunk below the advisory limit.
 *
 * @param id - Module identifier resolved by Rollup.
 *
 * @returns Vendor chunk name, or undefined to retain default splitting.
 */
function getShowcaseManualChunk(id: string): string | undefined {
  const isNodeModule = id.includes("/node_modules/");
  if (!isNodeModule) {
    return undefined;
  }
  const isReact =
    id.includes("/node_modules/react/") ||
    id.includes("/node_modules/react-dom/") ||
    id.includes("/node_modules/scheduler/");
  if (isReact) {
    return "react-vendor";
  }
  const isFloating =
    id.includes("@floating-ui") || id.includes("/node_modules/tabbable/");
  if (isFloating) {
    return "floating-vendor";
  }
  const isIcons = id.includes("lucide-react");
  if (isIcons) {
    return "icon-vendor";
  }
  const isHighlighting = id.includes("sugar-high");
  if (isHighlighting) {
    return "code-vendor";
  }
  return undefined;
}

/**
 * Default production base path for the GitHub Pages project site.
 *
 * @remarks
 * The site is published at `https://nexglobalorg.github.io/nex-ui/`.
 */
const defaultShowcaseBasePath = "/nex-ui/";

/**
 * Resolves the Vite base path for the current command and environment.
 *
 * @param isServeCommand - Whether Vite is running the development server.
 * @returns Base path with a leading and trailing slash.
 */
function resolveShowcaseBasePath(isServeCommand: boolean): string {
  if (isServeCommand) {
    return "/";
  }
  const configured =
    process.env["SHOWCASE_BASE_PATH"] ?? defaultShowcaseBasePath;
  const trimmed = configured.trim();
  if (trimmed === "" || trimmed === "/") {
    return "/";
  }
  const withLeadingSlash = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return withLeadingSlash.endsWith("/")
    ? withLeadingSlash
    : `${withLeadingSlash}/`;
}

/**
 * Copies the production entry document to GitHub Pages' 404 fallback path.
 *
 * @remarks
 * GitHub Pages serves `404.html` for unknown deep-link paths, allowing the
 * client-side router to render the requested route after a reload.
 *
 * @returns Vite build plugin that writes the fallback and disables Jekyll.
 */
function getShowcasePagesFallbackPlugin(): Plugin {
  return {
    name: "showcase-pages-fallback",
    apply: "build",
    closeBundle() {
      const outputDirectory = fileURLToPath(
        new URL("./dist/", import.meta.url),
      );
      copyFileSync(
        `${outputDirectory}index.html`,
        `${outputDirectory}404.html`,
      );
      writeFileSync(`${outputDirectory}.nojekyll`, "");
    },
  };
}

/**
 * Serves and builds the independently runnable component showcase.
 *
 * @returns The Vite configuration rooted at the showcase directory.
 */
export default defineConfig(({ command }) => ({
  root: fileURLToPath(new URL(".", import.meta.url)),
  base: resolveShowcaseBasePath(command === "serve"),
  plugins: [react(), getShowcasePagesFallbackPlugin()],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("../src", import.meta.url)),
      "@showcase": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: getShowcaseManualChunk,
      },
    },
  },
}));
