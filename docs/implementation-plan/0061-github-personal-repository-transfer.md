---
id: IMP-0061
title: "GitHub personal repository transfer to nex organization"
repository: nex-ui
area: "github-organization"
type: "governance"
status: BLOCKED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0057"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0061 — GitHub personal repository transfer to nex organization

## 1. Executive Summary

Inventory every repository owned by the authenticated personal account
`GabrielAlmeidaFlores`, identify transfer-sensitive settings and integrations,
and prepare a native GitHub repository-transfer plan into the requested `nex`
organization. Execution is blocked: `nex` is an existing GitHub user account,
not an organization; the authenticated CLI token lacks `admin:org`; and the
required user confirmation before transfers has not been given. No repository
was transferred, deleted, recreated, or modified.

## 2. Background and Context

The authenticated GitHub account is `GabrielAlmeidaFlores` (user ID 186773289).
A read-only inventory found 28 repositories owned by that account: 22 public and
6 private, none archived, including one fork (`Flowise`) and one special
profile repository (`GabrielAlmeidaFlores/GabrielAlmeidaFlores`).

The requested target organization `nex` does not exist:
`https://github.com/nex` resolves to an existing user account with ID 17336, and
`GET /orgs/nex` returns 404. The previous organization-creation task was stopped
for the same availability conflict and no alternative organization was created
without approval.

## 3. Problem Statement

Repositories cannot be transferred to a nonexistent organization, and the
required confirmation gate has not been satisfied. Additionally, the current
token scopes are `admin:public_key`, `delete_repo`, `gist`, `read:org`, `repo`,
and `workflow`; they do not include `admin:org`, and package inventory APIs
return 403 without `read:packages`. Executing transfers without resolving these
conditions would violate the requested confirmation, security, and ownership
requirements.

## 4. Motivation

A complete inventory and blocker record protects private repositories,
release assets, automation credentials, branch protections, rulesets, webhooks,
and external deployments before a native repository transfer. It ensures the
migration uses GitHub's native transfer path and preserves supported history,
issues, pull requests, releases, stars, forks, permissions, and integrations.

## 5. Objectives

- Verify the target organization exists and the authenticated user owns it.
- Inventory every personal repository, including public, private, and archived
  repositories.
- Identify packages, releases, Actions, secrets, environments, branch
  protections, rulesets, webhooks, Pages, deploy keys, and other integrations.
- Identify transfer restrictions, special repositories, and naming concerns.
- Request and obtain explicit confirmation before executing any transfer.
- Transfer repositories only through GitHub's native transfer mechanism and
  verify each result afterward.

## 6. Non-Objectives

- Do not create an organization or choose an alternative name without approval.
- Do not transfer, delete, archive, recreate, mirror, or copy repositories yet.
- Do not migrate Git history by clone/copy or recreate repositories.
- Do not expose private repositories or change visibility.
- Do not delete or rotate secrets, webhooks, releases, rulesets, or original
  resources.
- Do not enable paid features or bypass security protections.
- Do not modify personal account settings.

## 7. Requirements

- Target must be an existing organization named `nex` (or an explicitly approved
  alternative) owned by the personal account.
- Inventory must include all repositories regardless of visibility/archive state.
- Inventory must cover packages, releases, Actions, secrets, environments,
  branch protections, rulesets, webhooks, Pages, deploy keys, and external
  integrations.
- Present inventory and request confirmation before any transfer.
- Use GitHub native repository transfer; no recreation or history copying.
- Preserve names, visibility, history, branches, tags, releases, issues, pull
  requests, stars, forks, and supported settings.
- Verify permissions, security settings, and integrations after each transfer.
- Never delete original resources or expose private repositories.

## 8. Acceptance Criteria

1. `nex` organization existence, ownership, plan, and permissions are verified
   (or an explicitly approved organization name is supplied).
2. Complete repository inventory is recorded and confirmed by the user.
3. All transfer-sensitive resources and restrictions are identified.
4. Native transfers execute only after explicit confirmation; each transfer is
   verified for permissions, visibility, history, branches/tags/releases,
   issues/PRs, stars/forks, Actions/secrets/environments, branch protections,
   rulesets, webhooks, Pages, packages, and external integrations.
5. Final report includes migration status and new URL for every repository.
6. No original resource is deleted, no private repository is exposed, and no
   protection or paid feature is bypassed/enabled.

## 9. Existing Implementation Analysis

### Account and organization state

