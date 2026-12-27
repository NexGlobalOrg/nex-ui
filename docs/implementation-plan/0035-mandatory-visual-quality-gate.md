---
id: IMP-0035
title: "Mandatory visual quality gate for UI implementation completion"
repository: nex-ui
area: "design-system"
type: "governance"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations:
  ["IMP-0029", "IMP-0031", "IMP-0033", "nexsignvault/frontend:IMP-0043"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0035 — Mandatory visual quality gate for UI implementation completion

## 1. Executive Summary

Make the rendered visual quality gate mandatory and explicit in Nex UI's
accessibility-visual-quality skill, AGENTS.md, and design governance checks.
Before declaring UI work complete, an implementing agent must inspect the
rendered interface against the approved Resend-inspired visual identity across
typography, spacing, alignment, component proportions, visual hierarchy, color
usage, responsiveness, interactive states, loading states, and light/dark
themes. Require before-and-after screenshots when browser inspection is
available, compare rendered output against approved Nex UI Storybook examples,
state that lint/TypeScript/unit tests alone are insufficient, and explicitly
report an implementation as visually unverified when inspection is impossible.
No E2E/visual-regression automation or application changes are introduced.

## 2. Background and Context

Nex UI already has:

- `.github/skills/accessibility-visual-quality/SKILL.md` with activation,
  implementation, visual quality gate, validation, remediation and definition
  of done sections.
- `AGENTS.md` requiring the skill, visual identity, measurable standards and a
  recorded visual self-review, with unavailable browser inspection recorded as
  a limitation.
- `scripts/documentation/validate-design-governance.mjs` validating canonical design docs and
  reference phrases, with unit tests in
  `scripts/check-design-governance.test.mjs`.
- Storybook/showcase documentation and the composition guide.

Current wording requires visual review but does not make before-and-after
screenshot evidence, comparison with approved Storybook examples, the full
review category list, and explicit "visually unverified" reporting mandatory
and machine-checked in the skill and AGENTS instructions.

## 3. Problem Statement

Agents can still treat unit/lint/type success as completion evidence, skip
rendered inspection or Storybook comparison, omit screenshot evidence when
browser inspection is available, and report vague or missing limitations when
inspection is impossible. The governance checker only verifies the older visual
self-review phrase set, so the newer mandatory requirements can disappear
without a check failure.

## 4. Motivation

Visual defects such as hierarchy, spacing, alignment, proportion, color,
responsiveness and state mismatches are invisible to static/unit checks. Making
the rendered review, evidence, Storybook comparison and unverified reporting
explicit and enforced keeps UI completion honest and consistent with the
Restrained Resend-inspired identity.

## 5. Objectives

- Update the accessibility-visual-quality skill to make rendered inspection a
  mandatory pre-completion gate covering the required review categories.
- Require before-and-after screenshots when browser inspection is available and
  comparison against approved Nex UI Storybook examples.
- State explicitly that passing lint, TypeScript compilation and unit tests is
  not sufficient evidence of visual quality.
- Require explicit "visually unverified" reporting when inspection cannot be
  performed, while preserving the existing `Visual gate: NOT VERIFIED — browser
inspection unavailable` evidence format.
- Update `AGENTS.md` and design governance documentation to reflect the
  mandatory gate.
- Extend design governance reference checks and unit tests with valid/invalid
  coverage for the new requirements; keep existing rules and phrases intact.
- Preserve unit-only testing policy; do not add E2E or visual-regression tools.

## 6. Non-Objectives

- Changing component visuals, tokens, CSS or public APIs.
- Adding browser automation, screenshots-as-tests, E2E, or visual-regression
  infrastructure.
- Rewriting unrelated skill sections or governance checks.
- Measuring subjective aesthetics automatically; the checker only enforces
  documented gate presence and phrase coverage.

## 7. Requirements

- Skill mandatory gate lists typography, spacing, alignment, component
  proportions, visual hierarchy, color usage, responsiveness, interactive
  states, loading states, and light/dark themes.
- Skill/AGENTS require before-and-after screenshots when browser inspection is
  available and comparison against approved Nex UI Storybook examples.
- Skill/AGENTS explicitly state lint/TypeScript/unit tests alone are
  insufficient and require reporting an implementation as visually unverified
  when visual inspection cannot be performed.
- Existing required phrases and skill sections remain present; skill stays
  within the 200-line governance limit; AGENTS stays within the 200-line limit.
- Design governance checker requires `before-and-after screenshots`,
  `Storybook examples`, and `visually unverified` in the visual skill and
  AGENTS, with updated tests covering valid and missing cases.
- No new dependencies or test frameworks; no application/component changes.

## 8. Acceptance Criteria

- Skill and AGENTS make the rendered visual gate mandatory with all required
  review categories, screenshot evidence, Storybook comparison, insufficiency
  of automated checks, and visually unverified reporting.
- Governance docs are consistent; existing required headings and phrases are
  preserved.
- `check-design-governance` tests pass including new valid/invalid cases;
  `pnpm design:check`, `pnpm docs:check`, `pnpm quality` pass relevant checks.
- Plan/changelog updated with actual results and validation limitations.

## 9. Existing Implementation Analysis

- `nex-ui/.github/skills/accessibility-visual-quality/SKILL.md` has a Visual
  quality gate checklist and Definition of done that mention browser inspection
  limitations and lint/unit insufficiency, but not before-and-after
  screenshots, explicit Storybook comparison, the full category list, or the
  phrase "visually unverified".
- `nex-ui/AGENTS.md` requires the skill, visual identity and self-review, and
  records unavailable browser inspection as a limitation, but lacks screenshot
  and Storybook example requirements.
- `nex-ui/docs/design/README.md` and `docs/design/VISUAL_IDENTITY.md` describe
  visual self-review and checklist items without screenshot/Storybook/
  visually unverified rules.
- `scripts/documentation/validate-design-governance.mjs` required phrases include
  `visual quality gate`, `browser inspection`, `visual self-review`,
  `measurable visual standards`, `AI-generated UI anti-patterns` but not the
  new mandatory evidence phrases.
- Tests: `scripts/check-design-governance.test.mjs` builds fixture documents
  and asserts missing/duplicate sections and reference phrases.
- Governance `scripts/governance/validate-repository-governance.mjs` enforces skill metadata, required
  headings and AGENTS line limit.

## 10. Impact Analysis

Affected: skill, AGENTS, design docs (README and VISUAL_IDENTITY review
checklist), design governance checker and test fixture/assertions, record and
changelog. No component source, CSS, package manifest or story behavior
changes.

## 11. Architecture and Design

- Keep the canonical authority hierarchy: skill operationalizes, AGENTS
  requires, design docs define, governance checker enforces discoverability.
- Add the mandatory rendered gate as a distinct section/step within the skill
  validation/visual quality gate without removing existing workflow steps.
- Extend required reference phrases and fixtures rather than creating a second
  validator or a new script.

## 12. Alternatives Considered

- Adding browser/E2E or screenshot regression automation was rejected by policy
  and the task's explicit prohibition.
- Creating a new visual gate checker script was rejected; existing design
  governance checker already validates canonical docs and phrases.
- Removing the existing `Visual gate: NOT VERIFIED — browser inspection
unavailable` evidence line was rejected; append "visually unverified"
  reporting while preserving the existing format.

## 13. Technical Decisions

- Required phrases added to design governance: `before-and-after screenshots`,
  `Storybook examples`, `visually unverified` for skill and AGENTS.
- Skill and docs require before-and-after screenshots only when browser
  inspection is available and require explicit visually unverified reporting
  otherwise.
- Keep all existing required phrases/headings intact.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; coordinate NSV IMP-0043;
   validate records.
2. Update skill, AGENTS, design README and VISUAL_IDENTITY checklist.
3. Extend design governance checker phrases and tests with valid/invalid
   coverage.
4. Run focused governance tests, design/docs/quality checks, formatting; update
   record/changelog with actual results.

## 15. Atomic Commit Plan

One Nex UI governance commit covering skill, AGENTS, design docs, checker,
tests, record and changelog. Runtime Git mutation is prohibited; leave changes
unstaged and report the boundary.

## 16. Detailed Implementation

Made the rendered visual quality gate mandatory in
`.github/skills/accessibility-visual-quality/SKILL.md`, `AGENTS.md`,
`docs/design/README.md`, and the `docs/design/VISUAL_IDENTITY.md` visual review
checklist. The instructions now require inspecting the rendered interface
against the approved Resend-inspired visual identity for typography, spacing,
alignment, component proportions, visual hierarchy, color usage,
responsiveness, interactive states, loading states, and light and dark themes;
capturing and recording before-and-after screenshots and comparing rendered
components against approved Nex UI Storybook examples when browser inspection
is available; treating lint, TypeScript, build, and unit success as
insufficient evidence; and explicitly reporting an implementation as visually
unverified when inspection cannot be performed. Extended
`scripts/documentation/validate-design-governance.mjs` required phrases with
`before-and-after screenshots`, `Storybook examples`, and `visually unverified`
for the visual skill and AGENTS, and updated
`scripts/check-design-governance.test.mjs` fixtures plus negative tests. No
package/component code or E2E tooling changed.

## 17. Affected Files and Modules

- `.github/skills/accessibility-visual-quality/SKILL.md`
- `AGENTS.md`
- `docs/design/README.md`, `docs/design/VISUAL_IDENTITY.md`
- `scripts/documentation/validate-design-governance.mjs`,
  `scripts/check-design-governance.test.mjs`
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the package. Governance requirement phrases change.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

Negligible; phrase list grows slightly.

## 23. Accessibility Considerations

The mandatory review list explicitly includes interactive states, loading
states, responsiveness and theme coverage; existing accessibility requirements
remain unchanged.

## 24. Internationalization Considerations

None; instructions remain English documentation.

## 25. Theme and UI/UX Considerations

The gate explicitly requires light and dark theme inspection, typography,
spacing, alignment, proportions, hierarchy and color usage verification.

## 26. Error Handling

Governance checker reports missing required phrases with actionable paths;
tests cover valid and invalid fixtures.

## 27. Edge Cases

- Skills/AGENTS must remain under the 200-line limit; wording is concise.
- Required phrases must survive Markdown line wrapping; checker normalizes
  whitespace.
- Existing required sections and phrases remain intact for compatibility.

## 28. Unit Testing Strategy

Update `scripts/check-design-governance.test.mjs` valid fixture to include new
phrases and add negative coverage verifying missing screenshot/Storybook/
visually-unverified phrases are reported. Run governance test suites and docs
checks. No new test framework.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/check-design-governance.test.mjs scripts/check-governance.test.mjs`
passed 28 tests, including valid fixtures and negative cases for missing
screenshot, Storybook-comparison, and visually-unverified phrases.

## 30. Quality Gate Results

`pnpm quality` passed end to end, including `check-governance`, `design:check`
(7 design governance documents and 19 composition quality requirements),
component documentation coverage, ESLint, TypeScript, Stylelint, theme tokens,
architecture, coverage, Prettier, build, package verification (56 files,
95,942 compressed bytes), and isolated consumer verification.

Visual gate: NOT VERIFIED — browser inspection unavailable; this governance
change contains no rendered UI. No rendered interface or component output was
modified, so no screenshots were applicable; no visual verification is claimed.

## 31. Migration and Compatibility

No package/API migration. Existing skill/AGENTS readers gain stricter mandatory
completion criteria. Governance checker requires updated documented phrases.

## 32. Rollback Strategy

Revert skill/AGENTS/docs/checker/tests/record/changelog; no data or API
migration.

## 33. Risks and Mitigations

- Risk of exceeding instruction line limits: keep additions concise and verify
  `pnpm docs:check`/governance checks.
- Risk of brittle phrase checks: use short normalized phrases present in
  multiple sentences.
- Risk of claiming visual verification: record explicitly that no rendered UI
  changed in this governance task and browser inspection was unavailable.

## 34. Known Limitations

Automated checks verify the presence and consistency of the mandatory
instructions only; they cannot inspect rendered output. This task changes
documentation/governance only, so no rendered interface changed; browser
inspection remains unavailable in this headless session.

## 35. Implementation Deviations

No component, token, CSS, API, or application changes were made. As a
documentation/governance-only change, the rendered visual gate has no affected
interface to inspect; browser inspection was unavailable and no screenshots
were applicable. The existing `Visual gate: NOT VERIFIED — browser inspection
unavailable` evidence format was preserved while adding explicit visually
unverified reporting.

## 36. Implementation Progress

- 2026-12-26: Audit completed; record created.
- 2026-12-26: Updated visual-quality skill, AGENTS.md, design README and visual
  identity checklist with the mandatory rendered gate, screenshot evidence,
  Storybook comparison and visually unverified reporting.
- 2026-12-26: Extended design governance required phrases and tests; focused
  tests and `pnpm quality` passed; record and changelog finalized.

## 37. Related Resources

- [NexSignVault visual gate record](../../../NexSignVault/frontend/docs/implementation-plan/0043-mandatory-visual-quality-gate.md)
- [Visual identity](../design/VISUAL_IDENTITY.md)
- [Design governance](../design/README.md)
- [Accessibility visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)

## 38. Final Outcome

Completed. Nex UI's visual-quality skill, AGENTS instructions, design index and
visual review checklist now make rendered visual inspection mandatory with the
required review categories, before-and-after screenshots when browser
inspection is available, approved Storybook comparison, explicit insufficiency
of lint/TypeScript/unit checks, and visually unverified reporting. Design
governance enforces the new evidence phrases with unit coverage. All Nex UI
quality gates passed; no rendered component or application output changed, and
browser inspection remained unavailable.

## 39. Validation Plan

Run no-UI-change validation:
`pnpm exec vitest run scripts/check-design-governance.test.mjs scripts/check-governance.test.mjs`,
`pnpm design:check`, `pnpm docs:check`, touched-file Prettier, and `pnpm quality`
(record any pre-existing blockers honestly). Confirm the skill and AGENTS state
the mandatory rendered gate, before-and-after screenshots when available,
Storybook examples comparison, lint/TypeScript/unit insufficiency, and visually
unverified reporting, and confirm the governance checker fails when the new
phrases are absent. Record that no rendered interface changed and browser
inspection was unavailable. Update sections 29/30 and changelog with actual
results.
