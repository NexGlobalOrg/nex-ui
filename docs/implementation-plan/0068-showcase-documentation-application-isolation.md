---
id: IMP-0068
title: "Showcase and documentation application isolation"
repository: nex-ui
area: "documentation-application"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0067"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0068 — Showcase and documentation application isolation

## 1. Executive Summary

Separate the published Nex UI component library from its custom Vite
documentation application by consolidating the showcase under a top-level
`showcase/` directory, moving documentation-only syntax highlighting out of
`src/adapters`, preserving the existing public API and visual behavior, and
adding boundary enforcement plus independent showcase build verification.

## 2. Background and Context

The repository has no actual Storybook framework dependency. `pnpm storybook`
runs a custom Vite application whose HTML entry lives in `storybook/`, whose
implementation lives in `src/showcase/`, and whose syntax-highlighting adapter
lives in `src/adapters/`. The library entry point does not import showcase code,
and package verification excludes it, but the source boundary is implicit.

## 3. Problem Statement

Library source, documentation source, and documentation-only dependencies are
not cleanly separated by directory ownership. A future import could accidentally
couple the published package to the documentation application, and the
documentation-only `sugar-high` adapter is currently located in the library
adapter directory.

## 4. Motivation

A clear top-level showcase ownership boundary keeps published library code
focused on components, adapters, accessibility, motion, providers, themes, and
tokens while allowing the documentation application to evolve independently.

## 5. Objectives

- Confirm and document that the current implementation is a custom Vite
  documentation application, not a Storybook framework integration.
- Consolidate showcase implementation, HTML, public assets, and Vite config
  under `showcase/`.
- Move documentation-only syntax highlighting under `showcase/`.
- Keep the showcase consuming the library through its public entry point and
  stylesheet.
- Enforce library/showcase dependency direction and showcase build verification.
- Preserve commands, generated references, themes, layout, navigation, search,
  playgrounds, and visual identity.

## 6. Non-Objectives

- Do not introduce Storybook framework dependencies.
- Do not change public component APIs or visual design.
- Do not publish showcase code or `sugar-high` as production package output.
- Do not rewrite historical implementation-plan path references.

## 7. Requirements

- Library source never imports showcase code or documentation-only dependencies.
- Showcase imports library code only through public entry points.
- Generated component references and documentation validation scripts use the
  new showcase paths.
- Package verification rejects showcase files in the published tarball.
- Showcase builds independently and the quality pipeline validates it.
- Existing `pnpm storybook` command remains available, with a compatible
  `showcase` command documented if added.

## 8. Acceptance Criteria

1. Showcase implementation is located under `showcase/` with clear `src`,
   `public`, `index.html`, and Vite configuration ownership.
2. Documentation-only syntax highlighting is no longer under library
   `src/adapters`.
3. Library imports never reach showcase; showcase imports only public library
   entry points.
4. Generated component reference remains synchronized and tests pass.
5. Showcase builds independently and quality pipeline passes.

## 9. Existing Implementation Analysis

- `vite.storybook.config.ts` sets Vite root to `storybook/`.
- `storybook/main.tsx`, `storybook/index.html`, and `storybook/public/branding/`
  provide the custom app entry and assets.
- `src/showcase/` contains documentation routes, registry, search, playgrounds,
  examples, generated reference, and styles.
- `src/adapters/code-highlighter-adapter.ts` imports `sugar-high` and is used
  only by `src/showcase/documentation/code-block.tsx`.
- `src/index.ts` does not import showcase code; package `files` allowlist and
  package verification exclude showcase and development sources.

## 10. Impact Analysis

Affected files include showcase implementation, Vite configuration, tsconfig,
Vitest aliases, ESLint/package/governance scripts, dependency-cruiser rules,
tests, active documentation, and package scripts. Public component exports and
runtime behavior remain unchanged.

## 11. Architecture and Design

Move `src/showcase/` to `showcase/src/`; move `storybook/index.html` to
`showcase/index.html`; move `storybook/public` to `showcase/public`; move
`storybook/main.tsx` to `showcase/src/main.tsx`; replace
`vite.storybook.config.ts` with `showcase/vite.config.ts`. Add `@showcase/*`
source alias and enforce library/showcase dependency boundaries.

## 12. Alternatives Considered

- Leave the split layout: rejected; ownership remains unclear.
- Install actual Storybook: rejected; adds a framework and changes established
  accessible custom documentation behavior without product need.
- Publish showcase with library: rejected; increases package size and violates
  package verification.

## 13. Technical Decisions

