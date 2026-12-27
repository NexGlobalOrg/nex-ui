---
id: IMP-0029
title: "Authoritative visual identity and Resend-derived design language"
repository: nex-ui
area: "design-system"
type: "documentation"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0027", "IMP-0028"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0029 — Authoritative visual identity and Resend-derived design language

## 1. Executive Summary

Establish one authoritative visual identity for Nex UI derived from principles
observed on Resend's public site and docs, while preserving Nex UI's own brand
and component architecture. Document the approved visual language with concrete
acceptable and unacceptable examples, measurable token-backed criteria, and
explicit light/dark theme parity. Updates are documentation and design-governance
only; no application pages, components, or business behavior change.

## 2. Background and Context

Nex UI visual guidance is currently split across `BRAND_IDENTITY.md` (logo and
usage), `DESIGN_TOKENS.md` (token hierarchy and measurable defaults),
`COMPOSITION_PATTERNS.md` (quality requirements, measurable standards,
AI anti-patterns and examples), and skills/AGENTS. No single document states the
authoritative visual identity—the character of the system, its reference
principles, what is approved, what is prohibited, and how the same identity is
expressed in light and dark themes. Resend's public homepage and documentation
were studied for principles only: neutral grayscale surfaces, Inter-like sans
with monospace metadata, 1px subtle borders, compact controls, ~8px product
radii, minimal content elevation, clear typographic hierarchy, and restrained
accent color.

## 3. Problem Statement

Without a canonical identity document, agents must infer the intended look from
tokens or examples, which permits generic AI-style drift (over-rounding, card
walls, gradients, accent noise, oversized headings, decorative shadows) and
makes light/dark consistency dependent on individual interpretation. Existing
governance validates sections but not the existence of an authoritative identity
contract.

## 4. Motivation

Nex UI is consumed by applications and agents that need predictable visual
defaults. A documented identity with approved/prohibited examples and measurable
criteria gives designers, developers, and agents one authority to consult before
choosing component appearance or composition, without copying Resend branding
or assets.

## 5. Objectives

- Create `docs/design/VISUAL_IDENTITY.md` as the authoritative identity contract.
- Translate Resend reference principles into concrete Nex UI rules with
  acceptable and unacceptable examples.
- Define measurable identity attributes using existing tokens: neutral surfaces,
  restrained accent, typography hierarchy, compact controls/radii, subtle
  borders, whitespace rhythm, minimal elevation, focus/interaction states.
- Define light/dark/system theme parity rules for the same visual principles.
- Register the identity document in design governance validation and tests.
- Link identity from design README, BRAND_IDENTITY, tokens, composition, skills
  and AGENTS without duplicating the full token/component catalog.

## 6. Non-Objectives

- Redesigning application pages or changing business functionality.
- Modifying NexSignVault or any consumer application.
- Changing component CSS, public props, token values, showcase functionality, or
  package behavior.
- Copying Resend logos, illustrations, marketing assets, layout, or copy.
- Creating new skills or replacing existing authority documents.

## 7. Requirements

- `VISUAL_IDENTITY.md` includes: reference analysis, core visual principles,
  approved visual language with concrete acceptable examples, prohibited
  anti-patterns with unacceptable examples, light/dark parity, token/token-role
  references, and a visual review checklist.
- Examples use concrete values/roles from existing tokens and public Nex UI
  components; do not copy Resend proprietary content.
- `design:check` validates the identity document exists and keeps required
  identity sections/phrases; tests cover missing content.
- Design README, BRAND_IDENTITY, DESIGN_TOKENS, COMPOSITION_PATTERNS, skills and
  AGENTS link to the identity as authority without contradiction; keep skills
  and AGENTS within 200-line limits.
- No application/component/token source changes.

## 8. Acceptance Criteria

- `docs/design/VISUAL_IDENTITY.md` is the authoritative identity reference and is
  linked from design governance, brand, tokens, composition, skills and AGENTS.
- Document includes concrete acceptable/unacceptable examples and measurable
  light/dark parity criteria.
- `pnpm design:check` and its tests enforce presence of required identity
  sections/phrases; all tests pass.
- No files outside documentation/governance/tests/record/changelog are modified.
- `pnpm quality` passes; actual results recorded in record/changelog.

## 9. Existing Implementation Analysis

- `BRAND_IDENTITY.md` owns only the modular N logo, usage rules, and asset list.
- `DESIGN_TOKENS.md` owns token hierarchy, color roles, and a measurable
  standards table but not the overall visual identity statement/examples.
