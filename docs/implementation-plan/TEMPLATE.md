---
id: IMP-000
title: "<descriptive title>"
repository: nex-ui
area: "<architectural area>"
type: "<feature|fix|refactor|performance|documentation|dependency|tooling|governance>"
status: PLANNED
created: YYYY-MM-DD
updated: YYYY-MM-DD
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
depends_on: []
remediation_of: []
breaking_change: false
affected_versions: []
---

# IMP-000 — <descriptive title>

## 1. Executive Summary

<State the verified purpose and intended outcome.>

## 2. Background and Context

<Describe the current architecture and relevant prior behavior.>

## 3. Problem Statement

<Define the concrete problem without assuming a solution.>

## 4. Motivation

<Explain why this change is needed.>

## 5. Objectives

<List outcomes this implementation must deliver.>

## 6. Non-Objectives

<Identify nearby work intentionally excluded.>

## 7. Requirements

<Record behavioral, technical, and governance constraints.>

## 8. Acceptance Criteria

<List observable conditions for completion.>

## 9. Existing Implementation Analysis

<Cite inspected files and actual behavior.>

## 10. Impact Analysis

<Name affected modules, consumers, dependencies, tests, and contracts.>

## 11. Architecture and Design

<Describe the selected design and data/control flow.>

## 12. Alternatives Considered

<Explain viable alternatives and evidence-based reasons for rejection.>

## 13. Technical Decisions

<Record decisions, trade-offs, and reconsideration conditions.>

## 14. Implementation Strategy

<Describe ordered implementation steps and required validation.>

## 15. Atomic Commit Plan

<Define coherent, independently valid commit boundaries.>

## 16. Detailed Implementation

<Replace this plan with verified implementation outcomes as work proceeds.>

## 17. Affected Files and Modules

<List files with their responsibility; do not substitute a raw diff.>

## 18. Public API and Contract Changes

<Describe actual API changes, or explain why this section does not apply.>

## 19. Dependencies

<Record dependency changes and their architectural purpose.>

## 20. Data and State Changes

<Describe persistence, state transitions, and migrations, if any.>

## 21. Security Considerations

<Document relevant trust boundaries, sensitive data, and mitigations.>

## 22. Performance Considerations

<Describe relevant complexity or measured effects.>

## 23. Accessibility Considerations

<Document affected keyboard, focus, semantic, and assistive behavior.>

## 24. Internationalization Considerations

<Document locale, formatting, and translation effects.>

## 25. Theme and UI/UX Considerations

<Describe visual, theme, responsive, and interaction effects.>

## 26. Error Handling

<Record expected failures, diagnostics, and recovery behavior.>

## 27. Edge Cases

<List meaningful boundary conditions and how they are handled.>

## 28. Unit Testing Strategy

<Identify focused unit cases and preserve the unit-only policy.>

## 29. Actual Unit Test Results

<Record exact commands and observed results only after execution.>

## 30. Quality Gate Results

<Record exact applicable commands, results, and any blocked checks.>

## 31. Migration and Compatibility

<Describe compatibility, migration, and consumer impact.>

## 32. Rollback Strategy

<Explain safe rollback without rewriting history or hiding evidence.>

## 33. Risks and Mitigations

<Record verified risks and concrete mitigations.>

## 34. Known Limitations

<State unresolved constraints and their impact.>

## 35. Implementation Deviations

<Compare actual work with the plan and explain meaningful deviations.>

## 36. Implementation Progress

<Track dated or identified steps, evidence, validation, and remaining work.>

## 37. Related Resources

<Link relevant ADRs, records, policies, issues, and PRs.>

## 38. Final Outcome

<Summarize verified delivery, compatibility, validation, and remaining work.>

## 39. Validation Plan

<Before implementation, follow the
[mandatory implementation workflow](../engineering/IMPLEMENTATION_WORKFLOW.md)
and define the concrete validation plan for this change: focused unit tests,
manual or visual checks, exact quality-gate commands, acceptance-criteria
evidence, and how each check proves the result. Follow this plan during
implementation, record actual outcomes in sections 29 and 30, and confirm the
acceptance criteria in section 8 before marking the record COMPLETED.>

## 40. Mandatory Implementation Workflow

<Record completion of every applicable step for this change type:>

- [ ] 1. Read applicable AGENTS.md files and skills.
- [ ] 2. Validate the problem, requirements, scope, impact, dependencies and acceptance criteria.
- [ ] 3. Create a dedicated branch from the appropriate updated base; never work on main.
- [ ] 4. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [ ] 5. Obtain independent plan review before implementation.
- [ ] 6. Begin implementation only after successful plan review.
- [ ] 7. Implement with appropriate specialists, preventing concurrent writes and preserving unrelated changes.
- [ ] 8. Run independent implementation reviews and applicable skills.
- [ ] 9. Run full canonical lint, formatting, typecheck, tests, coverage, architecture, security checks, builds and quality gates.
- [ ] 10. Correct all findings and rerun affected validations.
- [ ] 11. Record actual validation evidence in this plan and CHANGELOG.md.
- [ ] 12. Create atomic Conventional Commits with descriptive scopes, meaningful bodies and Implementation trailers.
- [ ] 13. Execute real Husky hooks; never use --no-verify or validation bypasses.
- [ ] 14. Push the dedicated branch and create a pull request with accurate scope, motivation, changes and validation evidence.
- [ ] 15. Obtain independent PR review of actual diff, traceability, architecture, security, documentation, stale data, reviewed HEAD/base and required CI checks.
- [ ] 16. Correct PR findings and rerun required validations.
- [ ] 17. Leave the pull request open for manual owner merge; never automatically merge.
- [ ] 18. After owner merge, verify actual main CI, synchronize safely and finalize delivery evidence.
