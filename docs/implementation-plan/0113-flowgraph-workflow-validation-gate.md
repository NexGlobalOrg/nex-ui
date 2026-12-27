---
id: IMP-0113
title: "FlowGraph workflow validation gate"
repository: nex-ui
area: "quality-tooling"
type: "tooling"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0112", "IMP-0108"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0113 — FlowGraph workflow validation gate

## 1. Executive Summary

Integrate FlowGraph's official standalone validation into `pnpm lint` (and
therefore `pnpm quality`) so malformed `.flowgraph` definitions fail the
quality gate. A governance wrapper runs the official CLI from the pinned
`@alvarolorentedev/opencode-flowgraph` development dependency, reporting the
validator's own diagnostics. No custom YAML parser or duplicated graph logic is
introduced, and validation does not depend on the local OpenCode installation.

## 2. Background and Context

IMP-0112 added project-local `.flowgraph` workflows validated manually through
the OpenCode plugin RPC. That check needs a running OpenCode service and global
configuration, so it cannot run in CI. FlowGraph 2.0.1 ships a standalone
`flowgraph` CLI whose `validate`/`list` commands validate workflow structure
without any adapter.

## 3. Problem Statement

Workflow definitions could regress (unresolved routes, missing called
workflows, recursive calls, schema errors) without any repository gate detecting
it.

## 4. Motivation

Delivery workflows are engineering configuration and must be checked like every
other repository artifact, reproducibly in local development and CI.

## 5. Objectives

Run the official FlowGraph validator inside `pnpm lint` for every workflow,
fail with the validator's diagnostics, add positive and negative unit tests,
document the check, and register the new dev dependency.

## 6. Non-Objectives

Do not reimplement FlowGraph validation, parse workflow YAML in repository
code, validate agent compatibility in CI (that requires the OpenCode adapter),
or change workflow behaviour or existing quality gates.

## 7. Requirements

Use the official validator from the pinned exact dependency; require all
workflows valid; fail on malformed YAML, schema errors, unresolved route
targets, invalid workflow references, and recursive calls; emit actionable
findings; keep validation working without OpenCode credentials or a running
service; register the dependency in the dependency registry.

## 8. Acceptance Criteria

`pnpm lint` runs the official validator over `.flowgraph/*.yaml`; an invalid
workflow fails lint; the unit tests cover valid and each supported negative
case against the real CLI; the dependency registry documents the new exact
dependency; `pnpm quality` passes; `QUALITY_GATES.md`, `WORKFLOW_AUTOMATION.md`,
`AGENTS.md`, and the relevant skills mention the gate.

## 9. Existing Implementation Analysis

