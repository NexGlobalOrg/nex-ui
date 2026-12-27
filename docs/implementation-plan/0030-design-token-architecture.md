---
id: IMP-0030
title: "Refine and unify the design token architecture"
repository: nex-ui
area: "design-system"
type: "refactor"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0029", "IMP-0027"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0030 — Refine and unify the design token architecture

## 1. Executive Summary

Audit and refine the Nex UI token architecture so the approved visual identity
is backed by complete, non-contradictory semantic tokens for spacing, padding,
gaps, radii, borders, elevation, component dimensions, typography, and motion.
Fix undefined configuration tokens, remove duplicate literal values through
aliases, add missing component-dimension/typography/motion tokens, and replace
arbitrary hardcoded visual values in component CSS. Light/dark/system theme
behavior and public APIs remain compatible; application pages are not changed.

## 2. Background and Context

Nex UI defines primitives/semantic tokens in `src/tokens/` and allowlisted theme
config overrides in `src/themes/theme-config.ts`. IMP-0029 established the
visual identity and IMP-0027 measurable standards, while Stylelint now rejects
raw spacing/radius declarations. Audit findings:

- `ThemeConfiguration.spacing` writes `--nex-spacing-compact` and
  `--nex-spacing-comfortable`, but primitives never define those tokens.
- `--nex-density-scale` and the compact density attribute exist but no
  component consumes the scale; `0.875` is duplicated in primitives and
  theme-config.
- Elevation shadows are duplicated as CSS literals in primitives and JS preset
  strings in theme-config.
- Enter/exit durations duplicate the normal duration; stagger and delay-short
  duplicate 40ms.
- Several semantic component dimensions remain hardcoded: dialog widths,
  overlay max heights/menu widths, pagination/theme control widths, control
  indicator/switch track/thumb sizes, badge/empty/splash dimensions.
- Typography edge values (`letter-spacing: 0.04em`, `line-height: 1`) and
  reduced-motion `0ms`, local `z-index: 1`, and spinner/mark stroke widths are
  literal values.
- Existing semantic colors already pass token validation and require no value
  changes.

## 3. Problem Statement

Components and theme overrides can reference undefined or duplicated token
state, some visual dimensions are arbitrary literals, and configuration changes
may have no effect. This undermines the token hierarchy as the single source of
truth and makes the approved visual identity harder to enforce consistently.

## 4. Motivation

A complete, semantic token architecture ensures every component consumes the
same authoritative values, makes consumer customization reliable, removes drift
between CSS and runtime configuration, and provides one source for light/dark/
system theme parity.

## 5. Objectives

- Define missing spacing/density tokens and wire them to ThemeConfiguration and
  density behavior without breaking public configuration keys.
- Introduce elevation base tokens and alias `--nex-shadow-*`; make runtime
  elevation presets reference them instead of duplicating shadow literals.
- Remove duplicated duration values through aliases and use
  `--nex-motion-instant` for reduced-motion overrides.
- Add semantic component-dimension and typography tokens for recurring visual
  dimensions and typography values; replace corresponding hardcoded literals in
  component CSS.
- Replace local z-index and stroke literals with tokens/expressions.
- Keep all semantic colors and light/dark/system theme variables unchanged.
- Update token/theme documentation and focused tests; run all quality gates.

## 6. Non-Objectives

- Changing visual identity principles, component APIs, or visual redesign.
- Modifying application pages or NexSignVault.
- Removing existing public token/config names; use compatibility aliases.
- Adding new color tokens or altering light/dark semantic color values.

## 7. Requirements

- Every token emitted by `themeConfigurationToVariables` must be defined in
  primitives/semantic tokens (`--nex-spacing-compact`, `--nex-spacing-comfortable`,
  `--nex-density-scale` and referenced elevation/density tokens).
- `--nex-elevation-sm/md` are the single shadow value definitions;
  `--nex-shadow-sm/md` alias them and runtime presets use token references.
- Motion enter/exit aliases reference normal; delay-short aliases stagger;
  reduced-motion rules use `--nex-motion-instant`.
- New semantic tokens cover dialog widths, popover/menu/command/filter/theme/
  pagination/splash/empty dimensions, control indicator/switch track/thumb/mark
  dimensions, wide letter spacing, line-height none, local z-index, and control
  stroke width.
- Component CSS consumes the tokens rather than those literals; no new raw
  spacing/radius values and no token-checker undefined references/cycles.
- Light/dark/system theme tests and theme configuration tests pass; public
  overrides remain compatible.

## 8. Acceptance Criteria

- `check-theme-tokens` passes with no undefined/cyclic tokens.
- ThemeConfiguration spacing/density/elevation tests reflect token references
  and defined tokens.
- Raw component literals for the audited dimensions/typography/motion values are
  replaced; `pnpm lint:styles` and `pnpm check:theme` pass.
- No component behavior/API changes; light/dark/system themes remain correct.
- `pnpm quality` passes; record/changelog updated with actual results.

## 9. Existing Implementation Analysis

- `src/tokens/primitives.css`: typography/space/layout/button/radius/border/
  focus/motion/shadow/z/control-height/density tokens.
