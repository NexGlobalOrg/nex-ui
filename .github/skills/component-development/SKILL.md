---
name: component-development
description: Design and implement generic, accessible, reusable public React components in Nex UI.
---

# Component development

## Activation

Use when creating or changing an exported component or its public properties.

## Implementation

1. Read the component inventory, architecture guide, and relevant local
   `AGENTS.md`; inspect the existing component, tests, CSS, and gallery.
2. Confirm a real reusable responsibility that cannot be met through
   composition. Keep business state, API calls, translation keys, and
   domain-specific variants in the consumer.
   Never expose browser-default visual controls; keep semantic native
   elements inside the narrowly owned Nex UI primitive that styles them.
3. Design a minimal typed prop contract using native HTML attributes when
   appropriate. Avoid vendor types, speculative flexibility, redundant
   defaults, and unnecessary dependencies.
4. Preserve semantic HTML, native form behavior, keyboard interaction, visible
   focus, disabled/invalid/loading states, and caller composition.
   Keep request state and localized copy in the consumer; follow the
   [asynchronous feedback contract](../../../docs/design/ASYNC_FEEDBACK.md).
   Apply skeleton-loading-first to asynchronous content: require contextual
   placeholders unless another representation is explicitly justified.
   Keep placeholder rows decorative rather than exposing fake options or
   actions; page examples define loading, refresh, success, empty and error.
5. Use semantic CSS tokens and CSS Modules. Keep source comments to meaningful
   JSDoc/TSDoc for public declarations and properties only.
   Reserve leading and trailing action slots, prevent state-driven layout
   shifts, and keep selection overlays matched to their anchors through the
   shared adapter. Truncate only content intended to remain single-line.
   Review container reflow, spacing, overflow and pending/loaded consistency
   under the [responsive policy](../../../docs/design/RESPONSIVE_COMPONENTS.md).
6. Add a gallery example showing default and important states; add focused
   tests for observable behavior and accessible semantics.
7. Export intentionally from `src/index.ts`; update the inventory, public API
   docs, local instructions, and Graphify where applicable.

## Validation

Run focused component unit tests, `pnpm lint`, `pnpm typecheck`,
`pnpm lint:styles`, and `pnpm check:theme`. Do not invoke browser/E2E tests.

## Remediation

When a test or lint fails, reproduce the behavior, correct the component or
test expectation, and preserve the existing public contract. Do not skip tests,
weaken types, add exceptions, or silence rules.

## Definition of done

The public API is documented and minimal; it is generic, keyboard accessible,
theme-aware, unit-tested, represented in the gallery, exported, and passes
applicable non-browser quality checks.
