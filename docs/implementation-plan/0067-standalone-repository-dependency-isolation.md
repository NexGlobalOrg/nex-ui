---
id: IMP-0067
title: "Standalone repository dependency ownership and workspace isolation"
repository: nex-ui
area: "workspace-boundary"
type: "dependency"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0066"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0067 — Standalone repository dependency ownership and workspace isolation

## 1. Executive Summary

Make Nex UI fully self-contained when checked out as an independent sibling
repository. Declare every dependency imported by repository configuration,
remove reliance on parent workspace `node_modules`, document isolated
development and validation, and verify the package after the parent workspace
artifacts are removed.

## 2. Background and Context

The parent `nex-workspace` directory contains a stray root `package.json`,
`pnpm-lock.yaml`, and `node_modules` with `eslint-plugin-jsdoc` and `yaml`.
Nex UI already declares `yaml` and resolves it locally, but `eslint.config.mjs`
imports `eslint-plugin-jsdoc` without declaring it in `package.json`; Node
currently resolves that plugin through the parent directory.

## 3. Problem Statement

Nex UI silently depends on packages installed outside its repository. A clean
clone or isolated checkout cannot run ESLint and quality gates, violating
independent clone, build, test, and dependency ownership requirements.

## 4. Motivation

Independent repositories must own their dependencies and lockfiles, reproduce
their quality gates from their own manifest, and never require sibling or
parent workspace state.

## 5. Objectives

- Declare `eslint-plugin-jsdoc` in Nex UI development dependencies and lockfile.
- Remove the undeclared parent `node_modules` resolution path.
- Document standalone clone, install, quality, and cross-repository workflows.
- Validate the repository after parent workspace packages are unavailable.
- Keep repository independence, public APIs, and quality gates unchanged.

## 6. Non-Objectives

- Do not create a root Git repository or convert repositories into a monorepo.
- Do not add sibling-repository dependencies to production builds.
- Do not weaken lint, governance, formatting, or package gates.
- Do not change public component behavior or APIs.

## 7. Requirements

- Every Nex UI configuration import resolves from Nex UI dependencies.
- `package.json` and `pnpm-lock.yaml` agree and support frozen installs.
- Dependency registry and local development documentation reflect the change.
- The repository remains independently installable, buildable, and testable.
- Validation must not resolve packages from the parent workspace.

## 8. Acceptance Criteria

1. `eslint-plugin-jsdoc` is declared at the exact verified version and locked.
2. `eslint.config.mjs` resolves the plugin from `nex-ui/node_modules`.
3. Parent root `package.json`, lockfile, and `node_modules` can be removed
   without breaking Nex UI.
4. Documentation explains repository-local install and cross-repo workflow.
5. Focused checks and `pnpm quality` pass in the isolated environment.

## 9. Existing Implementation Analysis

- `eslint.config.mjs` imports `eslint-plugin-jsdoc`; `package.json` does not
  declare it, and `nex-ui/node_modules/eslint-plugin-jsdoc` is absent.
- `yaml` is declared by Nex UI and resolves from `nex-ui/node_modules`.
- Parent `package.json` declares `eslint-plugin-jsdoc@65.3.16` and `yaml@2.9.1`.
- `docs/engineering/DEPENDENCY_REGISTRY.md` omits `eslint-plugin-jsdoc`.
- `docs/distribution/LOCAL_DEVELOPMENT.md` documents package consumption but
  does not state the standalone dependency-resolution boundary.

## 10. Impact Analysis

Affected files: `package.json`, `pnpm-lock.yaml`, dependency registry, local
development documentation, implementation record, and changelog. No runtime
source, public API, component, or design-token behavior changes.

## 11. Architecture and Design

Add the plugin as an exact development dependency so pnpm links it into the
repository's own `node_modules`. Keep root workspace directories as a container
only; parent packages are not part of any repository contract.

## 12. Alternatives Considered

- Keep resolving from parent `node_modules`: rejected; breaks isolated clones.
- Add a root package manifest/workspace: rejected; parent is not a repository.
- Copy plugin source into Nex UI: rejected; maintained dependency is preferred.
- Rely on `NODE_PATH` or sibling checkout: rejected; implicit and non-portable.

