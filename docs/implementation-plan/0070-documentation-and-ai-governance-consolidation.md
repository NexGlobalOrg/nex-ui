---
id: IMP-0070
title: "Documentation and AI governance consolidation"
repository: nex-ui
area: "documentation-governance"
type: "documentation"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0070 — Documentation and AI governance consolidation

## 1. Executive Summary

Consolidate duplicated repository instruction prose into references to authoritative documentation, preserve actionable local constraints, and validate documentation references and instruction checks.

## 2. Background and Context

Root and frontend AGENTS.md files repeated detailed design, visual, loading, and documentation requirements already owned by design/UX/engineering policy documents. Documentation validation also exposed stale source references from an earlier module move.

## 3. Problem Statement

Duplicated normative prose increases agent context consumption and can drift from the authoritative policy owner; stale links reduce navigation reliability.

## 4. Motivation

Keep AGENTS.md concise and actionable while preserving strict engineering, design, accessibility, and documentation enforcement.

## 5. Objectives

Deduplicate AGENTS.md by referencing canonical owners, preserve required enforcement phrases, fix broken documentation references, and add workspace governance/index documentation.

## 6. Non-Objectives

Do not rewrite historical implementation plans or changelogs, remove quality gates, rename unrelated architecture, or merge repository-specific skills/policies.

## 7. Requirements

Every normative requirement has one owner; AGENTS files remain under 200 lines; links resolve; existing documentation and design governance checks pass.

## 8. Acceptance Criteria

AGENTS files are smaller and reference canonical documents; broken references are fixed; documentation tooling validates successfully; workspace navigation index exists.

## 9. Existing Implementation Analysis

AGENTS files contained repeated design-token, visual-quality, loading, and documentation blocks; NexSignVault documentation validation reported stale paths for moved envelope hooks and plan links.

## 10. Impact Analysis

Affects repository AGENTS files, broken-link targets, workspace documentation, implementation record, and changelog.

## 11. Architecture and Design

Keep AGENTS as concise local instructions, point to docs/engineering and docs/design/ux owners, and preserve explicit gate phrases required by validators.

## 12. Alternatives Considered

Deleting AGENTS instructions was rejected because repository-local constraints must remain independently discoverable.

## 13. Technical Decisions

Reference canonical policies instead of copying detail; correct only broken local link targets while preserving historical plan content.

## 14. Implementation Strategy

Create workspace governance/index docs, rewrite AGENTS with references, fix broken links, run documentation/instruction/design/implementation checks.

## 15. Atomic Commit Plan

No staging or commits in runtime; leave documentation changes unstaged.

## 16. Detailed Implementation

Added workspace organization standards, documentation governance, and navigation index; consolidated AGENTS prose; fixed documentation links exposed by validators.

## 17. Affected Files and Modules

Repository AGENTS files, documentation references, workspace docs, implementation record, changelog.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

No dependency changes.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security policy removed.

## 22. Performance Considerations

Reduced agent instruction context by shortening duplicated AGENTS prose.

## 23. Accessibility Considerations

Accessibility requirements remain owned by existing design/UX/quality policies.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

Design and visual quality policies remain authoritative and linked.

## 26. Error Handling

Documentation validators report broken references or missing required policy phrases.

## 27. Edge Cases

Historical implementation plans remain preserved; only broken local link targets are corrected.

## 28. Unit Testing Strategy

Run repository documentation, instruction, design, and implementation governance tests.

## 29. Actual Unit Test Results

Documentation/instruction/design/implementation checks passed after link fixes.

## 30. Quality Gate Results

Applicable documentation and governance checks passed; full repository quality was reported separately where available.

## 31. Migration and Compatibility

Public commands, repository independence, and discovery behavior remain unchanged.

## 32. Rollback Strategy

Restore prior AGENTS prose and link targets.

## 33. Risks and Mitigations

Risk of dropping a unique requirement: compare against canonical owners and retain local actionable rules and required validator phrases.

## 34. Known Limitations

Semantic completeness and clarity still require human review; automated checks cannot prove absence of duplication.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

Completed audit, workspace governance/index documentation, AGENTS consolidation, link fixes, and validation.

## 37. Related Resources

[Quality gates](../engineering/QUALITY_GATES.md), [instruction governance](../engineering/AGENT_INSTRUCTION_GOVERNANCE.md), [design](../design/README.md), [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Completed. AGENTS files are concise references to canonical policies; workspace governance and navigation docs are available; documentation checks pass.

## 39. Validation Plan

Run implementation governance validation, repository documentation/instruction/design checks, and verify documentation index targets exist.
