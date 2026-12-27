---
id: IMP-0028
title: "Design skill effectiveness and measurable instruction enforcement"
repository: nex-ui
area: "design-system"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0027", "nexsignvault/frontend:IMP-0037"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0028 — Design skill effectiveness and measurable instruction enforcement

## 1. Executive Summary

Audit and strengthen the existing Nex UI design instructions so coding agents
must consult and apply measurable visual standards before UI changes. Remove
subjective wording, rename the subjective design-quality heading to a concrete
one, add explicit approved/prohibited patterns and binary acceptance criteria,
require skill consultation in AGENTS/activation guidance, and extend design
governance validation to enforce the critical instruction phrases. No component
or application source changes are included.

## 2. Background and Context

IMP-0027 added measurable token standards and AI anti-patterns, but the skills
and governance still contain residual subjective language ("refined", "premium",
"Professional SaaS composition"), the skill activation triggers are narrower
than "any visible UI change", the visual review lacks a compact pass/fail gate
template, and the validator requires sections but not the critical instruction
phrases that force agents to consult measurable standards and anti-pattern
guidance.

## 3. Problem Statement

Agents can still satisfy design-governance checks without reading the applicable
visual skill, without using measurable criteria, and while following vague
adjectives. The skill's activation language can be read as applying only to
redesigns/reviews rather than any UI change, and the review gate is descriptive
rather than a checklist that blocks completion.

## 4. Motivation

Instructions are the only enforcement layer for visual judgment that static
checks cannot fully evaluate. Making activation mandatory, criteria concrete,
anti-patterns explicit, and the review gate binary prevents generic AI patterns
from re-entering through future edits.

## 5. Objectives

- Remove residual subjective wording from Nex UI design docs and skills.
- Rename the required heading "Professional SaaS composition" to a concrete
  task-focused heading and update validator/tests.
- Add explicit "approved patterns", "prohibited AI anti-patterns" and
  "measurable acceptance criteria" in existing docs/skills without duplicate
  documents.
- Require agents in AGENTS and skill activation matrix to consult
  `accessibility-visual-quality` before any visible UI/style change and record
  visual gate evidence or limitation.
- Strengthen the skill with a binary visual gate checklist and evidence format.
- Extend `check-design-governance` required phrases to enforce measurable
  standards, anti-patterns, and skill/AGENTS consultation.
- Keep AGENTS/skills <= 200 lines and validate all docs/governance/tests.

## 6. Non-Objectives

- Modifying any Nex UI component, CSS, token value, showcase code, or package.
- Changing public interfaces, tests of component behavior, or build config.
- Creating new skills or parallel design-system documents.
- Adding browser automation or visual-regression tooling.

## 7. Requirements

- `COMPOSITION_PATTERNS.md` uses concrete heading "Dense task-first SaaS
  composition" and retains all required design quality sections.
- `GUIDELINES.md` equivalents in NexSignVault mirror concrete headings/phrases.
- Existing docs reference Resend as principle reference and concrete token
  values; no vague adjectives remain as requirements.
- `accessibility-visual-quality` activation applies to any visible UI/style
  change; workflow includes measurable checks, prohibited patterns, and a
  mandatory pass/fail visual gate with limitation reporting.
- AGENTS and `SKILL_ACTIVATION.md` explicitly require reading/activating the
  skill before UI changes.
- Validator/tests require key instruction phrases and headings.
- No component/source code is modified.

## 8. Acceptance Criteria

- Subjective terms are removed or only quoted as rejected adjectives.
- Heading and validator/tests updated consistently; `pnpm design:check` passes.
- Required phrases for measurable standards, AI anti-patterns, skill
  activation, and visual gate are enforced by tests.
- Skill/AGENTS explicitly block UI implementation until the skill is consulted.
- All applicable Nex UI gates pass; no component files changed.

## 9. Existing Implementation Analysis

- `scripts/documentation/validate-design-governance.mjs` requires headings including
  "### Professional SaaS composition" and phrases (Resend, AI-generated,
  existing public components, visual self-review).
- `docs/design/COMPOSITION_PATTERNS.md` includes measurable/anti-pattern
  sections but retains the subjective heading and some qualitative wording.
- `.github/skills/accessibility-visual-quality/SKILL.md` covers measurable
  points and self-review but activation wording is broad, not clearly blocking
  for any UI edit; review gate lacks a compact pass/fail record format.
- `AGENTS.md` says to activate applicable workflows but not explicitly "read
  and apply accessibility-visual-quality skill before any visible UI change".
- `SKILL_ACTIVATION.md` triggers visual quality for tokens/theme/etc but should
  explicitly include every UI/component/page/style edit.

## 10. Impact Analysis

Affected files are Nex UI design docs, skills, skill activation matrix, AGENTS,
design-governance validator/tests, implementation record/changelog. No TSX/CSS
component or application change.

## 11. Architecture and Design

- Keep the existing authority hierarchy: COMPOSITION_PATTERNS/DESIGN_TOKENS as
  source, skills operationalize, AGENTS enforce consultation.
- Replace subjective heading in validator required list and docs; tests build
  fixtures from required lists.
- Add required phrases to validator to lock key instructions in skill and AGENTS.
- Add a "Mandatory visual quality gate" section to the skill with concrete
  binary checks and required review/limitation record.

## 12. Alternatives Considered

- Creating a new design skill was rejected; existing accessibility-visual-quality
  and component-development are the right owners.
- Keeping subjective heading for backward compatibility was rejected because it
  contradicts the instruction; anchor references use design-quality-requirements,
  not the subsection heading.
- Adding new validator scripts was rejected; extending existing governance check
  and tests is sufficient.

## 13. Technical Decisions

