---
id: IMP-0002
title: Unit-only testing governance
repository: nex-ui
area: testing-governance
type: governance
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations:
  - IMP-0001
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - 0.3.3
---

# IMP-0002 — Unit-only testing governance

## 1. Problem and objective

Remove testing-exclusive E2E, integration, browser, and visual automation from Nex UI while retaining isolated unit tests and manual preview.

## 2. Scope

Audit manifests, lockfiles, scripts, hooks, CI, agents, skills, documentation, test infrastructure, and governance tooling under Nex UI only.

## 3. Out of scope

NexSignVault and product-level browser behavior are outside this repository change.

## 4. Acceptance criteria

No Playwright, Cypress, Puppeteer, Selenium, axe browser, visual snapshot, or E2E/integration automation remains.

## 5. Repository state

The repository starts with isolated Vitest coverage plus an existing Playwright suite and browser consumer verification.

## 6. Constraint

Nex UI must remain independent of NexSignVault and must not weaken coverage or validation gates.

## 7. Testing policy

True isolated unit tests cover public contracts and observable state; runtime geometry and visual rendering require manual validation.

## 8. Existing coverage

Vitest thresholds remain 85 percent branches, 90 percent functions, 90 percent lines, and 90 percent statements.

## 9. Infrastructure audit

Removed Playwright configuration, E2E specs and baselines, browser consumer assertions, browser installation steps, and test artifact ignores.

## 10. Dependency audit

Removed Playwright and axe browser packages after usage inspection and regenerated the pnpm lockfile.

## 11. Manifest changes

Removed test:e2e and its quality-pipeline step while preserving all unit and static quality gates.

## 12. CI changes

Quality and release workflows no longer install Chromium or upload browser test artifacts.

## 13. Consumer verification

The isolated packed-consumer check remains install/type/build verification without browser rendering automation.

## 14. Governance enforcement

The centralized governance inspector rejects prohibited dependencies, scripts, and test-infrastructure paths.

## 15. Regression tests

The governance unit test fixture covers browser automation dependencies and scripts.

## 16. Agent updates

Agent and skill instructions direct unit-only validation and report manual browser limitations.

## 17. Documentation updates

Quality gates, repository hygiene, dependency registry, and ecosystem guidance reflect the unit-only policy.

## 18. Story preservation

Storybook source and public gallery/manual preview functionality remain intact.

## 19. Screenshots

Existing documentation screenshots remain reference assets rather than automated baselines.

## 20. Coverage preservation

The Vitest coverage include measures every TypeScript and TSX source file,
including the manually curated component gallery; there are no coverage
exclusions. The global thresholds remain 90% statements, lines, and functions
plus 85% branches.

## 21. Static gates

Source comments, lint, TypeScript, Stylelint, theme, architecture, docs, formatting, build, package, and consumer gates remain.

## 22. Commit state

No commit was created.

## 23. Worktree state

Only Nex UI repository files are in scope for this implementation.

## 24. NexSignVault boundary

No NexSignVault files or workflows were modified.

## 25. Risk

Runtime CSS, responsive geometry, and assistive-technology behavior lack automated browser evidence after removal.

## 26. Mitigation

Unit tests cover observable semantics and state; manual Storybook review remains available.

## 27. Validation plan

Run focused governance/unit tests, lint and type gates, then the unit-only repository quality workflow.

## 28. Implementation status

The infrastructure removal and centralized enforcement are implemented.

## 29. Quality Gate Results

`pnpm quality` passed: comment policy, ESLint, TypeScript, Stylelint, theme
tokens, dependency architecture, unit tests, governance docs, formatting,
build, package verification, and packed-consumer verification. The 119 unit
tests measured 93.75% statements, 93.79% lines, 90.9% functions, and 87.1%
branches. The source coverage includes every TS/TSX source file and has no
coverage exclusions.

## 30. Remaining limitations

Browser rendering, responsive viewport behavior, real interaction engines,
and screenshot equivalence are not automated and require manual Storybook or
gallery review.

## 31. Test result

No browser or E2E test suite is available or invoked.

## 32. Lockfile result

The pnpm lockfile is regenerated without browser automation dependencies.

## 33. Documentation result

Canonical quality, hygiene, dependency, and agent guidance is aligned.

## 34. Governance result

The lint/governance workflow loads centralized unit-only policy checks.

## 35. Rollback

Rollback is not authorized; reintroducing browser automation would violate the unit-only policy.

## 36. Follow-up

Future visual work should use manual Storybook/preview review and isolated unit tests.

## 37. Traceability

The CHANGELOG Unreleased entry links this record and no external implementation is added.

## 38. Final disposition

The unit-only policy is enforced by lint and CI; all quality gates pass without
browser automation, while the component gallery remains available for manual
review.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
