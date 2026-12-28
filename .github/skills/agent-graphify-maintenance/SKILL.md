---
name: agent-graphify-maintenance
description: Keep Nex UI AGENTS.md guidance, skill activation, and Graphify architecture knowledge accurate and validated.
---

# Agent and Graphify maintenance

## Activation

Use when architecture, quality policy, directory ownership, skills, or code
relationships change.

## Implementation

1. Read root `AGENTS.md`, all applicable local instructions,
   `.github/skills/README.md`, and `.github/skills/SKILL_ACTIVATION.md`.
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

## Validation

Run `pnpm test:docs`, `pnpm docs:check`, format validation, and affected architecture checks.
When Graphify is configured, verify graph freshness and inspect the changed
artifacts.

## Remediation

Resolve conflicting instructions at the canonical policy, then update all
consumers. Do not exceed line limits, rely on stale history, or claim a graph
was updated when the tool/artifacts are unavailable.

## Definition of done

All relevant instructions and activation links are accurate, bounded, and
validated; Graphify status is evidenced or explicitly reported as unavailable.