- Authenticated account: `GabrielAlmeidaFlores` (`User`, ID `186773289`).
- User organizations: `Perfometrics`.
- `GET /orgs/nex`: `404 Not Found`; `nex` is an existing user account ID
  `17336` (`https://github.com/nex`).
- CLI scopes: `admin:public_key`, `delete_repo`, `gist`, `read:org`, `repo`,
  `workflow`; no `admin:org` or `read:packages`.
- GitHub Packages API queried for npm/container/maven returned 403 due missing
  `read:packages`.

### Complete repository inventory (28 repositories)

All repositories are active/not archived; none are templates.

| Repository                          | Visibility | Default | Notable inventory                                                                                                                                   |
| ----------------------------------- | ---------- | ------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Atlas-Hub-V2                        | public     | master  | 2 workflows (Deploy — Dev, Deploy — Prod); secrets: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY                                                        |
| Atlas-Hub-Wpp-Connector             | public     | master  | 3 workflows (Deploy — Dev, Deploy — Prod, Quality); secrets: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY                                               |
| AWS-CloudOps-Engineer-Associate-Doc | public     | main    | none detected                                                                                                                                       |
| Database-Migration-Manager          | public     | main    | none detected                                                                                                                                       |
| DB-Term                             | public     | main    | none detected                                                                                                                                       |
| Docker-Observability-Stack          | public     | main    | none detected                                                                                                                                       |
| Docker-Registry-Easy-Setup          | public     | main    | none detected                                                                                                                                       |
| Flowise                             | public     | main    | fork repository; none detected                                                                                                                      |
| GabrielAlmeidaFlores                | public     | main    | special profile repository; 1 workflow (generate animation)                                                                                         |
| Geisa-Portfolio                     | public     | main    | 1 webhook (amplify-webhooks.us-east-1.amazonaws.com, push, active)                                                                                  |
| go-cnis-toolkit                     | private    | main    | none detected                                                                                                                                       |
| HTTP-CLI                            | public     | master  | 7 releases (v1.0.0–v1.0.5, including 2 draft entries), 5 tags; 2 workflows (Release, Dependency Graph)                                              |
| Kyber-Solucoes-LP                   | public     | main    | 1 webhook (amplify-webhooks.us-east-1.amazonaws.com, push, active)                                                                                  |
| Latox-LP                            | private    | main    | 1 workflow (Azure Static Web Apps CI/CD); secret: AZURE_STATIC_WEB_APPS_API_TOKEN_HAPPY_GRASS_02B8B3B0F                                             |
| Lazygit-Configuration               | public     | main    | none detected                                                                                                                                       |
| My-Automations                      | private    | main    | 8 workflows (News reusable variants and CI); secrets: GEMINI_API_KEY, MESSAGING_CHAT_ID, MESSAGING_TOKEN                                            |
| My-Portfolio                        | public     | main    | 2 workflows; secret GH_TOKEN; environment github-pages; webhook amplify-webhooks.us-east-1.amazonaws.com; GitHub Pages built                        |
| nestjs-project-template             | private    | main    | 4 workflows (CI/CD, PR Workflow)                                                                                                                    |
| nex-ui                              | public     | main    | 4 workflows (CodeQL, Quality, Release, Dependabot Updates); protected branch main; active ruleset Protect main                                      |
| nexsignvault                        | public     | none    | none detected; no default branch visible in remote state                                                                                            |
| PULSE-IPS                           | public     | main    | 2 workflows (PR Quality Check, Production Deploy); secrets: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY                                                |
| Senior-Software-Architect-Roadmap   | public     | main    | none detected                                                                                                                                       |
| Syntonia                            | public     | main    | 2 workflows (Deploy)                                                                                                                                |
| Syntonia-LP                         | private    | main    | none detected                                                                                                                                       |
| Term-Config                         | public     | main    | none detected                                                                                                                                       |
| ToolWright                          | public     | main    | 7 releases (v0.1.0–v0.4.0), 7 tags; 3 workflows (release, upstream-drift, ci)                                                                       |
| Wedding-Invite                      | public     | main    | none detected                                                                                                                                       |
| Xcheck-Portal-Ativacao              | private    | main    | 1 workflow (Azure Web App deploy); secret AZUREAPPSERVICE_PUBLISHPROFILE_E2DAB12898E54D18981ABD5C826E975B; active ruleset Main - Restrict Deletions |

Inventory notes:

- All repositories report Actions enabled with `allowed_actions: all` and
  `sha_pinning_required: false`.
