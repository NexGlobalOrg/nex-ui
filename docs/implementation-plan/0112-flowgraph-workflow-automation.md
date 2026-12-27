---
id: IMP-0112
title: "FlowGraph workflow automation"
repository: nex-ui
area: "quality-tooling"
type: "tooling"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0111", "IMP-0108"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0112 — FlowGraph workflow automation

## 1. Executive Summary

Add project-local OpenCode FlowGraph workflow definitions to Nex UI so a short
implementation objective drives the full delivery lifecycle: preparation,
Ralph-Coordinator implementation, canonical quality gates, parallel architecture
and security review, Git delivery, independent pull request review, CI
monitoring, human merge approval, squash merge, and post-merge validation. The
workflows reuse global `nex-*` agents and skills and orchestrate existing
repository commands without replacing any quality gate.

## 2. Background and Context

Nex UI already owns canonical quality commands (`pnpm quality`, `pnpm lint`,
`pnpm typecheck`, `pnpm docs:check`, `pnpm format:check`, `pnpm build`,
`pnpm package:verify`, `pnpm verify:consumer`) and governance validators. The
global OpenCode installation provides FlowGraph 2.0.1 with the unchanged Ralph
agents and reusable `nex-*` agents and skills. FlowGraph discovers only
project-local `*.yaml` workflow definitions under `.flowgraph/`.

## 3. Problem Statement

Every implementation prompt had to restate preparation, validation, review,
Git, pull request, and merge requirements, which duplicated engineering policy
and made delivery steps easy to skip.

## 4. Motivation

Declarative workflows keep the delivery sequence deterministic while durable
engineering requirements remain in `AGENTS.md`, engineering docs, and skills.

## 5. Objectives

Keep feature delivery, bug fixes, refactoring, documentation, code review,
repository audit, quality validation, dependency updates, and release
validation runnable from a short objective; prefer composed workflows; keep
runtime state out of Git; document usage and recovery.

## 6. Non-Objectives

Do not change product code, quality gates, coverage thresholds, lint rules,
dependencies, commands, release automation, or GitHub workflows. Do not create
a custom orchestration engine or replace existing validators.

## 7. Requirements

Workflow files live directly in `.flowgraph/` with the file stem equal to the
workflow name. Workflows use only supported FlowGraph schema fields, resolve
only existing agents, keep `.flowgraph/state/` ignored, document the lifecycle
in repository docs, and leave every canonical command unchanged.

## 8. Acceptance Criteria

`.flowgraph/` contains the documented workflows; every workflow passes
FlowGraph native validation with resolved agents; `.gitignore` excludes
`.flowgraph/state/`; docs and `AGENTS.md` link the usage reference; the
implementation record and changelog are valid; `pnpm quality` passes.

## 9. Existing Implementation Analysis

At audit time `scripts/` had just been reorganized into responsibility
subdirectories (IMP-0111). No `.flowgraph/` directory existed. `AGENTS.md`
required `pnpm quality` before completion and the implementation workflow
required records, changelog entries, and Conventional Commits.

## 10. Impact Analysis

New `.flowgraph/` definitions, `.gitignore` runtime-state exclusion,
`docs/engineering/WORKFLOW_AUTOMATION.md`, a short `AGENTS.md` reference, the
implementation record, and the changelog entry. No source, test, or dependency
change; no command change.

## 11. Architecture and Design

Workflows: `feature-delivery.yaml` (preparation → ralph-coordinator →
`quality-validation` call → parallel architecture/security fork with
`nex-review-integrator` join → nex-git-manager delivery → independent PR
review → nex-ci-monitor → human merge-approval → squash merge →
nex-post-merge-validator), `quality-validation.yaml`, `code-review.yaml`,
`repository-audit.yaml`, `release-validation.yaml`, and thin composed wrappers
`bug-fix.yaml`, `refactoring.yaml`, `documentation.yaml`, and
`dependency-update.yaml` that call `feature-delivery`.

## 12. Alternatives Considered

A single delivery workflow without composition was rejected because the
specialized standalone workflows would duplicate the full graph. Embedding
engineering policy in prompts was rejected because repository docs and skills
already own it.

## 13. Technical Decisions

Every node references a global `nex-*` agent or the unchanged
`ralph-coordinator`. Limits are explicit per workflow (steps, wall-clock, node
timeout, result retries, recovery attempts, repeat transitions), and the merge
node starts behind a human approval gate until automatic merge is authorized.

## 14. Implementation Strategy

Create the workflows, add the runtime-state ignore rule, write the usage
document and `AGENTS.md` reference, validate with FlowGraph's own validation,
then run the canonical quality pipeline.

## 15. Atomic Commit Plan

`feat(tooling): add FlowGraph delivery workflows` with
`Implementation: IMP-0112`.

## 16. Detailed Implementation

See sections 11, 13, and 14. Workflow files use only the supported schema:
`version`, `name`, `description`, `entry`, `limits`, and nodes with `agent`,
`label`, `next`/`routes`, `human`, `fork`/`join`, or `workflow`.

## 17. Affected Files and Modules

