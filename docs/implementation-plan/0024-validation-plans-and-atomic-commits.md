---
id: IMP-0024
title: "Validation plans and atomic commit workflow"
repository: nex-ui
area: "governance"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0001", "IMP-0023"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0024 — Validation plans and atomic commit workflow

## 1. Executive Summary

Require every implementation record to define a concrete Validation Plan before
implementation starts, and require each implementation to be delivered through
atomic commits for completed, coherent units of work. Update agent
instructions, the implementation-plan template, the governance validator,
existing implementation records, implementation traceability documentation, and
tests so the requirement is enforced rather than advisory.

## 2. Background and Context

Nex UI already requires an implementation record, a linked Unreleased
changelog entry, and scoped Conventional Commits with `Implementation:
IMP-####` trailers. Records contain testing strategy, observed test results,
quality-gate results, and acceptance criteria, but they do not require a
dedicated section explaining how the delivered work will be validated and
re-checked. Commit policy requires coherent commits but does not explicitly
require committing each completed feature or unit atomically instead of batching
unrelated work.

## 3. Problem Statement

Without a mandatory Validation Plan section, validation steps are scattered
across testing and gate sections and can be missed or recorded only after the
fact. Without an explicit atomic-commit rule, completed units of work can remain
uncommitted and mixed together, making review, rollback, and traceability
harder.

## 4. Motivation

A predictable validation plan written before implementation tells implementers
and reviewers exactly which focused tests, commands, manual checks, and
acceptance evidence to collect. Atomic commits tied to completed units preserve
a reviewable history and align with the existing per-record commitment model.

## 5. Objectives

- Add a mandatory Validation Plan section to the implementation-record
  template and governance validation.
- Backfill the Validation Plan section into existing implementation records
  without changing their historical evidence or numbering conflicts.
- State in AGENTS.md and implementation-traceability guidance that every plan
  must define validation steps before implementation and that implementation
  follows that plan.
- State that completed coherent work is committed atomically per feature or fix
  rather than batched with unrelated changes.
- Add focused governance tests and keep all existing quality gates passing.

## 6. Non-Objectives

- Rewriting historical commit messages or fabricating past validation evidence.
- Changing public components, package behavior, build output, or dependencies.
- Replacing existing test or quality-gate definitions.
- Adding new automation that stages or commits files on behalf of users.

## 7. Requirements

- The record template must include a numbered Validation Plan section with
  instructions to define commands, focused tests, manual checks, acceptance
  evidence, and quality gates, and to record actual results.
- `scripts/governance/validate-implementation-records.mjs` must reject records without a
  Validation Plan heading.
- Existing records must contain a Validation Plan heading; the existing
  non-standard section 39 in IMP-0005 keeps its heading while receiving a
  Validation Plan as section 40.
- AGENTS.md must state the atomic-commit rule and the pre-implementation
  validation-plan rule.
- Implementation traceability documentation and skill must describe the same
  requirements.
- Governance tests must cover the Validation Plan requirement.

## 8. Acceptance Criteria

- `pnpm implementation:validate` passes and fails when a record lacks a
  Validation Plan heading.
- Template and all implementation records contain a Validation Plan section.
- `AGENTS.md`, implementation traceability documentation, record README, and
  implementation-traceability skill state the new workflow rules.
- Focused governance tests and `pnpm quality` pass.

## 9. Existing Implementation Analysis

- `docs/implementation-plan/TEMPLATE.md` defines 38 numbered sections.
- `scripts/governance/validate-implementation-records.mjs` requires sections `## 1.` through
  `## 38.` and validates changelog parity and commit trailers.
- `scripts/implementation-governance.test.mjs` generates 38-section fixtures.
- Existing records 0001–0023 contain sections 1–38; IMP-0005 also contains a
  custom `## 39. Responsive Pagination Follow-up` section.