- No deploy keys were detected. No other Pages sites were detected.
- GitHub Packages inventory could not be listed due missing `read:packages`;
  package ownership/visibility must be verified separately before/after
  transfer.
- GitHub App installation inventory is not exposed by the inspected user-token
  endpoints; review repository Settings integrations manually before transfer.
- All private repositories are listed above; no visibility change is planned.

## 10. Impact Analysis

No changes have been made. A future transfer would affect repository ownership,
URLs, Actions permissions/secrets, environments, Pages, webhooks, package owner
links, branch protections/rulesets, and external deployment credentials for all
28 repositories. Private repositories must remain private throughout.

## 11. Architecture and Design

The migration will use GitHub's native repository transfer API/UI for each
repository after target organization verification and explicit confirmation.
Each transfer will be followed by read-back verification of the repository
response, visibility, default branch, branch/tag/release state, Actions
workflows, secrets names, environments, branch protections, rulesets, webhooks,
deploy keys, Pages, and package associations. No clone/copy/recreation path is
used.

## 12. Alternatives Considered

- Recreate repositories by push/mirror: rejected; explicitly prohibited and
  loses issues/PRs/releases/integrations.
- Transfer before organization exists/approval: rejected; target unavailable and
  confirmation required.
- Transfer only public repositories: rejected; user requested all repositories
  and private inventory is included.
- Delete or rotate secrets/webhooks during transfer: rejected; must inventory
  and preserve/verify, not delete original resources.

## 13. Technical Decisions

- Stop before transfer until a real target organization exists and user confirms
  the inventory.
- Treat `nex` unavailable and missing `admin:org`/`read:packages` scopes as hard
  blockers.
- Preserve special repositories `GabrielAlmeidaFlores` (profile README) and
  `Flowise` (fork) for explicit confirmation because transfer behavior may
  affect profile/fork-network presentation.
- Preserve `My-Portfolio` GitHub Pages and webhook integrations for explicit
  post-transfer verification.
- Preserve protected/ruleset state on `nex-ui` and `Xcheck-Portal-Ativacao`.

## 14. Implementation Strategy

1. Record this blocked inventory/transfer plan and validate governance.
2. Obtain approval for the target organization (once an existing org is
   available) and explicit transfer confirmation for all 28 repositories.
3. Verify target org ownership/plan/permissions and resolve transfer restrictions.
4. Execute native transfers one by one, verifying post-transfer settings and
   preserving visibility/secrets/protections/integrations.
5. Report status and new URL for every repository; do not delete originals.

## 15. Atomic Commit Plan

No repository files were changed beyond this blocked governance record and
changelog entry; no Git staging/commit is permitted in this runtime.

## 16. Detailed Implementation

No transfers or GitHub mutations were performed. Read-only inventory and API
checks were executed; findings are recorded in section 9 and in the migration
inventory presented to the user.

## 17. Affected Files and Modules

- `docs/implementation-plan/0061-github-personal-repository-transfer.md` -
  blocked transfer plan and inventory.
- `CHANGELOG.md` - blocked migration entry.
- No repository source, workflow, package, or organization settings changed.

## 18. Public API and Contract Changes

None. No package, repository URL, or integration changed.

## 19. Dependencies

No dependencies added. GitHub native transfer and API permissions are required
after unblocking; target organization and confirmation are missing.

## 20. Data and State Changes

No state changed. The plan records repository inventory, secrets names (never
secret values), release/tag/workflow counts, integrations, and blockers.

## 21. Security Considerations

Private repositories and secret names are recorded without secret values.
Transfers must not expose private repos, delete webhooks/keys, rotate or lose
secrets, or weaken branch/ruleset protection. Verification after each transfer
must confirm repositories remain in the intended visibility/security posture.

## 22. Performance Considerations

Native GitHub transfer is the supported operation; no clone/copy performance or
history migration is needed.

## 23. Accessibility Considerations

Not applicable; no UI changes.

## 24. Internationalization Considerations

Not applicable.

## 25. Theme and UI/UX Considerations

Not applicable.

## 26. Error Handling

The migration fails closed: nonexistent target organization, missing scope,
unconfirmed inventory, visibility regression, missing integrations, or
protection loss stops the transfer and requires owner resolution.

## 27. Edge Cases

- `nex` is an existing user, not an organization; cannot be used as target org.
- `GabrielAlmeidaFlores` profile README behavior may change after transfer.
- `Flowise` is a fork; confirm fork-network behavior before transfer.
- `My-Portfolio` uses GitHub Pages and Amplify webhook; verify URL/Pages/deploy
  after transfer.
