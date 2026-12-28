# Implementation plan instructions

- `001-engineering-baseline.md` starts the new engineering history. Future records use the next unused three-digit sequence, filename `NNN-descriptive-kebab-case-title.md`, and identifier `IMP-NNN`.
- Create or update the numbered record and its linked `CHANGELOG.md` `[Unreleased]` entry before substantive edits. Every record needs the numbered sections and a concrete Validation Plan.
- Keep lifecycle evidence honest: only observed local results may satisfy local states; only observed delivery evidence may satisfy COMPLETED.
- Preserve strict prospective enforcement of Conventional Commits, atomic commits, tests, coverage, architecture, security and documentation. Historical reconciliation and old identifiers are not active governance inputs.
- Update the validator and its tests when governance rules change.

- Strict prospective sequencing blocks later active/completed records behind an active earlier record unless `remediation_of` names every earlier active blocker and `remediation_reason` provides a substantive non-circular explanation.
