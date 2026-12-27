---
id: IMP-0018
title: "Composition quality requirements and design governance validation"
repository: nex-ui
area: "design-governance"
type: "governance"
status: PLANNED
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0024", "nex-ui:IMP-0014"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0018 — Composition quality requirements and design governance validation

## 1. Executive Summary

State the design system's composition quality expectations explicitly and
enforce their presence automatically. The canonical design-governance documents
gain named requirements for professional SaaS composition, density, hierarchy,
containers, spacing, typography, action hierarchy, accent restraint,
responsiveness, skeleton parity, component dimensions, theme compatibility, and
public component reuse, with concrete acceptable and unacceptable examples. A
new design-governance validator, wired into `docs:check`, protects those
requirements and the visual self-review boundary.

## 2. Background and Context

Nex UI owns generic accessible controls, semantic tokens, themes, and
application-independent composition patterns. `docs/design/README.md` indexes
design authority; `COMPOSITION_PATTERNS.md` holds reusable archetypes and
composition rules; `RESPONSIVE_COMPONENTS.md` and `ASYNC_FEEDBACK.md` hold
responsive and loading contracts; `.github/skills/accessibility-visual-quality`
operationalizes them. `scripts/governance/validate-repository-governance.mjs` validates required
documentation, instruction boundaries, skills, and testing policy.

## 3. Problem Statement

The design system documents describe structures and states but do not state
concrete quality expectations for density, hierarchy, container choice,
typography, action hierarchy, accent restraint, dimension stability, and
skeleton parity in one actionable place. Nothing prevents these expectations
or the visual self-review boundary from being removed, and no check verifies
the canonical design documents remain complete.

## 4. Motivation

Compositions built from Nex UI primitives can still be generic, sparse, or
inconsistent. Explicit requirements and concrete examples give agents and
reviewers a shared standard, and a maintained validator keeps that standard
discoverable without pretending static analysis can judge visual quality.

## 5. Objectives

- Add named, actionable composition quality requirements to the canonical
  `COMPOSITION_PATTERNS.md` document.
- Provide concrete acceptable and unacceptable composition examples.
- Require inspecting existing components, stories, and patterns before
  composing new surfaces.
- Require a recorded visual self-review before UI work is declared complete.
- Add a repository-owned design-governance validator with focused tests.
- Keep AGENTS.md and skill files within the 200-line limit without duplicate
  skills.

## 6. Non-Objectives

- Adding or restyling public components or gallery screens.
- Introducing browser, integration, or visual-regression automation.
- Making static analysis certify subjective aesthetics.
- Duplicating the requirements in multiple canonical documents.
- Weakening existing quality gates.

## 7. Requirements

- The twelve requested requirements must be explicit in one canonical document
  and use stable headings.
- Acceptable and unacceptable examples must be concrete and linkable.
- Conventions must distinguish generic design-system ownership from consumer
  product UX.
- Agents must inspect existing patterns and complete visual self-review.
- The validator must run inside the existing `docs:check` chain and have
  positive and negative unit tests.
- Requirement text must not be duplicated across the design documents.

## 8. Acceptance Criteria

- `docs/design/COMPOSITION_PATTERNS.md` contains the twelve named requirements
  and an acceptable/unacceptable compositions section.
- `docs/design/README.md` exposes the requirements and self-review boundary.
- `RESPONSIVE_COMPONENTS.md` and `ASYNC_FEEDBACK.md` link to the canonical
  requirements without copying them.
- The accessibility-visual-quality skill requires inspecting existing patterns
  and completing visual self-review.
- Root `AGENTS.md` points to the requirements and self-review within 200 lines.
- A design-governance validator runs in `docs:check` with focused unit tests.
- All applicable quality gates pass without suppression.

## 9. Existing Implementation Analysis

Inspected `docs/design/README.md`, `COMPOSITION_PATTERNS.md`,
`RESPONSIVE_COMPONENTS.md`, `ASYNC_FEEDBACK.md`, `COMPONENT_INVENTORY.md`,
`docs/design/DESIGN_TOKENS.md`, `.github/skills/accessibility-visual-quality`,
`.github/skills/component-development`, `AGENTS.md`, `scripts/governance/validate-repository-governance.mjs`,
and `docs/engineering/QUALITY_GATES.md`. The composition patterns cover
archetypes and state behavior but omit concrete quality requirements and
explicit acceptable/unacceptable pairs, and no validator checks their presence.

## 10. Impact Analysis

Affected: `docs/design/*`, `.github/skills/accessibility-visual-quality/SKILL.md`,
`AGENTS.md`, `CHANGELOG.md`, `package.json`, a new
`scripts/documentation/validate-design-governance.mjs` with unit tests, and
`docs/engineering/QUALITY_GATES.md`. No component source, public API, tokens,
or theme behavior changes.

