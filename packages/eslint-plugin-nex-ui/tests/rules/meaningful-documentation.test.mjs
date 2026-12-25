import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("meaningful-documentation", () => {
  it("accepts useful summaries and reports weak documentation", () => {
    const tester = new RuleTester({ languageOptions: { parser: tsParser } });
    tester.run(
      "meaningful-documentation",
      plugin.rules["meaningful-documentation"],
      {
        valid: [
          "/** Email address used to route the envelope to its recipient. */",
          `/**
           * Keeps API response parsing separate from view rendering.
           * @remarks
           * The adapter is the only layer that knows the transport shape.
           */`,
          'const description = "/** Format: email */";',
        ],
        invalid: [
          {
            code: "/** */ const value = 1;",
            errors: [{ messageId: "missingSummary" }],
          },
          {
            code: "/** Format: email */ const value = 1;",
            errors: [{ messageId: "metadataOnly" }],
          },
          {
            code: "/** @enum {string} */ type State = 'ready';",
            errors: [{ messageId: "metadataOnly" }],
          },
          {
            code: "/** @description Envelope status */ type State = 'ready';",
            errors: [{ messageId: "metadataOnly" }],
          },
          {
            code: "/** Returns the result. */ function getValue() {}",
            errors: [{ messageId: "placeholder" }],
          },
          {
            code: "/** Constructor. */ class Envelope {}",
            errors: [{ messageId: "placeholder" }],
          },
          {
            code: "/** Initialize variables. */ const value = 1;",
            errors: [{ messageId: "placeholder" }],
          },
        ],
      },
    );
  });
});
