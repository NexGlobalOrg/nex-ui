---
id: IMP-004
title: "Adopt vendor-neutral agent assets"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-29
completed: null
related_implementations: []
related_issues: []
related_pull_requests:
  - "https://github.com/NexGlobalOrg/nex-ui/pull/40"
  - "https://github.com/NexGlobalOrg/nex-ui/pull/44"
related_decisions: []
depends_on: []
remediation_of:
  - IMP-001
  - IMP-002
  - IMP-003
remediation_reason: "IMP-001 engineering baseline, IMP-002 commit-range validation and IMP-003 documentation standardization remain active awaiting-delivery records; this migration reconciles vendor-neutral .agents ownership onto current main without replacing those implementations."
breaking_change: false
affected_versions: []
---

# IMP-004 — Adopt vendor-neutral agent assets

## 1. Executive Summary

Adopt vendor-neutral repository AI assets: move project skills and agents from `.github/` to `.agents/`, update OpenCode discovery, instructions, documentation, validators and tests, and preserve repository behavior and unrelated pending work.

## 2. Background and Context

The repositories currently keep repository-owned skills and agents under `.github/`, coupling shared AI assets to GitHub. The owner approved migrating canonical AI assets to `.agents/` across canonical repositories and workspace configuration while leaving GitHub-specific files under `.github/`.

## 3. Problem Statement

`.github/` is GitHub-specific storage, Nex UI has no tracked `.vscode/` directory, and AI asset paths are repeated across OpenCode config, AGENTS instructions, skills, agents, documentation and validators.

## 4. Motivation

Use one vendor-neutral canonical location for AI assets, keep `.github/` for GitHub integration, remove unused editor config, and make discovery and governance deterministic across tools.

## 5. Objectives

Move `.github/skills` to `.agents/skills` and `.github/agents` to `.agents/agents`; update `opencode.jsonc`, workspace OpenCode configuration, AGENTS/skills/agents/docs, validators and tests; validate canonical gates.

## 6. Non-Objectives

No runtime feature, dependency, release, product API, design, security policy or unrelated pending workflow changes; no worktree/PR changes; no automatic commits, pushes or merges.

## 7. Requirements

All repository-owned skills live under `.agents/skills/`; all repository-owned agent profiles live under `.agents/agents/`; `.github/` remains only for GitHub workflows/configuration; Nex UI has no tracked `.vscode/`; OpenCode configuration references `.agents/skills`; all references and validators are consistent; existing unrelated changes are preserved.

## 8. Acceptance Criteria

`.github/skills` and `.github/agents` are absent from canonical repositories; `.agents/skills` and `.agents/agents` contain the moved assets; `opencode.jsonc`, workspace config, documentation, validators and tests reference `.agents`; focused and canonical validation passes or remaining unrelated baseline failures are documented.

## 9. Existing Implementation Analysis

Skills, agent profiles and references are still rooted in `.github/skills` and `.github/agents`; NexSignVault tracks `.vscode` and several references; workspace OpenCode configuration lists product `.github/skills` paths.

## 10. Impact Analysis

Affected: `.github/skills`, `.github/agents`, `.agents`, `opencode.jsonc`, AGENTS files, skills/agents content, documentation, governance/design validators and tests, `agents.config.json`, workspace and organization configuration. Unaffected: product source, contracts, dependencies, public API and remote PR worktrees.

## 11. Architecture and Design

`.agents/` is the canonical vendor-neutral repository AI asset root with `skills/` and `agents/` subtrees. `.github/` owns only GitHub workflows/configuration and pull request templates. Tool discovery uses native `.agents/skills` or explicit repository `opencode.jsonc`.

## 12. Alternatives Considered

Keeping `.github/` preserves GitHub coupling; `.opencode/` is OpenCode-specific; duplicating trees risks divergence. A neutral `.agents/` tree with native discovery and explicit config is the selected compromise.

## 13. Technical Decisions

Move directories with history-preserving Git operations; perform global reference updates inside repository-owned text files; move `.github/AGENTS.md` to `.agents/AGENTS.md` as the `.agents` boundary guidance; update validators to enforce new locations and reject legacy paths.

## 14. Implementation Strategy

Create plan and changelog entry; move skill/agent directories; update references and validators/tests; update workspace/organization configuration; run focused and canonical validation; report unstaged changes for owner review.

## 15. Atomic Commit Plan

One coherent governance migration commit per repository when owner requests commits; preserve existing staged work and do not commit unrelated changes.

## 16. Detailed Implementation

Execute the approved canonical-repository and workspace migration without modifying existing documentation PR worktrees.

## 17. Affected Files and Modules

`.github/skills/`, `.github/agents/`, `.agents/`, `opencode.jsonc`, `AGENTS.md`, nested AGENTS files, agents/skills content, `agents.config.json`, docs, governance validators/tests and workspace organization configuration.

## 18. Public API and Contract Changes

No runtime API changes. Repository AI asset discovery paths change from `.github/skills`/`.github/agents` to `.agents/skills`/`.agents/agents`.

## 19. Dependencies

No new runtime or package dependency; existing OpenCode, Node, Vitest and repository governance tooling are reused.

## 20. Data and State Changes

Repository file layout and AI configuration paths change; no application data changes.

## 21. Security Considerations

Preserve existing permissions, instructions, secrets policies and validators; Nex UI had no tracked `.vscode/` directory and no editor-configuration removal is claimed.

## 22. Performance Considerations

No runtime performance impact; path validation remains deterministic.

