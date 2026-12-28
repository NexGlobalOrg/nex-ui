import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { inspectThemeTokens } from "@scripts/design/validate-theme-tokens.mjs";

const completeTheme = `
:root, [data-nex-theme="light"] {
  --nex-color-background: #fff;
  --nex-color-foreground: #111;
}
[data-nex-theme="dark"] {
  --nex-color-background: #000;
  --nex-color-foreground: #fff;
}
`;
const primitives = `
:root { --nex-space-1: 0.25rem; }
`;

describe("theme token validation", () => {
  it("reports missing light and dark semantic tokens", () => {
    const findings = inspectThemeTokens(completeTheme, primitives);

    expect(findings).toContain(
      "The light theme is missing --nex-color-surface.",
    );
    expect(findings).toContain(
      "The dark theme is missing --nex-color-surface.",
    );
  });

  it("rejects hardcoded component colors and unresolved token references", () => {
    const componentStyle = {
      fileName: "button.module.css",
      source: ".button { color: #222; background: var(--nex-color-missing); }",
    };

    expect(
      inspectThemeTokens(completeTheme, primitives, [componentStyle]),
    ).toContain("button.module.css:1 uses a hardcoded color.");
    expect(
      inspectThemeTokens(completeTheme, primitives, [componentStyle]),
    ).toContain(
      "button.module.css:1 references undefined --nex-color-missing.",
    );
  });

  it("requires interactive tokens to derive from the primary brand token", () => {
    const staticBrandColors = `
:root, [data-nex-theme="light"] {
  --nex-color-primary: #18181b;
  --nex-color-primary-hover: #27272a;
  --nex-color-primary-active: #3f3f46;
  --nex-color-accent: #e4e4e7;
  --nex-color-accent-foreground: #18181b;
  --nex-color-focus-ring: #18181b;
  --nex-color-selection: #d4d4d8;
}
[data-nex-theme="dark"] {
  --nex-color-primary: #fafafa;
  --nex-color-primary-hover: #e4e4e7;
  --nex-color-primary-active: #d4d4d8;
  --nex-color-accent: #3f3f46;
  --nex-color-accent-foreground: #fafafa;
  --nex-color-focus-ring: #e4e4e7;
  --nex-color-selection: #52525b;
}
`;
    const findings = inspectThemeTokens(staticBrandColors, primitives);

    expect(findings).toContain(
      "The light theme's --nex-color-primary-hover must derive from --nex-color-primary.",
    );
    expect(findings).toContain(
      "The dark theme's --nex-color-focus-ring must derive from --nex-color-primary.",
    );
  });

  it("rejects theme-specific selectors and color-scheme media in component CSS", () => {
    const componentStyle = {
      fileName: "button.module.css",
      source: [
        "@media (prefers-color-scheme: dark) { .button { color: #fff; } }",
        '[data-nex-theme="dark"] .button { color: #fff; }',
      ].join("\n"),
    };
    const findings = inspectThemeTokens(completeTheme, primitives, [
      componentStyle,
    ]);

    expect(findings).toContain(
      "button.module.css:1 uses theme-specific component styling; use semantic tokens.",
    );
    expect(findings).toContain(
      "button.module.css:2 uses theme-specific component styling; use semantic tokens.",
    );
  });

  it("detects circular primitive and semantic token references", () => {
    const circularPrimitives = `
:root {
  --nex-space-1: var(--nex-space-2);
  --nex-space-2: var(--nex-space-1);
}
`;

    expect(inspectThemeTokens(completeTheme, circularPrimitives)).toContain(
      "Theme tokens contain a circular reference through --nex-space-1.",
    );
  });
});

describe("token architecture contract", () => {
  it("defines density, elevation, dimension, typography, and motion tokens used by components and theme configuration", () => {
    const primitives = readFileSync("src/tokens/primitives.css", "utf8");
    const requiredTokens = [
      "--nex-density-scale-comfortable",
      "--nex-density-scale-compact",
      "--nex-spacing-compact",
      "--nex-spacing-comfortable",
      "--nex-spacing-icon-text",
      "--nex-elevation-sm",
      "--nex-elevation-md",
      "--nex-shadow-sm",
      "--nex-shadow-md",
      "--nex-dialog-width-md",
      "--nex-popover-max-height",
      "--nex-control-indicator-size",
      "--nex-switch-track-width",
      "--nex-letter-spacing-wide",
      "--nex-line-height-none",
      "--nex-z-local",
      "--nex-motion-instant",
    ];
    for (const token of requiredTokens) {
      expect(primitives).toContain(`${token}:`);
    }
    expect(primitives).toContain("--nex-shadow-sm: var(--nex-elevation-sm);");
    expect(primitives).toContain("--nex-shadow-md: var(--nex-elevation-md);");
    expect(primitives).toContain(
      "--nex-motion-enter-duration: var(--nex-motion-normal);",
    );
    expect(primitives).toContain(
      "--nex-motion-delay-short: var(--nex-motion-stagger);",
    );
  });
});
