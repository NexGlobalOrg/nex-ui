---
id: IMP-0090
title: "Mandatory implementation quality gates"
repository: nex-ui
area: "implementation-governance"
type: "governance"
status: IN_PROGRESS
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0090 — Mandatory implementation quality gates

## 1. Executive Summary

Establish one mandatory, repeatable implementation-quality workflow for every NexGlobal product change: implementation, bug fix, refactor, documentation, dependency, and configuration. The policy requires a validated numbered plan and linked changelog entry before edits, applicable skills and instructions, focused unit coverage, relevant lint/type/build/architecture gates, violation remediation, truthful validation records, and atomic Conventional Commits.

## 2. Background and Context

Each repository already owns traceability records, changelog validation, canonical quality pipelines, and Husky hooks. The workflow is still distributed across AGENTS.md, quality documents, skills, and templates, and does not consistently state the same ordered obligations for every change type or record their applicability. This implementation makes the workflow explicit in one canonical policy and links it from the repositories' automatic instruction and validation surfaces.

## 3. Problem Statement

A future agent or maintainer can currently treat documentation, dependency, and configuration work as exempt from the full planning, testing, and validation sequence. The ordering of discovery, planning, implementation, tests, skills, lint, type checks, tests, build/architecture validation, remediation, evidence, and atomic commits is not encoded as one reusable, enforced contract across the three repositories.

## 4. Motivation

A single unambiguous workflow prevents skipped planning, unreported check results, weakened gates, missing tests, and unrelated changes. Linking the policy from AGENTS, skills, templates, hooks, and governance validators makes compliance automatic for future agents rather than dependent on repeated user instructions.

## 5. Objectives

Create the canonical mandatory workflow policy; update repository instructions and applicable skills; update implementation templates; update Git hook entry points where required; add or update governance validator coverage for the canonical policy and template; preserve every existing quality threshold and validation rule; record actual validation evidence; and prepare atomic Conventional Commit boundaries.

## 6. Non-Objectives

Do not weaken or remove lint, type, unit test, coverage, architecture, build, documentation, theme, design, package, or security gates. Do not introduce E2E, integration, browser automation, visual-regression, or acceptance suites. Do not change product behavior, publish packages, create remotes, push commits, or alter historical implementation records and changelog entries.

## 7. Requirements

Follow the twelve-step workflow: read applicable AGENTS.md files and skills; create and validate a plan and changelog entry; implement; add or update unit tests; execute applicable skills; run standard and custom lint; run affected unit tests; run applicable type checks; run applicable build and architecture validation; correct all introduced or affected violations; record actual results; and create atomic Conventional Commits. Apply the workflow to features, fixes, refactors, documentation, dependency, and configuration changes. Never report an unexecuted command as passed.

## 8. Acceptance Criteria

A canonical implementation-workflow document exists and is linked from repository instructions, relevant skills, implementation templates, and hook/quality guidance. Every applicable implementation template includes the ordered workflow and validation-plan obligation. Governance validation enforces the canonical workflow document and template coverage. Updated hooks invoke the canonical gates without bypasses. Existing quality thresholds and validation rules remain intact. All repository-specific quality commands run and their actual results are recorded.

## 9. Existing Implementation Analysis

The repository already contains numbered implementation records, a CHANGELOG with Unreleased traceability, a canonical quality pipeline, unit-test and documentation validators, and Husky hooks. The implementation template requires a Validation Plan, but it does not enumerate the mandatory twelve-step sequence for all change types. Skills describe their specialized concerns but do not all point to one cross-cutting workflow. Hooks enforce the repository's QA commands, while the policy needs to make the shared workflow explicit and automatically discoverable.

## 10. Impact Analysis

The change affects repository instructions (AGENTS.md), engineering policy documents, skill catalog/activation guidance, the implementation template and index documentation, repository quality/documentation validators and their tests where applicable, Git hook entry points, this implementation record, and CHANGELOG.md. Existing source code, public APIs, dependencies, runtime behavior, quality thresholds, and historical plans remain unchanged.

