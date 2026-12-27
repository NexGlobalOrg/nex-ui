---
id: IMP-0027
title: "Measurable visual identity and AI anti-pattern standards"
repository: nex-ui
area: "design-system"
type: "governance"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0036"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0027 — Measurable visual identity and AI anti-pattern standards

## 1. Executive Summary

Replace qualitative "modern/professional" guidance with measurable visual
standards derived from the reviewed Resend reference and existing Nex UI
tokens. Strengthen Nex UI defaults for content surfaces, page headings, and file
dropzones; add explicit AI-generated UI anti-pattern rules; enforce token-only
spacing and radius values through Stylelint; and document realistic product
composition examples in the showcase.

## 2. Background and Context

Nex UI already owns neutral semantic colors, a 4px spacing scale, radii,
control heights, typography, motion, and theme switching. However, the design
governance documents and skills use broad adjectives, enforcement checks only
require headings/phrases to exist, and stylelint does not reject raw spacing or
radius values. Consumers can therefore satisfy unit and lint gates while
producing rounded card piles, oversized headings, redundant labels, arbitrary
offets, or page-local visual workarounds.

The Resend site and documentation were inspected as a visual reference:
monochrome neutral surfaces, Inter-like sans with monospace metadata, 1px subtle
borders, compact controls, restrained radii (roughly 8px for product controls),
minimal elevation, clear typographic hierarchy, and accent used sparingly. Those
principles are translated into NexSignVault/Nex UI standards without copying
branding, assets, layout, or copy.

## 3. Problem Statement

Existing mechanisms fail to prevent generic AI-generated UI aesthetics because
they state taste instead of measurable constraints, do not prohibit recurring
anti-patterns explicitly, do not enforce raw spacing/radius values, and leave
key defaults (padded cards, compact dropzones, compact product page headings,
no decorative card shadow) to consumers. Storybook demonstrates isolated
components more than realistic product composition.

## 4. Motivation

A mature SaaS interface must be reproducible by any developer or coding agent.
Measurable defaults, anti-pattern prohibitions, automated source checks, and
realistic showcase composition examples make the expected visual language
explicit and verifiable.

## 5. Objectives

- Document concrete visual standards for spacing, padding, gaps, typography,
  weights, line heights, control heights, radii, borders, surfaces, elevation,
  icons, density, responsive behavior, motion, focus and interactive states.
- Add explicit AI-generated UI anti-pattern rules and correct/incorrect examples.
- Strengthen Nex UI defaults: padded border-only Cards with product radius,
  compact FileDropzone geometry, and compact product-scale PageHeader title.
- Enforce token-only spacing and border-radius values in Stylelint.
- Add realistic product composition documentation to the showcase/Storybook.
- Strengthen existing skills and AGENTS instructions; update governance
  validation to require the new measurable-standard and anti-pattern sections.
- Keep all public props, themes, and existing behavior compatible.

## 6. Non-Objectives

- Reproducing Resend branding, assets, layout, or copy.
- Adding new business features, API props, or dependencies.
- Redesigning every Nex UI component or every consumer page.
- Adding browser/E2E or visual-regression test tooling.
- Weakening or bypassing existing quality gates.

## 7. Requirements

- Design docs define measurable token-backed standards and anti-pattern rules.
- `check-design-governance.mjs` requires the new measurable/anti-pattern
  sections and reference phrases; tests updated.
- Nex UI `Card` owns default padding, uses product radius and no card shadow.
- `FileDropzone` default is compact (104px minimum, token padding/gap, product
  radius) while preserving drag/focus/disabled semantics.
- `PageHeader` title uses a compact product scale (20–24px instead of up to
  30px) while keeping responsive container behavior.
- Stylelint rejects raw spacing units in padding/margin/gap and raw border
  radii except allowed zero/inherit/percentage/token values.
- Showcase adds a realistic product composition guide with approved and
  rejected patterns; existing component docs/tests still pass.
- Skills and AGENTS require consulting measurable standards, anti-patterns, and
  documenting visual review/limitations.

