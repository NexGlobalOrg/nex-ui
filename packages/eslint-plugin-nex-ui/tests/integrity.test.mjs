import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { ESLint } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, expect, it } from "vitest";

import flatConfig from "../../../eslint.config.mjs";
import plugin from "../src/index.js";

const pluginRoot = join(process.cwd(), "packages/eslint-plugin-nex-ui");

describe("Nex UI plugin integrity", () => {
  it("registers, documents, tests, and enables each implementation", async () => {
    const rulesDirectory = join(pluginRoot, "src/rules");
    const categories = await readdir(rulesDirectory, { withFileTypes: true });
    const implementationNames = [];

    for (const category of categories) {
      if (!category.isDirectory()) continue;
      const files = await readdir(join(rulesDirectory, category.name));
      for (const file of files) {
        expect(file).toMatch(/\.js$/);
        implementationNames.push(file.slice(0, -3));
      }
    }

    const registeredNames = Object.keys(plugin.rules);
    expect(new Set(implementationNames).size).toBe(implementationNames.length);
    expect(implementationNames.sort()).toEqual([...registeredNames].sort());
    const testFiles = await readdir(join(pluginRoot, "tests/rules"));
    expect(testFiles.sort()).toEqual(
      registeredNames.map((name) => `${name}.test.mjs`).sort(),
    );

    const entry = await readFile(join(pluginRoot, "src/index.js"), "utf8");
    const ast = tsParser.parse(entry, {
      sourceType: "module",
      ecmaVersion: "latest",
    });
    const exported = ast.body.find(
      (node) => node.type === "ExportDefaultDeclaration",
    );
    const rules = exported.declaration.properties.find(
      (property) => property.key.name === "rules",
    );
    const declaredNames = rules.value.properties.map(
      (property) => property.key.value,
    );
    expect(new Set(declaredNames).size).toBe(declaredNames.length);
    expect(declaredNames.sort()).toEqual([...registeredNames].sort());

    const readme = await readFile(join(pluginRoot, "README.md"), "utf8");
    const eslint = new ESLint();
    const sourceConfig = await eslint.calculateConfigForFile("src/index.ts");
    const testConfig = await eslint.calculateConfigForFile("tests/example.ts");
    const toolingConfig =
      await eslint.calculateConfigForFile("eslint.config.mjs");
    for (const name of registeredNames) {
      expect(plugin.rules[name].meta.docs.description).toBeTruthy();
      expect(readme).toContain(`nex-ui/${name}`);
      expect(
        await readFile(
          join(pluginRoot, `tests/rules/${name}.test.mjs`),
          "utf8",
        ),
      ).toContain(name);
      expect(sourceConfig.rules[`nex-ui/${name}`][0]).toBe(2);
      expect(testConfig.rules[`nex-ui/${name}`][0]).toBe(2);
      if (name === "no-non-documentation-comments") {
        expect(toolingConfig.rules[`nex-ui/${name}`][0]).toBe(2);
      }
      expect(
        sourceConfig.plugins["nex-ui"].rules[name].meta.docs.description,
      ).toBe(plugin.rules[name].meta.docs.description);
    }
    for (const entry of flatConfig) {
      for (const [id, setting] of Object.entries(entry.rules ?? {})) {
        if (!id.startsWith("nex-ui/")) continue;
        expect(registeredNames).toContain(id.slice("nex-ui/".length));
        expect(Array.isArray(setting) ? setting[0] : setting).toBe("error");
      }
    }
  });

  it("uses native import restrictions in both source scopes", async () => {
    const eslint = new ESLint();
    for (const filePath of [
      "src/example.ts",
      "src/adapters/icon-adapter.tsx",
      "tests/example.ts",
    ]) {
      for (const code of [
        'import "./module";',
        'export * from "../module";',
        'export { value } from ".private";',
      ]) {
        const [result] = await eslint.lintText(code, { filePath });
        expect(
          result.messages.some(
            (message) => message.ruleId === "no-restricted-imports",
          ),
        ).toBe(true);
      }
      const [result] = await eslint.lintText('import "@/module";', {
        filePath,
      });
      expect(
        result.messages.some(
          (message) => message.ruleId === "no-restricted-imports",
        ),
      ).toBe(false);
      for (const code of ['import("./module");', 'require("../module");']) {
        const [dynamic] = await eslint.lintText(code, { filePath });
        expect(
          dynamic.messages.some(
            (message) => message.ruleId === "no-restricted-syntax",
          ),
        ).toBe(true);
      }
    }
  });

  it("rejects focused and disabled tests without restricting unrelated members", async () => {
    const eslint = new ESLint();
    for (const filePath of [
      "src/example.test.ts",
      "tests/example.ts",
      "scripts/example.test.mjs",
      "packages/eslint-plugin-nex-ui/tests/example.test.mjs",
    ]) {
      for (const code of [
        'test.only("case", () => {});',
        'it["skip"]("case", () => {});',
        'describe.concurrent.skip("suite", () => {});',
        'test.skipIf(condition)("case", () => {});',
        'test.runIf(condition)("case", () => {});',
        'test.todo("case");',
      ]) {
        const [result] = await eslint.lintText(code, { filePath });
        expect(
          result.messages.some(
            (message) => message.ruleId === "no-restricted-syntax",
          ),
          `${filePath}: ${code}`,
        ).toBe(true);
      }
      for (const code of [
        'test("case", () => {});',
        'test.each(values)("case", () => {});',
        'test[skip]("case", () => {});',
        'options.skip("case");',
        "fit(data);",
        'const example = "test.only";',
      ]) {
        const [result] = await eslint.lintText(code, { filePath });
        expect(
          result.messages.some(
            (message) => message.ruleId === "no-restricted-syntax",
          ),
          `${filePath}: ${code}`,
        ).toBe(false);
      }
    }

    const [source] = await eslint.lintText("test.only();", {
      filePath: "src/example.ts",
    });
    expect(
      source.messages.some(
        (message) => message.ruleId === "no-restricted-syntax",
      ),
    ).toBe(false);
  });

  it("reports and clears diagnostics for supported source extensions", async () => {
    const eslint = new ESLint();
    for (const filePath of [
      "scripts/example.js",
      "scripts/example.jsx",
      "scripts/example.mts",
      "scripts/example.d.mts",
    ]) {
      const code = filePath.endsWith(".jsx")
        ? "const value = <div />;"
        : "const value = 1;";
      const [invalid] = await eslint.lintText(`// note\n${code}`, { filePath });
      expect(
        invalid.messages.some(
          (message) =>
            message.ruleId === "nex-ui/no-non-documentation-comments",
        ),
      ).toBe(true);
      expect(invalid.messages.some((message) => message.fatal)).toBe(false);
      const [valid] = await eslint.lintText(`/** Description. */\n${code}`, {
        filePath,
      });
      expect(
        valid.messages.some(
          (message) =>
            message.ruleId === "nex-ui/no-non-documentation-comments",
        ),
      ).toBe(false);
    }
  });
  it("enforces standard documentation completeness and informative-summary rules", async () => {
    const eslint = new ESLint();
    const configuration = await eslint.calculateConfigForFile("src/example.ts");
    for (const ruleId of [
      "jsdoc/informative-docs",
      "jsdoc/require-throws",
      "jsdoc/require-throws-description",
      "jsdoc/require-template",
      "jsdoc/require-template-description",
    ]) {
      const configuredRule = configuration?.rules[ruleId];
      const severity = Array.isArray(configuredRule)
        ? configuredRule[0]
        : configuredRule;
      expect(severity).toBe(2);
    }

    const [invalid] = await eslint.lintText(
      [
        "/**",
        " * Validates a supplied input.",
        " *",
        " * @param name - Attribute name.",
        " * @returns Nothing; validation completes without a value.",
        " */",
        "function formatSnippetAttribute<T>(name: T): void {",
        '  throw new Error("invalid");',
        "}",
      ].join("\n"),
      { filePath: "src/example.ts" },
    );
    const invalidRuleIds = invalid.messages.map((message) => message.ruleId);
    expect(invalidRuleIds).toContain("jsdoc/informative-docs");
    expect(invalidRuleIds).toContain("jsdoc/require-throws");
    expect(invalidRuleIds).toContain("jsdoc/require-template");

    const [valid] = await eslint.lintText(
      [
        "/**",
        " * Returns a supplied label after checking that it is nonempty.",
        " *",
        " * @typeParam T - Caller-supplied label type.",
        " * @param value - Label preserved in the returned result.",
        " * @throws {Error} When the supplied label is empty.",
        " * @returns The supplied label unchanged.",
        " */",
        "function retainLabel<T extends string>(value: T): T {",
        '  if (value.length === 0) throw new Error("empty label");',
        "  return value;",
        "}",
      ].join("\n"),
      { filePath: "src/example.ts" },
    );
    const validRuleIds = valid.messages.map((message) => message.ruleId);
    expect(validRuleIds).not.toContain("jsdoc/informative-docs");
    expect(validRuleIds).not.toContain("jsdoc/require-throws");
    expect(validRuleIds).not.toContain("jsdoc/require-template");
  });
});
