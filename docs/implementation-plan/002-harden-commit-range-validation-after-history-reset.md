---
id: IMP-002
title: "Harden commit-range validation after history reset"
repository: nex-ui
area: "governance"
type: "governance"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-28
completed: null
related_implementations:
  - "nexsignvault/frontend:IMP-002"
related_issues: []
related_pull_requests: []
related_decisions: []
depends_on: []
remediation_of:
  - IMP-001
remediation_reason: "The baseline reset left IMP-001 awaiting delivery while required quality CI commit-range validation fails on rewritten history; remediation addresses that governance blocker before delivery can complete."
breaking_change: false
affected_versions: []
---

# IMP-002 — Harden commit-range validation after history reset

## 1. Executive Summary

Make the governance validators resolve every supported commit-range shape
themselves through one exported resolver, so root commits, missing base
references, rewritten histories, new branches, ordinary pushes, pull requests,
and squash merges are validated without shell-only fallbacks or fatal Git
errors. Add positive and negative regression tests, align skills, instructions,
engineering docs, and CI workflows with the centralized behavior, and record the
complete delivery evidence in this record.

## 2. Background and Context

Nex UI records traceability in `docs/implementation-plan/`, links every record
from `CHANGELOG.md`, and validates ranges through
`scripts/governance/validate-implementation-records.mjs` (`pnpm lint:commits`,
`pnpm implementation:pr`, `pnpm implementation:push-range`). The required
`quality` workflow, `pages.yml`, and `release.yml` invoke `pnpm lint:commits`
after checking out the repository with `fetch-depth: 0`. The owner-authorized
baseline reset replaced the repository with a single root commit
`5b4fd19a89bf24817ab81e3b6c374806fe320938` on `main`.

## 3. Problem Statement