## 8. Acceptance Criteria

- All design-governance validators and tests pass with the new required sections.
- Stylelint passes with no raw spacing/radius exceptions hidden or suppressed.
- Card, FileDropzone, and PageHeader defaults reflect the documented standards;
  stories/docs match actual defaults.
- Showcase contains realistic composition guidance and anti-pattern examples.
- Skills/AGENTS explicitly state the mandatory visual standards and review gate.
- `pnpm quality` passes; unavailable browser visual evidence is documented.

## 9. Existing Implementation Analysis

- `docs/design/DESIGN_TOKENS.md` documents token hierarchy and color policy but
  not a measurable table of radii/surfaces/elevation/control dimensions.
- `docs/design/COMPOSITION_PATTERNS.md` defines required sections and examples;
  `scripts/documentation/validate-design-governance.mjs` checks exact headings/phrases only.
- `Card` has border/radius-lg/shadow-sm but no padding.
- `FileDropzone` has 10rem minimum height and 24px padding, forcing consumers to
  add page overrides for compact upload areas.
- `PageHeader` title scales to `--nex-font-size-3xl` (30px).
- Stylelint configs check standard rules and semantic colors only.
- Showcase documents every public component individually with realistic table
  composition examples but no cross-component page-composition guide.

## 10. Impact Analysis

Affected files are Nex UI design docs, governance validator/tests, stylelint
config, Card/FileDropzone/PageHeader CSS and docs, showcase composition guide and
CSS, skills and AGENTS. No public props, exports, tokens (values), or business
logic change. NexSignVault consumes the refreshed vendor artifact in IMP-0036.

## 11. Architecture and Design

- Use existing tokens as the single source of truth; do not add redundant tokens.
- Extend `requiredCompositionSections`/reference phrases with measurable visual
  standards and AI-generated anti-patterns; tests prove enforcement.
- Stylelint `declaration-property-value-disallowed-list` rejects raw
  spacing/radius values while allowing zero, keywords, var tokens, calc ranges.
- Nex UI defaults use existing radius/spacing tokens; docs/stories updated to
  describe actual defaults.
- Add a non-component showcase composition guide rendered in the Composition
  Patterns category without affecting the 47 component documentation coverage.

## 12. Alternatives Considered

- Adding more prose to existing vague docs was rejected; measurable standards
  and enforced headings/phrases are required.
- New design tokens for card padding/dropzone sizes were rejected initially;
  existing spacing/radius tokens cover them.
- New lint plugins were rejected; Stylelint built-in value rules are sufficient
  for raw spacing/radius checks.
- Adding a second design skill was rejected; existing skills are strengthened.

## 13. Technical Decisions

- Card: `padding: var(--nex-space-5)`, `border-radius: var(--nex-radius-md)`,
  no box-shadow.
- FileDropzone: `min-height: 6.5rem`, `padding: var(--nex-space-4)`,
  `gap: var(--nex-space-1)`, `border-radius: var(--nex-radius-md)`.
- PageHeader title: compact clamp from xl (20px) to 2xl (24px).
- Raw spacing/radius checks are strict; fix the six existing raw declarations
  in component/showcase CSS with token-based expressions rather than allowlists.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; coordinate IMP-0036.
2. Update DESIGN_TOKENS/COMPOSITION_PATTERNS and governance validator/tests.
3. Update Card/FileDropzone/PageHeader defaults and stories/docs.
4. Add stylelint spacing/radius rule and fix existing raw declarations.
5. Add showcase composition guide and CSS; strengthen skills/AGENTS.
6. Run focused tests and `pnpm quality`; repack artifact for NexSignVault.

## 15. Atomic Commit Plan

