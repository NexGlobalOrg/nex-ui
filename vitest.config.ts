import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Configures component tests in a browser-like DOM with coverage thresholds.
 *
 * @returns The Vitest configuration.
 */
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": new URL("./src", import.meta.url).pathname,
      "@showcase": new URL("./showcase/src", import.meta.url).pathname,
      "@scripts": new URL("./scripts", import.meta.url).pathname,
    },
  },
  test: {
    environment: "jsdom",
    maxWorkers: "50%",
    setupFiles: ["./tests/setup.ts"],
    include: [
      "src/**/*.test.{ts,tsx}",
      "showcase/src/**/*.test.{ts,tsx}",
      "tests/**/*.test.{ts,tsx}",
      "scripts/**/*.test.mjs",
      "packages/eslint-plugin-nex-ui/tests/**/*.test.mjs",
    ],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
      include: ["src/**/*.{ts,tsx}"],
      thresholds: {
        branches: 85,
        functions: 90,
        lines: 90,
        statements: 90,
      },
    },
  },
});