## 13. Technical Decisions

- Use the verified maintained version `eslint-plugin-jsdoc@65.3.16`.
- Keep `yaml` as an already declared Nex UI development dependency.
- Document cross-repository development through public package artifacts only.

## 14. Implementation Strategy

1. Create and validate this implementation record and changelog entry.
2. Add the missing dependency and refresh the lockfile with pnpm.
3. Update dependency registry and local development guidance.
4. Remove parent workspace package artifacts after confirming no consumers.
5. Validate Nex UI without parent package resolution and record actual results.

## 15. Atomic Commit Plan

No staging or commits are performed in this runtime; dependency, lockfile, and
documentation changes remain unstaged for human review.

## 16. Detailed Implementation

Implementation has not started. Actual edits and commands will be recorded after
execution.

## 17. Affected Files and Modules

`package.json`, `pnpm-lock.yaml`, `eslint.config.mjs` consumers,
`docs/engineering/DEPENDENCY_REGISTRY.md`,
`docs/distribution/LOCAL_DEVELOPMENT.md`, this record, and `CHANGELOG.md`.

## 18. Public API and Contract Changes

None. The package export map and component APIs remain unchanged.

## 19. Dependencies

Add direct development dependency `eslint-plugin-jsdoc@65.3.16`. No runtime or
peer dependency changes.

## 20. Data and State Changes

No application data or state changes.

## 21. Security Considerations

No credential or registry changes. Lockfile integrity is preserved through
frozen-install validation.

## 22. Performance Considerations

No runtime performance impact; development dependency only.

## 23. Accessibility Considerations

No user-interface or accessibility changes.

## 24. Internationalization Considerations

No localization changes.

## 25. Theme and UI/UX Considerations

No theme, visual, or interaction changes.

## 26. Error Handling

Missing dependency resolution fails lint/quality directly instead of silently
resolving an undeclared package from a parent directory.

## 27. Edge Cases

- Local developers may keep sibling repositories in the same parent directory;
  each repository still resolves dependencies only from its own workspace.
- Cross-repository consumption uses the public Nex UI package contract and
  documented explicit versioning, never sibling source paths.
- Temporary packed consumer verification remains standalone and ephemeral.

## 28. Unit Testing Strategy

Run existing governance, lint, typecheck, documentation, and unit tests. Verify
plugin resolution from `nex-ui/node_modules` after parent workspace removal.

## 29. Actual Unit Test Results

Pending execution.

## 30. Quality Gate Results

Pending execution.

## 31. Migration and Compatibility

No consumer migration; package version and exports are unchanged.

## 32. Rollback Strategy

Restore the previous manifest, lockfile, and documentation; the plugin was
already an undeclared implicit dependency.

## 33. Risks and Mitigations

- Risk of lockfile drift: refresh with pnpm and validate frozen install.
- Risk of other implicit parent imports: validate after removing parent
  `node_modules` and inspect resolution paths.
- Risk of documentation drift: update dependency registry and local development
  guide with the new direct dependency and isolation contract.

## 34. Known Limitations

Repository gates cannot prevent every future undeclared import, but isolated
clean-environment validation catches parent-only resolution before release.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audited parent workspace dependencies and Nex UI consumers;
  identified `eslint-plugin-jsdoc` as an undeclared parent-resolved import and
  created this planned record.

## 37. Related Resources

- [Local development](../distribution/LOCAL_DEVELOPMENT.md)
- [Dependency registry](../engineering/DEPENDENCY_REGISTRY.md)
- [Repository hygiene](../engineering/REPOSITORY_HYGIENE.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Run `pnpm implementation:validate`, `pnpm format:check`, focused governance and
lint checks, and `pnpm quality` after deleting parent workspace package
artifacts. Confirm `node -e "require.resolve('eslint-plugin-jsdoc')"` from
`nex-ui` resolves inside `nex-ui/node_modules`, and record exact command results
without claiming unavailable checks.
