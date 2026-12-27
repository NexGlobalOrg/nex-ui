---
id: IMP-0115
title: "Workspace FlowGraph orchestration"
repository: nex-ui
area: "quality-tooling"
type: "documentation"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations:
  ["IMP-0112", "IMP-0113", "IMP-0114", "nexsignvault/frontend:IMP-0102"]
related_issues: []
related_pull_requests: ["35"]
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0115 — Workspace FlowGraph orchestration

## 1. Executive Summary

Document in Nex UI that the same FlowGraph delivery workflows also run from
the `nex-workspace` directory for one, several, or all independent Nex
repositories. Canonical workspace definitions live in
`nex-workspace/.flowgraph`, with a sanitized versioned copy in the organization
staging location, and each repository keeps its own branch, commits, pull
request, review, CI, merge, and post-merge governance. This change is
documentation only: no code, tests, dependencies, or end-to-end tests change.

## 2. Background and Context

Nex UI owns repository-local FlowGraph workflow definitions documented in
`docs/engineering/WORKFLOW_AUTOMATION.md` (IMP-0112), validates those
definitions inside `pnpm lint` through the official standalone FlowGraph CLI
(IMP-0113), and certified the complete repository-local delivery lifecycle
(IMP-0114). The workspace container `nex-workspace` hosts several independent
Git repositories as siblings and is not itself a Git repository. Its
workspace-level orchestration is documented in the organization staging
material in `organization/docs/opencode-flowgraph-workspace.md` and
`organization/implementation-plan/002-workspace-level-flowgraph-orchestration.md`.
Nex UI `main` is at `3c66ab3` when this record is written.

## 3. Problem Statement

Nex UI engineering documentation describes FlowGraph workflows only for a
session opened inside this repository. A contributor who opens OpenCode from
the `nex-workspace` container can run the same workflows across one, several,
or all repositories, but no Nex UI repository document explains that mode,
where the canonical workspace definitions live, or that each repository keeps
its own delivery governance.

## 4. Motivation

Repository documentation stays accurate and self-contained when it describes
how delivery workflows also operate from the workspace container. Stating the
canonical workspace location and the per-repository governance boundary
prevents contributors from assuming that a workspace run combines repositories
in one branch, commit, pull request, or merge.

## 5. Objectives

- Add a short "Workspace orchestration" section to
  `docs/engineering/WORKFLOW_AUTOMATION.md`.
- Add one bullet to `AGENTS.md` describing workspace orchestration and its
  per-repository governance boundary.
- Register this record and one `CHANGELOG.md` `[Unreleased]` entry.
- Validate repository governance before and after the edits.
- Deliver the change on its own branch, commit, pull request, review, CI run,
  and merge.

## 6. Non-Objectives

Do not modify FlowGraph workflow definitions, agents, skills, scripts,
validators, quality gates, commands, product code, unit tests, dependencies,
or end-to-end tests. Do not migrate or remove repository-local `.flowgraph`
definitions, create a workspace-level Git repository, or change NexSignVault,
nex-light-chain, or the workspace root. Do not add Markdown links to paths
outside `nex-ui`.

## 7. Requirements

- `docs/engineering/WORKFLOW_AUTOMATION.md` gains a "Workspace orchestration"
  section stating that the same FlowGraph workflows also run from the
  `nex-workspace` directory for one, several, or all repositories; canonical
  workspace definitions live in `nex-workspace/.flowgraph` with a sanitized
  versioned copy in the organization staging; and each repository keeps its own
  branch, commits, pull request, review, CI, merge, and post-merge governance.
- `AGENTS.md` gains one bullet with the same facts inside its FlowGraph
  section and stays within the 200-physical-line limit.
- Workspace paths are referenced in prose (code spans) only; no Markdown link
  target resolves outside `nex-ui`.
- The record follows `docs/implementation-plan/TEMPLATE.md`, keeps all 40
  sections, and lists IMP-0112 plus the qualified reference
  `nexsignvault/frontend:IMP-0102` in `related_implementations`.
- `CHANGELOG.md` carries one `[Unreleased]` entry linking this record with a
  relative path.
