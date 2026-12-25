---
name: component-testing
description: Verify Nex UI component contracts, accessible semantics, themes, and coverage with unit tests.
---

# Component testing

## Activation

Use for unit tests, interaction behavior, coverage, or accessible semantics.

## Implementation

1. Read the relevant component contract, unit tests, `vitest.config.ts`, and
   applicable `AGENTS.md` instructions.
2. Assert public behavior and accessible semantics rather than implementation
   details. Exercise meaningful variants, disabled/loading/invalid states,
   keyboard paths, theme preference, persistence, and error handling as
   applicable.
   For loading APIs, cover pending labels, disabled actions, decorative
   indicators, non-interactive skeleton layouts, determinate versus
   indeterminate progress, and reduced motion.
   Check initial, refresh, success, empty and error states for page examples;
   justify content-loading exceptions rather than defaulting to a spinner.
3. Keep test inputs, motion preference, theme, and content deterministic.
   Cover light, dark, system, and custom-brand behavior when observable through
   the component contract.
4. Add a regression test that fails for the defect being fixed. Preserve
   mandatory coverage thresholds and test discovery.
   Test stable slot structure and interaction state, but never treat jsdom
   dimensions as evidence of actual visual layout.

## Validation

Run the focused Vitest file and `pnpm test` with coverage. Do not add or run
Playwright, browser, E2E, integration, or visual-regression test suites.

## Remediation

When tests fail, inspect actual output and reproduce the expected contract.
Correct source or an incorrect assertion based on evidence. Do not use
`.skip`, `test.only`, relaxed coverage, screenshot replacement without review,
or suppressed errors.

## Definition of done

The regression is directly covered by unit tests with coverage gates intact.
Manually unverified browser behavior is reported as a limitation.