One Nex UI commit for docs/governance, defaults, stylelint enforcement, showcase
guide, tests, record and changelog. Runtime Git mutation is prohibited here;
leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `docs/design/DESIGN_TOKENS.md`, `COMPOSITION_PATTERNS.md`
- `scripts/documentation/validate-design-governance.mjs`, `scripts/check-design-governance.test.mjs`
- `stylelint.config.mjs`
- Card/FileDropzone/PageHeader CSS, docs, stories, tests as needed
- `src/showcase/showcase.tsx`, `src/showcase/showcase.css`,
  `src/showcase/documentation/composition-guide.tsx`
- `AGENTS.md`, skills, record/changelog

## 18. Public API and Contract Changes

None. Visual defaults and documentation only.

## 19. Dependencies

No new dependencies; Stylelint built-in rules only.

## 20. Data and State Changes

No persistence/state changes.

## 21. Security Considerations

No security-sensitive changes.

## 22. Performance Considerations

No runtime complexity change; CSS-only defaults and showcase guide.

## 23. Accessibility Considerations

Preserved focus, semantics, reduced motion, target sizes, contrast, and theme
parity. Compact PageHeader remains readable; Card padding improves content
separation; dropzone controls retain focus/drag/disabled semantics.

## 24. Internationalization Considerations

No copy changes in components; showcase guide is English development reference
text consistent with existing showcase documentation.

## 25. Theme and UI/UX Considerations

Neutral surfaces, subtle borders, restrained radius/shadow, compact typography
and spacing follow the measurable standards; light/dark/system themes remain
token-dependent.

## 26. Error Handling

Governance validator reports missing sections/phrases; stylelint reports raw
spacing/radius declarations with file/line.

## 27. Edge Cases

- Component CSS using `calc(var(--...))` for fractional spacing remains valid.
- Circle indicators may use `var(--nex-radius-full)` instead of raw 50%/999px.
- Showcase guide is not a component documentation entry and must not break
  coverage count or slug checks.
- Existing consumer class names must not double pad Card content; showcase
  classes are removed where they only compensated for missing default padding.

## 28. Unit Testing Strategy

Update governance tests for new required headings/phrases. Add/adjust stylelint
checks (quality gate), showcase rendering test for the composition guide, and
focused component tests where default markup/structure changes.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Existing props and behavior remain compatible. Card/FileDropzone/PageHeader
visual defaults change as intended; stories/docs match. NexSignVault adopts the
refreshed artifact under IMP-0036 and removes compensating page CSS.

## 32. Rollback Strategy

Revert design docs, governance/stylelint changes, component defaults, showcase
guide, tests, record and changelog; restore previous vendor artifact in the
consumer if needed.

## 33. Risks and Mitigations

- Risk of incompatible CSS on existing consumers: inspect showcase and
  NexSignVault usage; adjust consumers in the coordinated record.
- Risk of governance tests breaking: update fixtures from required section lists.
- Risk of raw-value stylelint false positives: check allowed values (0, var,
  calc, keywords) and fix real raw declarations explicitly.
- Risk of coverage drop from new showcase guide: add rendering coverage and keep
  event handlers minimal/tested.

## 34. Known Limitations

Rendered browser screenshots cannot be captured in this headless session;
manual light/dark/responsive visual verification remains required and must be
reported as not performed rather than claimed. Resend reference analysis is
principle-level from public pages, not copied assets or hidden dashboard data.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Resend reference, design docs, governance validators, stylelint,
  skills, and showcase inspected; plans not yet implemented.

## 37. Related Resources

- [NexSignVault visual identity record](../../../NexSignVault/frontend/docs/implementation-plan/0036-ai-aesthetic-elimination.md)
- Resend visual reference (public site/docs)
- [Design governance](../design/README.md)
- [Quality gates](../engineering/QUALITY_GATES.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/check-design-governance.test.mjs` and
`pnpm exec vitest run src/components src/showcase`; run `pnpm lint:styles`,
`pnpm check:theme`, `pnpm docs:check`, `pnpm typecheck`, and `pnpm quality`.
Verify stylelint rejects raw spacing/radius values by running the configured
gate against the repository, confirm showcase composition guide renders, and
record unavailable browser visual inspection honestly. Update sections 29, 30 and
the changelog with exact results.