- `COMPOSITION_PATTERNS.md` owns design quality requirements, measurable visual
  standards, AI anti-patterns, and acceptable/unacceptable composition examples.
- `docs/design/README.md` lists canonical references; `check-design-governance`
  validates six design governance documents and required composition sections/
  phrases.
- Skills (`accessibility-visual-quality`, `design-system`,
  `component-development`) and `AGENTS.md` reference measurable standards and
  examples but not a single visual identity authority.

## 10. Impact Analysis

Affected files are `docs/design/VISUAL_IDENTITY.md`, `README.md`,
`BRAND_IDENTITY.md`, `DESIGN_TOKENS.md`, `COMPOSITION_PATTERNS.md`,
`scripts/documentation/validate-design-governance.mjs` and its tests, skills, `AGENTS.md`,
implementation record and changelog. No component, token, showcase, package, or
application source changes.

## 11. Architecture and Design

- `VISUAL_IDENTITY.md` sits at the top of visual guidance: it defines character,
  reference-derived principles, approved/prohibited visual language and
  light/dark parity, then links to `DESIGN_TOKENS.md` for exact values and
  `COMPOSITION_PATTERNS.md` for composition/quality criteria.
- `BRAND_IDENTITY.md` remains logo owner and links to the visual identity.
- Design governance adds `visualIdentity` path and required sections/phrases;
  fixtures updated for the new authority.
- Skills/AGENTS link the identity and retain concise operational checklists.

## 12. Alternatives Considered

- Expanding `BRAND_IDENTITY.md` alone was rejected because logo identity and
  visual language have different ownership/usage; a dedicated identity doc with
  cross-links avoids conflating brand marks and system visuals.
- Duplicating all token values/composition rules in the new doc was rejected;
  it links to authoritative token/composition contracts to avoid drift.
- Copying Resend's palette/branding was rejected; only principles and measurable
  equivalence are adapted using Nex UI tokens.

## 13. Technical Decisions

- Identity principles: neutral-first surfaces, restrained accent, typographic
  hierarchy, compact density, subtle 1px borders, intentional whitespace,
  minimal content elevation, consistent interaction/focus states, theme parity.
- Examples use concrete existing token references and public component names;
  unacceptable examples show specific banned patterns and why they fail.
- Governance check requires the document path, required sections, and reference
  phrases; tests verify missing sections/phrases.
- No token values or component CSS change.

## 14. Implementation Strategy

1. Create record and planned changelog entry.
2. Write `docs/design/VISUAL_IDENTITY.md` with reference analysis, principles,
   approved/unacceptable examples, theme parity, and review checklist.
3. Link identity from README/BRAND_IDENTITY/DESIGN_TOKENS/COMPOSITION_PATTERNS/
   skills/AGENTS.
4. Extend design-governance validator/tests for identity document and phrases.
5. Run governance tests, `pnpm docs:check`, `pnpm quality`; update record and
   changelog with results.

## 15. Atomic Commit Plan

One documentation/governance commit for Nex UI visual identity, links,
validator/tests, record and changelog. Runtime Git mutation is prohibited here;
leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Created `docs/design/VISUAL_IDENTITY.md` as the authoritative visual identity:
Resend reference analysis translated into principles, core measurable visual
principles, approved visual language (surfaces/color/elevation, typography,
radii/borders/density, whitespace/hierarchy, interaction/focus), concrete
acceptable and unacceptable examples, light-and-dark theme parity rules, token/
composition authority links, and a visual review checklist.

Linked the identity from `docs/design/README.md`, `BRAND_IDENTITY.md`,
`DESIGN_TOKENS.md`, `COMPOSITION_PATTERNS.md`, the
`accessibility-visual-quality` and `design-system` skills, and `AGENTS.md`.
Extended `check-design-governance.mjs` with the visual-identity path, required
identity sections and reference phrases (Resend, neutral surfaces, restrained
accent, subtle borders, compact, intentional whitespace, typographic hierarchy,
light and dark themes) and required `VISUAL_IDENTITY.md` references in the
design index, skill, and AGENTS. Tests updated with a negative visual-identity
case. No component, token value, application, or business source was changed.

## 17. Affected Files and Modules

- `docs/design/VISUAL_IDENTITY.md` (new)
- `docs/design/README.md`, `BRAND_IDENTITY.md`, `DESIGN_TOKENS.md`,
  `COMPOSITION_PATTERNS.md`
