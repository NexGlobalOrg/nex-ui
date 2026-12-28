import { RuleTester } from "eslint";
import tsParser from "@typescript-eslint/parser";
import { describe, it } from "vitest";

import plugin from "../../src/index.js";

describe("no-unauthorized-native-controls", () => {
  it("allows canonical owners and reports native controls in consumers", () => {
    const tester = new RuleTester({
      languageOptions: {
        parser: tsParser,
        parserOptions: { ecmaFeatures: { jsx: true } },
      },
    });
    tester.run(
      "no-unauthorized-native-controls",
      plugin.rules["no-unauthorized-native-controls"],
      {
        valid: [
          {
            code: "function renderButton() { return <button />; }",
            filename: "/workspace/src/components/actions/button.component.tsx",
          },
          {
            code: "function renderTextInput() { return <input />; }",
            filename:
              "/workspace/src/components/inputs/text-input.component.tsx",
          },
          {
            code: "function renderTextArea() { return <textarea />; }",
            filename:
              "/workspace/src/components/inputs/text-area.component.tsx",
          },
          {
            code: 'function DropdownMenuContent() { return <button role="menuitem" />; }',
            filename:
              "/workspace/src/components/overlays/dropdown-menu.component.tsx",
          },
          {
            code: 'function renderFileInput() { return <input type="file" />; }',
            filename:
              "/workspace/src/components/inputs/file-input.component.tsx",
          },
          {
            code: 'function renderFileDropzone() { return <input type="file" />; }',
            filename:
              "/workspace/src/components/inputs/file-dropzone.component.tsx",
          },
          {
            code: 'function renderCheckbox() { return <input type="checkbox" />; }',
            filename: "/workspace/src/components/inputs/checkbox.component.tsx",
          },
          {
            code: 'function Switch() { return <input type="checkbox" role="switch" />; }',
            filename: "/workspace/src/components/inputs/switch.component.tsx",
          },
          {
            code: 'const Component = forwardRef(function Switch() { return <input type="checkbox" role="switch" />; });',
            filename: "/workspace/src/components/inputs/switch.component.tsx",
          },
          {
            code: 'function RadioGroup() { return <input type="radio" />; }',
            filename:
              "/workspace/src/components/inputs/radio-group.component.tsx",
          },
          {
            code: 'function AsyncSelect() { return <input type="hidden" />; }',
            filename:
              "/workspace/src/components/inputs/async-select.component.tsx",
          },
          {
            code: 'function Select() { return <input type="hidden" />; }',
            filename: "/workspace/src/components/inputs/select.component.tsx",
          },
          {
            code: 'function MultiSelect() { return <input type="hidden" />; }',
            filename:
              "/workspace/src/components/inputs/multi-select.component.tsx",
          },
          {
            code: "function ProgressBar() { return <progress />; }",
            filename:
              "/workspace/src/components/feedback/progress-bar.component.tsx",
          },
          'const description = "<button>";',
        ],
        invalid: [
          {
            code: "function Page() { return <button />; }",
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: "function Page() { return <textarea />; }",
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: "function Other() { return <textarea />; }",
            filename:
              "/workspace/src/components/inputs/text-area.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function Other() { return <button role="menuitem" />; }',
            filename:
              "/workspace/src/components/overlays/dropdown-menu.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: "const NativeButton = 'button'; function Page() { return <NativeButton />; }",
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'import { createElement as makeElement } from "react"; makeElement("select");',
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'import React from "react"; React.createElement("textarea");',
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function AsyncSelect() { return <input type="text" />; }',
            filename:
              "/workspace/src/components/inputs/async-select.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function Select() { return <input type="text" />; }',
            filename: "/workspace/src/components/inputs/select.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function renderFileInput() { return <input type="text" />; }',
            filename:
              "/workspace/src/components/inputs/file-input.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function Page() { return <input type="file" />; }',
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function renderCheckbox() { return <input type="text" />; }',
            filename: "/workspace/src/components/inputs/checkbox.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function RadioGroup() { return <input type="checkbox" />; }',
            filename:
              "/workspace/src/components/inputs/radio-group.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: 'function MultiSelect() { return <input type="checkbox" />; }',
            filename:
              "/workspace/src/components/inputs/multi-select.component.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
          {
            code: "function Page() { return <progress />; }",
            filename: "/workspace/src/pages/page.tsx",
            errors: [{ messageId: "unauthorized" }],
          },
        ],
      },
    );
  });
});