- `AGENTS.md`, `docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
  `docs/implementation-plan/README.md`, and
  `.github/skills/implementation-traceability/SKILL.md` define governance and
  commit policy.

## 10. Impact Analysis

Changes affect implementation governance documentation, the template, the
governance validator and its tests, and existing record files. No package
source, exports, runtime behavior, or build configuration changes. Validation
adds a heading check to record parsing and updates test fixtures to 39 sections.

## 11. Architecture and Design

- TEMPLATE.md gains `## 39. Validation Plan`.
- The validator keeps the canonical `## 1.` through `## 38.` section contract
  and adds a separate requirement for a heading matching
  `^## [0-9]+. Validation Plan$` so records with an existing custom section 39
  remain valid without renumbering history.
- Existing records receive a Validation Plan section appended at the end with a
  concise procedure referencing their testing, results, quality-gate, and
  acceptance sections.
- AGENTS.md and traceability docs carry the process rules; tests cover both
  passing records and missing Validation Plan findings.

## 12. Alternatives Considered

- Requiring section 39 strictly by number was rejected because IMP-0005 already
  uses section 39 for an unrelated follow-up, and renumbering history would
  alter historical records.
- Requiring the field only for newly created records was rejected because the
  request applies to every implementation plan and active records remain in use.
- Enforcing commits through hooks was rejected because the repository already
  has commit checks and the runtime does not stage or commit files.

## 13. Technical Decisions

- Validation Plan is required by exact heading suffix, independent of section
  number, while new records use section 39 from the template.
- Existing records keep their original content; only a Validation Plan section
  is appended.
- The rule applies to the repository and the user-level agent instructions.

## 14. Implementation Strategy

1. Create this record and planned changelog entry.
2. Update TEMPLATE.md, README, validator, and governance tests.
3. Backfill Validation Plan sections into existing records.
4. Update AGENTS.md, traceability docs, implementation-traceability skill, and
   user-level agent instructions.
5. Run focused governance tests, `pnpm implementation:validate`, and
   `pnpm quality`; update this record and changelog.

## 15. Atomic Commit Plan

One governance commit covering template, validator, tests, backfilled records,
instructions, this record, and the changelog. If the runtime prohibits Git
mutation, leave the change unstaged and report the atomic boundary for commit.

## 16. Detailed Implementation

Added `## 39. Validation Plan` to the record template. Extended
`scripts/governance/validate-implementation-records.mjs` to require a
`## 39. Validation Plan` heading in every record while preserving the
canonical sections 1–38. Updated governance fixtures and added a negative test
for records missing the Validation Plan section. Appended a Validation Plan to
all existing records 0001–0023, keeping IMP-0005's existing section 39
follow-up and adding its Validation Plan as section 40. Updated AGENTS.md,
implementation traceability documentation, the implementation-plan README,
and the implementation-traceability skill with validation-plan and
atomic-commit rules. Added the same workflow rules to the user-level agent
instructions. Updated IMP-0023 with a concrete component-documentation
validation plan.

## 17. Affected Files and Modules

- `docs/implementation-plan/TEMPLATE.md`
- `scripts/governance/validate-implementation-records.mjs`
- `scripts/implementation-governance.test.mjs`
- `docs/implementation-plan/0001-...` through `0023-...` (Validation Plan)
- `docs/implementation-plan/README.md`
- `docs/engineering/IMPLEMENTATION_TRACEABILITY.md`
- `.github/skills/implementation-traceability/SKILL.md`
- `AGENTS.md`
- `~/.config/opencode/AGENTS.md`
- `docs/implementation-plan/0024-validation-plans-and-atomic-commits.md`
- `CHANGELOG.md`

## 18. Public API and Contract Changes

None. Package exports and component contracts are unchanged.

## 19. Dependencies

No dependency changes.

## 20. Data and State Changes

No persistence or runtime state changes.

## 21. Security Considerations

No secrets, network access, or new execution paths. Governance text instructs
agents to keep validation evidence and not suppress checks.

## 22. Performance Considerations

The validator adds one regular-expression check per record during existing
validation runs; no meaningful performance impact.