## 23. Accessibility Considerations

No UI or accessibility behavior change.

## 24. Internationalization Considerations

No locale or translation change.

## 25. Theme and UI/UX Considerations

No visual or design token change.

## 26. Error Handling

Validators report exact missing/obsolete paths; migration stops on unexpected existing targets rather than overwriting them.

## 27. Edge Cases

Preserve unrelated staged changes; handle paths in tests/fixtures and generated metadata; keep `.github` workflows and move `.github/AGENTS.md` to `.agents/AGENTS.md`; update workspace config references without touching PR worktrees.

## 28. Unit Testing Strategy

Update existing governance, agent-instruction, skill-structure, design and quality-integrity tests to assert `.agents/` paths and legacy `.github/skills`/`.github/agents` rejection; run focused suites and canonical repository gates.

## 29. Actual Unit Test Results

2026-12-29: Recovery and final validation in the isolated `chore/repository-skill-agent-ownership` worktree passed focused governance/design tests (2 files / 43 tests), `pnpm docs:check` (README 1 file / 11 tests), and full `pnpm quality` (77 test files / 492 tests; coverage 94.84/88.33/97.89/94.89).

## 30. Quality Gate Results

2026-12-29: Replacement-head `pnpm implementation:validate` and full `pnpm quality` passed on the reconciled branch: lint, typecheck, coverage (77 files / 492 tests; 94.84/88.33/97.89/94.89), docs, formatting, showcase build/verification, library build, package verification (58 files, 80,781 bytes) and isolated consumer verification. No legacy `.github/skills` or `.github/agents` directories remain; `.agents/skills` and `.agents/agents` are canonical.

## 31. Migration and Compatibility

Update all repository-owned references in one migration; no backward compatibility alias is added because legacy `.github/skills` and `.github/agents` paths are intentionally removed.

## 32. Rollback Strategy

Revert the repository migration diff; no history rewrite or remote mutation.

## 33. Risks and Mitigations

Risk: stale references or validators. Mitigation: global reference scan plus focused tests and canonical validators. Risk: accidental edits to unrelated staged work. Mitigation: modify only scoped files and report status.

## 34. Known Limitations

Existing unrelated pending branch work remains uncommitted; worktrees for documentation PRs are intentionally not updated in this scope.

- Workspace-root `opencode.jsonc` and Organization documentation live outside these product repository PRs; they must be synchronized to `./<repository>/.agents/skills` after the Nex UI and NexSignVault migration PRs are merged by the owner. Until then, product repository branches use their own `.agents/skills` configuration.
- Delivery-hook compatibility: Git fixture helpers in affected-module-validation and governance validator tests scrub inherited `GIT_*` variables so real pre-commit hooks in linked worktrees cannot mutate parent repository metadata; no validation was skipped or weakened.
- Legacy `harness: "vscode-copilot"` identifier remains in `agents.config.json` for configuration compatibility while repository-owned agent and skill assets live under `.agents/`. Repository validation resolves profiles from `agentSystem.agentsDirectory` (`.agents/agents`) and skills from `agentSystem.skillsDirectory` (`.agents/skills`); OpenCode discovery is explicitly configured in `opencode.jsonc`, so the legacy harness label does not prevent `.agents` discovery.

## 35. Implementation Deviations

No functional deviations. Legacy `.github/skills` and `.github/agents` paths are now rejected; Nex UI had no tracked `.vscode/` directory and none was removed; `.github/AGENTS.md` moved to `.agents/AGENTS.md` and root AI configuration remains wired through `opencode.jsonc`.

## 36. Implementation Progress

2026-12-28: Migrated skills, agents and agent instructions to `.agents/`, updated OpenCode configuration, docs, validators and focused tests; local governance, documentation and formatting validation passed.

2026-12-29: Recovered the existing vendor-neutral `.agents/` implementation into the dedicated `chore/repository-skill-agent-ownership` worktree, removed the stray unrelated workflow test that belonged to the separate commit-range implementation, formatted the changelog, and re-ran canonical quality gates successfully from the isolated worktree. Status advanced to `AWAITING_DELIVERY`; Original PR https://github.com/NexGlobalOrg/nex-ui/pull/40 is superseded by replacement PR https://github.com/NexGlobalOrg/nex-ui/pull/44; independent review, required CI and manual owner merge remain pending.

2026-12-29: Independent review reconciliation corrected the migration-direction wording in this record, restored original historical prose while keeping resolved skill links and renumbered IMP-004 references, and aligned the PR message trailers with the net diff.

## 37. Related Resources

`AGENTS.md`, repository implementation workflow/traceability docs, OpenCode V2 skills/agents documentation, workspace `opencode.jsonc`, organization `docs/opencode-flowgraph-workspace.md` and repository validators/tests.

## 38. Final Outcome

AWAITING_DELIVERY: repository AI assets now live under `.agents/` with local governance, docs, formatting and full canonical quality checks passing; Original PR https://github.com/NexGlobalOrg/nex-ui/pull/40 is superseded by replacement PR https://github.com/NexGlobalOrg/nex-ui/pull/44; independent review, required CI and manual owner merge remain pending. No automatic merge is permitted.

## 39. Validation Plan

Run focused governance/skill/agent/design tests, path-reference scans, `opencode-config-check`/tests and canonical repository quality commands; verify no legacy `.github/skills` or `.github/agents` remains in canonical repositories.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create this plan and CHANGELOG entry before edits.
- [x] 3. Implement the changes.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [x] 12. Create atomic Conventional Commits.
