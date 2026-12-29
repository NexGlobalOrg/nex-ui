---
name: motion-system
description: Design and validate centralized, interruptible, reduced-motion-aware Nex UI transitions.
---

# Motion system

## Activation

Use when adding or changing transition tokens, presence behavior, loading
feedback, overlay motion, or reduced-motion handling.

## Scope and ownership

Owns centralized motion tokens, presence primitives, interruptible transitions, and reduced-motion behavior. Does not own broader page architecture or visual layout policy.

## Prerequisites

Read `docs/design/motion-system.md`, `docs/design/design-tokens.md`, `src/providers/motion-provider.tsx` behavior, `vitest.config.ts`, and accessibility instructions.

## Implementation

1. Read `docs/design/motion-system.md`, `docs/design/async-feedback.md`, the component
   inventory, and applicable component/provider instructions.
2. Reuse the motion provider, semantic `--nex-motion-*` tokens, and
   `MotionPresence`; do not create a second animation system or arbitrary
   durations.
3. Keep animation presentation independent from business completion. Do not
   wait for a transition before settling an operation or reporting its result.
4. Ensure motion is reversible, interruptible, and disabled or reduced by the
   system preference. Preserve focus, semantics, and stable component sizing.
   Skeletons use the shared loading token and must stop animating when motion
   is reduced; they do not represent operation progress.
5. Update public API docs, gallery examples, and focused unit tests when
   observable motion contracts change.

## Prohibited patterns

Do not use `transition: all`, ad-hoc durations, timer-based business completion, fake progress, reduced-motion bypasses, or browser/E2E-only validation.

## Related skills

`accessibility-visual-quality`, `design-system`, `component-testing`.

## Validation

Run focused Vitest tests, motion-provider tests, `pnpm lint`, `pnpm typecheck`,
and `pnpm format:check` as applicable. Do not add or invoke browser/E2E tests.

Validation scripts: `scripts/documentation/validate-design-governance.mjs`, `scripts/design/validate-theme-tokens.mjs`.
Configuration files: `vitest.config.ts`, `stylelint.config.mjs`.
Regression tests: `src/providers/motion-provider.test.tsx`, `src/components/feedback/motion-presence.test.tsx`.

## Remediation

Fix lifecycle or token ownership at its source. Do not add `transition: all`,
fake progress, timer-based business completion, or reduced-motion bypasses.

## Definition of done

Motion uses canonical tokens and presence behavior, respects reduced motion,
preserves accessible interaction, and has accurate unit evidence.

## Evidence

Record token/primitive changes, focused Vitest motion and reduced-motion results, lint/type/format outcomes, and manual visual limitations.
