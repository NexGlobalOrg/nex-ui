# Dependency registry

Every direct runtime, peer, and development dependency is listed below. Exact
versions and SPDX license identifiers were verified from installed package
metadata and cross-checked against `pnpm licenses list`. The package does not
re-export vendor-specific types.

| Package                           | Version   | Responsibility                           | License / import boundary                        |
| --------------------------------- | --------- | ---------------------------------------- | ------------------------------------------------ |
| `react`                           | `18.3.1`  | UI framework peer                        | MIT; application peer, externalized              |
| `react-dom`                       | `18.3.1`  | DOM renderer peer                        | MIT; application peer, externalized              |
| `lucide-react`                    | `0.468.0` | SVG icon implementations                 | ISC; only `src/adapters/icon-adapter.tsx`        |
| `@floating-ui/react`              | `0.27.20` | Anchored overlay positioning and focus   | MIT; only `src/adapters/floating-ui-adapter.tsx` |
| `@typescript-eslint/parser`       | `8.77.0`  | ESLint rule tests and TypeScript AST     | MIT; quality tooling                             |
| `husky`                           | `9.1.7`   | Pre-commit and pre-push integration      | MIT; Git hooks only                              |
| `@testing-library/react`          | `16.3.3`  | Observable React component tests         | MIT; tests only                                  |
| `@testing-library/user-event`     | `14.6.1`  | User interaction simulation              | MIT; tests only                                  |
| `@testing-library/jest-dom`       | `8.0.0`   | DOM assertions                           | MIT; tests only                                  |
| `@types/node`                     | `24.19.5` | Node.js declaration types                | MIT; build and tests                             |
| `@types/react`                    | `18.3.18` | React declaration types                  | MIT; build and tests                             |
| `@types/react-dom`                | `18.3.5`  | React DOM declaration types              | MIT; build and tests                             |
| `@vitejs/plugin-react`            | `5.2.0`   | React transform for Vite                 | MIT; build and gallery                           |
| `@vitest/coverage-v8`             | `5.1.2`   | V8 coverage provider                     | MIT; tests only                                  |
| `@eslint/js`                      | `9.39.5`  | ESLint recommended rules                 | MIT; quality tooling                             |
| `globals`                         | `17.15.1` | ESLint environment globals               | MIT; quality tooling                             |
| `jsdom`                           | `31.3.0`  | Browser-like unit-test environment       | MIT; tests only                                  |
| `postcss`                         | `8.5.35`  | CSS token and comment parsing            | MIT; quality tooling                             |
| `parse5`                          | `8.1.1`   | HTML comment parsing                     | MIT; quality tooling                             |
| `typescript`                      | `5.9.3`   | Strict compile and declarations          | Apache-2.0; build tool                           |
| `typescript-eslint`               | `8.77.0`  | ESLint TypeScript parser/configuration   | MIT; quality tooling                             |
| `eslint`                          | `9.39.5`  | Flat-config lint                         | MIT; quality tool                                |
| `eslint-plugin-jsdoc`             | `65.3.16` | JSDoc documentation lint rules           | MIT; quality tooling                             |
| `vite`                            | `7.3.8`   | ESM/CSS package build and gallery        | MIT; build tool                                  |
| `vitest`                          | `5.1.2`   | Unit and coverage runner                 | MIT; tests only                                  |
| `stylelint`                       | `18.2.0`  | CSS validation                           | MIT; quality tool                                |
| `dependency-cruiser`              | `18.9.1`  | Dependency boundary validation           | MIT; quality tool                                |
| `stylelint-config-standard`       | `41.1.0`  | Standard CSS lint rules                  | MIT; quality tool                                |
| `@commitlint/cli`                 | `21.3.0`  | Conventional Commit message validation   | MIT; quality tooling                             |
| `@commitlint/config-conventional` | `21.3.0`  | Conventional Commit rule configuration   | MIT; quality tooling                             |
| `release-please`                  | `17.13.1` | Automated semantic release planning      | Apache-2.0; release automation                   |
| `sugar-high`                      | `2.8.2`   | Showcase source-code syntax highlighting | MIT; showcase adapter only                       |
| `yaml`                            | `2.9.1`   | YAML parsing for governance tooling      | ISC; quality tooling                             |
| `prettier`                        | `3.10.3`  | Source and documentation formatting      | MIT; quality tool                                |

Other direct development dependencies provide the ESLint TypeScript parser and
plugin, React typings, Vite React integration, coverage provider, jsdom,
Prettier, and the standard Stylelint ruleset. Recheck exact transitive
versions/licenses whenever the lockfile changes. No other external UI
primitives are installed; Radix, React Aria, React DayPicker, TanStack Table,
Sonner, and dnd-kit remain deferred because current consumers do not require
those capabilities yet. Floating UI is isolated behind the positioning
adapter, and its types are not re-exported by the package.

The workspace pins Rollup `4.59.0` in `pnpm-workspace.yaml` to keep Vite's
transitive bundler at a version that includes the published security fixes.
After updating PostCSS, parse5, Rollup, Vite, and its React plugin, the full
`pnpm audit --registry=https://registry.npmjs.org` check reported no known
vulnerabilities and `pnpm quality` passed.

## Automated dependency updates

`.github/dependabot.yml` runs weekly npm and GitHub Actions updates with
Conventional `build(deps)` and `build(deps-dev)` subjects, groups minor and
patch updates, and keeps major updates as individual pull requests for review.
Dependabot cannot author implementation records, so its commits use a narrow
automated dependency policy: only subjects matching
`build(deps): Bump <package>` over `package.json`, `pnpm-lock.yaml`,
`pnpm-workspace.yaml`, `.github/dependabot.yml`, or `.github/workflows/*.yml`
are accepted, and Commitlint ignores exactly that subject shape. Every other
commit keeps strict Commitlint, trailer, and record rules.

Canonical acceptance workflow for one dependency pull request:

1. Read the update notes and decide whether the change is compatible; do not
   accept a major upgrade without a migration assessment.
2. Run `pnpm install`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and
   `pnpm quality` locally and confirm affected behaviour.
3. Append a dated progress line to the dependency implementation record and add
   the Conventional `Implementation: IMP-####` trailer plus a descriptive body
   to the pull request (the pull request title stays the Conventional commit
   subject).
4. Confirm every required check passes before squash merging; never enable
   auto-merge.

Deferred upgrades are recorded in the implementation record with their
technical reason instead of being merged.

## Deferred upgrades

| Pull request | Update                                         | Decision                                                                                             |
| ------------ | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| #1           | `actions/checkout` 4 → 7                       | Deferred: major action upgrade needs workflow migration review of the pinned SHA and step behaviour. |
| #2           | `pnpm/action-setup` 4 → 6                      | Deferred: major action upgrade needs setup and cache validation.                                     |
| #3           | `actions/setup-node` 4 → 7                     | Deferred: major action upgrade needs Node runtime and cache changes validated.                       |
| #11          | `github/codeql-action` 3 → 4                   | Deferred: major CodeQL action upgrade requires analysis configuration review.                        |
| #4           | `react`, `react-dom`, `@types/react`           | Deferred: major React runtime upgrade is a breaking migration for the component package.             |
| #8           | `eslint` 9 → 10                                | Deferred: major linter upgrade requires flat-config and plugin compatibility work.                   |
| #6           | `@testing-library/user-event` 14.6.1 → 14.6.15 | Accepted: patch update; validate with the full pipeline after the governance change lands.           |
| #13          | `stylelint` 18.2.0 → 18.3.0                    | Accepted: minor update; validate with the full pipeline after the governance change lands.           |