`.flowgraph/feature-delivery.yaml`, `.flowgraph/quality-validation.yaml`,
`.flowgraph/code-review.yaml`, `.flowgraph/repository-audit.yaml`,
`.flowgraph/release-validation.yaml`, `.flowgraph/bug-fix.yaml`,
`.flowgraph/refactoring.yaml`, `.flowgraph/documentation.yaml`,
`.flowgraph/dependency-update.yaml`, `.gitignore`,
`docs/engineering/WORKFLOW_AUTOMATION.md`, `AGENTS.md`, `CHANGELOG.md`, and
this record.

## 18. Public API and Contract Changes

None. Canonical command names and package exports are unchanged.

## 19. Dependencies

None added. FlowGraph is installed globally in the OpenCode environment, not
as a repository dependency.

## 20. Data and State Changes

FlowGraph run state is written to `.flowgraph/state/`, which is ignored and
never committed.

## 21. Security Considerations

Workflows reuse the least-privilege global agents; FlowGraph blocks workflow
nodes from mutating `.git`, `.github`, `.opencode`, `.flowgraph`, `AGENTS.md`,
and `opencode.json(c)`. No credentials are stored in workflow files.

## 22. Performance Considerations

No product or pipeline performance change. Workflows run canonical commands
once per quality node and avoid redundant validation.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None; no visual change.

## 26. Error Handling

Workflow outcomes route failures back to implementation; limits bound loops,
retries, and repeated transitions; terminal `fail` records unsuccessful runs.

## 27. Edge Cases

A dirty working tree, a changed pull request head after review, interrupted
runs, and human rejection are handled by the workflow routes and agent
guardrails; the merge step remains gated by human approval initially.

## 28. Unit Testing Strategy

No unit code changed. FlowGraph's own validation verifies workflow structure
and agent resolution; existing repository tests continue to cover
governance, documentation, and links.

## 29. Actual Unit Test Results

`pnpm quality` ran the repository test suites: 77 test files and 454 tests
passed; `tests/readme.test.ts` passed 11 tests, including local Markdown link
and anchor validation for the new documentation file.

## 30. Quality Gate Results

`pnpm quality` exited 0 on 2026-12-27: lint (governance, release metadata,
workflow policy, script organization, source comments, Stylelint, theme tokens,
architecture, docs, ESLint), typecheck, coverage (94.84% statements, 88.33%
branches, 97.89% functions, 94.89% lines), docs checks, format check, showcase
build and artifact verification, package build, package verification, and
isolated consumer verification all passed.

FlowGraph native validation on the Nex UI project location reported 9
workflows valid, and `getWorkflow feature-delivery` resolved all 10 agents,
including `ralph-coordinator`. `git check-ignore` confirmed
`.flowgraph/state/` is ignored while `.flowgraph/feature-delivery.yaml` is not.

## 31. Migration and Compatibility

Additive. Existing commands, hooks, and CI are unchanged.

## 32. Rollback Strategy

Delete `.flowgraph/`, the ignore line, the documentation section, and this
record with its changelog entry.

## 33. Risks and Mitigations

Risk: workflow drift from repository policy — mitigated by referencing
canonical commands and docs instead of copying rules. Risk: committed runtime
state — mitigated by `.gitignore` and documentation.

## 34. Known Limitations

FlowGraph 2.0.1 has no global workflow discovery, so definitions are
project-local. Concurrent runs in one checkout share files and are not
serialized by the plugin; run one write workflow per checkout at a time.

## 35. Implementation Deviations

The runtime prohibited Git mutation (`git add`/`git commit`), so the atomic
commit and pull request were not created. The change is left unstaged with
the commit message `feat(tooling): add FlowGraph delivery workflows` and the
trailer `Implementation: IMP-0112` for human submission.

## 36. Implementation Progress

2026-12-27: Plan created and validated; nine workflows, the runtime-state
ignore rule, the workflow automation document, and the `AGENTS.md` reference
were added; FlowGraph native validation confirmed all workflows and resolved
agents; `pnpm quality` passed with 454 tests and 94.84% statement coverage.

## 37. Related Resources

`docs/engineering/IMPLEMENTATION_WORKFLOW.md`,
`docs/engineering/QUALITY_GATES.md`, `.github/skills/README.md`, IMP-0111,
IMP-0108.

## 38. Final Outcome

Nex UI now has project-local FlowGraph workflows for the full delivery
lifecycle, kept valid by FlowGraph's native validator and documented in
`docs/engineering/WORKFLOW_AUTOMATION.md`. Existing quality gates and commands
are unchanged and `pnpm quality` passes.

## 39. Validation Plan

1. FlowGraph native validation: query `listWorkflows` and `getWorkflow` for the
   Nex UI project location and confirm every workflow is valid with resolved
   agents.
2. Confirm `.flowgraph/state/` is ignored (`git check-ignore`).
3. Run `pnpm implementation:validate` and `pnpm quality` (lint, typecheck,
   coverage, docs, format, showcase build and artifact verification, package
   build, package verification, consumer verification).
4. Confirm `AGENTS.md` remains within the 200-line limit and links resolve.
5. Record observed results in this record and the changelog.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate this
   record and its changelog entry. 3. Implement the workflows and documentation.
2. No unit code changed; workflow validation uses FlowGraph native validation.
3. Execute applicable skills. 6. Run lint and governance validations. 7. Run
   affected tests through `pnpm quality`. 8. Type checking runs in `pnpm quality`.
4. Build, package, and consumer checks run in `pnpm quality`. 10. Correct
   findings at the root cause. 11. Record actual results. 12. Create the atomic
   commit when Git mutation is authorized.