- Keep the custom Vite documentation application.
- Preserve `storybook` package script as a compatible command and add a
  `showcase` command/build script.
- Use `@showcase/*` imports for documentation application internals.

## 14. Implementation Strategy

1. Create and validate this implementation record/changelog entry.
2. Move showcase and documentation-only adapter files to `showcase/`.
3. Update aliases, scripts, tests, active docs, package checks, and architecture
   rules.
4. Add independent showcase build verification.
5. Run focused tests, package/consumer validation, and complete quality.

## 15. Atomic Commit Plan

No staging or commits in this runtime; moves and configuration/docs updates
remain unstaged for coherent human review.

## 16. Detailed Implementation

Implementation has not started. Actual edits and validation results are recorded
after execution.

## 17. Affected Files and Modules

`showcase/**`, `src/showcase/**`, `src/adapters/code-highlighter-adapter.ts`,
`vite.storybook.config.ts`, `tsconfig.json`, `vitest.config.ts`,
`dependency-cruiser.cjs`, `eslint.config.mjs`, package scripts,
`scripts/check-*`, `scripts/package/validate-package-distribution.mjs`, tests, active docs, and this
record.

## 18. Public API and Contract Changes

No public component API changes. Documentation application paths and internal
import aliases change; `pnpm storybook` remains compatible.

## 19. Dependencies

No new dependencies. `sugar-high` remains a development dependency used only by
the documentation application.

## 20. Data and State Changes

No persisted state changes.

## 21. Security Considerations

No credential or runtime security changes; documentation-only code remains
outside the published package.

## 22. Performance Considerations

Library bundle composition remains unchanged; showcase build is independent.

## 23. Accessibility Considerations

Existing accessibility documentation, keyboard behavior, and component
examples remain unchanged.

## 24. Internationalization Considerations

Existing documentation copy remains unchanged.

## 25. Theme and UI/UX Considerations

Light, dark, system themes, sticky header positioning, responsive layouts, and
visual identity are preserved.

## 26. Error Handling

Broken showcase paths fail typecheck, lint, architecture checks, or showcase
build directly.

## 27. Edge Cases

- Historical implementation-plan documents may retain old path references.
- Existing README screenshots remain valid because the rendered application
  visuals are unchanged unless refreshed separately.
- Package verification must reject any accidental showcase file inclusion.

## 28. Unit Testing Strategy

Update path-based tests and generated-reference tests; add boundary tests and
run existing showcase, routing, documentation, search, API-table, and outline
tests.

## 29. Actual Unit Test Results

`pnpm test` passed: 67 test files and 387 tests. Focused `pnpm exec vitest run scripts/check-component-documentation.test.mjs` passed 4 tests. `pnpm docs:components` passed. `pnpm verify:consumer` passed in an isolated packed consumer.

## 30. Quality Gate Results

`pnpm quality` passed: source comments, implementation validation, governance, design checks, documentation checks, README tests, TypeScript, Stylelint, theme tokens, dependency-cruiser including `showcase`, full Vitest coverage, Prettier, showcase build, library build, package verification (58 production files), and isolated consumer verification.

## 31. Migration and Compatibility

Preserve `pnpm storybook`; add `pnpm showcase` and `pnpm showcase:build` as
compatible commands and document the location change.

## 32. Rollback Strategy

Restore moved directory layout and configuration edits; no data migration.

## 33. Risks and Mitigations

- Risk of missed path references: run repository-wide path search, typecheck,
  tests, and showcase build.
- Risk of accidental library coupling: add dependency-cruiser and package
  verification rules.
- Risk of generated reference drift: regenerate and run documentation checks.

## 34. Known Limitations

Browser visual screenshots cannot be refreshed automatically without an
available browser validation session; unchanged visuals may retain current
screenshots and explicitly record verification status.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audited package build, custom Vite showcase, docs registry,
  generated references, and dependency boundaries; created planned record.

## 37. Related Resources

- [Package build](../distribution/PACKAGE_BUILD.md)
- [Local development](../distribution/LOCAL_DEVELOPMENT.md)
- [Public API](../architecture/PUBLIC_API.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Completed. The published library and documentation application now have explicit directory ownership and enforced dependency boundaries; `pnpm quality` passed and the packed consumer installation verified the package.

## 39. Validation Plan

Run `pnpm implementation:validate`, focused showcase/documentation tests,
`pnpm docs:components`, `pnpm docs:check`, `pnpm lint`, `pnpm lint:architecture`,
`pnpm typecheck`, `pnpm showcase:build`, and `pnpm quality`; verify published
package contents exclude showcase and that independent consumer verification
still passes.
