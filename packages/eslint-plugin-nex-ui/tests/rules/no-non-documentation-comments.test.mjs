import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("no-non-documentation-comments", () => {
  it("checks parsed comments and suppression directives", () => {
    const tester = new RuleTester({ languageOptions: { parser: tsParser } });
    tester.run(
      "no-non-documentation-comments",
      plugin.rules["no-non-documentation-comments"],
      {
        valid: [
          'const text = "// not a comment";',
          "/** Documented API. */ export const value = 1;",
          "/** The literal @ts-check is permitted. */ export const value = 1;",
        ],
        invalid: [
          {
            code: "// explanation\nconst value = 1;",
            errors: [{ messageId: "comment" }],
          },
          {
            code: "/* explanation */ const value = 1;",
            errors: [{ messageId: "comment" }],
          },
          {
            code: "/** @ts-ignore */ const value = 1;",
            errors: [{ messageId: "directive" }],
          },
          {
            code: "/** eslint-disable no-unused-vars */ const value = 1;",
            errors: [{ messageId: "directive" }],
          },
          {
            code: "/** eslint no-unused-vars: off */ const value = 1;",
            errors: [{ messageId: "directive" }],
          },
        ],
      },
    );
  });
});
