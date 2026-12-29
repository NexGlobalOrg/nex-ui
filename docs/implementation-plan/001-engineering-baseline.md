---
id: IMP-001
title: "Engineering baseline"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-28
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
depends_on: []
breaking_change: false
affected_versions: []
---

# IMP-001 — Engineering baseline

## 1. Executive Summary

Establish a fresh engineering history for Nex UI after the owner-authorized reset. Existing React component library source, tests, documentation, showcase, branding, architecture, tooling, lint rules, hooks and CI remain in place. This baseline records verified capabilities, limitations and repository-governance expectations without carrying forward prior implementation identifiers or completion claims.

## 2. Background and Context

Nex UI is an independent accessible, themeable React component package with semantic design tokens, a route-based documentation showcase and typed public exports. The package is validated independently of NexSignVault. Repository governance, scripts, hooks, lint configuration, skills and CI remain authoritative.

## 3. Problem Statement

Historical implementation identifiers, sequencing records and retrospective completion evidence accumulated in the repository and blocked new work. The owner authorized replacing that history with a new baseline while preserving existing software.

## 4. Motivation

A clean engineering baseline preserves the implemented software and strict prospective quality gates while eliminating obsolete historical dependencies from active development.

## 5. Objectives

- Preserve all existing source, tests, docs, showcase, branding, skills, hooks, CI and tooling.
- Remove historical implementation plans, changelog history and obsolete identifier references.
- Establish one new numbered baseline record and changelog entry.
- Adapt governance validators and tests to the fresh 3-digit implementation history.
- Restore strict prospective sequencing for IMP-### records while allowing explicitly documented, non-circular remediation work.
- Centralize FlowGraph exclusively at workspace/organization level, preserve unique canonical workflow behavior, and remove product-local workflow configuration and dependencies.
- Consolidate shared OpenCode configuration ownership at global/workspace level while retaining only genuine repository-specific settings and preserving project-specific integrations.
- Permanently enforce generated-artifact and repository hygiene: ignore `.DS_Store`, `.playwright-mcp/`, Playwright temporary reports/logs, `.cache/`, `coverage/`, `dist/`, `node_modules/`, `*.tsbuildinfo`, temporary build artifacts, and local development caches; reject tracked disposable artifacts while preserving intentional screenshots, Graphify assets, generated component references, fixtures and lockfiles.
- Run the canonical validation commands and record actual outcomes.

## 6. Non-Objectives

- Do not rebuild components or change public behavior.
- Do not delete intentional screenshots, generated component reference, Graphify artifacts, lockfiles or package distribution files.
- Do not weaken lint, coverage, architecture, security or release checks.
- Do not publish packages or overwrite release history.

## 7. Requirements

- Only `001-engineering-baseline.md` is the initial active-history record; future work uses `IMP-###` and `###-descriptive-title.md` in `docs/implementation-plan/`.
- Every implementation requires a numbered record, a linked `[Unreleased]` changelog entry, a Validation Plan, unit tests, exact validation evidence and Conventional Commits with an `Implementation: IMP-###` trailer.
- Only the fresh IMP-### history participates in governance validation; obsolete historical records and references must not remain active.
- Strict prospective sequencing blocks later active or completed work behind an earlier active implementation unless every earlier active blocker is explicitly named in `remediation_of` with a substantive `remediation_reason`.
- Remediation targets must be earlier existing active records; self-targets, future targets and circular dependency references are rejected.
- Completion still requires observed delivery, review, merge and post-merge evidence; blocked records cannot be silently abandoned or marked complete.
- Nex UI must contain no `.flowgraph` directory, no FlowGraph workflow validator, and no product-local FlowGraph dependency; product gates must not require FlowGraph, OpenCode or sibling repositories.
- Repository structure validation must reject future product-local `.flowgraph` directories while excluding dependencies, generated output and fixtures.
- Ignore and tracked-artifact validation must cover disposable OS, Playwright, build, coverage, dependency, cache and temporary outputs at their correct repository-relative scopes, without rejecting intentional tracked artifacts or physically present ignored local caches.

## 8. Acceptance Criteria

- Historical plans and old implementation changelog entries are removed.
- The new baseline, plan AGENTS instructions and updated template are present.
- Governance validators enforce the new implementation history, strict prospective sequencing and documented remediation with focused positive and negative tests.
- Product-local FlowGraph configuration is removed, canonical workspace definitions preserve unique behavior, and Nex UI quality remains independent of FlowGraph/OpenCode.
- Intentional source and documentation assets are preserved.
- Actual lint, typecheck, unit tests, coverage and full quality results are recorded, or exact blockers are recorded.
- Focused positive and negative validator tests prove ignore-policy and tracked-artifact enforcement for each hygiene category, including intentional-asset retention.

## 9. Existing Implementation Analysis

The package exposes generic components through `src/index.ts`, with themes, tokens, CSS modules, tests, showcase documentation and generated component reference metadata. `packages/eslint-plugin-nex-ui` provides custom lint rules; repository validators live under `scripts/governance/`; CI runs the canonical quality pipeline. Component inventory and architecture documents describe implemented and planned gaps.

