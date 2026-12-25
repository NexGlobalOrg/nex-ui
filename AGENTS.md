# Nex UI engineering instructions

## Purpose and architecture

- Nex UI is an independent React component package. It must build and validate
  without NexSignVault or any NexSignVault-local workspace package.
- Keep generic components, themes, tokens, accessibility behavior, and reusable
  UI hooks here. Keep product workflows, business state, translations, and
  domain-specific mappings in consuming applications.
- Expose intentional APIs only from `src/index.ts`; do not import private
  component paths from consumers.
- Source modules use `@/` aliases. External generic UI libraries are isolated
  in an approved adapter; currently only `src/adapters/icon-adapter.tsx`
  imports Lucide React.
- Use semantic theme variables for component colors. The token checker enforces
  light/dark completeness, references, cycles, primary-derived interaction
  roles, and neutral component color usage.
- Keep visual styles in CSS Modules unless a token stylesheet requires a
  namespaced custom property.

## Implementation and documentation

- Reuse an existing public component before creating a new one. Check the
  inventory, gallery, and Graphify when available.
- Never expose browser-default control visuals. Preserve native semantics
  inside a narrowly owned Nex UI primitive; applications and the gallery use
  public Nex UI controls for buttons, selection, progress, and overlays.
- Keep interfaces focused, keyboard accessible, localized by the consumer,
  and independent of vendor-specific types.
- Preserve control dimensions across internal states. Reserve action slots,
  constrain long values, align selection chevrons at the trailing edge, and
  match selection overlays to their anchors through the shared adapter.
  Verify rendered geometry manually; static checks and jsdom cannot prove it.
- Review spacing, narrow containers, overflow, accessible targets and loading
  consistency using [responsive component policy](./docs/design/RESPONSIVE_COMPONENTS.md).
- Document exported declarations and public interface properties with
  meaningful English JSDoc/TSDoc. Comment presence, metadata-only labels, and
  empty tags do not satisfy the contract. Centralized JSDoc ESLint rules and
  the Nex UI custom rule enforce detectable violations; reviewers verify
  semantic accuracy.
- Use JSDoc/TSDoc only for source comments. ESLint checks JavaScript and
  TypeScript; `pnpm check:source-comments` checks CSS, HTML, and shell.
- Preserve strict TypeScript, semantic condition names, explicit errors, and
  accessible native semantics. Do not introduce unsafe `any` or unchecked
  assertions.

## Validation and governance

- Before substantive changes, create or update a repository-local
  implementation record and linked changelog entry. Follow
  [implementation traceability](./docs/engineering/IMPLEMENTATION_TRACEABILITY.md)
  for commit trailers, staged validation, and CI ranges.
- Run the smallest relevant test during implementation, then run `pnpm quality`.
- Before work, read this file and every `AGENTS.md` on the path from the
  repository root to the target; tool discovery differs, so do not assume
  automatic inheritance. Local rules extend, never weaken, ancestors.
- New directories inherit by default. Evaluate ownership and distinct rules
  before adding a boundary; follow
  [instruction governance](./docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md).
- Every implemented public component needs gallery coverage and behavior tests.
- Keep `AGENTS.md` and `SKILL.md` files at or below 200 physical lines.
- Activate applicable workflows from `.github/skills/SKILL_ACTIVATION.md` and
  `.github/skills/README.md`; update both when the skill system changes.
- Maintain the package architecture, component inventory, dependency registry,
  tests, and Graphify when ownership or relationships change.
- Follow `docs/engineering/REPOSITORY_HYGIENE.md` for ignore ownership,
  generated-artifact tracking, secret handling, and package distribution.
- Gallery examples use real public APIs and production styles, explicit
  localized labels and responsive, theme and state examples. Storybook/manual
  preview remains available, but browser automation is prohibited.
- Use structured skeleton compositions for predictable pending content and
  `LoadingState` for unstructured work. Keep labels and request lifecycles in
  consumers; placeholder rows must never act or navigate, and cached content
  remains visible during background refresh.
- Apply skeleton-loading-first to new asynchronous content: use contextual
  placeholders unless a different representation is explicitly justified.
  New page examples define initial loading, refresh, success, empty and error
  states; incomplete loading behavior prevents feature completion.
- CI installs from the frozen lockfile and runs unit-only `pnpm quality`.
  Hooks must propagate failures; pre-push runs the full suite. Do not publish
  or deploy without authorization.
- Custom rules belong only in `packages/eslint-plugin-nex-ui`; evaluate
  maintained rules first, register and enable each rule as an error, document
  and test it, and keep it directly loadable by editor ESLint. Do not create
  redundant standalone JavaScript or TypeScript source validators. Apply this
  plugin pattern to future Nex JavaScript/TypeScript projects when needed.

### Zero validation suppression policy

- Never suppress, ignore, hide, bypass or weaken mandatory validation findings.
- This prohibition applies to ESLint, TypeScript, dependency-cruiser, tests,
  coverage, Stylelint, formatting, package verification, documentation, skills,
  source comments, and all other quality gates.
- Never add inline ESLint or TypeScript directives, skipped tests, artificial
  imports, reduced thresholds, ignored dependencies, or failure-swallowing
  commands.
- Flat ESLint config must retain `noInlineConfig: true`, zero tolerated
  warnings, and unused inline configuration errors.
- Fix the underlying cause while preserving behavior. Report a genuine blocker
  instead of weakening a gate.
- Local instructions must never weaken this policy.

Canonical procedures: [quality gates](./docs/engineering/QUALITY_GATES.md),
[source documentation](./docs/engineering/SOURCE_CODE_DOCUMENTATION.md), and
[quality-gate-integrity](./.github/skills/quality-gate-integrity/SKILL.md). Loading
primitive ownership and semantics are documented in
[asynchronous feedback](./docs/design/ASYNC_FEEDBACK.md).
