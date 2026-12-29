# Nex UI engineering instructions

## Purpose and architecture

- Nex UI is an independent React component package. It must build and validate
  without NexSignVault or any NexSignVault-local workspace package.
- Keep generic components, themes, tokens, accessibility behavior, and reusable
  UI hooks here. Keep product workflows, business state, translations, and
  domain-specific mappings in consuming applications.
- Expose intentional APIs only from `src/index.ts`; consumers must not import
  private component paths.
- Source modules use `@/` aliases. External generic UI libraries are isolated in
  an approved adapter; currently only `src/adapters/icon-adapter.tsx` imports
  Lucide React.
- Use semantic theme variables for component colors. The theme checker enforces
  light/dark completeness, references, cycles, primary-derived interaction
  roles, and neutral component color usage.
- Keep visual styles in CSS Modules unless a token stylesheet requires a
  namespaced custom property. Visual identity, density, typography, radius,
  spacing, and component decoration are owned by
  [design governance](./docs/design/README.md),
  [visual identity](./docs/design/VISUAL_IDENTITY.md),
  [composition patterns](./docs/design/COMPOSITION_PATTERNS.md), and
  [design tokens](./docs/design/DESIGN_TOKENS.md). Do not duplicate their
  numeric rules here.
- Follow [documentation standards](./docs/engineering/DOCUMENTATION_STANDARDS.md)
  for README, repository Markdown, screenshots, writing, and maintenance.
  Update README and affected docs in the same change when public functionality,
  commands, configuration, architecture, or visual examples change; keep
  screenshots and the screenshot guide synchronized; run `pnpm docs:check`.

## Design and visual quality

- Before any visible UI/style change, read and apply
  [accessibility and visual quality](./.github/skills/accessibility-visual-quality/SKILL.md),
  the [visual identity](./docs/design/VISUAL_IDENTITY.md), the measurable
  visual standards, AI-generated UI anti-patterns, and measurable acceptance
  criteria in [composition patterns](./docs/design/COMPOSITION_PATTERNS.md),
  the token table in [design tokens](./docs/design/DESIGN_TOKENS.md), and the
  responsive rules in [responsive components](./docs/design/RESPONSIVE_COMPONENTS.md).
- Reuse existing public components, stories, and patterns before composing a
  new surface. Nex UI owns generic controls and application-independent
  compositions; consumers own product workflows, business rules, and
  route-specific UX.
- The visual quality gate and visual self-review are mandatory before declaring
  UI work complete. Inspect the rendered interface for typography, spacing,
  alignment, proportions, hierarchy, color, responsiveness, states, loading,
  and themes. When browser inspection is available, capture before-and-after
  screenshots and compare rendered components against approved Storybook
  examples. Passing lint, type-checking, or unit tests alone is not evidence of
  visual quality. If inspection is unavailable, report the result as visually
  unverified and list uninspected states.
- Keep interfaces focused, keyboard accessible, localized by the consumer, and
  independent of vendor-specific types. Preserve native semantics inside
  narrowly owned Nex UI primitives; never expose browser-default control
  visuals.
- Preserve control dimensions across internal states, reserved action slots,
  constrained long values, trailing chevrons, and shared overlay positioning.
  Verify rendered geometry manually; static checks and jsdom cannot prove it.

## Implementation and documentation

- Reuse an existing public component before creating a new one. Check the
  [component inventory](./docs/design/COMPONENT_INVENTORY.md), gallery, and
  Graphify when available.
- Every implemented public component needs behavior tests and a comprehensive
  showcase documentation entry with live examples, interactive property
  controls, copyable source, and TypeScript-derived properties;
  `pnpm docs:components` enforces coverage and contract synchronization. The
  documentation design and component entry requirements are owned by
  [documentation design](./docs/design/DOCUMENTATION_DESIGN.md).
- Gallery examples use real public APIs and production styles, explicit
  localized labels, responsive/theme/state examples, and manual preview.
  Browser automation is prohibited.