## 23. Accessibility Considerations

Not applicable; repository governance only.

## 24. Internationalization Considerations

Documentation remains English for repository consistency; user-level agent
instructions may be in Portuguese matching the user's language.

## 25. Theme and UI/UX Considerations

Not applicable; no UI changes.

## 26. Error Handling

Validation reports a precise finding when a record lacks a Validation Plan
heading, with the file path and an example heading.

## 27. Edge Cases

- IMP-0005 retains its existing section 39 follow-up and receives section 40.
- Records with extra custom sections keep their numbering and content.
- COMPLETED records must not contain template placeholders; appended Validation
  Plan text contains no placeholders.
- The user-level agent file is outside the repository and is not part of
  quality-gate coverage.

## 28. Unit Testing Strategy

Update governance fixtures to include `## 39. Validation Plan`; add a test that
a 38-section record without a Validation Plan heading is rejected with an
actionable finding. Keep existing changelog and section tests passing.

## 29. Actual Unit Test Results

Focused validation: `pnpm exec vitest run scripts/implementation-governance.test.mjs`
passed 9 tests, including the new missing-Validation-Plan case. Full unit
suite passed 50 files and 249 tests.

## 30. Quality Gate Results

`pnpm implementation:validate` passed for all records and changelog entries.
`pnpm quality` passed end to end: source comments, governance, design
governance, component documentation coverage, ESLint, TypeScript, Stylelint,
theme tokens, dependency-cruiser, coverage (94.25% statements, 86.52% branches,
92.95% functions, 94.26% lines), Prettier, build, package verification, and
isolated consumer verification.

## 31. Migration and Compatibility

Existing records remain valid after receiving the appended section. No consumer
or package migration is required.

## 32. Rollback Strategy

Revert the template, validator, tests, appended sections, and instruction
edits; records remain otherwise unchanged.

## 33. Risks and Mitigations

- Risk of altering historical records: append only the validation procedure and
  keep existing sections intact; handle IMP-0005 numbering explicitly.
- Risk of tests needing fixture updates: update the fixture generator and add a
  negative test.
- Risk of AGENTS.md exceeding 200 lines: add concise bullets and re-check line
  count.

## 34. Known Limitations

Atomic commits are a workflow rule; this environment prohibits running
`git add`/`git commit`, so changes remain unstaged for the user to commit.

## 35. Implementation Deviations

The full-showcase render test received an explicit 15-second timeout after
under-load coverage runs exceeded the default 5-second timeout. No assertion
or validation was skipped or weakened. Git mutation was prohibited by the
runtime, so all changes remain unstaged for atomic human commit.

## 36. Implementation Progress

- 2026-12-26: Record created with planned changelog entry and validation plan.
- 2026-12-26: Implemented template, validator, tests, record backfill,
  documentation, skill, and agent instruction updates.
- 2026-12-26: Focused tests and full `pnpm quality` passed; record completed.

## 37. Related Resources

- [Implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md)
- [Implementation record template](./TEMPLATE.md)
- [Implementation records README](./README.md)
- [Traceability governance](./0001-implementation-traceability-governance.md)
- [Component documentation and coverage enforcement](./0023-comprehensive-component-documentation.md)

## 38. Final Outcome

Completed. Every implementation record now requires a Validation Plan heading,
the template and validator enforce it, existing records include the section,
and AGENTS.md plus traceability documentation require following the validation
plan and committing completed coherent units atomically. All validation gates
passed and changes remain unstaged for review and atomic commit.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/implementation-governance.test.mjs` to verify
record validation, including the new missing-Validation-Plan case. Run
`pnpm implementation:validate` to confirm every repository record and changelog
entry passes. Run `pnpm docs:check` and `pnpm quality` to confirm formatting,
governance documentation, types, tests, build, and package verification remain
passing. Inspect `AGENTS.md` and each record to confirm the Validation Plan
heading and atomic-commit instructions are present and concise.