- New heading: "### Dense task-first SaaS composition"; update validator and
  both repositories' guidelines.
- Required phrases in validator: "measurable visual standards",
  "AI-generated UI anti-patterns", "visual quality gate", "browser inspection".
- Skill activation explicitly includes "any visible UI, page, form, dialog,
  table, spacing, radius, color, theme, or copy/layout change".
- Scope is documentation/instructions only.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; coordinate IMP-0037.
2. Audit and replace subjective wording in Nex UI docs/skills.
3. Add mandatory activation and binary visual gate instructions.
4. Update validator required headings/phrases and tests.
5. Run governance/docs tests, grep audit, and Nex UI quality gates.

## 15. Atomic Commit Plan

One instructions-only commit for Nex UI docs, skills, AGENTS, activation matrix,
validator/tests, record, changelog. Runtime Git mutation is prohibited; leave
unstaged and report boundary.

## 16. Detailed Implementation

Renamed the design-quality heading to "Dense task-first SaaS composition" across
design guidelines, validator, and tests. Removed subjective wording from
Nex UI instructions. Added "Measurable acceptance criteria" checklist with a
binary visual quality gate, evidence and unavailable-browser limitation rules.
Strengthened `accessibility-visual-quality` activation to cover every visible
UI/style edit, added a mandatory `Visual quality gate` section, and updated
`AGENTS.md`, `design-system`, `component-development`, and `SKILL_ACTIVATION.md`
to require skill consultation before UI work. Extended design-governance
required headings/phrases and unit fixtures for measurable standards,
AI-generated UI anti-patterns, visual quality gate, and browser inspection.

## 17. Affected Files and Modules

- `docs/design/COMPOSITION_PATTERNS.md`, `docs/design/DESIGN_TOKENS.md`
- `.github/skills/accessibility-visual-quality/SKILL.md`,
  `component-development/SKILL.md`, `design-system/SKILL.md`
- `.github/skills/SKILL_ACTIVATION.md`, `AGENTS.md`
- `scripts/documentation/validate-design-governance.mjs`,
  `scripts/check-design-governance.test.mjs`
- record/changelog

## 18. Public API and Contract Changes

None; repository governance instructions only.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security-sensitive changes.

## 22. Performance Considerations

No runtime changes.

## 23. Accessibility Considerations

Instructions preserve and strengthen accessibility review requirements
(keyboard, focus, contrast, reduced motion, target sizes, assistive semantics).

## 24. Internationalization Considerations

Documentation remains English; no copy/i18n resources change.

## 25. Theme and UI/UX Considerations

Standards require concrete light/dark/system theme, responsive, and state
review; no UI source changes.

## 26. Error Handling

Validator reports missing headings/phrases; tests assert failures for removed
requirements.

## 27. Edge Cases

- Docs/skills already at/near line limits must remain <=200 lines.
- Required phrases may wrap across Markdown lines; validator normalizes
  whitespace.
- Updating heading in both repositories and validator keeps cross-repo
  consistency.
- Subjective adjectives quoted as rejected examples are allowed but not as
  requirements.

## 28. Unit Testing Strategy

Update governance tests for renamed heading and new required phrases; add a
test proving missing measurable/anti-pattern/gate phrase is reported. Run full
Nex UI quality checks and grep audit for subjective wording.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/check-design-governance.test.mjs` passed 10 tests,
including the new missing visual-quality-gate instruction test. Full Nex UI
unit suite passed during `pnpm quality` with coverage thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end for Nex UI: source comments, governance/docs
check (19 composition quality requirements), component documentation coverage,
ESLint, TypeScript, Stylelint, theme tokens, dependency-cruiser, coverage,
Prettier, build, package verification (56 files, 94,982 compressed bytes), and
isolated consumer verification.

## 31. Migration and Compatibility

No code/API impact. References to `design-quality-requirements` anchor remain
valid. Other repositories mirror heading changes in IMP-0037.

## 32. Rollback Strategy

Revert docs/skills/AGENTS/activation/validator/tests/record/changelog; no code
rollback required.

## 33. Risks and Mitigations

- Risk of line-limit violations: edit concisely and run governance checks.
- Risk of breaking fixture tests: update required lists/phrases and fixtures
  together.
- Risk of inconsistency with NexSignVault: mirror heading/phrases in IMP-0037.

## 34. Known Limitations

This change cannot automatically judge rendered aesthetics; it strengthens
instructions and objective checks only. Browser visual verification is outside
this scope and remains a manual requirement for UI changes.

## 35. Implementation Deviations

No component or application source was modified, matching the instructions-only
scope. Subjective adjectives remain only where quoted as rejected examples.

## 36. Implementation Progress

- 2026-12-26: Audit completed; record created.
- 2026-12-26: Updated design docs, skills, activation matrix, AGENTS, validator
  and tests; verified with governance tests and `pnpm quality`; finalized record
  and changelog.

## 37. Related Resources

- [NexSignVault skill-effectiveness record](../../../NexSignVault/frontend/docs/implementation-plan/0037-design-skill-effectiveness.md)
- [Measurable visual identity record](./0027-measurable-visual-identity.md)
- [Design governance](../design/README.md)

## 38. Final Outcome

Completed. Nex UI design instructions now require measurable visual standards,
AI-generated anti-pattern checks, mandatory visual-quality skill consultation
for any visible UI change, and a binary visual quality gate with explicit
evidence or limitation recording. All Nex UI quality gates passed; no component
source changed.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/check-design-governance.test.mjs`; run
`pnpm design:check`, `pnpm docs:check`, grep for subjective terms in design
docs/skills/AGENTS, and run `pnpm quality`. Verify required headings/phrases
fail when removed (unit tests) and success with current docs. Update sections
29/30 and changelog with actual results.
