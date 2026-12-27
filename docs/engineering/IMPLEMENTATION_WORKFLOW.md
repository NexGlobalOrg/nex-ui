# Mandatory implementation workflow

This document is the canonical validation contract for every Nex UI change:
features, bug fixes, refactors, documentation changes, dependency changes, and
configuration or tooling changes. A change is not complete until every
applicable step is executed successfully and the actual evidence is recorded
in its implementation record and changelog.

## Required sequence

1. Read every applicable `AGENTS.md` from the repository root to the changed
   path and activate the applicable skills from
   [the skill catalog](../../.github/skills/README.md) and
   [activation matrix](../../.github/skills/SKILL_ACTIVATION.md).
2. Create the next numbered implementation record from
   [the template](../implementation-plan/TEMPLATE.md) and one linked
   `CHANGELOG.md` `[Unreleased]` entry before making substantive edits. Write a
   concrete Validation Plan and run `pnpm implementation:validate` before
   implementation begins.
3. Implement the change within the planned scope and ownership boundaries.
4. Add or update focused unit tests for every changed observable contract,
   validator, interaction, or defect.
5. Execute the applicable skills and follow their procedures and remediation
   rules.
6. Execute relevant standard and custom lint validations, including
   `pnpm lint` (ESLint, Stylelint, governance, and source-comment checks),
   `pnpm check:source-comments`, `pnpm check:theme`, and
   `pnpm lint:architecture` when affected.
7. Execute the affected unit tests.
8. Execute applicable type checking with `pnpm typecheck`.
9. Execute applicable build and architecture validations, including
   `pnpm build`, `pnpm package:verify`, `pnpm verify:consumer`, and
   `pnpm build:showcase` when package or showcase artifacts are affected.
10. Correct every introduced or affected violation at its root cause; never
    suppress, skip, weaken, or work around a finding.
11. Record exact commands and observed results in the record's Actual Unit
    Test Results, Quality Gate Results, and progress sections, and update the
    changelog summary to match verified delivery.
12. Create atomic Conventional Commits for coherent completed units, each
    carrying `Implementation: IMP-####` and a meaningful body. Do not batch
    unrelated work. If the runtime prohibits Git mutation, leave changes
    unstaged and provide exact staging commands and commit messages for the
    user.
13. When the change lands through a pull request, write the squash message
    there: a Conventional Commit title, a body within the 100-character limit,
    and one `Implementation: IMP-####` trailer per changed record as the final
    paragraph. `pnpm implementation:pr` validates that message in CI with the
    same rules as a local commit, and `main` accepts squash merges only.

## Applicability by change type

Every change requires steps 1, 2, 5, 6, 10, 11, and 12 and an explicit recorded
explanation for any step that does not apply. In addition:

| Change type                                     | Required extra evidence                                                                                                                                                                          |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Feature, bug fix, refactor                      | Focused unit tests for changed behavior, `pnpm lint`, `pnpm typecheck`, affected tests, build/architecture checks, and full `pnpm quality`                                                       |
| Documentation or governance                     | Documentation, link, source-comment, skill/agent, and formatting checks affected by the change; focused validator tests when validation logic changes; `pnpm docs:check` and `pnpm format:check` |
| Dependency or package configuration             | Dependency registry updates, affected unit tests, lint, typecheck, architecture, build, package verification, consumer verification, and full `pnpm quality`                                     |
| Tooling, hooks, CI, or repository configuration | Focused tests for changed executable rules or validator behavior, lint, typecheck, affected unit tests, architecture/build checks, hook/CI syntax checks, and full `pnpm quality`                |

When there is doubt about applicability, run the broader canonical check. A
check that was not executed must be recorded as not run with the reason; never
report an unexecuted command as passed.

## Hooks and CI enforcement

- `pre-commit` validates the staged implementation snapshot, source comments,
  lint, typecheck, unit tests, documentation checks, and formatting.
- `commit-msg` runs Commitlint and verifies the `Implementation: IMP-####`
  references against the staged records.
- `pre-push` and CI run `pnpm quality`; range checks validate outgoing/incoming
  commits and their implementation records. GitHub squash messages are read in
  both documented shapes, and every referenced record must exist, be changed
  by that commit, and publish an `[Unreleased]` changelog entry.
- Pull request CI runs `pnpm implementation:pr -- <base-sha> <head-sha>
<message-file>` so the pull request title and body are validated as the
  squash commit message before the merge.
- [Implementation traceability](./IMPLEMENTATION_TRACEABILITY.md) owns the
  squash-message contract and `.github/PULL_REQUEST_TEMPLATE.md` carries it
  into the pull request form.
- CI installs from the frozen lockfile and runs the same unit-only quality
  pipeline. Hooks must propagate failures, never swallow them, and must not be
  bypassed with `--no-verify`.

## Prohibited behavior

Do not add or weaken ESLint/TypeScript/Stylelint/coverage/design/architecture
rules, inline suppressions, skipped tests, ignored dependencies, reduced
thresholds, success-shaped fallbacks, or optional quality commands. Do not add
browser, E2E, integration, visual-regression, screenshot-comparison, or
acceptance test suites. Do not stage unrelated changes, rewrite history, or
publish/deploy without explicit authorization.

## Evidence and completion

The implementation record is the durable evidence trail. Its Validation Plan
must exist before edits; its test and quality sections must contain commands
actually run and observed outcomes; its changelog entry must describe verified
delivery. Mark a record `COMPLETED` only after all mandatory acceptance
criteria and applicable gates pass. See
[quality gates](./QUALITY_GATES.md) and
[implementation traceability](./IMPLEMENTATION_TRACEABILITY.md) for the
repository's canonical commands and lifecycle details.