- `nexsignvault` has no visible default branch; confirm repository state.
- Packages API 403 must be resolved with appropriate read permissions before
  package inventory can be complete.
- External GitHub App integrations require manual Settings review.

## 28. Unit Testing Strategy

Not applicable to GitHub account transfer; verification uses read-only API
inventory and post-transfer read-back checks instead of code tests. Governance
validation covers this blocked record and changelog entry.

## 29. Actual Unit Test Results

Not applicable; no code or transfer automation changed. No transfer validation
occurred.

## 30. Quality Gate Results

- Read-only inventory completed for 28 repositories.
- Organization lookup: `GET /orgs/nex` returned 404; `users/nex` returned existing
  user account ID 17336.
- GitHub Packages inventory returned 403 due missing `read:packages`.
- `pnpm implementation:validate` and targeted Prettier check validation for this
  record/changelog are recorded in section 36 and final report.
- No transfer was attempted.

## 31. Migration and Compatibility

No migration occurred. Native transfer plan preserves repository history and
supported repository metadata; post-transfer visibility, permissions, URLs, and
integrations require per-repository verification.

## 32. Rollback Strategy

No rollback is needed because no transfer or remote mutation occurred. If a
future transfer succeeds and a post-transfer issue is found, do not delete the
original/recreated resources; use GitHub-native transfer-back only with owner
approval and explicit verification.

## 33. Risks and Mitigations

- Risk of transferring private repos to wrong/unavailable target: blocked until
  target org is verified and user confirms.
- Risk of losing secrets/environments/webhooks/integrations: inventory names and
  verify post-transfer; never delete originals.
- Risk of profile/fork/Pages behavior changing: explicitly flag and confirm
  special repos before transfer.
- Risk of exposing private repositories: verify visibility before and after each
  transfer; no visibility mutation.
- Risk of missing packages/GitHub Apps: require read:packages/manual integration
  review before execution.

## 34. Known Limitations

Target organization `nex` does not exist (username collision with existing user
`nex`); current token lacks `admin:org` and `read:packages`; no alternative org
approved; user confirmation pending; GitHub App/package inventory incomplete due
permissions; fork/profile/Pages transfer behavior requires explicit review.

## 35. Implementation Deviations

None; no transfer was executed.

## 36. Implementation Progress

- 2026-12-26: Inventoried all 28 personal repositories, visibility, archived/fork
  status, default branches, releases/tags, workflows, secret names,
  environments, protected branches, rulesets, webhooks, deploy keys, Pages, and
  Actions permissions.
- 2026-12-26: Confirmed `nex` is occupied by an existing user and no organization
  exists; confirmed missing scopes and package API restriction; recorded blocked
  plan and changelog entry.

## 37. Related Resources

- [Nex UI governance](../engineering/IMPLEMENTATION_TRACEABILITY.md)
- [Nex UI release process](../distribution/RELEASE_PROCESS.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Blocked. No repositories were transferred; no original resources were deleted
and no private repository was exposed. Complete inventory is presented in
section 9 and the user confirmation/target-organization approval is required
before any native transfer can proceed.

## 39. Validation Plan

Before any future transfer:

1. Verify the target organization exists, is owned by `GabrielAlmeidaFlores`,
   uses GitHub Free, and has appropriate security/repository permissions.
2. Obtain explicit user approval of the complete inventory and target
   organization name.
3. Resolve token scopes (`admin:org` for organization/transfer operations and
   `read:packages` for package inventory) and manually review GitHub Apps.
4. Verify no naming conflicts, confirm profile/fork/Pages edge cases, and
   ensure private visibility remains private.
5. Transfer repositories individually using GitHub native transfer; verify
   repository URL, visibility, default branch, history, branches/tags/releases,
   issues/PRs, stars/forks, Actions workflows, secrets names, environments,
   branch protections, rulesets, webhooks, deploy keys, Pages, and package
   association after each transfer.
6. Report every new URL and migration status; never delete originals or copy
   history.

Blocked verification commands used: `gh api user`, `gh api user/orgs`,
`gh api orgs/nex`, `gh api users/nex`, `gh repo list GabrielAlmeidaFlores`,
repository detail/releases/tags/workflows/secrets/environments/branches/
rulesets/hooks/keys/pages/actions APIs, and package inventory API probes.
