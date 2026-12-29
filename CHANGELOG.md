# Changelog

## [Unreleased]

### Changed

- [IMP-003 — Adopt vendor-neutral agent assets](docs/implementation-plan/003-adopt-vendor-neutral-agent-assets.md): AWAITING_DELIVERY: moved repository skills and agents from `.github/` to vendor-neutral `.agents/`, updated OpenCode discovery, instructions, documentation, validators and tests; governance, documentation, formatting and full canonical `pnpm quality` passed in the isolated `chore/repository-skill-agent-ownership` worktree; PR https://github.com/NexGlobalOrg/nex-ui/pull/40 is open; required CI and manual owner merge remain pending.

### Added

- [IMP-001 — Engineering baseline](docs/implementation-plan/001-engineering-baseline.md): AWAITING_DELIVERY: local engineering baseline complete — centralized FlowGraph/OpenCode ownership and repository artifact hygiene enforced; `pnpm lint`, `typecheck`, `test` (77 files / 469 tests), `test:coverage` (94.84/88.33/97.89/94.89) and `pnpm quality` passed (58 files / 80,915 bytes; isolated consumer verified); snapshot verified with 169 staged paths, no product-local `.flowgraph`, no tracked/untracked unwanted artifacts. Initial Git history and remote delivery remain pending owner action; no commit, PR or remote delivery is claimed. No prior implementation records or completion claims are retained in the active tree.
