---
name: project-compliance-audit
description: Audit and remediate Nex UI against its verified architecture, implementation, accessibility, documentation, and quality requirements.
---

# Project compliance audit

## Activation

Use for a repository-wide audit or a cross-cutting compliance request.

## Scope and ownership

Owns repository-wide evidence-based compliance audits against architecture, quality, governance, hygiene, and documentation requirements. Does not replace focused implementation skills or authorize destructive changes.

## Prerequisites

Read `AGENTS.md`, all relevant nested AGENTS.md files, `docs/engineering` policies, `.agents/skills` catalog, `agents.config.json`, workflows, hooks, and configuration files.

## Implementation

1. Read root `AGENTS.md`, activation matrix, all relevant local agent files,
   canonical architecture and quality docs, and applicable skills.
2. Inspect actual filesystem, every `.gitignore`, Git status and tracked/ignored
   files, manifests, lockfile, build outputs, tests, workflows, hooks, docs,
   skills, and Graphify. Use `git check-ignore -v --no-index` to verify ignore
   behavior. Treat historical reports as investigation leads, not findings.
3. Map each requirement to executable enforcement or direct evidence. Audit
   package independence, boundaries, public APIs, dependency licenses,
   source comments, themes/tokens, accessibility, component reuse, docs,
   skills, and package consumer behavior.
   Review instruction boundaries semantically using
   [instruction governance](../../../docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md);
   placement checks cannot prove usefulness or completeness.
4. Confirm each suspected finding in source or a reproducible check. Preserve
   unrelated user changes. Correct confirmed issues narrowly and update
   directly related docs, tests, agent instructions, and graph artifacts.
5. Run targeted unit-only checks after each coherent correction. If the
   canonical quality command invokes prohibited E2E/browser tests, do not run
   it; report the gate conflict and the selectors that were validated.

## Prohibited patterns

Do not claim compliance from documentation alone, weaken gates, remove unidentified files, infer licenses or ownership, rewrite unrelated work, or treat structural checks as semantic proof.

## Related skills

`quality-gate-integrity`, `implementation-traceability`, `frontend-architecture`, `source-code-documentation`, `agent-graphify-maintenance`.

## Validation

Report exact commands, exit results, verified findings, corrected files, and
remaining uncertainties. Verify the actual packed consumer, not a local
workspace shortcut.

Run `pnpm implementation:validate`, `pnpm docs:check`, `pnpm lint`, `pnpm format:check`, and `pnpm quality`; report exact results and semantic limitations.

Validation scripts: `scripts/governance/validate-repository-governance.mjs`, `scripts/governance/validate-script-organization.mjs`, `scripts/governance/validate-workflow-policy.mjs`.
Configuration files: `package.json`, `agents.config.json`, `opencode.jsonc`.
Regression tests: `scripts/governance/validate-repository-governance.test.mjs`, `scripts/governance/validate-workflow-policy.test.mjs`.

## Remediation

Do not claim compliance from intentions or documentation alone. Do not weaken
quality gates, rewrite unrelated work, infer ownership/licenses, or mark
planned features implemented. Ask only for a material contract, destructive,
or unresolved ownership decision.

For Git ownership and generated-artifact policy, follow
[REPOSITORY_HYGIENE.md](../../../docs/engineering/REPOSITORY_HYGIENE.md). Do not
remove tracked or local files until their purpose and ownership are verified.

## Definition of done

Confirmed findings in scope are corrected, mandatory checks are evidenced,
remaining blockers are explicit, and the audit report distinguishes facts
from plans.

## Standalone structural enforcement

Audit that Nex UI remains rooted at the repository root: only root `.github/`
holds GitHub configuration, no nested GitHub configuration or obsolete skill
roots outside `.agents/skills` exist, and dependencies/generated/fixture
subtrees remain excluded from structural checks.

## Evidence

Record exact commands and results, verified findings with file evidence, corrections made, remaining uncertainties, and the distinction between automated checks and manual review.