`pnpm lint` runs `lint:governance`, release metadata, workflow policy, script
organization, source comments, Stylelint, theme tokens, architecture, docs
checks, and ESLint. `scripts/governance/validate-workflow-policy.mjs` (the
GitHub Actions policy check) follows the governance validator pattern with a
colocated test. FlowGraph 2.0.1's `dist/cli.js` accepts `--project DIR list
--json` and `flowgraph validate WORKFLOW_ID`, exiting nonzero on invalid definitions and
reporting `yaml_parse`, `unrecognized_keys`, `invalid_target`,
`invalid_workflow_reference`, and `recursive_workflow` diagnostics.

## 10. Impact Analysis

New `scripts/governance/validate-workflow-definitions.mjs` and its test,
`package.json` lint script and dev dependency, lockfile, dependency registry,
documentation (`QUALITY_GATES.md`, `WORKFLOW_AUTOMATION.md`), `AGENTS.md`,
`pnpm-workspace.yaml`, and the quality-gate-integrity skill. No product source
change.

## 11. Architecture and Design

The wrapper resolves the `flowgraph` binary shipped by the pinned dependency,
executes `flowgraph --project PROJECT_DIR list --json`, and interprets the CLI's official
JSON output: any workflow with `valid: false` yields findings in the form
`workflows`, workflow identifier, diagnostic path, and validator message; a missing or unparsable result is itself a
finding. Tests run the real CLI against temporary fixture projects.

## 12. Alternatives Considered

Importing private package internals or writing a YAML parser were rejected:
both duplicate or depend on unsupported surfaces. Running the plugin RPC was
rejected because CI cannot depend on a running OpenCode service.

## 13. Technical Decisions

The CLI exit code for `list` stays 0 even with invalid workflows, so the
wrapper reads the validator's JSON verdicts rather than the exit status alone.
Structural validation is reported as the CI limit: agent compatibility remains
checked locally through FlowGraph's plugin validation.

## 14. Implementation Strategy

Add the exact dev dependency, write the wrapper and its tests, wire it into
`pnpm lint` and `lint:incremental`, update documentation and skills, run
`pnpm quality`.

## 15. Atomic Commit Plan

`feat(tooling): validate FlowGraph workflows in lint` with
`Implementation: IMP-0113`.

## 16. Detailed Implementation

See sections 11, 13, and 14. Findings name the workflow, diagnostic path, and
validator message; the script exits 1 when any finding exists.

## 17. Affected Files and Modules

`scripts/governance/validate-workflow-definitions.mjs`,
`scripts/governance/validate-workflow-definitions.test.mjs`, `package.json`,
`pnpm-lock.yaml`, `pnpm-workspace.yaml`,
`docs/engineering/DEPENDENCY_REGISTRY.md`, `docs/engineering/QUALITY_GATES.md`,
`docs/engineering/WORKFLOW_AUTOMATION.md`, `AGENTS.md`,
`.github/skills/quality-gate-integrity/SKILL.md`, this record, `CHANGELOG.md`.

## 18. Public API and Contract Changes

None; canonical command names are unchanged.

## 19. Dependencies

Adds `@alvarolorentedev/opencode-flowgraph` `2.0.1` (Apache-2.0, exact
development dependency) providing the official standalone validator.

## 20. Data and State Changes

None; validation reads workflow files and prints diagnostics.

## 21. Security Considerations

The validator runs locally without network, credentials, or OpenCode
configuration; the pinned dependency is from npm with SLSA provenance.

## 22. Performance Considerations

The CLI runs once per lint execution over a small number of YAML files.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Missing binary, non-JSON output, empty workflow discovery, and invalid
workflows all produce actionable findings and a nonzero exit.

## 27. Edge Cases

No `.flowgraph` directory yields a finding because the repository owns
workflows; warnings from the validator are printed without failing.

## 28. Unit Testing Strategy

Tests run the real CLI against temporary fixture directories: a valid workflow
passes, and malformed YAML, unknown schema keys, unresolved route targets,
invalid workflow references, and recursive calls each fail with the validator's
message.

## 29. Actual Unit Test Results

The focused suite `scripts/governance/validate-workflow-definitions.test.mjs`
passed 9 tests: the repository workflows are valid, a valid fixture passes,
malformed YAML, unknown schema keys, unresolved route targets, invalid
workflow references, and recursive calls each fail with the FlowGraph
validator's own message, and missing binaries or undiscovered workflows are
reported. `pnpm quality` ran 78 test files and 463 tests in total.

## 30. Quality Gate Results

`pnpm quality` exited 0 on 2026-12-27: `pnpm lint` ran the FlowGraph validation
wrapper (`FlowGraph workflow definitions passed structural validation`), along
with governance, release, workflow policy, script organization, source
comments, Stylelint, theme, architecture, docs, and ESLint; typecheck, coverage
(94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines), docs
tests, formatting, showcase build and verification, package build, package
verification, and consumer verification passed.

The wrapper also passed with an empty `HOME`, no OpenCode environment
variables, and the absolute Node.js binary path, proving it does not depend on the local OpenCode
installation, credentials, or service. `pnpm install --frozen-lockfile` accepts
the pinned dependency and the `pnpm-workspace.yaml` permission denying
package-provided skills.

## 31. Migration and Compatibility

Additive; developers need `pnpm install` for the new dev dependency.

## 32. Rollback Strategy

Remove the script and test, the lint entry, the dependency, its registry row,
and the documentation mentions.

## 33. Risks and Mitigations

Risk: upstream package drift — mitigated by exact version pinning. Risk: CI
depending on local OpenCode state — mitigated because the CLI is standalone
and the tests run without OpenCode.

## 34. Known Limitations

Structural validation only in CI; agent compatibility requires the OpenCode
adapter and is verified locally.

## 35. Implementation Deviations

The runtime prohibited Git mutation (`git add`/`git commit`), so the atomic
commit and pull request were not created. Changes are left unstaged with the
commit message `feat(tooling): validate FlowGraph workflows in lint` and the
trailer `Implementation: IMP-0113`.

## 36. Implementation Progress

2026-12-27: Plan created and validated; the official FlowGraph CLI was added as
an exact development dependency (package-provided skills denied), the
governance wrapper and its fixture tests were created, `pnpm lint` and
`lint:incremental` run the gate, and docs, registry, `AGENTS.md`, and the
quality-gate skill were updated; `pnpm quality` passed.

## 37. Related Resources

`docs/engineering/WORKFLOW_AUTOMATION.md`,
`docs/engineering/QUALITY_GATES.md`, IMP-0112, IMP-0108.

## 38. Final Outcome

`pnpm lint` and `pnpm quality` now fail on invalid `.flowgraph` definitions
using FlowGraph's official standalone validator, with nine fixture tests and
reproducible, offline-capable local and CI behaviour.

## 39. Validation Plan

1. Positive and negative unit tests against the real FlowGraph CLI fixtures.
2. `pnpm lint` includes the validator; an intentionally invalid workflow in a
   temporary run fails lint with the validator diagnostic (unit-tested).
3. Run `pnpm quality` and record results.
4. Confirm the validator works without OpenCode environment variables or a
   running service.
5. Update the record and changelog with observed results.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate this
   record and the changelog entry. 3. Implement the wrapper and wire lint. 4. Add
   focused unit tests. 5. Apply relevant skills. 6. Run lint. 7. Run tests via
   `pnpm quality`. 8. Type checking runs in `pnpm quality`. 9. Run `pnpm quality`.
2. Correct findings at the root cause. 11. Record actual results. 12. Create
   the atomic commit when Git mutation is authorized.
