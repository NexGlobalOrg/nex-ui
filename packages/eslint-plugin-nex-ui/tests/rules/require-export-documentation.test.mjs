import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("require-export-documentation", () => {
  it("checks declarations and public interface properties", () => {
    const tester = new RuleTester({ languageOptions: { parser: tsParser } });
    tester.run(
      "require-export-documentation",
      plugin.rules["require-export-documentation"],
      {
        valid: [
          "/** Public action. */ export function run(): void {}",
          "/** Public contract. */ export interface Props { /** Accessible name. */ label: string; }",
          "const internal = 1; export { internal };",
        ],
        invalid: [
          {
            code: "export function run(): void {}",
            errors: [{ messageId: "declaration" }],
          },
          {
            code: "/** Contract. */ export interface Props { label: string; }",
            errors: [{ messageId: "property" }],
          },
          {
            code: "export interface Props { label: string; }",
            errors: [{ messageId: "declaration" }, { messageId: "property" }],
          },
          {
            code: "export default class Thing {}",
            errors: [{ messageId: "declaration" }],
          },
          {
            code: "/** */ export const value = 1;",
            errors: [{ messageId: "declaration" }],
          },
          {
            code: "/** TODO */ export const value = 1;",
            errors: [{ messageId: "declaration" }],
          },
        ],
      },
    );
  });
});