- The branch is `feat/workspace-flowgraph-orchestration`; Nex UI delivery uses
  one commit with subject `docs(tooling): document workspace FlowGraph
orchestration` and trailer `Implementation: IMP-0115`; authentication,
  Commitlint, and Husky hooks run without bypass.
- NexSignVault delivers the matching documentation change independently with
  its own record `IMP-0102`, branch, commit, pull request, review, CI, and
  merge; no commit or pull request combines repositories.

## 8. Acceptance Criteria

1. `docs/engineering/WORKFLOW_AUTOMATION.md` contains the "Workspace
   orchestration" section with canonical workspace location, sanitized
   versioned staging copy, multi-repository scope, and per-repository
   governance.
2. `AGENTS.md` contains one workspace orchestration bullet in its FlowGraph
   guidance and remains at or below 200 physical lines.
3. No Markdown link in the changed files targets a path outside `nex-ui`.
4. `docs/implementation-plan/0115-workspace-flowgraph-orchestration.md` exists
   with valid frontmatter and all 40 sections, and `CHANGELOG.md` links it once
   under `[Unreleased]`.
5. `pnpm implementation:validate` passes before and after the edits.
6. `pnpm quality` passes with no validation suppression.
7. The single pull request carries the required title, template body within
   100 characters per line, and final `Implementation: IMP-0115` trailer;
   required checks pass and the merge happens only after human approval.

## 9. Existing Implementation Analysis

- `docs/engineering/WORKFLOW_AUTOMATION.md` documents local `.flowgraph/`
  workflows, global prerequisites, workflow table, validation command, running
  instructions, failure recovery, concurrency, and known limitations. It has no
  workspace orchestration section.
- `AGENTS.md` ends with a `### FlowGraph workflows` section whose four bullets
  describe local delivery workflows, orchestration command ownership, runtime
  state, and definition changes. The file has 193 physical lines;
  `scripts/governance/validate-repository-governance.mjs` enforces a 200-line
  maximum.
- `organization/docs/opencode-flowgraph-workspace.md` in the workspace
  container documents the workspace workflow catalog, canonical locations,
  repository scoping, and validation gates per repository.
- `tests/readme.test.ts` validates local Markdown links, assets, and anchors
  and skips targets outside the repository, so prose references to workspace
  paths are the safe form.
- `scripts/governance/validate-implementation-records.mjs` validates record
  frontmatter, 40 sections, qualified cross-repository references, and
  changelog parity.

## 10. Impact Analysis

Affected files: `docs/engineering/WORKFLOW_AUTOMATION.md`, `AGENTS.md`,
`docs/implementation-plan/0115-workspace-flowgraph-orchestration.md`, and
`CHANGELOG.md`. No source module, exported API, dependency, workflow
definition, validator, test, or build artifact changes. Consumers of Nex UI are
unaffected.

## 11. Architecture and Design

Two documentation touch points describe the same operational fact. The
engineering workflow document carries a short "Workspace orchestration"
section after its existing content, and `AGENTS.md` carries one concise bullet
inside the existing FlowGraph list. Both state: the same FlowGraph workflows
also run from the `nex-workspace` directory for one, several, or all
repositories; canonical workspace definitions live in `nex-workspace/.flowgraph`
with a sanitized versioned copy in the organization staging; and each
repository keeps its own branch, commits, pull request, review, CI, merge, and
post-merge governance. The record and changelog entry are created before edits
and delivered through the workspace `feature-delivery` workflow.

## 12. Alternatives Considered

- Add Markdown links from Nex UI documents to sibling workspace paths: rejected
  because the repository documents must remain self-contained and link targets
  outside `nex-ui` cannot be validated.
- Duplicate the workspace operational guide inside Nex UI: rejected because the
  workspace guide owns that detail; a short section and one bullet are enough.
- Change repository-local workflow definitions to reference the workspace copy:
  rejected as out of scope; the migration is a documented follow-up.

## 13. Technical Decisions

- Reference workspace locations in prose code spans only, with no Markdown
  links outside the repository.
- Use the same delivery title "Workspace FlowGraph orchestration" in both
  repositories and link the counterpart records through qualified
  implementation references.
- Keep the two repository changes independent: they share no artifact and need
  no publication order, yet each repository is delivered in its own branch,
  commit, pull request, review, CI run, and merge.
