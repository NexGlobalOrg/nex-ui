---
name: component-development
description: Design and implement generic, accessible, reusable public React components in Nex UI.
---

# Component development

## Activation

Use when creating or changing an exported component or its public properties.

## Scope and ownership

Owns reusable public React component contracts and their route-based showcase documentation. Does not own business workflows, API calls, translation keys, or release publication.

## Prerequisites

Read the component inventory, architecture guides, local AGENTS.md files, `docs/design/documentation-design.md`, existing components, tests, CSS, and gallery templates.

## Implementation

1. Read the component inventory, architecture guide, relevant local `AGENTS.md`,
   and [documentation design standards](../../../docs/design/documentation-design.md);
   inspect the existing component, tests, CSS, and gallery.
2. Confirm a real reusable responsibility that cannot be met through
   composition. Keep business state, API calls, translation keys, and
   domain-specific variants in the consumer.
   Never expose browser-default visual controls; keep semantic native
   elements inside the narrowly owned Nex UI primitive that styles them.
3. Design a minimal typed prop contract using native HTML attributes when
   appropriate. Avoid vendor types, speculative flexibility, redundant
   defaults, and unnecessary dependencies. Component defaults must use the
   measurable visual standards: token-based padding/radius, border-only neutral
   content surfaces, compact heading/control scales, and stable interactive
   dimensions; reject generic AI patterns such as over-rounding, decorative
   gradients/shadows, thumb/inset shadows, and nested padded containers. Keep
   overlay-only elevation and role-based radii.
4. Preserve semantic HTML, native form behavior, keyboard interaction, visible
   focus, disabled/invalid/loading states, and caller composition.
   Keep request state and localized copy in the consumer; follow the
   [asynchronous feedback contract](../../../docs/design/async-feedback.md).
   Compose standard dialogs from Dialog's header, body and footer props rather
   than a custom modal surface; keep cancel before the trailing primary action
   and use size variants instead of local widths. Put secondary entity actions
   in the DropdownMenu three-dot menu, separate destructive actions, and keep a
   primary action visible only when justified.
   Apply skeleton-loading-first to asynchronous content: require contextual
   placeholders unless another representation is explicitly justified.
   Reserve splash screens for blocking startup, use action-level feedback
   for individual mutations, and never fabricate progress or delay readiness.
   Keep placeholder rows decorative rather than exposing fake options or
   actions; page examples define loading, refresh, success, empty and error.
5. Use semantic CSS tokens and CSS Modules. Keep source comments to meaningful
   JSDoc/TSDoc for public declarations and properties only.
   Reserve leading and trailing action slots, prevent state-driven layout
   shifts, and keep selection overlays matched to their anchors through the
   shared adapter. Defaults use compact token density (cards/controls 16–20px
   padding, compact dropzones 88–104px, empty states 20–24px) while preserving
   44px interactive targets; do not create oversized empty containers.
   Typography uses existing tokens and role hierarchy: semibold
   only for headings, medium for labels/table headers/selected controls, normal
   for values/body, compact 24px max page titles, and no decorative uppercase. Truncate only content intended to remain single-line.
   Review container reflow, spacing, overflow and pending/loaded consistency
   under the [responsive policy](../../../docs/design/responsive-components.md).
   Table columns need effective minimum widths and one authoritative alignment
   configuration shared by the header, body cell, sortable control, composite
   content group, and skeleton. Use the semantic alignment defaults, keep
   header/cell padding consistent, and never configure conflicting header and
   body alignment or add alignment-compensating page CSS. Confine scrolling to
   table content and keep responsive, localized pagination outside the scroll
   region without truncating navigation labels. Pagination owns its footer
   padding, group/control gaps, minimum height and navigation target dimensions;
   pages must not compensate with local spacing or margins.
6. Add a complete route-based showcase documentation entry using the shared
   template and playground architecture: Overview, Playground, and API sections;
   purpose, usage/avoidance, import, live examples, variants, sizes, states,
   interactive controls with synchronized source, generated TypeScript
   properties/defaults/callbacks/types, keyboard, accessibility, responsive,
   theme, motion, composition, mistakes, and recommended/discouraged guidance.
   Never duplicate page layouts, contract metadata, section titles, or search
   manifests; derive them from documentation sources. Add focused behavior tests
   and contract/completeness validation.
7. Export intentionally from `src/index.ts`; update the inventory, public API
   docs, local instructions, and Graphify where applicable.

## Prohibited patterns

Do not add speculative props, vendor types, redundant defaults, inline styles, raw token values, browser-default controls, duplicated page layouts, or new dependencies without the external-library skill; do not invoke browser tests.

## Related skills

`design-system`, `accessibility-visual-quality`, `component-testing`, `source-code-documentation`, `external-library-integration`, `motion-system`.

## Validation

Run focused component unit tests, `pnpm lint`, `pnpm typecheck`,
`pnpm lint:styles`, `pnpm check:theme`, `pnpm design:check`, `pnpm test:docs`,
and `pnpm docs:check`. When public capabilities or gallery visuals change,
update the README, its screenshots, and the screenshot guide per
[documentation standards](../../../docs/engineering/documentation-standards.md).
Do not invoke browser/E2E tests.

Validation scripts: `scripts/documentation/validate-component-documentation.mjs`, `scripts/documentation/validate-design-governance.mjs`.
Configuration files: `eslint.config.mjs`, `package.json`.
Regression tests: `scripts/documentation/validate-component-documentation.test.mjs`, `tests/component-documentation-template.test.tsx`.

## Remediation

When a test or lint fails, reproduce the behavior, correct the component or
test expectation, and preserve the existing public contract. Do not skip tests,
weaken types, add exceptions, or silence rules.

## Definition of done

The public API is documented and minimal; it is generic, keyboard accessible,
theme-aware, unit-tested, fully documented in the route-based showcase with the
shared template/playground, interactive examples and copyable source, generated
contract validation, exported, and passes applicable non-browser quality checks
including `design:check` and `docs:check`.

## Evidence

Record component contract changes, focused tests, lint/type/style/theme/design/docs commands, showcase and generated API evidence, and any visual review limitation.