## 11. Architecture and Design

`COMPOSITION_PATTERNS.md` owns the generic quality requirements and examples.
`README.md` remains the index and review boundary. `RESPONSIVE_COMPONENTS.md`
and `ASYNC_FEEDBACK.md` link to the canonical requirements rather than repeat
them. The skill operationalizes the workflow and self-review. The validator
reads canonical documents and asserts required headings, examples, references,
and self-review language.

## 12. Alternatives Considered

Adding a new skill was rejected to avoid duplicate design authority. Adding
ESLint or Stylelint heuristics for spacing or card sizing was rejected because
subjective composition cannot be reliably judged statically and would invite
false confidence. Extending the monolithic governance script was rejected in
favour of a focused validator with its own focused tests.

## 13. Technical Decisions

Requirements are stable headings in `COMPOSITION_PATTERNS.md`. The validator is
a repository script invoked from `docs:check` in `package.json`. Cross-repo
component ownership boundaries are documented rather than encoded in the
validator. Visual self-review stays a manual review boundary.

## 14. Implementation Strategy

Write the planned record and changelog entry. Extend the canonical design
requirements and examples, update the index, responsive and async docs, skill,
and AGENTS.md. Add the validator and tests, wire it into `docs:check`, update
quality-gate documentation, then run focused tests and the quality pipeline.

## 15. Atomic Commit Plan

One coherent governance commit covering the composition quality requirements,
the visual self-review boundary, the validator, tests, and traceability record.

## 16. Detailed Implementation

Replace this section with verified outcomes as work proceeds.

## 17. Affected Files and Modules

- `docs/design/COMPOSITION_PATTERNS.md` — canonical requirements and examples.
- `docs/design/README.md` — index and review boundary update.
- `docs/design/RESPONSIVE_COMPONENTS.md` — link to canonical requirements.
- `docs/design/ASYNC_FEEDBACK.md` — skeleton parity link.
- `.github/skills/accessibility-visual-quality/SKILL.md` — pattern inspection and
  self-review steps.
- `AGENTS.md` — concise requirement and self-review pointer.
- `scripts/documentation/validate-design-governance.mjs` — design-governance validator.
- `scripts/check-design-governance.test.mjs` — positive and negative tests.
- `package.json` — `design:check` script and `docs:check` wiring.
- `docs/engineering/QUALITY_GATES.md` — command documentation.

## 18. Public API and Contract Changes

None. No public component, token, or theme contract changes.

## 19. Dependencies

No new dependencies. The validator uses existing Node standard library modules.

## 20. Data and State Changes

None.

## 21. Security Considerations

No trust boundary changes; the validator reads static documentation only.

## 22. Performance Considerations

The validator reads a small fixed set of Markdown files with no runtime effect.

## 23. Accessibility Considerations

Requirements restate existing accessibility expectations (visible focus, target
size, keyboard operation, loading status). No component behavior changes.

## 24. Internationalization Considerations

Documentation remains English. No user-facing copy changes.

## 25. Theme and UI/UX Considerations

The requirements explicitly include light, dark, and system theme parity,
dimension stability, skeleton parity, and accent restraint. No rendered
component changes.

## 26. Error Handling

The validator reports path-prefixed findings and exits nonzero on any missing
requirement, example, reference, or self-review statement.

## 27. Edge Cases

Duplicate requirement headings are reported. Missing files are reported
explicitly. A skill or AGENTS file missing the self-review pointer is reported.
Substring-only matches are avoided by matching complete heading lines.

## 28. Unit Testing Strategy

Add focused tests for a complete passing fixture set, a missing canonical
document, a missing requirement heading, a missing examples heading, a missing
skill self-review requirement, a missing AGENTS pointer, and the direct-run
entry point.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No migration. New headings are additive; existing documentation links remain
valid.

## 32. Rollback Strategy

Revert the governance commit; no data, API, or persisted state requires
cleanup.

## 33. Risks and Mitigations

Risk of duplicated requirements across docs is mitigated by keeping them only
in `COMPOSITION_PATTERNS.md` and linking elsewhere. Risk of brittle checks is
mitigated by asserting complete heading lines with tests documenting intent.

## 34. Known Limitations

Static analysis cannot judge whether a composition looks professional or is
appropriately dense. Manual visual self-review against the named requirements
remains the acceptance boundary.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-25: Record created; implementation not started.

## 37. Related Resources

- [Design governance](../design/README.md)
- [Shared composition patterns](../design/COMPOSITION_PATTERNS.md)
- [Responsive component development](../design/RESPONSIVE_COMPONENTS.md)
- [Asynchronous feedback](../design/ASYNC_FEEDBACK.md)
- [Quality gates](../engineering/QUALITY_GATES.md)
- [NexSignVault UX governance](../../../NexSignVault/frontend/docs/ux/README.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