- `scripts/documentation/validate-design-governance.mjs`,
  `scripts/check-design-governance.test.mjs`
- `.github/skills/accessibility-visual-quality/SKILL.md`,
  `design-system/SKILL.md`, `component-development/SKILL.md`, `AGENTS.md`
- record/changelog

## 18. Public API and Contract Changes

None; documentation and visual-governance contract only.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

None.

## 21. Security Considerations

No security-sensitive changes.

## 22. Performance Considerations

No runtime changes.

## 23. Accessibility Considerations

Identity specifies visible focus, contrast, target sizing, reduced-motion
alternatives, and legible hierarchy; no component behavior changes.

## 24. Internationalization Considerations

Documentation is English; no product copy or locale changes.

## 25. Theme and UI/UX Considerations

Identity requires the same principles in light, dark, and system themes using
semantic token roles; examples compare approved versus prohibited visual
patterns without copying Resend branding/assets.

## 26. Error Handling

Design-governance validator reports missing identity document/sections/phrases;
tests assert negative cases.

## 27. Edge Cases

- Identity document may reference existing sections/anchors without duplicating
  their contents; cross-links must remain valid.
- Skills remain within the 200-line limit while linking identity.
- Governance fixtures must include new identity sections/phrases.
- No component/application files may appear in the diff for this record.

## 28. Unit Testing Strategy

Extend design-governance fixtures with identity document content and add tests
for missing required identity sections/phrases. Run existing governance tests
and `pnpm design:check`; confirm original composition checks still pass.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/check-design-governance.test.mjs` passed 11 tests,
including the new test reporting missing visual-identity sections and reference
phrases. Full Nex UI unit suite passed during `pnpm quality` with coverage
thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source comments, governance, design governance
(validated 7 design governance documents and 19 composition quality
requirements), component documentation coverage, ESLint, TypeScript, Stylelint,
theme tokens, dependency-cruiser, coverage, Prettier, build, package verification
(56 files, 94,982 compressed bytes), and consumer verification.

## 31. Migration and Compatibility

No product/API impact. Existing references to brand/token/composition documents
remain valid; new identity document is additive and linked as authority.

## 32. Rollback Strategy

Remove `VISUAL_IDENTITY.md`, revert links/validator/tests/record/changelog; no
code or data rollback required.

## 33. Risks and Mitigations

- Risk of duplicate/conflicting standards: make identity link to token and
  composition contracts as authoritative details; keep only principles/examples.
- Risk of governance test fixture failures: update fixtures alongside validator
  required entries.
- Risk of skill line-limit violations: add concise links and run skill checks.
- Risk of accidentally implying application redesign: explicitly scope document
  to Nex UI identity; no app files modified.

## 34. Known Limitations

Visual identity is documentation and governance only; no browser screenshots
are produced because no UI code changes occur. Rendered conformance remains the
mandatory visual review duty of future UI implementations.

## 35. Implementation Deviations

No component, showcase, token value, application, or business source was
changed. The identity document consolidates principles and examples through
cross-links to existing token/composition contracts rather than duplicating the
full token catalog. No browser screenshots were produced because this change is
documentation/governance only.

## 36. Implementation Progress

- 2026-12-26: Resend public site/docs and existing Nex UI identity/token/
  composition/governance documents reviewed; record created.
- 2026-12-26: Authored visual identity, linked existing governance/skills/AGENTS,
  and extended design-governance validation/tests.
- 2026-12-26: Governance tests and `pnpm quality` passed; record and changelog
  finalized.

## 37. Related Resources

- Resend public site and docs (principle reference only)
- [Measurable visual identity record](./0027-measurable-visual-identity.md)
- [Design skill effectiveness record](./0028-design-skill-effectiveness.md)
- [Design governance](../design/README.md)
- [Design tokens](../design/DESIGN_TOKENS.md)

## 38. Final Outcome

Completed. Nex UI now has an authoritative visual identity document with
Resend-derived principles, measurable token-backed standards, approved and
prohibited visual language with concrete examples, and light/dark theme parity.
Design governance enforces the identity document and its key sections/phrases.
All Nex UI quality gates passed and no application or component source changed.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/check-design-governance.test.mjs` and
`pnpm design:check`; confirm required visual-identity sections/phrases fail when
removed and pass in the repository. Run `pnpm docs:check`, `pnpm lint:styles`,
`pnpm typecheck`, and `pnpm quality`. Verify only documentation/governance/test/
record files changed (no component/application source). Record exact results in
sections 29/30 and changelog.