- Use structured skeleton compositions for predictable pending content and
  `LoadingState` for unstructured work. Loading, async feedback, and URL state
  are owned by [asynchronous feedback](./docs/design/ASYNC_FEEDBACK.md); follow
  that policy instead of duplicating its complete requirements here.
- Document exported declarations and public interface properties with
  meaningful English JSDoc/TSDoc. Centralized JSDoc ESLint rules and the custom
  Nex UI rule detect structural violations; reviewers verify semantic accuracy.
  JSDoc/TSDoc is only for source comments; `pnpm check:source-comments` checks
  CSS, HTML, and shell comments. Follow
  [source documentation](./docs/engineering/SOURCE_CODE_DOCUMENTATION.md).
- Preserve strict TypeScript, semantic condition names, explicit errors, and
  accessible native semantics. Do not introduce unsafe `any` or unchecked
  assertions.

## Validation and governance

- Every implementation, bug fix, refactor, documentation change, dependency
  change, and configuration change follows the
  [mandatory implementation workflow](./docs/engineering/IMPLEMENTATION_WORKFLOW.md).
  Read applicable instructions and skills, create and validate the numbered
  plan and linked changelog entry before edits, implement with unit tests,
  execute applicable skills and lint, run affected unit/integration-free tests,
  type checks, build/architecture checks, correct every finding, record actual
  results, and create atomic Conventional Commits.
- Follow
  [implementation traceability](./docs/engineering/IMPLEMENTATION_TRACEABILITY.md)
  for record lifecycle, commit trailers, staged validation, and CI ranges.
- Every implementation record must include a concrete Validation Plan section
  before implementation starts. Follow that plan, record actual test and
  quality-gate outcomes, and confirm each acceptance criterion before marking
  work complete.
- Commit completed, coherent units of work atomically as each feature, fix, or
  documentation change is finished. Keep commits scoped, independently valid,
  and tied to their implementation record; do not batch unrelated work. If the
  runtime prohibits Git mutation, leave changes unstaged and report the atomic
  commit boundary for the user.
- Pull requests land on `main` as squash commits whose subject and body are
  the pull request title and body. Title the pull request with the
  Conventional Commit header, end its body with one
  `Implementation: IMP-###` trailer per changed record, and keep every body
  line within 100 characters.
  [Implementation traceability](./docs/engineering/IMPLEMENTATION_TRACEABILITY.md)
  owns the squash-message rules; `pnpm implementation:pr` enforces them in CI.
- Use `pnpm lint:affected`, `pnpm test:affected`, or `pnpm quality:affected` for graph-backed local affected validation (`pnpm validate:affected` remains a compatibility alias), then run comprehensive `pnpm quality` before final closure. Run the smallest relevant test during implementation.
- Read this file and every `AGENTS.md` on the path from the repository root to
  the target; discovery differs, so do not assume automatic inheritance. Local
  rules extend, never weaken, ancestors. New directories inherit by default;
  follow [instruction governance](./docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md)
  before adding a boundary.
- Keep `AGENTS.md` and `SKILL.md` files at or below 200 physical lines. Activate
  applicable workflows from [the skill catalog](./.github/skills/README.md) and
  [activation matrix](./.github/skills/SKILL_ACTIVATION.md); update both when
  the skill system changes.
- Root `.github/agents/` and `.github/skills/` are canonical; root `opencode.jsonc` exposes only repository-specific skills (and optional project-specific MCP integrations); shared orchestration settings belong in global/workspace OpenCode configuration. Reject nested `.github`, obsolete `skills/`, `frontend/`, and `.opencode/skills` directories.
- Maintain architecture, component inventory, dependency registry, tests, and
  Graphify; root `graphify-out/` is canonical (`pnpm graphify` from root; never
  create nested graph outputs). Follow
  [repository hygiene](./docs/engineering/REPOSITORY_HYGIENE.md) for ignore
  ownership, generated artifacts, secrets, and package distribution.
