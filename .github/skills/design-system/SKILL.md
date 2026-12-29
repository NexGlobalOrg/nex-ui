---
name: design-system
description: Evolve Nex UI semantic tokens, theme preference behavior, visual identity, and validated customization.
---

# Design system

## Activation

Use for tokens, theme resolution, component colors, density, customization,
initial rendering, or nested theme scopes.

## Implementation

1. Read `docs/design/visual-identity.md`, `docs/design/design-tokens.md`
   including its measurable visual standards table, `theme-architecture.md`,
   `theme-customization.md`, `documentation-design.md`, and the
   `src/tokens/` and `src/themes/` ownership instructions. Use the existing
   spacing/radius/surface/elevation/typography/motion tokens; do not add raw
   spacing or radius values, decorative card shadows, or new tokens without
   evaluating the existing architecture.
2. Keep primitive values separate from semantic colors. Add or rename a
   semantic token in both light and dark themes and consume it in component
   CSS; do not hardcode a component color.
   Keep ordinary content neutral, reserve status colors for real status, and
   derive primary interaction and selected-state roles from the scoped brand.
3. Preserve the preference/resolution distinction: controlled `mode`, then
   `initialMode`, persisted user choice, `defaultMode`, and system resolution
   only when the selected preference is `system`.
4. Keep theme input typed, allowlisted, validated, and application-supplied.
   Never add arbitrary CSS injection or NexSignVault/workspace lookups.
5. Keep provider storage behind its adapter. Preserve SSR-safe module loading,
   listener cleanup, explicit storage error reporting, and nested scope
   isolation.
6. Preserve visual focus, contrast, semantic states, reduced motion, and
   existing component behavior. Demonstrate system mode and custom branding in
   the gallery; update docs and tests. Documentation must follow the shared
   typography/spacing tokens and accessible light and dark themes with generated
   token validation.

## Validation

Run `pnpm check:theme`, `pnpm design:check`, `pnpm docs:check`, focused theme
unit tests, `pnpm lint:styles`, and applicable type checks across light, dark,
system, and custom-brand themes. Do not invoke browser/E2E test suites.

## Remediation

For a missing or invalid token, correct the semantic contract and all actual
consumers. For a preference mismatch, add a behavior test for precedence,
storage, system change, or scope before changing logic. Never weaken the token
validator or use a literal color to bypass it.

## Definition of done

Light/dark tokens are complete, references resolve, component colors are
semantic, The theme contract and consumer customization are documented, unit checks
cover preference and custom branding, and visual limitations are reported.
