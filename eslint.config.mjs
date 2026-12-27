import js from "@eslint/js";
import globals from "globals";
import jsdoc from "eslint-plugin-jsdoc";
import tseslint from "typescript-eslint";

import nexUiPlugin from "./packages/eslint-plugin-nex-ui/src/index.js";

const relativeImportRestriction = {
  regex: "^\\.",
  message: "Use a package-local @/ alias instead of a relative source import.",
};
const relativeImportSyntaxRestrictions = [
  {
    selector: "ImportExpression[source.value=/^\\./]",
    message:
      "Use a package-local @/ alias instead of a relative source import.",
  },
  {
    selector: "CallExpression[callee.name='require'][arguments.0.value=/^\\./]",
    message:
      "Use a package-local @/ alias instead of a relative source import.",
  },
];
const testControlRestrictions = [
  {
    selector:
      "MemberExpression[computed=false][property.name=/^(only|skip|skipIf|runIf|todo)$/] Identifier.object[name=/^(describe|suite|test|it)$/]",
    message: "Do not focus, skip, or conditionally disable tests.",
  },
  {
    selector:
      "MemberExpression[computed=true][property.value=/^(only|skip|skipIf|runIf|todo)$/] Identifier.object[name=/^(describe|suite|test|it)$/]",
    message: "Do not focus, skip, or conditionally disable tests.",
  },
];
const jsdocRules = Object.fromEntries(
  Object.entries(jsdoc.configs["flat/recommended-tsdoc-error"].rules).filter(
    ([ruleName]) => ruleName !== "jsdoc/no-types",
  ),
);

/**
 * Enforces source comment, import-boundary, and TypeScript quality policies.
 *
 * @remarks
 * Flat configuration disables inline overrides and keeps warnings fatal.
 *
 * @returns The repository ESLint configuration.
 */
export default tseslint.config(
  {
    ignores: [
      "**/node_modules/**",
      "**/dist/**",
      "**/coverage/**",
      "**/storybook-static/**",
      "**/*.d.css.ts",
    ],
  },
  {
    linterOptions: {
      noInlineConfig: true,
      reportUnusedDisableDirectives: "error",
      reportUnusedInlineConfigs: "error",
    },
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{cjs,js,jsx,mjs,mts,ts,tsx}"],
    languageOptions: {
      parserOptions: { ecmaFeatures: { jsx: true } },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      jsdoc,
      "nex-ui": nexUiPlugin,
    },
    rules: {
      "nex-ui/meaningful-documentation": "error",
      "nex-ui/no-browser-native-validation": "error",
      "nex-ui/no-native-title-tooltips": "error",
      "nex-ui/no-non-documentation-comments": "error",
      "nex-ui/no-unauthorized-native-controls": "error",
      "no-constant-binary-expression": "error",
      "no-nested-ternary": "error",
    },
  },
  {
    files: ["**/*.{cjs,js,jsx,mjs,mts,ts,tsx}"],
    plugins: {
      jsdoc,
    },
    settings: {
      jsdoc: {
        mode: "typescript",
        tagNamePreference: {
          template: "typeParam",
        },
      },
    },
    rules: {
      ...jsdocRules,
      "jsdoc/informative-docs": "error",
      "jsdoc/require-description-complete-sentence": "error",
      "jsdoc/require-throws": "error",
      "jsdoc/require-throws-description": "error",
      "jsdoc/require-template": "error",
      "jsdoc/require-template-description": "error",
      "jsdoc/check-tag-names": [
        "error",
        {
          definedTags: [
            "accessibility",
            "complexity",
            "defaultValue",
            "invariants",
            "postconditions",
            "preconditions",
            "security",
            "sideEffects",
          ],
        },
      ],
      "jsdoc/require-jsdoc": [
        "error",
        {
          require: {
            ClassDeclaration: true,
            ClassExpression: true,
            FunctionDeclaration: true,
            MethodDefinition: true,
          },
          contexts: [
            "PropertyDefinition",
            "TSEnumDeclaration",
            "TSEnumMember",
            "TSInterfaceDeclaration",
            "TSMethodSignature",
            "TSPropertySignature",
            "TSTypeAliasDeclaration",
            "VariableDeclarator > ArrowFunctionExpression",
            "VariableDeclarator > FunctionExpression",
          ],
          enableFixer: false,
          exemptEmptyConstructors: false,
          exemptEmptyFunctions: false,
        },
      ],
      "jsdoc/require-returns-check": "off",
      "jsdoc/require-returns": [
        "error",
        { forceRequireReturn: true, forceReturnsWithAsync: true },
      ],
      "jsdoc/require-returns-description": "error",
      "jsdoc/require-param": [
        "error",
        {
          checkDestructuredRoots: false,
          enableFixer: false,
          interfaceExemptsParamsCheck: true,
        },
      ],
      "jsdoc/tag-lines": ["error", "any", { startLines: 1 }],
    },
  },
  {
    files: ["**/*.{ts,tsx,mts,cts}"],
    rules: {
      "jsdoc/check-param-names": [
        "error",
        {
          checkDestructured: false,
          enableFixer: false,
        },
      ],
      "jsdoc/no-types": "error",
    },
  },
  {
    files: [
      "src/**/*.{ts,tsx}",
      "tests/**/*.{ts,tsx}",
      "showcase/**/*.{ts,tsx}",
    ],
    rules: {
      "nex-ui/require-export-documentation": "error",
      "no-restricted-syntax": ["error", ...relativeImportSyntaxRestrictions],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            relativeImportRestriction,
            {
              group: ["@nexsignvault/*"],
              message: "Nex UI must not depend on NexSignVault packages.",
            },
            {
              group: ["lucide-react"],
              message:
                "Use the Nex UI Icon interface; only the icon adapter imports Lucide.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [
      "src/**/*.{test,spec}.{cjs,js,jsx,mjs,mts,ts,tsx}",
      "showcase/**/*.{test,spec}.{cjs,js,jsx,mjs,mts,ts,tsx}",
      "tests/**/*.{cjs,js,jsx,mjs,mts,ts,tsx}",
    ],
    rules: {
      "no-restricted-syntax": [
        "error",
        ...relativeImportSyntaxRestrictions,
        ...testControlRestrictions,
      ],
    },
  },
  {
    files: [
      "scripts/**/*.{test,spec}.{cjs,js,jsx,mjs,mts,ts,tsx}",
      "packages/**/tests/**/*.{cjs,js,jsx,mjs,mts,ts,tsx}",
    ],
    rules: {
      "no-restricted-syntax": ["error", ...testControlRestrictions],
    },
  },
  {
    files: ["src/adapters/icon-adapter.tsx"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            relativeImportRestriction,
            {
              group: ["@nexsignvault/*"],
              message: "Nex UI must not depend on NexSignVault packages.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["showcase/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            relativeImportRestriction,
            {
              group: [
                "@/components/**",
                "@/adapters/**",
                "@/accessibility/**",
                "@/motion/**",
                "@/providers/**",
                "@/themes/**",
                "@/tokens/**",
                "@/showcase/**",
              ],
              message:
                "Showcase code must consume Nex UI only through public package entry points.",
            },
            {
              group: ["@nexsignvault/*"],
              message: "Nex UI must not depend on NexSignVault packages.",
            },
            {
              group: ["lucide-react"],
              message:
                "Use the Nex UI Icon interface; only the icon adapter imports Lucide.",
            },
          ],
        },
      ],
    },
  },
);
