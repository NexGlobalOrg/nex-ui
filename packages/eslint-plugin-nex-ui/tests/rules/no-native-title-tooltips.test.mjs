import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("no-native-title-tooltips", () => {
  it("allows accessible labels and non-interactive title props", () => {
    const tester = new RuleTester({
      languageOptions: {
        parser: tsParser,
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    });
    tester.run(
      "no-native-title-tooltips",
      plugin.rules["no-native-title-tooltips"],
      {
        valid: [
          '<IconButton aria-label="Search" />',
          '<Dialog title="Envelope details" />',
          '<EmptyState title="No results" />',
        ],
        invalid: [
          {
            code: '<button title="Search" />',
            errors: [{ messageId: "forbidden" }],
          },
          {
            code: '<Button title="Save" />',
            errors: [{ messageId: "forbidden" }],
          },
          {
            code: "<IconButton title={label} aria-label={label} />",
            errors: [{ messageId: "forbidden" }],
          },
        ],
      },
    );
  });
});