- CI installs from the frozen lockfile and runs unit-only `pnpm quality`. Hooks
  must propagate failures; pre-push runs the full suite. Do not publish or
  deploy without authorization. Release versions come from Release Please and
  Conventional Commits; `package.json` and `.release-please-manifest.json` keep
  the same accepted baseline, and `pnpm check:release` runs inside `pnpm lint`
  and the pre-commit hook so a version can never move below that baseline. For package artifacts, GitHub Packages,
  authentication, or consumer compatibility, follow
  [package release governance](./.github/skills/package-release-validation/SKILL.md)
  and its canonical distribution contracts. Release pull requests use the
  built-in short-lived `GITHUB_TOKEN`, which requires the organization and
  repository Actions workflow permission `can_approve_pull_request_reviews`
  (with `default_workflow_permissions: read`); keep job permissions minimal and
  never add pull-request approval automation or a long-lived personal access
  token. Publication is verified, never assumed: the publish job installs the
  exact published version from GitHub Packages in an isolated consumer, and a
  release is complete only when the registry version, tag, and GitHub Release
  agree.
- Custom rules belong only in `packages/eslint-plugin-nex-ui`; evaluate
  maintained rules first, register and enable each rule as an error, document
  and test it, and keep it directly loadable by editor ESLint. Do not create
  redundant standalone source validators.
- The unit-test-only policy and canonical quality gates are owned by
  [quality gates](./docs/engineering/QUALITY_GATES.md) and
  [quality-gate integrity](./.github/skills/quality-gate-integrity/SKILL.md).

### Agent execution obligations

- Validate the reported problem before implementing and record the evidence.
- Create the implementation record and linked `CHANGELOG.md` entry before
  editing.
- Use only approved Git operations; never bypass runtime permission
  restrictions or use `--no-verify` to hide a hook failure.
- Never suppress, weaken, or raise thresholds, skip tests, or edit CI to avoid
  a finding.
- Never report an unexecuted command, hook, or remote check as passing; verify the actual GitHub Actions result after pushing. Lifecycle states are PLANNED, IN_PROGRESS, LOCALLY_VALIDATED, AWAITING_DELIVERY, BLOCKED and COMPLETED; use docs/engineering/IMPLEMENTATION_WORKFLOW.md and record precise blockers/actions. Only the current IMP-### records participate; strict prospective sequencing and documented non-circular remediation govern active work.

### Zero validation suppression policy

- Never suppress, ignore, hide, bypass, or weaken mandatory validation findings.
- This prohibition applies to ESLint, TypeScript, dependency-cruiser, tests,
  coverage, Stylelint, formatting, package verification, documentation, skills,
  source comments, and all other quality gates.
- Never add inline ESLint or TypeScript directives, skipped tests, artificial
  imports, reduced thresholds, ignored dependencies, or failure-swallowing
  commands.
- Flat ESLint config must retain `noInlineConfig: true`, zero tolerated
  warnings, and unused inline configuration errors.
- Fix the underlying cause while preserving behavior. Report a genuine blocker
  instead of weakening a gate. Local instructions must never weaken this policy.

### Permanent delivery standard

- Every feature, bug fix, refactoring, documentation change, dependency update
  and engineering task follows the permanent tool-independent delivery standard
  in [the implementation workflow](./docs/engineering/IMPLEMENTATION_WORKFLOW.md):
  inspect and validate the problem, use a dedicated branch from the updated
  base, create/reuse the plan and changelog before code, independently review
  the plan, implement with appropriate specialists without concurrent writes,
  independently review the implementation, run full canonical quality gates,
  record evidence, create atomic Conventional Commits through real Husky hooks,
  push and open a PR with accurate scope and evidence, independently review the
  actual PR diff and required CI, and leave the PR open for manual owner merge.
- Never implement directly on `main`, bypass hooks or validation, or
  automatically merge or enable auto-merge. Verify actual `main` CI and
  finalize evidence only after the owner manually merges.
- Shared OpenCode configuration is owned by the global/workspace configuration;
  product-local `opencode.jsonc` retains only repository-specific settings.