## 11. Architecture and Design

Own the workflow in one canonical engineering document per repository. AGENTS.md files summarize the requirement and link to that owner. Skills carry the procedural steps and reference the canonical policy instead of restating it. Implementation templates include a compact checklist and Validation Plan section. Governance validators require the canonical document and template structure. Hooks continue to invoke canonical lint/quality commands, with staged plan/record validation and formatting checks where missing.

## 12. Alternatives Considered

Repeating the full workflow in every skill and AGENTS file was rejected because it duplicates policy and drifts. Relying only on user prompts was rejected because future agents must discover the requirement automatically. Adding a new standalone validator was rejected because existing implementation-governance and documentation validators already own this boundary. Weakening or removing any gate was rejected by policy.

## 13. Technical Decisions

Keep one canonical workflow document and link to it from instructions, skills, templates, and governance documentation. Preserve existing record identifiers and historical records; update the template for future records. Keep hook responsibilities minimal and fail-closed. Use existing validators and tests rather than a competing validator. Preserve unit-test-only policy and all configured coverage thresholds.

## 14. Implementation Strategy

Create this plan and linked changelog entry first. Implement the canonical workflow document and instruction/skill/template/hook updates. Update governance checks and tests to require the canonical document and workflow markers. Run focused governance tests, then canonical lint, typecheck, affected unit tests, documentation checks, architecture/build, and the complete quality command. Correct every introduced or affected finding, record actual results, and prepare atomic commit boundaries without Git mutation.

## 15. Atomic Commit Plan

Use coherent local commits when Git mutation is permitted: (1) add the canonical implementation-workflow policy and linked governance records for each repository; (2) update AGENTS/instructions/skills/templates to reference the workflow; (3) update hooks and validator coverage with tests; (4) finalize plan and changelog evidence. The runtime currently forbids staging/committing, so leave all changes unstaged and report exact staging/commit boundaries for manual execution.

## 16. Detailed Implementation

Introduce the canonical workflow document with the twelve ordered steps, change-type applicability, evidence requirements, hook/CI enforcement, and prohibited bypasses. Update AGENTS.md and relevant engineering/skill guidance to point to it. Add the mandatory workflow checklist and Validation Plan requirements to the implementation template and index. Extend the repository's existing documentation/governance validator and tests so removal or drift of the canonical workflow/template is a failing gate. Update pre-commit/pre-push/commit-msg hook entry points only where they need to include missing canonical checks; never add bypasses.

## 17. Affected Files and Modules

Policy: new canonical implementation workflow document. Instructions: root AGENTS.md, nested AGENTS.md files, and engineering governance links. Skills: implementation traceability/planning, quality gate integrity, git workflow, and skill catalog/activation entries where present. Templates: implementation-plan template and index. Governance: existing documentation/governance validator and its unit tests. Hooks: repository Husky pre-commit/pre-push/commit-msg entry points where needed. Records: this plan and CHANGELOG.md. Exact final paths are confirmed in the repository section of the commit handoff.

## 18. Public API and Contract Changes

No product or package API changes. The change adds Nex UI repository engineering governance contracts: the mandatory implementation workflow document, template obligations, and validator/hook enforcement.

## 19. Dependencies

No dependency addition, version change, or lockfile change is planned. Reuse existing repository tooling, validators, Husky, and CLI commands.

## 20. Data and State Changes

No product persistence changes. Historical implementation records and changelog history are preserved; only new active record and Unreleased changelog entry are added.

## 21. Security Considerations

No new network, credential, or runtime surface. Governance documents and hooks must not contain secrets or bypass instructions. Validators remain read-only and must report failures nonzero.

## 22. Performance Considerations

The additions are static Markdown, small validator checks, and hook command wiring. Existing quality command performance and thresholds remain unchanged; no new browser or integration workloads are introduced.

## 23. Accessibility Considerations

No user-facing interface changes. Existing accessibility/design gates and documentation remain unchanged.

## 24. Internationalization Considerations

No user-facing copy or locale behavior changes. Policy wording uses repository-neutral engineering terminology.