- `src/tokens/semantic.css`: light/dark color roles (complete and validated).
- `src/themes/theme-config.ts` maps allowlisted overrides to CSS vars; spacing
  emits undefined `--nex-spacing-compact/comfortable`; elevation emits literal
  shadow strings; density emits `0.875`.
- `theme-config.test.ts` asserts those current literal strings.
- Component CSS has hardcoded overlay/control dimensions, `0ms` reduced-motion
  durations, `letter-spacing: 0.04em`, `line-height: 1`, `z-index: 1`, spinner
  2px border, checkbox/switch mark strokes, etc.
- Stylelint spacing/radius rules already enforce tokens for spacing/radius; token
  checker enforces defined references/cycles and light/dark color parity.

## 10. Impact Analysis

Affected files are token primitives, component CSS modules, theme-config and
its tests, token documentation, implementation record/changelog. No TypeScript
component props, semantic color values, application pages, or package build
changes.

## 11. Architecture and Design

- Keep semantic color layer as-is. Extend primitive/foundation tokens with
  role-based spacing/density/elevation/component dimensions/typography/motion
  aliases.
- Use existing token families first (spacing scale, radius, control heights)
  and add tokens only for recurring semantic dimensions/roles that currently
  appear as literals.
- Theme configuration emits references to defined tokens so runtime overrides
  compose without duplicating primitive literals.
- Component CSS replaces literals with the new tokens; internal glyph geometry
  uses a shared control stroke token.

## 12. Alternatives Considered

- Removing `ThemeConfiguration.spacing`/density was rejected as a public API
  breaking change; defining/wiring the tokens preserves compatibility.
- Inlining all token aliases directly in components was rejected; semantic role
  tokens centralize future adjustments.
- Creating tokens for every internal checkbox tick coordinate was rejected as
  unnecessary; only recurring semantic dimensions/strokes are tokenized.
- Changing semantic color values was rejected; colors already satisfy light/dark
  parity and the visual identity.

## 13. Technical Decisions

- Define `--nex-density-scale-comfortable: 1` and
  `--nex-density-scale-compact: 0.875`; `--nex-density-scale` aliases comfortable
  and compact attribute aliases compact; theme-config density uses
  `var(--nex-density-scale-compact)`.
- Define `--nex-spacing-compact: calc(var(--nex-space-2) * var(--nex-density-scale))`
  and `--nex-spacing-comfortable: calc(var(--nex-space-3) * var(--nex-density-scale))`;
  use them in compact/comfortable component gaps so spacing overrides work.
- Define `--nex-elevation-sm/md` shadow values; `--nex-shadow-*` alias them;
  theme-config presets use `var(--nex-elevation-*)` or `none`.
- Motion enter/exit/delay-short alias normal/stagger; reduced-motion rules use
  `--nex-motion-instant`.
- Add explicit dimension tokens for dialog widths, overlay max height/menu/
  command/filter/theme/pagination/splash/empty sizes, control indicator/switch
  track/thumb/mark sizes, badge min-height, wide letter spacing, line-height none,
  local z-index, control stroke width.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; audit current token usage.
2. Update primitives tokens and theme-config mappings/tests.
3. Replace hardcoded component CSS values with the new tokens.
4. Update `DESIGN_TOKENS.md`/`THEME_CUSTOMIZATION.md` token descriptions.
5. Run token/theme/style unit tests, `check:theme`, `lint:styles`, and
   `pnpm quality`; update record/changelog with actual results.

## 15. Atomic Commit Plan

One Nex UI token-architecture commit covering primitives/theme-config/component
CSS/tests/docs/record/changelog. Runtime Git mutation is prohibited here; leave
unstaged and report boundary.

## 16. Detailed Implementation

Added defined density/spacing tokens (`--nex-density-scale-comfortable`,
`--nex-density-scale-compact`, `--nex-density-scale`, `--nex-spacing-compact`,
`--nex-spacing-comfortable`, `--nex-spacing-icon-text`), elevation source tokens
(`--nex-elevation-sm/md` with `--nex-shadow-*` aliases), motion aliases
(enter/exit → normal, delay-short → stagger), typography tokens
(`--nex-letter-spacing-wide`, `--nex-line-height-none`), local z-index token, and
component dimension tokens for dialogs, popovers/listboxes/menus/command search/
filter/theme switcher/pagination/splash/empty state, badge, control indicators,
mark geometry, spinner, and switch track/thumb. Theme configuration now emits
defined spacing/density/elevation token references. Component CSS consumes the
new tokens and `--nex-motion-instant` instead of literal dimensions, 0ms delays
and duplicated literals. Design token and theme customization docs updated; token
architecture unit test added. Semantic color values and light/dark parity were
not changed; no application pages were modified.

## 17. Affected Files and Modules

- `src/tokens/primitives.css`, `src/tokens/semantic.css` (no color value changes)
- `src/themes/theme-config.ts`, `src/themes/theme-config.test.ts`
- component CSS modules consuming replaced dimensions/typography/motion/z-index
- `docs/design/DESIGN_TOKENS.md`, `docs/design/THEME_CUSTOMIZATION.md`
- record/changelog

