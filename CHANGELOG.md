# Changelog

## [Unreleased]

### Changed

- [IMP-003 — Standardize documentation structure and remove historical documentation accumulation](docs/implementation-plan/003-documentation-structure-standardization.md): AWAITING_DELIVERY: removed date-based consolidation audit snapshot and temporary responsive audit after preserving unresolved findings and durable responsive guidance; standardized documentation naming/links to lowercase kebab-case; updated agents/skills/engineering policies and regenerated `graphify-out`; extended existing governance validation with positive/negative documentation structure and implementation-record tests; local `pnpm quality` passed (77 test files / 473 tests; coverage 94.84/88.33/97.89/94.89; showcase/package/isolated consumer verified) and FlowGraph workflow validation/parity passed (11 workflows, 7 tests); PR delivery remains pending owner-controlled manual merge.

### Added

- [IMP-001 — Engineering baseline](docs/implementation-plan/001-engineering-baseline.md): AWAITING_DELIVERY: local engineering baseline complete — centralized FlowGraph/OpenCode ownership and repository artifact hygiene enforced; `pnpm lint`, `typecheck`, `test` (77 files / 469 tests), `test:coverage` (94.84/88.33/97.89/94.89) and `pnpm quality` passed (58 files / 80,915 bytes; isolated consumer verified); snapshot verified with 169 staged paths, no product-local `.flowgraph`, no tracked/untracked unwanted artifacts. Initial Git history and remote delivery remain pending owner action; no commit, PR or remote delivery is claimed. No prior implementation records or completion claims are retained in the active tree.