## 25. Theme and UI/UX Considerations

No visual interface changes. Existing design/token/theme gates remain intact.

## 26. Error Handling

Validator failures report actionable file/rule findings and exit nonzero. Hooks propagate failures. Missing canonical policy/template terms fail the relevant governance check. If a required tool is unavailable, report the unexecuted check accurately and do not mark completion.

## 27. Edge Cases

Documentation-only, dependency-only, and configuration-only changes still require a validated plan and changelog entry, with type/build/test steps marked not applicable only where no affected code exists. Existing historical plans are not retroactively required to contain new template markers. Validators must accept the repository's existing completed records while enforcing the updated policy and template going forward.

## 28. Unit Testing Strategy

Add or update focused tests for the governance/documentation validator changes, including positive acceptance and negative rejection of missing workflow policy, missing template markers, or missing required workflow terms. Preserve unit-test-only policy; run existing repository unit suites and coverage gates without introducing browser or integration suites.

## 29. Actual Unit Test Results

Pending implementation. Record exact commands, file/test counts, and pass/fail output after execution.

## 30. Quality Gate Results

Pending implementation. Record actual lint, typecheck, documentation, architecture, build, coverage, package, and canonical quality command results after execution.

## 31. Migration and Compatibility

Existing repositories and plans remain compatible. The new workflow applies to future changes after this record; completed historical records are not rewritten. Existing quality commands and thresholds remain the canonical contract.

## 32. Rollback Strategy

Revert the governance documentation, instruction/skill/template, validator-test, hook, record, and changelog changes as one coherent governance unit. No data migration or product rollback is required.

## 33. Risks and Mitigations

Risk: duplicated policy drifts between instructions and skills. Mitigation: one canonical document linked from all surfaces and validator checks. Risk: template changes break historical validation. Mitigation: validate only new template structure or explicitly compatible requirements and test current records. Risk: hooks become bypassable or too slow. Mitigation: keep hook responsibilities minimal and run canonical existing commands. Risk: validator changes weaken existing checks. Mitigation: preserve all existing required terms and add negative tests.

## 34. Known Limitations

Static validators can prove document presence, required structure, plan metadata, changelog linkage, and command wiring, but cannot prove semantic honesty or that an implementer read every instruction. Human review and the recorded evidence obligation remain necessary. Runtime may prohibit Git staging/committing, leaving atomic commits for manual execution.

## 35. Implementation Deviations

None yet. Record any deviation with evidence during implementation.

## 36. Implementation Progress

2026-12-26: Created the numbered implementation record and linked Unreleased changelog entry before implementation; validation of the planning snapshot is next.

## 37. Related Resources

Root AGENTS.md; quality-gates and traceability policies; skill catalog and activation matrix; implementation-plan template and index; existing implementation governance/documentation validators; Husky hooks; related cross-repository implementation records for Nex UI, NexSignVault, and NexLightChain.

## 38. Final Outcome

In progress. Do not mark complete until the canonical workflow, instruction/skill/template/hook updates, governance tests, actual validation evidence, and changelog record are all verified.

## 39. Validation Plan

Before implementation: validate this plan and changelog with the repository's implementation-governance command. After implementation: run focused governance validator tests; canonical lint; typecheck if applicable; affected unit tests; documentation checks; architecture/build checks; the complete canonical quality command; and implementation-record validation. Acceptance requires the canonical workflow to be present and linked, template and skills updated, hooks fail closed, existing thresholds unchanged, all commands actually executed with output recorded here, and atomic commit boundaries documented.

## 40. Mandatory Implementation Workflow

1. Read applicable AGENTS.md files and skills. 2. Create and validate the numbered plan and CHANGELOG entry. 3. Implement the changes. 4. Add or update unit tests. 5. Execute applicable skills. 6. Execute relevant standard and custom lint validations. 7. Execute affected unit tests. 8. Execute applicable type checking. 9. Execute applicable build and architecture validations. 10. Correct all introduced or affected violations. 11. Record actual validation results. 12. Create atomic Conventional Commits.
