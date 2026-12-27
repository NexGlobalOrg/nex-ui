---
id: IMP-0101
title: "Release workflow pull request authentication"
repository: nex-ui
area: "release-automation"
type: "governance"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0054", "IMP-0055"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0101 — Release workflow pull request authentication

## 1. Executive Summary

The Release workflow's `plan` job could not create or update the Release
Please pull request because GitHub Actions tokens were not permitted to create
pull requests: the organization workflow-permission policy disabled
`can_approve_pull_request_reviews`, and the repository inherited that policy.
The fix enables the documented organization and repository workflow setting so
the built-in short-lived `GITHUB_TOKEN` can open release pull requests while
each job keeps its minimal declared permissions, and it records the reasoning,
alternatives, and static workflow checks.

## 2. Background and Context

`.github/workflows/release.yml` runs `quality` then `plan` on pushes to `main`.
`plan` runs `pnpm release:plan` with
`GITHUB_TOKEN: ${{ secrets.RELEASE_PLEASE_TOKEN || github.token }}` and
repository permissions `contents: write`, `issues: write`, and
`pull-requests: write`. Release Please creates or updates the release pull
request through the REST pull-request API. `main` is protected by a ruleset
that requires pull requests, linear history, and the `quality`,
`Analyze JavaScript and TypeScript`, and `CodeQL` checks with no bypass actors.

## 3. Problem Statement

Run 52132829800 (job 161206258325) failed in "Determine next semantic version"
with `GitHub Actions is not permitted to create or approve pull requests`, so no
release pull request was ever created and the release flow cannot proceed. The
same failure happened on every earlier `main` push.

## 4. Motivation

Releases must flow through the protected pull-request path using short-lived,
least-privilege credentials, without long-lived personal access tokens, without
weakening branch protection, and without publishing anything until the separate
semantic versioning mismatch is corrected.

## 5. Objectives

Identify the policy layer that blocks pull-request creation; enable the
documented setting at the smallest scope that works; keep workflow permissions
minimal and statically validated; document the requirement and alternatives;
verify by running the workflow on `main` and observing a created release pull
request.

## 6. Non-Objectives

Do not publish a package, tag a release, or correct the `.release-please-manifest.json`
version mismatch here; do not add repository secrets or personal access tokens;
do not add automated pull-request approval; do not change rulesets or required
checks.

## 7. Requirements

Release pull-request creation must use a short-lived repository-scoped token,
workflow jobs keep explicit minimal `permissions`, `main` protections stay
unchanged, and documentation states the required organization and repository
settings.

## 8. Acceptance Criteria

Organization and repository workflow permissions allow Actions to create pull
requests while `default_workflow_permissions` stays `read`; the Release
workflow creates the Release Please pull request; workflow configuration checks
cover the authentication and job-permission contract; `pnpm quality` passes.

## 9. Existing Implementation Analysis

`gh api orgs/NexGlobalOrg/actions/permissions/workflow` returned
`{"default_workflow_permissions":"read","can_approve_pull_request_reviews":false}`;
the repository reported the same values. A repository-level `PUT` to enable the
setting returned HTTP 409: `The organization does not allow GitHub Actions to
create or approve pull requests`. No repository secrets and no GitHub App
installation exist in the organization.

## 10. Impact Analysis

Organization workflow policy, repository workflow policy, release
documentation, the package-release governance skill, `AGENTS.md`, workflow
configuration tests, `CHANGELOG.md`, and this record. No source code changes.

## 11. Architecture and Design

Use the built-in per-run `GITHUB_TOKEN` with pull-request write permission in
the two jobs that need it, enabled by the documented organization and
repository setting. The optional `RELEASE_PLEASE_TOKEN` secret remains the
supported path for a narrower fine-grained token or a GitHub App installation
token, so the organization can migrate without workflow changes.

## 12. Alternatives Considered

