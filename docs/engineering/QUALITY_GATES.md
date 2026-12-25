# Quality gates

`pnpm quality` is the canonical package validation sequence:

1. Check CSS, HTML, and shell comments independently of ESLint.
2. Run ESLint, including the directly loaded custom plugin, with zero tolerated
   warnings, and check strict TypeScript. `pnpm test:lint` runs focused custom
   RuleTester and integrity tests; the unit test gate also includes them.
3. Run Stylelint, semantic token checks, and dependency-cruiser.
4. Run all unit tests with coverage over every TypeScript and TSX source file;
   enforce 90% statements, lines, and functions plus 85% branches.
5. Keep browser automation prohibited; use the manual gallery for visual
   inspection.
6. Validate agent/skill documentation and formatting.
7. Build ESM, declarations, and CSS; inspect packed package contents.
8. Install the packed artifact into a temporary consumer and build/render it.

Pre-commit runs the focused source, lint, type, unit, and governance checks.
Pre-push and CI run the full canonical command. Failures are not suppressed or treated as
success. To remediate, reproduce the smallest failing check, fix the root
cause, run its focused test, and then rerun the canonical suite.

`pnpm lint` begins with `pnpm lint:governance`, which validates implementation
records and their linked `[Unreleased]` changelog entries. It also runs
`pnpm docs:check`, including the physical testing-infrastructure inventory,
before ESLint. The pre-commit hook
validates the staged Git-index snapshot; `commit-msg` runs Commitlint and
verifies the `Implementation` trailer against staged records. Pre-push retains
the full quality command and validates outgoing commit ranges. The existing
required `quality` CI job fetches full history and validates incoming commit
ranges before the quality pipeline. The release workflow validates the
checked-out record/changelog state before package quality and the existing
tag/version check. See
[implementation traceability](./IMPLEMENTATION_TRACEABILITY.md) for the
canonical lifecycle and message policy.

Future Nex JavaScript and TypeScript projects should use one directly
integrated project plugin when custom rules are needed. Reuse maintained rules
first; register, enable, document, and test custom rules. Keep repository,
CSS, graph, and package validation stay in their respective tools. Browser,
integration, E2E, and visual-regression automation is prohibited.
