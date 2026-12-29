# Changelog

## [Unreleased]

### Changed

- [IMP-003 — Standardize documentation structure and remove historical documentation accumulation](docs/implementation-plan/003-documentation-structure-standardization.md): AWAITING_DELIVERY: removed date-based consolidation audit snapshot and temporary responsive audit after preserving unresolved findings and durable responsive guidance; standardized documentation naming/links to lowercase kebab-case; updated agents/skills/engineering policies and regenerated `graphify-out`; extended existing governance validation with positive/negative documentation structure and implementation-record tests; local `pnpm quality` passed (77 test files / 473 tests; coverage 94.84/88.33/97.89/94.89; showcase/package/isolated consumer verified). PR https://github.com/NexGlobalOrg/nex-ui/pull/37 is open; independent review, final required CI and owner-controlled manual merge remain pending. Delivery-hook compatibility: fixture Git helpers scrub inherited `GIT_*` variables so real Husky hooks in linked worktrees cannot mutate parent repository metadata. Original PR https://github.com/NexGlobalOrg/nex-ui/pull/37 is superseded by replacement branch `feature/replacement-documentation-structure`; required CI and manual owner merge remain pending.

### Added

- [IMP-001 — Engineering baseline](docs/implementation-plan/001-engineering-baseline.md): AWAITING_DELIVERY: local engineering baseline complete — centralized FlowGraph/OpenCode ownership and repository artifact hygiene enforced; `pnpm lint`, `typecheck`, `test` (77 files / 469 tests), `test:coverage` (94.84/88.33/97.89/94.89) and `pnpm quality` passed (58 files / 80,915 bytes; isolated consumer verified); snapshot verified with 169 staged paths, no product-local `.flowgraph`, no tracked/untracked unwanted artifacts. Initial Git history and remote delivery remain pending owner action; no commit, PR or remote delivery is claimed. No prior implementation records or completion claims are retained in the active tree.

### Fixed

- [IMP-002 — Harden commit-range validation after history reset](docs/implementation-plan/002-harden-commit-range-validation-after-history-reset.md): AWAITING_DELIVERY: centralized commit-range resolution in the governance validator with root-commit, missing-base, rewritten-history, new-branch, push, pull-request, no-merge-base fail-closed, and squash-merge regression coverage; workflows, skill and engineering documentation aligned; focused tests (2 files / 63 tests), `pnpm implementation:validate`, full `pnpm quality` (77 files / 487 tests; coverage 94.84/88.33/97.89/94.89; package and isolated consumer verified) and Graphify refresh/check passed. Commits `dca70ca` and `7b7d527` are pushed on `fix/commit-range-validation-delivery`; PR https://github.com/NexGlobalOrg/nex-ui/pull/38 is open; independent review and required CI for the final reviewed HEAD/base, owner-controlled manual merge and post-merge verification remain pending.