- Keep the record in `PLANNED` status during preparation and complete its
  validation evidence during implementation.

## 14. Implementation Strategy

1. Preparation: run baseline governance validation, create branch
   `feat/workspace-flowgraph-orchestration` from `3c66ab3`, write this record
   and the changelog entry, and validate governance again.
2. Implementation: add the "Workspace orchestration" section to
   `docs/engineering/WORKFLOW_AUTOMATION.md` and one bullet to `AGENTS.md`.
   FlowGraph protects `AGENTS.md` from direct workflow-node edits; apply that
   bullet through a permitted path such as a Ralph delegate session, or report
   the block instead of bypassing the protection.
3. Validation: run `pnpm implementation:validate` and `pnpm quality`.
4. Delivery: one Conventional Commit, branch push with hooks, pull request with
   template body, independent review, required checks, human merge approval,
   squash merge, and post-merge verification.

## 15. Atomic Commit Plan

One commit on `feat/workspace-flowgraph-orchestration` with subject
`docs(tooling): document workspace FlowGraph orchestration` and trailer
`Implementation: IMP-0115`, containing the record, `CHANGELOG.md`,
`docs/engineering/WORKFLOW_AUTOMATION.md`, and `AGENTS.md`. NexSignVault
delivers its own record and docs in a separate commit on its own branch with
`Implementation: IMP-0102`.

## 16. Detailed Implementation

Planned edits:

- `docs/engineering/WORKFLOW_AUTOMATION.md`: add a `## Workspace orchestration`
  section (before the existing `## Known limitations` or after the running
  guidance) stating that the same FlowGraph workflows also run from the
  `nex-workspace` directory for one, several, or all repositories; the
  canonical workspace definitions live in `nex-workspace/.flowgraph` with a
  sanitized versioned copy in the organization staging; and every repository
  keeps its own branch, commits, pull request, review, CI, merge, and
  post-merge governance. Workspace paths stay in code spans with no external
  Markdown links.
- `AGENTS.md`: add one bullet in the `### FlowGraph workflows` list with the
  same facts, wrapped to the file's existing prose width.
- `CHANGELOG.md`: add one `[Unreleased]` entry linking this record.
- `docs/implementation-plan/0115-workspace-flowgraph-orchestration.md`: create
  this record, then record actual validation results after implementation.

## 17. Affected Files and Modules

- `docs/implementation-plan/0115-workspace-flowgraph-orchestration.md`: new
  implementation record for workspace orchestration documentation.
- `CHANGELOG.md`: one `[Unreleased]` entry linking the record.
- `docs/engineering/WORKFLOW_AUTOMATION.md`: adds the "Workspace
  orchestration" section.
- `AGENTS.md`: adds one FlowGraph workspace orchestration bullet.

## 18. Public API and Contract Changes

None. No exported declaration, package contract, command, or gate changes.

## 19. Dependencies

None added, removed, or updated. The existing FlowGraph development dependency
and validation command are unchanged.

## 20. Data and State Changes

None. No persisted data, workflow state, or configuration changes.

## 21. Security Considerations

Documentation only, with no secrets or credentials. Workspace paths are
mentioned in prose only; no Markdown link targets a path outside `nex-ui`. The
documentation restates the existing governance boundary: no commit, branch, or
pull request combines repositories. FlowGraph workflow nodes cannot directly
modify protected `AGENTS.md`; the bullet must be applied through a permitted
path without bypassing the protection.

## 22. Performance Considerations

None. Documentation-only changes add negligible content to Markdown validation
and formatting checks.

## 23. Accessibility Considerations

Not applicable; no user interface changes.

## 24. Internationalization Considerations

None; repository documentation is written in English.

## 25. Theme and UI/UX Considerations

Not applicable; no visual or interactive surface changes.

## 26. Error Handling

Governance findings from `pnpm implementation:validate`, link or formatting
findings from `pnpm quality`, and review findings are corrected at the root
cause. A protected-path block on `AGENTS.md` is reported rather than bypassed.

## 27. Edge Cases

- `AGENTS.md` is at 193 of 200 allowed physical lines; the added bullet must
  wrap to at most four lines so the validator limit still passes.
