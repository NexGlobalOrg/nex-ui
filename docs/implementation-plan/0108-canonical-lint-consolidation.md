---
id: IMP-0108
title: "Canonical lint consolidation"
repository: nex-ui
area: "quality-tooling"
type: "tooling"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0090", "IMP-0091"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0108 — Canonical lint consolidation

## 1. Executive Summary

Move every static validation into `pnpm lint` so one canonical command covers
governance, workflow policy, source comments, Stylelint, theme tokens,
architecture, documentation/design governance, and ESLint, while `pnpm quality`
keeps the complete authoritative pipeline and the affected commands stay
narrow.

## 2. Background and Context

Before this change `pnpm lint` ran governance, workflow policy, and ESLint.
Stylelint, source comments, theme tokens, architecture, and documentation
governance ran only inside `pnpm quality`, which also duplicated those
commands explicitly.

## 3. Problem Statement

Static checks outside `pnpm lint` were easy to miss locally and were listed
twice in `quality`, so a change could be validated by `pnpm lint` without the
static guarantees the repository requires.

## 4. Motivation

One canonical static command improves developer feedback and keeps `quality`
authoritative without duplicating commands.

## 5. Objectives

Consolidate static checks into `lint`, keep `quality` complete and
non-duplicated, keep `lint:affected` and `test:affected` scoped, teach the
governance validators to resolve nested scripts, and measure the change.

## 6. Non-Objectives

Do not weaken any check, raise thresholds, or remove caching behaviour.

## 7. Requirements

`quality` must still reach every mandatory gate; `docs:check` keeps the
component documentation check; `check:theme` stays reachable from `quality`.

## 8. Acceptance Criteria

`pnpm lint` runs all static checks and passes; `pnpm quality` passes and no
longer duplicates commands; validators resolve nested scripts; timings are
recorded.

## 9. Existing Implementation Analysis

`lint` ran `lint:governance`, `check:workflows`, and ESLint. `quality` ran
source comments, lint, typecheck, Stylelint, theme, architecture, coverage,
docs, format, showcase build, build, package and consumer verification,
duplicating several static commands.

## 10. Impact Analysis

`package.json` scripts, `scripts/governance/validate-repository-governance.mjs`,
`scripts/documentation/validate-documentation-design.mjs`, `CHANGELOG.md`, and this record.

## 11. Architecture and Design

`lint` becomes the single static entry point; `lint:docs` isolates the static
documentation checks so `docs:check` can add the documentation test suite;
validators resolve reachable pnpm scripts so delegation keeps the mandatory
gate contract.

## 12. Alternatives Considered

Keeping duplicated commands was rejected because it hid static checks behind a
second command; deleting the gate assertions was rejected because they prevent
gate regression.

## 13. Technical Decisions

Nested script resolution in the two validators; `quality` reduces to `lint`,
`typecheck`, `test:coverage`, `docs:check`, `format:check`, showcase build and
artifact verification, build, package verification, and consumer verification.

## 14. Implementation Strategy

Restructure scripts, add reachability resolution to the validators, document
the model, run lint and quality, and measure execution time.

## 15. Atomic Commit Plan

One commit: `ci(quality): consolidate static checks into pnpm lint`.

## 16. Detailed Implementation

`reachableScripts` walks `pnpm <name>` references; `reachableScriptText`
concatenates reachable commands for the documentation design validator.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

`pnpm lint` covers all static validation; `pnpm lint:docs` is new.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

No gate is weakened; detection only improves.

## 22. Performance Considerations

Measured: `pnpm lint` grew from 2.82 s to the recorded after value because it
now runs the static checks previously only in `quality`; `quality` no longer
runs them twice.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Findings are unchanged; script reachability resolution reports the same
messages.

## 27. Edge Cases

Nested script references, cycles, and missing scripts.

## 28. Unit Testing Strategy

Existing governance and documentation-design tests cover the validators;
`pnpm lint` and `pnpm quality` exercise the scripts.

## 29. Actual Unit Test Results

`pnpm lint` passed with every static gate; `pnpm quality` passed with the
complete suite (counts in section 30).

## 30. Quality Gate Results

Timings: `pnpm lint` 2.82 s before, 4.59 s after (it now covers the static
checks that previously ran only inside `quality`); `pnpm quality` remains the
authoritative pipeline and no longer repeats those commands. `pnpm quality` exited 0 with 75 test files
and 440 tests, coverage 94.84% statements, 88.33% branches, 97.89% functions,
and 94.89% lines.

## 31. Migration and Compatibility

Contributors run `pnpm lint` for all static checks.

## 32. Rollback Strategy

Revert the script restructure; validators keep accepting direct commands.

## 33. Risks and Mitigations

Risk: reachability resolution could hide a missing gate — mitigated by the
same mandatory list and by tests that fail when a script is removed.

## 34. Known Limitations

Affected lint keeps its existing target set; configuration, documentation, and
tooling changes still fall back to comprehensive validation.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: Scripts consolidated, validators resolve nested scripts, timings
measured, lint and quality executed.

## 37. Related Resources

`package.json`, `scripts/governance/validate-repository-governance.mjs`,
`scripts/documentation/validate-documentation-design.mjs`, IMP-0090, IMP-0091.

## 38. Final Outcome

One canonical static command covers every static gate and `quality` remains
complete without duplication.

## 39. Validation Plan

Run `pnpm lint`, `pnpm quality`, `pnpm lint:affected`, and
`pnpm implementation:validate`; record timings before and after.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Pipelines profiled. 3. Record and changelog
   created. 4. Scripts consolidated. 5. Validators updated. 6. Timings measured.
2. Canonical pipeline run. 8. Evidence recorded.
