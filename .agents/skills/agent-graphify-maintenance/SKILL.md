---
name: agent-graphify-maintenance
description: Keep Nex UI AGENTS.md guidance, skill activation, and Graphify architecture knowledge accurate and validated.
---

# Agent and Graphify maintenance

## Activation

Use when architecture, quality policy, directory ownership, skills, or code
relationships change.

## Scope and ownership

Owns AGENTS.md instruction files, the canonical `.agents/skills` catalog, activation matrix, agent capability registry, and Graphify artifact freshness. Does not own product behavior or dependency policy.

## Prerequisites

Read `.agents/AGENTS.md`, `docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md`, `AGENT_ECOSYSTEM.md`, `REPOSITORY_HYGIENE.md`, and `agents.config.json`; inspect existing skills and agents before editing.

## Implementation

1. Read root `AGENTS.md`, all applicable local instructions,
   `.agents/skills/README.md`, and `.agents/skills/SKILL_ACTIVATION.md`.
2. Follow [instruction governance](../../../docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md):
   inherit by default, semantically review boundaries and register only
   justified specialized scopes. Update the nearest applicable instructions.
   Never let local guidance weaken root quality policy.
3. For a skill, add actionable activation, implementation, validation,
   remediation, and completion procedures. Keep it at most 200 lines and
   update both catalog and activation matrix.
4. For architecture changes, query Graphify if available and update/regenerate
   its repository-root `graphify-out/` artifacts only through the supported
   workflow: `pnpm graphify` (`graphify update .`) and `pnpm graphify:check`
   (`graphify check-update .`) from the repository root. Inspect freshness and
   ensure graph claims match actual source and package boundaries; do not
   invent graph outputs.
   Keep stable root Graphify outputs eligible for version control, ignore
   confirmed caches or pending state, ignore nested `/*/graphify-out/` trees,
   and retain dated snapshots only for documented audit evidence. Follow
   [REPOSITORY_HYGIENE.md](../../../docs/engineering/REPOSITORY_HYGIENE.md);
   never exclude the whole root output directory without tracking evidence.
5. Keep canonical docs as the source for lengthy policies; agent and skill
   files should link to them rather than duplicate mutable inventories.
   README, maintained Markdown, and screenshots follow
   [documentation standards](../../../docs/engineering/DOCUMENTATION_STANDARDS.md).

## Prohibited patterns

Do not create duplicate skill trees, stale activation links, obsolete vendor paths, unregistered agent profiles, or stale/misplaced Graphify output; do not exceed the 200-line skill limit.

## Related skills

`implementation-traceability`, `project-compliance-audit`, `quality-gate-integrity`.

## Validation

Run `pnpm test:docs`, `pnpm docs:check`, format validation, and affected architecture checks.
When Graphify is configured, verify graph freshness and inspect the changed
artifacts.

Run `pnpm test:docs`, `pnpm docs:check`, `pnpm format:check`, `pnpm lint:governance`, and `pnpm graphify:check`.

Validation scripts: `scripts/governance/validate-repository-governance.mjs`, `scripts/governance/validate-script-organization.mjs`.
Configuration files: `package.json`, `opencode.jsonc`, `agents.config.json`.
Regression tests: `scripts/governance/validate-repository-governance.test.mjs`, `scripts/governance/validate-script-organization.test.mjs`.

## Remediation

Resolve conflicting instructions at the canonical policy, then update all
consumers. Do not exceed line limits, rely on stale history, or claim a graph
was updated when the tool/artifacts are unavailable.

## Definition of done

All relevant instructions and activation links are accurate, bounded, and
validated; Graphify status is evidenced or explicitly reported as unavailable.

## Evidence

Record catalog/activation diff summary, validator output, agent registry checks, Graphify freshness result or verified unavailability, and link/documentation validation output.