- `CHANGELOG.md` currently contains repeated category headings; the new entry
  is inserted under a valid `Added` heading and linked once.
- Markdown link validation ignores targets outside the repository; the new
  prose uses code spans, not links, for workspace and organization paths.
- The two repository records reference each other with qualified identifiers,
  which are syntax-checked locally and cross-checked by reviewers.

## 28. Unit Testing Strategy

The change is documentation only and adds no product tests. Existing
governance and documentation unit tests (record validation, Markdown link
validation, agent instruction line limit, repository governance) run through
`pnpm lint` and `pnpm quality` and prove the documentation remains valid. The
unit-only testing policy is unchanged.

## 29. Actual Unit Test Results

`pnpm quality` on 2026-12-27 ran 78 test files and 463 tests, all passing, plus
11 README and documentation-link tests, at 94.84% statements, 88.33% branches,
97.89% functions, and 94.89% lines of coverage. No unit test was added, changed,
or skipped: the change is documentation only, and the existing governance,
repository-governance, and documentation tests prove the edited documents stay
valid.

## 30. Quality Gate Results

Preparation baseline on 2026-12-27 in `nex-ui`: `pnpm implementation:validate`
exited 0 with "Implementation traceability checks passed." before any edit, and
again after the record and changelog were added. The post-edit `pnpm quality`
exited 0: governance validation, release baseline, FlowGraph workflow
validation, script organization, source comments, styles, theme, architecture,
documentation checks, ESLint, type checking, 463 tests, Prettier, showcase and
package builds, and isolated consumer verification all passed. The first
post-edit run failed only on Prettier formatting of this record;
`pnpm exec prettier --write` on the record corrected it and the rerun was
green. No gate, threshold, or rule was weakened or suppressed.

Delivery gates on pull request #35 at reviewed head `f3e029c2` passed `Quality`
and `CodeQL`, and the pull request was squash-merged as `f0b4db2`. The squash
commit body contained only the `Implementation: IMP-0115` trailer, so the
post-merge push runs `Quality`, `Release`, and `Deploy Showcase` failed
commitlint on the range ending at `f0b4db2`; `CodeQL` succeeded. The corrective
follow-up on branch `fix/workspace-flowgraph-records` re-runs the governance
validation and restores a descriptive squash body with the trailer.

## 31. Migration and Compatibility

None. The change is additive documentation; existing workflows, commands, and
consumer contracts are unchanged.

## 32. Rollback Strategy

Revert the squashed commit on `main` with a new documentation commit through a
normal pull request; never rewrite shared history or hide validation evidence.

## 33. Risks and Mitigations

- Risk: the `AGENTS.md` bullet is blocked for direct workflow-node edits.
  Mitigation: apply it through a permitted delegate path or report blocked;
  never bypass FlowGraph protection.
- Risk: prose wrapping or links break Prettier or documentation checks.
  Mitigation: run `pnpm implementation:validate` and `pnpm quality`.
- Risk: wording implies repositories combine deliveries. Mitigation: state
  explicitly that each repository keeps its own branch, commits, pull request,
  review, CI, merge, and post-merge governance.

## 34. Known Limitations

The workspace container is not a Git repository and holds the canonical
runtime `.flowgraph` definitions; repository-local FlowGraph definitions remain
until a governed migration updates each repository's workflow validation gate.
Workspace operational details remain in the organization staging document.

## 35. Implementation Deviations

`AGENTS.md` is protected from workflow-node writes, so its single bullet was
applied through a Ralph delegate session as planned in section 14, with the
content and placement described in section 16. Prettier rewrapped this record
before the gates passed; no requirement or acceptance criterion changed.

Post-merge defect: the squash commit `f0b4db2` on `main` kept only the trailer
line of the pull request body, because the merge overrode the validated body.
The delivered documentation is unchanged and passed the pull request checks at
head `f3e029c2`; the corrective branch `fix/workspace-flowgraph-records`
records the observed merge evidence in this record and re-lands the governing
message with descriptive body text plus the `Implementation: IMP-0115` trailer.

## 36. Implementation Progress

2026-12-27 preparation: verified `nex-ui` `main` at `3c66ab3` with a clean
working tree, ran baseline `pnpm implementation:validate` (exit 0), created
branch `feat/workspace-flowgraph-orchestration`, added this record and the
changelog entry, and prepared the documentation edit plan.

