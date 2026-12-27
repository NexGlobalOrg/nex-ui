---
id: IMP-0066
title: "Repository hygiene and generated artifact retention policy"
repository: nex-ui
area: "repository-hygiene"
type: "governance"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0061", "IMP-0065"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0066 — Repository hygiene and generated artifact retention policy

## 1. Executive Summary

Establish explicit ownership and retention policies for generated artifacts,
caches, dependencies, temporary files, credentials, and intentionally retained
outputs across Nex UI. Consolidate `.gitignore`, update repository hygiene and
AGENTS guidance with safe cleanup commands, add enforceable ignore-policy
validation and tests, and validate the repository without rewriting history or
weakening quality gates.

## 2. Background and Context

Nex UI currently tracks seven Graphify core outputs, four intentional README
screenshots, branding SVG sources, and the generated component reference;
ignored local artifacts include `node_modules`, `dist`, `coverage`,
`tsconfig.tsbuildinfo`, and Graphify caches. Existing hygiene guidance states
policy but lacks a complete retention matrix and cleanup commands. `.gitignore`
already covers most sensitive patterns but lacks consolidated temporary
logs/archives/IDE coverage.

## 3. Problem Statement

Without a complete policy and validation, generated caches, temporary package
archives, screenshots, logs, or IDE/OS files can drift into version control,
while intentional generated artifacts lack explicit justification. Secret
ignore patterns must be centrally declared and checked.

## 4. Motivation

Explicit artifact ownership keeps Git history focused on source, contracts,
documentation, and intentional assets while preserving reproducibility and user
work.

## 5. Objectives

- Define ownership/retention for every generated artifact category.
- Consolidate `.gitignore` patterns for dependencies, outputs, caches, temp
  files, credentials, OS/IDE files, and intentionally retained assets.
- Add safe repository-specific cleanup commands that preserve source/user
  changes.
- Update hygiene docs and AGENTS pointers; add ignore-policy quality validation
  and tests.

## 6. Non-Objectives

- Do not rewrite Git history or delete tracked remote artifacts.
- Do not remove intentional screenshots, branding, contracts, generated
  component reference, or lockfiles.
- Do not modify application logic, APIs, or weaken quality gates.
- Do not ignore source/contracts/docs or introduce broad blanket exclusions.

## 7. Requirements

- Every artifact category has an explicit role/retention decision.
- `.gitignore` covers required sensitive/temporary/generated categories and
  remains compatible with tracked intentional assets.
- Cleanup commands only target generated/ignored paths and preserve user changes.
- Governance check enforces required ignore patterns with unit tests.
- AGENTS references hygiene policy without duplicating it.

## 8. Acceptance Criteria

1. Retention matrix documents tracked, ignored, retained generated, and
   cleanup-only categories.
2. `.gitignore` is consolidated and passes new governance check; credential
   patterns remain enforced.
3. Safe cleanup commands and AGENTS pointer are added.
4. Focused and relevant quality checks pass; tracked/ignored/retained artifacts
   are reported accurately.

## 9. Existing Implementation Analysis

- Tracked intentional assets: `docs/screenshots/readme/*.webp` (4), Graphify
  core files (7: labels, sig, root, report, html, graph, manifest),
  `src/showcase/generated/component-reference.ts`, branding SVG assets,
  lockfile/manifests.
- Ignored/untracked local artifacts: `node_modules/`, `dist/`, `coverage/`,
  `tsconfig.tsbuildinfo`, `graphify-out/cache/`, Graphify state/pending/partition
  cache, `.husky/_/`.
- `.gitignore` lacks explicit temporary archives/logs/IDE/storybook-static/test
  result categories; existing credential/env/OS entries are present.
- `check-governance.mjs` validates package/skills/credentials/docs but not
  required ignore policy.

## 10. Impact Analysis

Changes affect `.gitignore`, hygiene docs, AGENTS pointer, governance
script/tests. No runtime source, package API, or visual behavior changes.

## 11. Architecture and Design

Add a retention matrix in hygiene docs; extend `.gitignore` with scoped patterns;
add `validateIgnorePolicy` in `check-governance.mjs` requiring critical patterns
and negative patterns for intentional assets; test via existing virtual fs.

## 12. Alternatives Considered

- Use `git clean -fdX`: rejected; could delete intentional untracked/ignored
  files or caches needed locally; provide explicit path cleanup commands instead.
- Ignore all generated/graphify directories including tracked core: rejected;
  core shared graph/report is documented intentional artifact.
- Remove ignored validation: rejected; add tests.

## 13. Technical Decisions

- Retain Graphify core outputs and README screenshots; ignore Graphify caches.
- Retain generated component reference because docs/tests consume it and
  `docs:components:write` verifies freshness.
- Keep lockfiles and package metadata; ignore temp `.tgz` archives.
- Require sensitive patterns in `.gitignore` and validate through governance.

## 14. Implementation Strategy

1. Create/validate this plan and changelog entry.
2. Update `.gitignore`, hygiene docs/AGENTS, governance validation/tests.
3. Run focused governance tests and relevant quality; report categories.

## 15. Atomic Commit Plan

No staging/commits in runtime; changes remain unstaged in coherent docs/ignore/
gate units.

## 16. Detailed Implementation

Implementation has not started. Actual changes/results recorded after execution.

## 17. Affected Files and Modules

`.gitignore`, `docs/engineering/REPOSITORY_HYGIENE.md`, `AGENTS.md`,
`scripts/governance/validate-repository-governance.mjs`, `scripts/check-governance.test.mjs`, this record
and `CHANGELOG.md`.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

No dependency changes.

## 20. Data and State Changes

No data changes; only ignore/docs/gate policy.

## 21. Security Considerations

Sensitive patterns and credential content scan remain enforced; no secrets
committed or printed.

## 22. Performance Considerations

Not applicable.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

Not applicable.

## 25. Theme and UI/UX Considerations

Not applicable.

## 26. Error Handling

Missing required ignore patterns produce actionable governance findings.

## 27. Edge Cases

- Tracked intentional screenshots/graphify core must not be ignored accidentally.
- Local ignored caches remain local; cleanup commands must target only generated
  paths.
- Generated component reference is retained and freshness-checked.

## 28. Unit Testing Strategy

Extend `check-governance.test.mjs` for valid ignore policy and missing sensitive/
temporary pattern rejection.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No migration; existing intentional assets and lockfiles remain compatible.

## 32. Rollback Strategy

Restore prior `.gitignore`, docs, and governance check/tests; no history rewrite.

## 33. Risks and Mitigations

- Risk of ignoring intentional assets: explicit negative/exact patterns and tests.
- Risk of cleanup deleting source: documented targeted commands only; no `git clean`.
- Risk of secret leakage: required ignore patterns plus existing credential scan.

## 34. Known Limitations

Ignore validation cannot prove every possible secret format; credential scanner
and review remain complementary.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Audited tracked/ignored/generated artifacts and hygiene docs;
  created planned record and changelog entry. Implementation has not started.

## 37. Related Resources

- [Repository hygiene](../engineering/REPOSITORY_HYGIENE.md)
- [Documentation standards](../engineering/DOCUMENTATION_STANDARDS.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Run `pnpm implementation:validate`, focused governance tests, `pnpm docs:check`,
`pnpm format:check`, and relevant `pnpm quality` checks; verify `.gitignore`
probes with `git check-ignore --no-index`, inspect tracked/ignored/retained
artifacts, and record exact outcomes. Do not rewrite history or delete remote
artifacts.