## 10. Impact Analysis

Changes are limited to implementation records, changelog, plan guidance, governance validators/tests, related instructions and documentation references. React components, public APIs, tests, styles, showcase behavior, workflows and packages remain unchanged.

## 11. Architecture and Design

The reset separates active engineering history from preserved software. Governance validators validate the current numbered record set and changelog traceability, while source tests, type checks, lint, architecture and release gates continue independently.

## 12. Alternatives Considered

Retaining historical records with reconciliation metadata was rejected by the owner because it left obsolete sequencing and retrospective dependencies in active development. Rewriting source was rejected because the existing software is the preserved baseline.

## 13. Technical Decisions

The active implementation namespace becomes three-digit `IMP-###` with matching 3-digit plan filenames. Old `IMP-###` records are removed. Historical completion evidence is not retained in active records; Git history and external backups remain the recovery boundary outside the active tree.

## 14. Implementation Strategy

Remove old records, establish the baseline and changelog, update plan instructions/template, simplify governance validation to prospective requirements, add/update tests, run focused validators, and execute the requested quality commands.

## 15. Atomic Commit Plan

After authorized Git initialization, commit the preserved software snapshot as one engineering-baseline commit and keep future changes in separate Conventional Commit units with valid implementation trailers.

## 16. Detailed Implementation

Historical records were removed from `docs/implementation-plan/`. The new baseline record documents preserved architecture and verification. The implementation-record validator retains record schema, lifecycle evidence, changelog linkage and commit traceability, restores strict prospective `IMP-###` sequencing with documented non-circular remediation, and excludes all pre-reset history.

## 17. Affected Files and Modules

`docs/implementation-plan/`, `CHANGELOG.md`, `AGENTS.md`, `docs/engineering/implementation-workflow.md`, `docs/engineering/implementation-traceability.md`, `.github/skills/`, `scripts/governance/validate-implementation-records.mjs`, its tests, and references to old implementation IDs.

## 18. Public API and Contract Changes

No public component API, package export or runtime contract changes.

## 19. Dependencies

No new dependencies or package upgrades are introduced. Existing hoisted development tooling remains unchanged.

## 20. Data and State Changes

No application state or persisted data changes. Engineering plan history is reset locally; no old record is archived inside the active repository.

## 21. Security Considerations

No credentials or runtime trust boundaries change. Governance and repository-hygiene checks remain active; no quality or security gate is relaxed.

## 22. Performance Considerations

No runtime performance change is expected. Validator work remains local and bounded by the small new record set.

## 23. Accessibility Considerations

No UI or accessibility behavior changes.

## 24. Internationalization Considerations

No locale or translation behavior changes.

## 25. Theme and UI/UX Considerations

No visual or theme behavior changes; intentional screenshots and design governance remain intact.

## 26. Error Handling

Validators report actionable findings for invalid record metadata, missing sections, broken changelog links, incomplete lifecycle evidence and invalid commit references. They do not suppress findings.

## 27. Edge Cases

New records use 3-digit IDs; old 4-digit records are rejected as history because they are not present. Completed records still require actual review/merge/post-merge evidence; an implementation that cannot deliver stays in an honest non-completed lifecycle state.

## 28. Unit Testing Strategy

Add focused positive and negative repository-governance tests for ignore-policy and tracked-artifact enforcement of `.DS_Store`, `.playwright-mcp/`, Playwright temporary reports/logs, `.cache/`, `coverage/`, `dist/`, `node_modules/`, `*.tsbuildinfo`, temporary build artifacts, and local tool caches. Verify intentional README screenshots, canonical Graphify outputs, generated component references, fixtures and lockfiles remain accepted, and that ignored local caches are not misreported as tracked artifacts.
Update validator tests for `IMP-###`, 3-digit filenames, prospective sequencing, documented non-circular remediation, changelog linkage, commit trailers, squash messages, release commits and draft creation. Add structure tests rejecting product-local `.flowgraph` while excluding dependencies/generated fixtures. Preserve positive and negative cases.

## 29. Actual Unit Test Results

- `pnpm lint`: **exit 0** — implementation governance, release metadata, workflow policy, script organization, source comments, Stylelint, theme tokens, dependency-cruiser (**188 modules, 478 dependencies**), documentation/design/component documentation checks and ESLint with zero warnings.
- `pnpm typecheck`: **exit 0**.
- `pnpm test`: **exit 0** — **77 test files / 469 tests passed**. The product-local FlowGraph workflow-definition validator test was intentionally removed when FlowGraph ownership moved to the workspace/organization level.
- `pnpm test:coverage`: **exit 0** — **77 files / 469 tests passed**; coverage **94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines**.

## 30. Quality Gate Results