## 18. Public API and Contract Changes

No breaking changes. Existing token/config names remain; new tokens are
additive. ThemeConfiguration elevation/density output values use token
references rather than duplicated literals.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

No persistence/state changes.

## 21. Security Considerations

No security-sensitive changes; token validation still rejects arbitrary CSS
injection.

## 22. Performance Considerations

No runtime complexity change; CSS variable resolution remains native.

## 23. Accessibility Considerations

Control indicator/switch dimensions, focus ring, reduced-motion instant
transition, and interactive targets remain unchanged in value/behavior.

## 24. Internationalization Considerations

No copy or locale changes.

## 25. Theme and UI/UX Considerations

Semantic color roles and light/dark parity remain unchanged. Spacing/density and
elevation overrides become real token-backed behavior; component dimensions stay
visually equivalent while centralized.

## 26. Error Handling

Theme configuration validation behavior remains; elevation/spacing/density
tests updated for token references. Token checker reports missing/undefined/
cyclic token references.

## 27. Edge Cases

- Runtime spacing overrides must still validate length values.
- Density compact attr and ThemeConfiguration density must resolve through
  defined scale tokens without circular references.
- CSS custom property aliases must not create cycles (`check-theme` verifies).
- Existing consumers referencing `--nex-shadow-*`, `--nex-radius-*`,
  `--nex-button-*`, `--nex-layout-*`, or semantic colors remain compatible.
- Internal decorative mark strokes use shared control stroke token instead of
  arbitrary values.

## 28. Unit Testing Strategy

Update `theme-config.test.ts` for elevation/density token references and added
spacing overrides; run existing theme-token validation tests, component tests,
`check:theme`, and `lint:styles`. Add focused assertions that new tokens are
defined/referenced as expected where practical.

## 29. Actual Unit Test Results

`pnpm exec vitest run src/themes/theme-config.test.ts tests/theme-token-validation.test.ts`
passed 13 tests. Component and showcase unit tests passed during `pnpm quality`
with all coverage thresholds met.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source comments, governance, design governance
(7 documents, 19 composition requirements), component documentation coverage,
ESLint, TypeScript, Stylelint (token-only spacing/radius), theme/token checks
(no undefined/cyclic tokens and full light/dark semantic color parity),
dependency-cruiser, coverage, Prettier, build, package verification (56 files,
95,515 compressed bytes), and isolated consumer verification.

## 31. Migration and Compatibility

Existing token names and configuration keys remain; no consumer migration
needed. New tokens are additive. Component visuals stay compatible (same
effective values unless a consumer overrides spacing/density tokens).

## 32. Rollback Strategy

Revert primitives/theme-config/component CSS/tests/docs/record/changelog; no data
or API migration required.

## 33. Risks and Mitigations

- Risk of token cycles: run `pnpm check:theme` and unit tests; keep aliases
  acyclic.
- Risk of visual drift from token replacements: use same numeric values in
  tokens; verify component tests and dimensions.
- Risk of theme-config test breakage: update expected token references alongside
  implementation.
- Risk of Stylelint/theme checker failures: run both gates after edits.

## 34. Known Limitations

No browser screenshots; token values remain visually equivalent. Application
pages are not changed in this task; consumers may later adopt new component/
typography tokens if needed.

## 35. Implementation Deviations

No semantic color values, component props, application pages, or business logic
changed. Internal glyph geometry was tokenized with shared control-mark/stroke
tokens; `--nex-radius-xl` remains an existing compatibility/customization token
but is documented as not for ordinary product content. `ThemeConfiguration`
elevation/density tests were updated from literal strings to token references.

## 36. Implementation Progress

- 2026-12-26: Token architecture audited; record created.
- 2026-12-26: Implemented primitives/theme-config/component CSS token changes,
  docs and token architecture test.
- 2026-12-26: Focused tests and `pnpm quality` passed; record and changelog
  finalized.

## 37. Related Resources

- [Authoritative visual identity](./0029-authoritative-visual-identity.md)
- [Measurable visual identity record](./0027-measurable-visual-identity.md)
- [Design tokens](../design/DESIGN_TOKENS.md)
- [Theme customization](../design/THEME_CUSTOMIZATION.md)

## 38. Final Outcome

Completed. The token architecture now provides defined, non-duplicated semantic
tokens for spacing/density, elevation, component dimensions, typography, motion,
and layering; theme configuration emits defined token references; component CSS
consumes authoritative tokens; and light/dark/system semantic color parity remains
intact. All Nex UI quality gates passed and no application pages changed.

## 39. Validation Plan

Run focused theme/token tests:
`pnpm exec vitest run tests/theme-token-validation.test.ts src/themes/theme-config.test.ts`;
run `pnpm check:theme`, `pnpm lint:styles`, `pnpm docs:check`, `pnpm typecheck`,
and `pnpm quality`. Inspect token references for cycles/undefined values, confirm
light/dark semantic color parity is unchanged, verify component dimensions use
tokens, and confirm no raw spacing/radius values remain. Record exact results in
sections 29/30 and changelog.
