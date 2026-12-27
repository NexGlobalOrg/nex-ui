# Nex UI ESLint plugin

This private package is the single owner of Nex UI custom ESLint rules. Its
ES modules are loaded directly by `eslint.config.mjs`; neither the VS Code
ESLint extension nor `pnpm lint` needs a plugin build.

| Rule                                     | Scope and responsibility                                                                                      |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `nex-ui/meaningful-documentation`        | All linted JavaScript and TypeScript: reject empty, metadata-only, and known placeholder JSDoc summaries.     |
| `nex-ui/no-browser-native-validation`    | All linted source: reject native validation/dialog APIs and forms without `noValidate`.                       |
| `nex-ui/no-native-title-tooltips`        | Native and Nex UI controls: reject browser-managed `title` tooltips.                                          |
| `nex-ui/no-non-documentation-comments`   | All linted JavaScript and TypeScript: reject non-JSDoc comments and ESLint/TypeScript suppression directives. |
| `nex-ui/no-unauthorized-native-controls` | Source and tests: allow native controls only in their canonical Nex UI primitive implementations.             |
| `nex-ui/require-export-documentation`    | `src` and `tests` TypeScript: require JSDoc on exported declarations and public interface properties.         |

The maintained `eslint-plugin-jsdoc` rules require documentation on applicable
declarations, validate tag names and descriptions, and reject redundant type
annotations in TypeScript. The custom summary rule detects known structural
defects, not semantic accuracy or language; human review must compare prose
with implementation, callers, contracts, accessibility behavior, and tests.
Re-exports are not declarations. ESLint's `no-restricted-imports` owns static
relative and vendor import restrictions; `no-restricted-syntax` rejects
literal relative dynamic imports and requires. Dependency-cruiser owns
cross-file dependency graph checks. In test files, `no-restricted-syntax`
also rejects focused, skipped, conditional, and todo declarations using
recognized Vitest globals and literal member names. Dynamic property names
and renamed test imports are not resolved by these selectors.

The native-control ownership model authorizes semantic `button` markup only in
`Button` and `DropdownMenu` menu items, text inputs only in `TextInput`,
textarea markup only in `TextArea`,
file inputs only in `FileInput` and
`FileDropzone`, checkbox semantics only in
`Checkbox`, `Switch`, and `RadioGroup`, hidden form serialization only in
`Select` and `MultiSelect`, and native progress semantics only in `ProgressBar`.
The Switch implementation uses a named native checkbox with `role="switch"` and
owns its visual track and thumb. Other controls must compose these public
components.
Control rules run through `pnpm lint`; RuleTester covers authorized owners,
unauthorized elements, factory-call aliases, browser validation, and
title-tooltip cases.

Before creating a rule, evaluate existing maintained ESLint and installed
plugin rules. Add only a focused missing project policy under `src/rules`,
register it once in `src/index.js`, enable it as an error in the proper Flat
Config scope, document it here, and add RuleTester cases in `tests/rules`.
Run `pnpm test:lint` and `pnpm lint`; the full `pnpm test` and `pnpm quality`
also execute the rule and integrity tests. Use AST/parser services where
appropriate and offer fixes only when semantics are unchanged.

ESLint owns source-level JavaScript and TypeScript checks. The independent
comment scanner covers CSS, HTML, and shell; Stylelint, TypeScript,
dependency-cruiser, tests, and governance retain their separate boundaries.