- `pnpm quality`: **exit 0** — lint, typecheck, coverage tests, documentation checks (README **11 tests passed**), Prettier, showcase build/artifact verification, package build/distribution verification (**58 production files / 80,915 compressed bytes**) and isolated package-consumer verification.
- Registry/lint/format findings observed during final certification: Prettier formatting in `docs/engineering/dependency-registry.md`, `docs/engineering/repository-hygiene.md`, `pnpm-lock.yaml`, and `scripts/governance/validate-repository-governance.mjs` was corrected, then `pnpm quality` passed.
- Final snapshot verification: no product-local `.flowgraph/` directory; no tracked-but-ignored files; no untracked non-ignored files; staged snapshot is **169 changed paths (3 added, 125 deleted, 41 modified)**; no credentials, secrets, caches, coverage, build output or unauthorized generated artifacts are staged.
- Local implementation and validation are complete. Initial Git history/commit creation and remote delivery remain pending owner execution; no commit or remote delivery is claimed by this runtime.

## 31. Migration and Compatibility

No package consumer migration is required. The engineering reset is internal to repository governance; package version and release metadata remain preserved.

## 32. Rollback Strategy

Restore the verified external backup and re-initialize the preserved repository state if the owner rejects the reset. Do not rewrite Git history or overwrite published releases.

## 33. Risks and Mitigations

Risk: removing historical records loses audit context. Mitigation: complete external backup is verified before removal. Risk: validators accidentally weaken source gates. Mitigation: only implementation-record policy changes; quality, lint, type, architecture and coverage gates remain untouched.

## 34. Known Limitations

Local implementation, repository governance, hygiene enforcement and quality gates are complete. Initial local Git history creation and commit delivery remain pending owner execution because this runtime prohibits Git staging/commit/history mutation; remote delivery remains separately unauthorized. Historical records are intentionally preserved only outside the active repository in the verified recovery backup.

## 35. Implementation Deviations

None yet; any deviation from this plan will be recorded from observed work.

## 36. Implementation Progress

2026-12-28: Completed the fresh baseline reset, strict `IMP-###` prospective governance, centralized FlowGraph/OpenCode ownership, permanent repository artifact hygiene enforcement and final local validation. `pnpm lint`, `pnpm typecheck`, `pnpm test` (**77 files / 469 tests**), `pnpm test:coverage` (same counts; **94.84/88.33/97.89/94.89** coverage) and `pnpm quality` passed. The intended initial snapshot was verified: 169 staged paths, no untracked non-ignored files, no tracked ignored files, no product-local `.flowgraph`. Initial Git history/commit creation awaits owner execution; no commit, PR or remote delivery is claimed.
2026-12-28: Reconciled stale section 38 wording about pending initial history and commit creation with the observed baseline root commit `5b4fd19a89bf24817ab81e3b6c374806fe320938` and post-reset CI runs 52345249177 and 52345249158; IMP-002 remediates the commit-range validation blocker. Status remains `AWAITING_DELIVERY`; baseline delivery actions remain pending.

## 37. Related Resources

[Repository hygiene](../engineering/repository-hygiene.md), [implementation workflow](../engineering/implementation-workflow.md), [traceability](../engineering/implementation-traceability.md), `AGENTS.md`.

## 38. Final Outcome

AWAITING_DELIVERY: local implementation, repository governance, hygiene enforcement, centralized configuration and full validation are complete. The baseline was subsequently committed by the owner as the root commit `5b4fd19a89bf24817ab81e3b6c374806fe320938` on `main`; the post-reset `quality` and `build` workflow runs 52345249177 and 52345249158 then failed in commit-range validation for a pre-reset base SHA, which IMP-002 remediates by centralizing commit-range resolution and aligning workflows, tests, skills, and documentation. This baseline record remains `AWAITING_DELIVERY`: its commit, pull request delivery, required CI checks, owner-controlled manual squash merge, and separate post-merge verification remain pending through the delivery lifecycle; no push, PR, merge, or post-merge verification is claimed here, and historical records remain preserved only in the verified external recovery backup.

## 39. Validation Plan

1. Run focused governance and hygiene tests: `pnpm exec vitest run scripts/governance/validate-implementation-records.test.mjs scripts/governance/validate-repository-governance.test.mjs`.
2. Run the implementation validator against the worktree: `pnpm implementation:validate`.
3. Run focused positive/negative tests for prospective sequencing, remediation and product-local `.flowgraph` rejection.
4. Verify workspace workflow parity and native FlowGraph validation from Organization; verify product quality no longer depends on FlowGraph/OpenCode.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:coverage` and `pnpm quality`.
6. Record exact results and remaining Git/runtime blockers in sections 29 and 30.
7. Final local engineering baseline certification: verify the engineering history reset, centralized FlowGraph definitions/agent discovery, OpenCode configuration ownership, and repository artifact hygiene; confirm product source, tests, docs, contracts, assets and showcase are preserved; verify repository-specific configuration boundaries and strict `IMP-###` prospective governance; run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:coverage`, and `pnpm quality`; inspect Git ignore rules, credential/secret hygiene and generated files; and identify the exact source snapshot for future initial commits without staging or claiming delivery.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 3. Reset the implementation history while preserving software.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [ ] 12. Create atomic Conventional Commits (blocked by runtime Git restriction; owner commands prepared).