2026-12-27 implementation: added the "Workspace orchestration" section to
`docs/engineering/WORKFLOW_AUTOMATION.md` and one bullet to `AGENTS.md` through
a delegate session; the record keeps its 40 sections and `CHANGELOG.md` links
it once under `[Unreleased]`.

2026-12-27 validation: `pnpm implementation:validate` and `pnpm quality` exited
0 with 78 test files and 463 tests plus 11 documentation tests. Independent
review, required checks, human merge approval, squash merge, and post-merge
verification follow in the remaining stages of this run.

2026-12-27 delivery: pull request #35 was reviewed at head `f3e029c2`, its
required `Quality` and `CodeQL` checks passed, and it was squash-merged as
`f0b4db2`. The post-merge push runs `Quality`, `Release`, and `Deploy Showcase`
failed commitlint because the squash body retained only the
`Implementation: IMP-0115` trailer; `CodeQL` succeeded.

2026-12-27 corrective follow-up: branch `fix/workspace-flowgraph-records`,
created from `main` at `f0b4db2`, finalizes this record to `COMPLETED` with
`completed: 2026-12-27` and `related_pull_requests: ["35"]`, updates the
`CHANGELOG.md` entry to `COMPLETED`, and re-validates
`pnpm implementation:validate` so the next squash commit restores a full
message body and the push-range checks pass.

## 37. Related Resources

`docs/engineering/WORKFLOW_AUTOMATION.md`, `docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
`docs/implementation-plan/0112-flowgraph-workflow-automation.md`,
`docs/implementation-plan/0113-flowgraph-workflow-validation-gate.md`,
`docs/implementation-plan/0114-flowgraph-lifecycle-certification.md`, the
qualified NexSignVault record `nexsignvault/frontend:IMP-0102`, and the
workspace guide `organization/docs/opencode-flowgraph-workspace.md` referenced
in prose.

## 38. Final Outcome

Completed. Nex UI now states in `docs/engineering/WORKFLOW_AUTOMATION.md` and
`AGENTS.md` that the same FlowGraph workflows also run from the `nex-workspace`
directory for one, several, or all repositories, that canonical workspace
definitions live in `nex-workspace/.flowgraph` with a sanitized versioned copy
in the organization staging, and that each repository keeps its own branch,
commits, pull request, review, CI, merge, and post-merge governance. Acceptance
criteria 1 to 6 are confirmed by the validation evidence above. Criterion 7 is
confirmed by pull request #35 at reviewed head `f3e029c2`, whose required checks
passed and which was squash-merged as `f0b4db2`. The squash commit body kept
only the `Implementation: IMP-0115` trailer, so the post-merge push runs failed
commitlint; the corrective follow-up on branch `fix/workspace-flowgraph-records`
finalizes this record to `COMPLETED` and restores a descriptive squash body with
the trailer.

## 39. Validation Plan

1. Confirm `nex-ui` baseline `main` is `3c66ab3` and run
   `pnpm implementation:validate` before edits.
2. Create branch `feat/workspace-flowgraph-orchestration`; add this record and
   changelog entry; run `pnpm implementation:validate` again.
3. Apply the documentation edits to `docs/engineering/WORKFLOW_AUTOMATION.md`
   and `AGENTS.md` and confirm no Markdown link targets a path outside
   `nex-ui`.
4. Run `pnpm implementation:validate` and `pnpm quality` in `nex-ui`; confirm
   the record frontmatter, 40 sections, changelog link, 200-line agent limit,
   Markdown links, formatting, and unit tests pass.
5. Run independent architecture and security review, deliver one commit with
   subject `docs(tooling): document workspace FlowGraph orchestration` and
   trailer `Implementation: IMP-0115`, push, and open one pull request against
   `main` with every body line within 100 characters and the trailer as the
   final paragraph.
6. Complete independent pull request review, required CI checks, human merge
   approval, squash merge, and post-merge verification; record observed
   results in sections 29, 30, 36, and 38.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 3. Implement the documentation changes.
- [x] 4. No new unit test for a documentation-only change; existing tests cover it.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [x] 12. Create atomic Conventional Commits.
