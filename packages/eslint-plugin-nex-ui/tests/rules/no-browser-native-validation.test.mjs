import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("no-browser-native-validation", () => {
  it("requires application-owned form feedback and dialog behavior", () => {
    const tester = new RuleTester({
      languageOptions: {
        parser: tsParser,
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    });
    tester.run(
      "no-browser-native-validation",
      plugin.rules["no-browser-native-validation"],
      {
        valid: [
          "<form noValidate />",
          "<form noValidate={true} />",
          "<section />",
          "toast('Saved');",
        ],
        invalid: [
          {
            code: "<form />",
            errors: [{ messageId: "missingNoValidate" }],
          },
          {
            code: "<form noValidate={false} />",
            errors: [{ messageId: "missingNoValidate" }],
          },
          {
            code: "window.alert('Saved');",
            errors: [{ messageId: "browserDialog" }],
          },
          {
            code: "globalThis.confirm('Continue?');",
            errors: [{ messageId: "browserDialog" }],
          },
          {
            code: "form.reportValidity();",
            errors: [{ messageId: "browserValidation" }],
          },
          {
            code: "input.setCustomValidity('Invalid');",
            errors: [{ messageId: "browserValidation" }],
          },
        ],
      },
    );
  });
});