After the reset, GitHub Actions runs
[52345249177](https://github.com/NexGlobalOrg/nex-ui/actions/runs/52345249177)
(`quality`) and
[52345249158](https://github.com/NexGlobalOrg/nex-ui/actions/runs/52345249158)
(`build`) failed in the step "Validate implementation records and commit range".
Both runs passed `BASE_SHA=847187c43be5eb111789e383f310e41ff3fad746`, a
pre-reset commit absent from the new history, and
`HEAD_SHA=5b4fd19a89bf24817ab81e3b6c374806fe320938`.
`validateCommitRange` executed `git rev-list --reverse
847187c43be5eb111789e383f310e41ff3fad746..5b4fd19a89bf24817ab81e3b6c374806fe320938`,
which exited with `fatal: Invalid revision range`. The inline shell fallback in
the workflow does not reliably resolve missing bases after a history rewrite,
and range behavior is spread across workflow YAML, the validator CLI, and the
pre-push hook instead of one owner.

## 4. Motivation

The required `quality` status is a merge gate on `main`. Until it passes, no
delivered change can merge and the remaining lifecycle work cannot complete.
Centralizing resolution prevents regressions across push events after force
pushes, PRs, new branches, and root commits, and keeps validation strict
instead of skipping commits.

## 5. Objectives

- Resolve commit ranges centrally inside the existing governance validator
  module through one exported resolver; keep workflows as thin invocations.
- Validate root commits and rewritten histories without fatal Git errors and
  without silently skipping validation.
- Add positive and negative regression tests for every resolution path and the
  workflow CLI contract.
- Update the applicable skills, verify and update `AGENTS.md` statements when
  inaccurate, and update the explicitly listed engineering and distribution
  documentation to match the implemented contract.
- Record observed local and remote validation evidence, including run IDs, PR
  URL, commit SHAs, and final repository state; deliver through the established
  FlowGraph lifecycle.

## 6. Non-Objectives

- Do not rewrite Git history again, force-push, or change branch protections.
- Do not add implementation exceptions, ignore legacy commits, or weaken
  Commitlint, record, changelog, or quality requirements.
- Do not change component source, public APIs, release metadata, or package
  versions.
- Do not include IMP-003 (vendor-neutral `.agents/` agent-asset migration)
  changes in this delivery; those interrupted changes are preserved separately
  for a future independent delivery, and this plan targets the baseline
  `.github/skills/` layout.

## 7. Requirements

- `validateCommitRange(base, head, options)` and the CLI `range` command must
  resolve ranges through one exported resolver in
  `scripts/governance/validate-implementation-records.mjs`.
- A base and head are required arguments. An omitted or empty base is a
  malformed argument and fails with a usage/diagnostic error; it is not treated
  as a zero base. Only a non-empty all-zero SHA (`/^0+$/`, the value Git and
  GitHub emit for a missing base) means "no base".
- Resolution precedence, applied identically by the shared resolver:
  1. Resolve the head commit with
     `git rev-parse --verify --quiet <head>^{commit}`. An unresolvable head
     throws a descriptive error; never return an empty success.
  2. All-zero base: validate the complete history reachable from head
     (`git rev-list --reverse <resolvedHead>`), including the root commit. This
     path never consults a merge base and never yields an empty range.
  3. Non-zero base that resolves to a commit: validate exactly `base..head`.
     If that range is empty (base equals head or base descends from head),
     validate the head commit itself with root-safe `git diff-tree --root`;
     never return a silent pass.
  4. Non-zero base that does not resolve (a missing object after a rewrite or
     force-push, such as a pre-reset `github.event.before`): try the merge base
     with the default-branch refs `refs/remotes/origin/<default>` and then
     `refs/heads/<default>`. If a merge base exists, validate `mergeBase..head`;
     if that range is empty, or no merge base or default-branch ref exists,
     validate the complete history reachable from head including the root
     commit.
  5. Unexpected Git failure (status other than the documented 0/1 outcomes for
     `rev-parse`, `show-ref`, or `merge-base`, or any `rev-list` failure)
     throws with the failing command and diagnostic; it never degrades to a
     missing ref or an empty success.
- Default branch selection: explicit `options.defaultBranch`, then the
  `DEFAULT_BRANCH` environment variable used by CI, then `main`. Invalid ref
  names fail loudly.
- Pre-push (`validatePushUpdates`): branch deletions (all-zero local SHA)
  remain skipped because no commits are sent. A new-branch push (all-zero
  remote SHA) resolves its base from `refs/remotes/<remote>/<branch>`, then the
  merge base with the default branch (`refs/remotes/origin/<default>`, default
  `main`), then passes an all-zero base to the shared resolver when neither
  exists. Every resolved base follows the same precedence above, including the
  head-commit fallback when the range is empty.
- Pull request (`validatePullRequest`): validates the title and body as the
  future squash message. Changed paths come from the merge base of base and
  head; an unresolvable PR base uses the same default-branch merge-base
  fallback, and when no merge base exists at all every path in the head tree is
  treated as changed so traceability is still enforced rather than skipped.
- Squash merge: a GitHub squash commit pushed to `main` is validated through the
  same range rules; its message keeps the pull request title/body and
  documented multi-commit squash-section rules.
- Workflows must not own range-resolution shell logic; they pass raw event
  values and the default branch to the validator.
- Refresh and verify Graphify after governance, workflow, documentation, and
  skill changes: run `pnpm graphify` (or `graphify update .`) from the
  repository root, then `graphify check-update .`, and record the observed
  outcome. Keep root `graphify-out/` canonical and never create nested
  `*/graphify-out/` outputs.
- Validation must not weaken, suppress, or bypass any existing rule.

## 8. Acceptance Criteria

- `scripts/governance/validate-implementation-records.mjs` owns range
  resolution and exposes `resolveCommitRange` plus the option-aware
  `validateCommitRange(base, head, options)` for unit testing.
- Positive and negative regression tests cover root commits, missing base,
  rewritten/unrelated base, new branch, ordinary push, pull request, squash
  merge, empty-range-to-head behavior, malformed empty base, invalid
  head/unexpected Git failure, and the CLI `DEFAULT_BRANCH` contract.
- `quality.yml`, `pages.yml`, and `release.yml` pass raw base/head/default
  branch values and rely on the validator; mandatory checks and pinned actions
  remain unchanged. `scripts/release/release-workflow.test.mjs` pins the exact
  command and default-branch environment contract for those workflows.
- `docs/engineering/IMPLEMENTATION_TRACEABILITY.md` (including the new-branch
  and merge-base wording near lines 139-146), `docs/engineering/QUALITY_GATES.md`
  (range wording near lines 57-64), `docs/engineering/IMPLEMENTATION_WORKFLOW.md`
  where it references ranges, `docs/distribution/SHOWCASE_DEPLOYMENT.md` (line
  64), `docs/distribution/RELEASE_PROCESS.md` (lines 141 and 229),
  `.github/skills/implementation-traceability/SKILL.md`,
  `.github/skills/package-release-validation/SKILL.md` (line 47), and
  `.github/skills/quality-gate-integrity/SKILL.md` (line 39) describe the
  centralized behavior.
- Root `AGENTS.md` and applicable nested `AGENTS.md` files are inspected for
  range statements; whether each remains accurate is recorded in section 36 and
  `AGENTS.md` is updated if any statement is inaccurate.
- Root `graphify-out/` artifacts are refreshed with `pnpm graphify` (or
  `graphify update .`) and pass `graphify check-update .` with the observed
  outcome recorded in section 36; no nested `*/graphify-out/` outputs exist.
- `pnpm implementation:validate`, focused governance tests, `pnpm lint`,
  `pnpm typecheck`, `pnpm test`, `pnpm test:coverage`, and `pnpm quality` pass
  with recorded results.
- A pull request delivers the change with the required squash message,
  independent review, required checks and readiness for owner-controlled manual
  squash merge; the implementation record remains `AWAITING_DELIVERY` until the
  owner manually merges and the separate post-merge verification observes the
  merge. Actual run IDs, PR URL, commit SHAs, squash merge SHA, final `main` SHA
  and final repository state are recorded when that delivery evidence exists.

## 9. Existing Implementation Analysis

- `scripts/governance/validate-implementation-records.mjs` exports
  `validateCommitRange(base, head)` (line 1210), `validatePullRequest`,
  `validatePushUpdates`, and CLI commands `range`, `pr`, `push-range`.
  `validateCommitRange` maps an all-zero base to `head` and otherwise builds
  `${base}..${head}` directly for `git rev-list --reverse`; it does not verify
  that `base` or `head` resolve, so a missing object produces the observed fatal
  error. Changed paths use `git diff-tree --root`, which already supports root
  commits. `validatePullRequest` calls `git merge-base` directly with no
  fallback, and `validatePushUpdates` duplicates tracking-ref/`origin/main`
  logic inline.
- `scripts/governance/validate-implementation-records.test.mjs` currently has
  no tests for `validateCommitRange` or `validatePushUpdates`; its only
  child-process mock for range paths is one `validatePullRequest` release-PR
  case using mocked `merge-base` output. It lacks missing/rewritten base,
  root-commit, head-commit fallback, and resolution failure cases.
- `scripts/release/release-workflow.test.mjs` lines 84-94 pin `release.yml`:
  the exact run string `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"`, env
  `BASE_SHA` containing `github.event.before`, env `HEAD_SHA` equal to
  `${{ github.sha }}`, and `contents: read` permissions; line 152 onward reads
  `quality.yml` for `workflow_dispatch`. Any environment or command change must
  update these assertions or preserve the pinned command shape.
- `.github/workflows/quality.yml` contains inline `git merge-base` fallback
  logic for a zero base and a `git cat-file -e` existence test, which is
  bypassed or ineffective for `push` events whose `github.event.before` is an
  absent rewrite-era commit. `pages.yml` and `release.yml` pass
  `github.event.before || github.sha` directly.
- `validatePushUpdates` already resolves zero remote SHAs from tracking refs or
  `origin/main`, but CI and PR paths duplicate separate logic; the same resolver
  must serve all entry points.
- `docs/engineering/IMPLEMENTATION_TRACEABILITY.md` lines 139-146 state that a
  new-branch push compares against the merge base with the default branch;
  this conflicts with the required all-zero-base precedence for CI and must be
  rewritten to distinguish the CI range path from the pre-push new-branch
  path.
- Note: this section 9 baseline analysis predates the recovered IMP-002
  worktree, which already contains partial resolver, test, workflow, and
  documentation changes. Where the baseline analysis differs, operate from the
  observed worktree state and align implementation to sections 7, 11, and 28.

## 10. Impact Analysis

Affected: governance validator and tests, release workflow contract test, three
CI workflows, traceability and quality documentation, distribution docs and
skills that describe commit-range validation, the implementation-traceability
skill, `AGENTS.md` statements if inaccurate, and plan guidance references.
Unaffected: React components, styles, theme tokens, showcase, package build and
publication, release metadata, dependencies, NexSignVault consumption, and
branch protection settings. Failure modes without this change: every push after
a rewrite fails CI; naive fixes could silently validate zero commits and weaken
governance.

## 11. Architecture and Design

Add one exported resolver
`resolveCommitRange(base, head, options = {})` in
`scripts/governance/validate-implementation-records.mjs` returning
`{ base, head, commits, source }` where `source` is one of `full-history`,
`range`, `merge-base`, or `head-commit`. `validateCommitRange(base, head,
options = {})` calls it and validates the returned commits against the head
tree. The resolver uses `git rev-parse --verify --quiet`, `git merge-base`,
`git show-ref`, and `git rev-list` through `spawnSync` so missing refs are
distinguished from execution failures.

Resolution precedence is exactly the section 7 order: (1) unresolved head
throws; (2) empty/omitted base is a malformed argument and throws; (3) all-zero
base validates full reachable history including root and never consults a merge
base; (4) a resolving non-zero base validates `base..head` or the head commit
when the range is empty; (5) an unresolvable non-zero base tries the merge base
with `refs/remotes/origin/<default>` then `refs/heads/<default>`, validating
`mergeBase..head` when non-empty and full reachable history including root
otherwise. Unexpected Git statuses throw with command context.

Default branch resolution is `options.defaultBranch`, then
`process.env.DEFAULT_BRANCH`, then `main`; the name is normalized and invalid
ref names throw. The CLI `range` command accepts exactly `<base> <head>` after
the optional `--`; missing, empty, or extra positional arguments fail with a
usage error, and the default branch comes from `DEFAULT_BRANCH` only (no third
positional argument). `pr <base> <head> <message-file>` and `push-range
<remote>` keep their signatures.

Share the resolver with `validatePushUpdates` (pre-resolving the zero remote SHA
via tracking ref, then merge base with the default branch, then all-zero base)
and `validatePullRequest` (resolving the PR base through the same fallback and
treating all head-tree paths as changed when no merge base exists). Do not
catch and discard Git failures.

Exact workflow contract (workflows keep required steps, permissions, pins, and
`pnpm quality` unchanged):

- `.github/workflows/quality.yml`: env `BASE_SHA: ${{ github.event.pull_request.base.sha || github.event.before || '0000000000000000000000000000000000000000' }}`,
  `HEAD_SHA: ${{ github.event.pull_request.head.sha || github.sha }}`,
  `DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}`; run
  `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"`; delete the inline shell
  block.
- `.github/workflows/pages.yml`: env `BASE_SHA: ${{ github.event.before || github.sha }}`,
  `HEAD_SHA: ${{ github.sha }}`,
  `DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}`; run
  `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"`.
- `.github/workflows/release.yml`: env `BASE_SHA: ${{ github.event.before || github.sha }}`,
  `HEAD_SHA: ${{ github.sha }}`,
  `DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}`; run
  `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"`.

`scripts/release/release-workflow.test.mjs` keeps its existing assertions and
adds `DEFAULT_BRANCH` equals `${{ github.event.repository.default_branch }}` for
`release.yml`; it also asserts that `quality.yml` and `pages.yml` pass raw
`BASE_SHA`/`HEAD_SHA`/`DEFAULT_BRANCH` values and contain no `merge-base` or
`cat-file -e` shell fallback.

## 12. Alternatives Considered

- Fixing only workflow YAML shell conditions: rejected because local hooks,
  PR validation, other workflows, and force-push shapes would still diverge.
- Treating a missing base as an empty range: rejected because it silently
  skips validation, violating governance.
- Treating an omitted or empty CLI base as all-zero: rejected because it hides
  malformed workflow input; only an explicit all-zero SHA means "no base".
- Adding an ignore list for rewrite-era commits: rejected because it weakens
  validation instead of resolving history correctly.
- Rewriting history or altering branch protections: forbidden by the objective.

## 13. Technical Decisions

The existing validator remains the single owner of range semantics; workflows
only supply event values. The resolver takes optional `options.defaultBranch`
programmatically and reads `DEFAULT_BRANCH` in CI with `main` as the final
fallback. Default-branch fallback uses `refs/remotes/origin/<default-branch>`
when present, then `refs/heads/<default-branch>`. Resolution is deterministic,
root-safe, and fail-loud; all-zero bases always mean full reachable history,
while merge-base fallback applies only to unresolvable non-zero bases and the
pre-push zero remote SHA path.

## 14. Implementation Strategy

1. Implement the exported resolver and integrate it into
   `validateCommitRange`, `validatePullRequest`, and `validatePushUpdates` using
   the exact precedence and CLI contract in section 11.
2. Update `scripts/governance/validate-implementation-records.test.mjs` with
   positive and negative cases for all specified range shapes and the CLI
   contract.
3. Simplify `quality.yml`, `pages.yml`, and `release.yml` to pass raw values
   and the default branch; update `scripts/release/release-workflow.test.mjs`
   assertions for the exact command and environment contract; preserve
   required steps, permissions, and pins.
4. Update `docs/engineering/IMPLEMENTATION_TRACEABILITY.md`,
   `docs/engineering/QUALITY_GATES.md`, `docs/engineering/IMPLEMENTATION_WORKFLOW.md`,
   `docs/distribution/SHOWCASE_DEPLOYMENT.md`, `docs/distribution/RELEASE_PROCESS.md`,
   `.github/skills/implementation-traceability/SKILL.md`,
   `.github/skills/package-release-validation/SKILL.md`, and
   `.github/skills/quality-gate-integrity/SKILL.md`; inspect `AGENTS.md`
   statements, record the verification in section 36, and edit any that are
   inaccurate.
5. Refresh and verify Graphify from the repository root: run `pnpm graphify`
   (or `graphify update .`) and then `graphify check-update .`; confirm no
   nested `*/graphify-out/` outputs exist and record the observed result in
   section 36.
6. Reconcile the stale IMP-001 section 38 wording about pending initial history
   and commit creation with the observed baseline commit and CI runs when
   recording delivery evidence.
7. Run focused tests, governance validation, lint, typecheck, tests, coverage,
   build, and `pnpm quality`; correct every finding and record evidence.
8. Commit atomically, open the PR with the required squash message, obtain
   review and CI, and leave it ready for owner-controlled manual squash merge.
   Never merge automatically; record final delivery evidence only after the
   separately invoked post-merge verification observes the merge and final
   repository state.

## 15. Atomic Commit Plan

- Commit 1: centralized validator resolution with unit tests, workflow
  simplification, updated release-workflow contract test, and docs/skills
  updated together, referencing IMP-002. One coherent commit is preferred
  because workflows, tests, and documented behavior must stay consistent.
- Commit 2 (if separated cleanly): reconcile stale IMP-001 section 38 wording
  referencing IMP-002, keeping IMP-001 status honest and each commit
  independently valid.
- The prepared IMP-002 record and CHANGELOG entry are committed with the work
  they describe.

## 16. Detailed Implementation

Implemented in the isolated worktree
`.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui` (branch
`fix/commit-range-validation-delivery`) following this plan. Realized details
from the observed staged diff:

- `scripts/governance/validate-implementation-records.mjs`:
  `runGit(arguments_)` runs Git through shell-free `spawnSync` and captures
  status/stdout/stderr; `gitCommandFailure(result, command)` formats unexpected
  failures with the failing command and diagnostic; `normalizeDefaultBranch(
explicitDefaultBranch)` selects `options.defaultBranch`, then
  `process.env.DEFAULT_BRANCH`, then `main`, strips `refs/heads/`, and rejects
  unsafe ref names; `resolveCommitSha(revision, label)` verifies a revision with
  `git rev-parse --verify --quiet <revision>^{commit}` (status 0/1 only
  tolerated); `refExists(ref)` uses `git show-ref --verify --quiet`;
  `findMergeBaseCommit(first, second)` uses `git merge-base`;
  `listRangeCommits(revisionOrRange)` uses `git rev-list --reverse` and throws
  on any nonzero status. Exported `resolveCommitRange(base, head, options = {})`
  returns `{ base, head, commits, source, defaultBranch, reference? }` with
  sources `range`, `head-commit`, `merge-base`, and `full-history` in the
  section 7 precedence: empty/omitted base or head throws; unresolvable head
  throws; all-zero base validates full reachable history including the root
  commit without consulting a merge base; a resolving non-zero base validates
  `base..head` and falls back to the head commit when that range is empty; an
  unresolvable non-zero base tries `refs/remotes/origin/<default>` then
  `refs/heads/<default>`, validates `mergeBase..head` when non-empty, and
  otherwise validates full reachable history. Option-aware
  `validateCommitRange(base, head, options = {})` validates the resolved commits
  against the head tree. `validatePullRequest` reuses the same resolver and
  treats every head-tree path as changed when no merge base exists;
  `validatePushUpdates` and `resolvePushBase` share the resolver, resolving a
  zero remote SHA from `refs/remotes/<remote>/<branch>`, then the default-branch
  merge base, then passing an all-zero base. The CLI `range` command requires
  exactly two non-empty positional arguments after the optional `--` and reads
  the default branch from `DEFAULT_BRANCH` only.
- `scripts/governance/validate-implementation-records.test.mjs`: positive and
  negative regression coverage for all section 28 cases (head resolution
  failure, all-zero full history without merge-base calls, missing/rewritten
  base default-branch fallback, empty merge-base range and no-merge-base
  full-history fallback, base equal to head head-commit fallback, unrelated
  base, new-branch and ordinary pushes, pull-request merge-base and
  all-head-paths fallback, squash messages, invalid commit findings,
  unexpected Git status and `rev-list` failures, default-branch selection and
  invalid ref rejection, and CLI argument/default-branch contract).
- `.github/workflows/quality.yml`, `.github/workflows/pages.yml`, and
  `.github/workflows/release.yml`: inline shell range resolution removed; each
  passes raw `BASE_SHA`, `HEAD_SHA`, and
  `DEFAULT_BRANCH: ${{ github.event.repository.default_branch }}` to
  `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"` with existing steps,
  permissions, and pinned actions preserved.
- `scripts/release/release-workflow.test.mjs`: pins the exact command and
  environment contract for the three workflows and asserts that no
  `merge-base` or `cat-file -e` shell fallback remains.
- Documentation, skills, and root Graphify artifacts updated per section 17;
  no `AGENTS.md` range statement required an edit.

## 17. Affected Files and Modules

- `scripts/governance/validate-implementation-records.mjs`: exported
  `resolveCommitRange`, option-aware `validateCommitRange`, shared resolution
  across `range`, `pr`, and `push-range`, strict CLI contract.
- `scripts/governance/validate-implementation-records.test.mjs`: positive and
  negative regression tests for all range shapes and the CLI contract.
- `scripts/release/release-workflow.test.mjs`: keep existing `release.yml`
  command/env assertions and add `DEFAULT_BRANCH` plus `quality.yml`/`pages.yml`
  raw-value and no-shell-fallback assertions.
- `.github/workflows/quality.yml`, `.github/workflows/pages.yml`,
  `.github/workflows/release.yml`: pass raw event values and default branch;
  remove inline resolution.
- `docs/engineering/IMPLEMENTATION_TRACEABILITY.md` (new-branch/merge-base
  wording at lines 139-146), `docs/engineering/QUALITY_GATES.md` (range wording
  at lines 57-64), `docs/engineering/IMPLEMENTATION_WORKFLOW.md`: document the
  centralized resolution contract.
- `docs/distribution/SHOWCASE_DEPLOYMENT.md` (line 64),
  `docs/distribution/RELEASE_PROCESS.md` (lines 141 and 229): verify and update
  commit-range validation descriptions.
- `.github/skills/implementation-traceability/SKILL.md`,
  `.github/skills/package-release-validation/SKILL.md` (line 47),
  `.github/skills/quality-gate-integrity/SKILL.md` (line 39): skill guidance.
- `AGENTS.md` and applicable nested `AGENTS.md`: inspect range statements,
  record whether each remains accurate in section 36, and update only those
  found inaccurate.
- `docs/implementation-plan/001-engineering-baseline.md`: reconcile stale
  section 38 wording when delivery evidence is recorded, without changing its
  honest lifecycle status.
- `docs/implementation-plan/002-harden-commit-range-validation-after-history-reset.md`
  and `CHANGELOG.md`: record and planning entry.
- `graphify-out/` artifacts: refresh through `pnpm graphify` (or
  `graphify update .`) and verify with `graphify check-update .` when source
  relationships change; keep the root output canonical and never add nested
  `*/graphify-out/` trees.

## 18. Public API and Contract Changes

No component or package public API changes. The governance CLI `pnpm
lint:commits -- <base> <head>` keeps exactly two positional arguments and reads
the default branch from `DEFAULT_BRANCH` (fallback `main`); extra, missing, or
empty positional arguments fail with usage errors. Programmatic callers use
`validateCommitRange(base, head, options)` / `resolveCommitRange(base, head,
options)` with `options.defaultBranch`. Invalid input fails with actionable
diagnostics instead of raw Git fatal output.

## 19. Dependencies

No new dependencies. Uses existing Git subprocesses and Node/ Vitest tooling.

## 20. Data and State Changes

No application data or persisted state changes.

## 21. Security Considerations

Validation remains strict and fail-closed; resolution never skips commits or
swallows Git failures. Workflow permissions and pinned actions stay minimal
and unchanged.

## 22. Performance Considerations

Range resolution adds a bounded number of Git queries per invocation. Full
history fallback occurs when the base is all-zero or missing/rewritten; each
commit still uses existing validation logic.

## 23. Accessibility Considerations

No UI changes.

## 24. Internationalization Considerations

No locale changes.

## 25. Theme and UI/UX Considerations

No visual changes.

## 26. Error Handling

Unresolvable head, unexpected Git status other than missing ref (including any
`rev-list` failure), malformed arguments, and an omitted or empty base throw
descriptive errors with failing Git command context and exit nonzero. An
omitted or empty base is never interpreted as all-zero. Existing per-commit
findings continue to use short SHA prefixes. Missing non-zero base refs are
resolved by the documented fallback rather than fatal output, and no resolved
range may be empty.

## 27. Edge Cases

- Root commit with no parent (`diff-tree --root` and full-history rev-list).
- `BASE_SHA` all zeros on a new branch, push, or workflow dispatch: validate
  full reachable history including the root commit; merge base is not
  consulted.
- Omitted or empty base argument: malformed input error, not full history.
- `BASE_SHA` non-zero and absent from the object database after
  force-push/history reset: merge-base fallback with default branch; when the
  merge base exists and `mergeBase..head` is non-empty, validate that range.
- Non-zero missing base with no default-branch ref, no merge base, or an empty
  `mergeBase..head`: validate full reachable history including root.
- Base that resolves but is unrelated to head; `base..head` yields head history
  and is validated.
- Base equals head or base descends from head: empty range validates the head
  commit itself, never silently passes.
- Multiple roots in an unrelated-history fetch: validate every reachable
  commit.
- Pre-push branch deletion (all-zero local SHA) is skipped as no commits are
  pushed; new-branch push (all-zero remote SHA) resolves tracking ref, then
  merge base with the default branch, then full history including root.
- Pull request whose base cannot resolve uses the same merge-base fallback;
  when no merge base exists at all, every head-tree path is treated as changed.
- Ordinary push, PR base/head, and squash merge message shapes remain
  validated by the same traceability rules.

## 28. Unit Testing Strategy

Extend `scripts/governance/validate-implementation-records.test.mjs` (which
currently has no `validateCommitRange` or `validatePushUpdates` tests) with
mocks around `spawnSync`/`execFileSync` for positive and negative cases:
all-zero base validates full history including root and does not call
`merge-base`; empty/omitted base throws malformed input; missing non-zero base
uses default-branch merge base; missing base with no merge base or default ref
validates full history including root; missing base with empty `mergeBase..head`
validates full history including root; base resolves to head validates the head
commit and does not pass empty; unrelated base validates head history; new
branch push resolves tracking/merge-base then fallback; ordinary push uses
ancestor base; PR merge-base resolution, missing-base fallback, no-merge-base
all-paths handling, and squash message validation; missing head, rev-list
failure, and unexpected Git status throw; an invalid commit inside a resolved
range still produces findings; explicit `options.defaultBranch`, `DEFAULT_BRANCH`
environment, `main` fallback, and invalid branch rejection; CLI missing/extra
argument and default-branch environment contract.

Update `scripts/release/release-workflow.test.mjs`: keep the exact `release.yml`
command `pnpm lint:commits -- "$BASE_SHA" "$HEAD_SHA"` and existing env
assertions, add `DEFAULT_BRANCH` equals
`${{ github.event.repository.default_branch }}`, and assert `quality.yml` and
`pages.yml` pass `BASE_SHA`, `HEAD_SHA`, and `DEFAULT_BRANCH` env values with no
inline `merge-base`/`cat-file -e` shell resolution. Keep existing tests passing
and maintain or raise coverage.

## 29. Actual Unit Test Results

2026-12-28: In the isolated worktree
`.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui` (branch
`fix/commit-range-validation-delivery`, HEAD
`5b4fd19a89bf24817ab81e3b6c374806fe320938`), independent review and canonical
quality validation observed `pnpm exec vitest run
scripts/governance/validate-implementation-records.test.mjs
scripts/release/release-workflow.test.mjs` — exit 0; 2 test files passed, 63
tests passed (centralized commit-range resolver/validator regression cases and
the workflow contract cases). `pnpm implementation:validate` — exit 0
("Implementation traceability checks passed."). Full `pnpm quality`
test:coverage run passed 77 test files / 487 tests; `docs:check` README tests
passed 1 file / 11 tests.

## 30. Quality Gate Results

2026-12-28: Local canonical validation and independent implementation review
completed in the isolated worktree
`.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui` (branch
`fix/commit-range-validation-delivery`, HEAD
`5b4fd19a89bf24817ab81e3b6c374806fe320938`):

- Independent implementation review (architecture, security, quality,
  traceability, documentation) — approved with no blocking findings: reviewed
  the staged diff (fail-closed centralized resolver, shared pre-push and
  pull-request resolution, thin workflow YAML, aligned docs and skills,
  root-only Graphify refresh); no suppressions or `--no-verify` usage.
- `pnpm quality` — exit 0: lint (`lint:governance` traceability passed,
  `check:release`, `check:workflows`, script organization, source comments,
  stylelint, theme tokens, dependency-cruiser architecture, `lint:docs`, ESLint
  `--max-warnings=0`), typecheck, `test:coverage` (77 files / 487 tests;
  coverage 94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines),
  `docs:check` (README tests 1 file / 11 tests), `format:check`,
  `build:showcase`, `verify:showcase`, `build`, `package:verify` (58 production
  files), and isolated `verify:consumer` all passed.
- Graphify maintenance — root `graphify-out/` refreshed and verified with
  `graphify check-update .` exit 0; no nested `*/graphify-out/` directories
  exist.
- `AGENTS.md` inspection — root and nested `AGENTS.md` files contain no stale
  commit-range resolution statements requiring edits; referenced governance and
  lifecycle guidance remains accurate.
- Pending delivery actions (`AWAITING_DELIVERY`): atomic Conventional Commits
  through the real Husky hooks (never `--no-verify`), push of
  `fix/commit-range-validation-delivery`, independent pull request creation with
  the required squash message, independent PR review, required GitHub Actions
  checks, owner-controlled manual squash merge, and separate post-merge
  verification. Commit SHAs beyond the baseline, PR URL, CI run IDs, and merge
  evidence are not claimed until observed.

## 31. Migration and Compatibility

No consumer migration. Existing CLI usage remains valid; workflows adapt in
the same change. No release or package version change.

## 32. Rollback Strategy

Revert the change through a new commit or pull request; never rewrite history.
Branch protections stay intact.

## 33. Risks and Mitigations

- Risk: fallback masks broken ranges. Mitigation: all-zero bases deliberately
  validate full history; only unresolvable non-zero bases and pre-push zero
  remote SHAs fall back; every resolution must include real commits; negative
  tests assert findings still fail and parsing errors throw.
- Risk: workflow edits weaken gates. Mitigation: keep required steps,
  permissions, pinned actions, and run `pnpm quality` unchanged, and enforce the
  exact command/env contract in `release-workflow.test.mjs`.
- Risk: mock-only tests miss real Git behavior. Mitigation: include Git
  integration-style tests using temporary repositories if existing test style
  supports it, and validate against this repository's actual history and local
  rewritten-history scenarios.

## 34. Known Limitations

No historical commits are rewritten or ignored; full-history fallback may
validate more commits after a rewrite, which is intentional. The IMP-003
vendor-neutral agent-asset migration is preserved outside this branch for a
future independent delivery; this IMP-002 change targets the baseline
`.github/skills/` layout and must not absorb IMP-003 paths. Shared manual-merge
FlowGraph statement updates are retained as part of the manual-merge lifecycle
alignment. Remote delivery requires GitHub permissions, required CI and
owner-controlled manual merge beyond local runtime.

## 35. Implementation Deviations

- Delivery-hook compatibility: the pre-commit hooks run in linked worktrees with inherited `GIT_*` variables set by Git. During real hook execution the affected-validation fixture tests resolved the parent repository's `origin/main` instead of the temporary fixture baseline. `scripts/shared/affected-module-validation.mjs` and its fixture helpers now remove inherited `GIT_*` variables before running Git against explicit working directories; no validation was skipped or weakened.

## 36. Implementation Progress

2026-12-28: Created IMP-002 plan and CHANGELOG entry; implementation pending.
2026-12-28: Revised plan after independent review: resolved all-zero vs
new-branch precedence, corrected existing test baseline, defined the workflow
CLI contract, listed explicit documentation and `AGENTS.md` verification
targets, and added required delivery evidence fields.
2026-12-28: Recovered IMP-002 working tree after interrupted implementation:
verified a recovery snapshot outside the repository, classified every changed
file and mixed diff hunk, isolated IMP-002 only on this branch, and preserved
IMP-003 vendor-neutral agent-asset changes separately for a future delivery.
Shared manual-merge FlowGraph statement updates in `AGENTS.md` remain with this
governance change. Revised delivery wording for owner-controlled manual merge
and separate post-merge verification; plan path references target the baseline
`.github/skills/` layout and exclude IMP-003.
2026-12-28: Revised plan after independent review: noted that section 9 baseline
analysis predates the recovered worktree (the recovered validator and tests
already exist and focused tests currently fail), and required replacing the
CHANGELOG `Planned:` entry with actual outcome evidence during implementation.
2026-12-28: Revised plan after independent architecture review: added Graphify
maintenance requirements to sections 7, 8, 14, 17, 30, and 39 (refresh root
`graphify-out/` with `pnpm graphify`/`graphify update .`, verify with
`graphify check-update .`, forbid nested `*/graphify-out/` outputs).
Implementation must record the observed Graphify refresh/check evidence in this
section.
2026-12-28: Independent architecture, security, and quality plan reviews
approved the IMP-002 plan with no blocking findings, and plan-review integration
confirmed both repository plans approved with no scope changes. Transitioned
status from `PLANNED` to `IN_PROGRESS` on the isolated branch
`fix/commit-range-validation-delivery` after the approvals; implementation has
not started in this node.
2026-12-28: Completed implementation in the isolated worktree after the
FlowGraph Ralph-Coordinator node exhausted its step budget on reconnaissance.
Exported `main(arguments_)` for testing; fixed test harness ref resolution,
the PR environment fallback scenario, legacy PR `rev-list` mocking, and
resolved local head handling in pre-push new-branch merge-base lookup. Focused
governance and workflow contract tests passed (2 files / 63 tests).
`pnpm quality` passed with full lint, typecheck, coverage (77 files / 487
tests; 94.84/88.33/97.89/94.89), documentation, formatting, showcase, package,
and isolated-consumer gates. `pnpm graphify` and `pnpm graphify:check` exited
0 with root-only `graphify-out/`; root and nested `AGENTS.md` files were
inspected and no commit-range statements required edits. Status advanced to
`LOCALLY_VALIDATED`; commits, PR, CI, and delivery evidence remain pending.
2026-12-28: Delivery preparation in the owned isolated worktree
`.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui` (branch
`fix/commit-range-validation-delivery`, HEAD
`5b4fd19a89bf24817ab81e3b6c374806fe320938`): independent implementation
architecture, security, and skills/traceability/documentation reviews approved
with no blocking findings; canonical `pnpm quality` re-run exited 0 (77 test
files / 487 tests; coverage 94.84/88.33/97.89/94.89; package and isolated
consumer verified). Record updated with observed current-worktree evidence
(sections 16, 29, 30, 38), stale IMP-001 section 38 wording reconciled
referencing IMP-002, and status advanced `LOCALLY_VALIDATED` ->
`AWAITING_DELIVERY` with pending commit, push, pull request, PR review,
required CI checks, owner manual merge, and post-merge verification actions.

2026-12-28: Delivery pre-commit hook exposed inherited `GIT_*` variables in the linked worktree causing affected-validation fixture resolutions to observe the parent repository. Isolated Git environment handling in the affected-validation helper and its fixture tests; focused tests pass with hook-style `GIT_DIR`/`GIT_WORK_TREE` set, and canonical quality was re-run after the change.

## 37. Related Resources

[Implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md),
[quality gates](../engineering/QUALITY_GATES.md),
[implementation workflow](../engineering/IMPLEMENTATION_WORKFLOW.md),
[implementation-traceability skill](../../.github/skills/implementation-traceability/SKILL.md),
NexSignVault cross-repository record `nexsignvault/frontend:IMP-002`.

## 38. Final Outcome

AWAITING_DELIVERY: centralized commit-range resolution, regression tests,
workflow and documentation updates are implemented in the isolated worktree
`.worktrees/run_00my7rwq7a_0cdaae040619/nex-ui` on branch
`fix/commit-range-validation-delivery` (HEAD
`5b4fd19a89bf24817ab81e3b6c374806fe320938` plus the staged IMP-002 changes),
independently reviewed with no blocking findings and validated locally (`pnpm
quality` exit 0; 77 test files / 487 tests). Pending delivery actions: create
atomic Conventional Commits with `Implementation: IMP-002` trailers through the
real Husky hooks, push the feature branch, open an independent pull request
with the required squash message, complete independent PR review and the
required GitHub Actions checks, and leave it ready for owner-controlled manual
squash merge. The record remains `AWAITING_DELIVERY`; the PR URL, commit SHAs,
CI run IDs, squash merge SHA, post-merge verification, final `main` SHA, and
final repository state will be recorded only from observed evidence.

## 39. Validation Plan

1. Run focused governance tests:
   `pnpm exec vitest run scripts/governance/validate-implementation-records.test.mjs`
   and verify positive and negative cases for every range shape listed in
   section 28.
2. Run the workflow contract tests:
   `pnpm exec vitest run scripts/release/release-workflow.test.mjs` and verify
   the exact `quality.yml`, `pages.yml`, and `release.yml` command/env
   assertions.
3. Exercise CLI behavior against this repository and temporary histories for
   malformed arguments, missing base, rewritten base, new branch, root commit,
   PR, and squash merge cases, including `DEFAULT_BRANCH` environment handling.
4. Run `pnpm implementation:validate` and `pnpm lint:governance`.
5. Run `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm test:coverage`,
   `pnpm build`, and full `pnpm quality`.
6. Verify workflow YAML syntax/action pins and that mandatory quality checks
   remain unchanged; update the explicit docs and skills in section 17, inspect
   `AGENTS.md` statements and record their verification, and validate their
   checks.
7. Refresh and verify Graphify from the repository root: run `pnpm graphify`
   (equivalently `graphify update .`) followed by `graphify check-update .`;
   both must exit 0 with current root `graphify-out/` artifacts and no nested
   `*/graphify-out/` trees, and record the observed result in section 36.
8. Record actual commands and results in sections 29 and 30, including all
   required local evidence and the PR's required CI results; deliver via atomic
   commits and a pull request for owner-controlled manual squash merge, keep
   the record `AWAITING_DELIVERY`, and only after the owner manually merges and
   a separately invoked post-merge verification records the squash SHA,
   post-merge results, final `main` SHA and final repository state mark it
   `COMPLETED`; reconcile stale IMP-001 section 38 wording with that delivery
   evidence.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [x] 3. Implement the changes.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [ ] 12. Create atomic Conventional Commits.
