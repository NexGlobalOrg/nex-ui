# Changelog

## [Unreleased]

### Added

- [IMP-001 — Engineering baseline](docs/implementation-plan/001-engineering-baseline.md): AWAITING_DELIVERY: local engineering baseline complete — centralized FlowGraph/OpenCode ownership and repository artifact hygiene enforced; `pnpm lint`, `typecheck`, `test` (77 files / 469 tests), `test:coverage` (94.84/88.33/97.89/94.89) and `pnpm quality` passed (58 files / 80,915 bytes; isolated consumer verified); snapshot verified with 169 staged paths, no product-local `.flowgraph`, no tracked/untracked unwanted artifacts. Initial Git history and remote delivery remain pending owner action; no commit, PR or remote delivery is claimed. No prior implementation records or completion claims are retained in the active tree.

### Fixed

- [IMP-002 — Harden commit-range validation after history reset](docs/implementation-plan/002-harden-commit-range-validation-after-history-reset.md): AWAITING_DELIVERY: centralized commit-range resolution implemented in the governance validator with root-commit, missing-base, rewritten-history, new-branch, push, pull-request and squash-merge regression coverage; workflows, skill and engineering documentation aligned; independent implementation review approved with no blocking findings; focused tests (2 files / 63 tests), `pnpm implementation:validate`, full `pnpm quality` (77 files / 487 tests; 94.84/88.33/97.89/94.89 coverage; package and isolated consumer verified) and Graphify refresh/check passed in `.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui`. Pending delivery actions: atomic commits, branch push, independent PR, PR review, required CI checks, owner-controlled manual merge and post-merge verification; no remote delivery is claimed.