A long-lived fine-grained personal access token secret was rejected as an
unnecessary long-lived credential; a GitHub App installation token is the
narrowest option but the organization has no installed app and app registration
requires an interactive manifest flow; disabling branch protection was rejected
because required checks and linear history must remain.

## 13. Technical Decisions

Enable `can_approve_pull_request_reviews` in the organization policy and in the
repository policy while keeping `default_workflow_permissions` at `read`, so
each workflow must still request permissions explicitly. No workflow approves
pull requests.

## 14. Implementation Strategy

Apply the two policy settings, document the requirement and alternatives, add
static workflow-contract tests, run the canonical quality pipeline, merge
through a pull request, and verify release pull-request creation on `main`.

## 15. Atomic Commit Plan

One commit: `ci(release): enable protected pull request creation`.

## 16. Detailed Implementation

Documentation names the exact organization and repository setting, the required
job permissions, the token fallback order, and the verification procedure.
Workflow tests assert the token expression, the plan and finalize permissions,
and the absence of approval steps.

## 17. Affected Files and Modules

`docs/distribution/RELEASE_PROCESS.md`,
`.github/skills/package-release-validation/SKILL.md`, `AGENTS.md`,
`scripts/release-workflow.test.mjs`, `CHANGELOG.md`, this record, and
GitHub organization and repository Actions settings.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

Organization and repository Actions workflow permissions now allow pull-request
creation by `GITHUB_TOKEN`; default workflow permissions remain `read`.

## 21. Security Considerations

The token stays short-lived and repository-scoped, jobs keep explicit minimal
permissions, no secret is added, `main` protections are unchanged, and no
workflow approves pull requests. Enabling the organization setting allows any
organization repository workflow that requests `pull-requests: write` to create
pull requests.

## 22. Performance Considerations

None.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

The previously reported failure is now prevented by the policy change; the
workflow keeps failing loudly when a token cannot create the pull request.

## 27. Edge Cases

Dry-run dispatch keeps `has_release` false and avoids publication; a missing
`RELEASE_PLEASE_TOKEN` falls back to `github.token`; release candidates skip
pull-request creation.

## 28. Unit Testing Strategy

Vitest workflow-contract tests parse `.github/workflows/release.yml` and assert
the token expression, job permissions, and that no step approves pull requests.

## 29. Actual Unit Test Results

Record the final command and result here when the implementation completes.

## 30. Quality Gate Results

Record canonical `pnpm quality` results here when the implementation completes.

## 31. Migration and Compatibility

No migration; existing workflow fallback behaviour is preserved.

## 32. Rollback Strategy

Revert the record and documentation commit and set the organization and
repository `can_approve_pull_request_reviews` values back to `false`.

## 33. Risks and Mitigations

Risk: organization-wide capability is broader than one repository — mitigated by
minimal job permissions, no approval steps, and the documented GitHub App or
fine-grained token alternative for narrower scope.

## 34. Known Limitations

The organization policy applies to every organization repository; the separate
`.release-please-manifest.json` version mismatch still blocks publication.

## 35. Implementation Deviations

Record any deviation from this plan.

## 36. Implementation Progress

2026-12-27: Root cause identified; settings applied; documentation, tests, and
record prepared; verification pending.

## 37. Related Resources

`.github/workflows/release.yml`, `docs/distribution/RELEASE_PROCESS.md`,
IMP-0054, IMP-0055, run 52132829800.

## 38. Final Outcome

Pending verification of release pull-request creation after the policy change.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/release-workflow.test.mjs`,
`pnpm implementation:validate`, and `pnpm quality`; confirm the organization and
repository workflow permissions; trigger the Release workflow on `main` and
verify that the Release Please pull request is created without publishing.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Settings investigated. 3. Record and changelog
   created. 4. Policy settings applied. 5. Documentation and tests updated.
2. Focused tests run. 7. Full `pnpm quality` run. 8. Pull request opened and
   merged. 9. Release workflow verified. 10. Evidence recorded.
