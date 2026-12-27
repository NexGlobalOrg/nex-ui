---
id: IMP-0065
title: "Nex organization branding and centralized visual governance"
repository: nex-ui
area: "organization-branding"
type: "documentation"
status: BLOCKED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0061", "IMP-0064"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0065 — Nex organization branding and centralized visual governance

## 1. Executive Summary

Audit and improve the `nex` GitHub organization profile, visual identity,
repository presentation, profile README, centralized branding governance, and
reusable AI skill while preserving existing project identities and security/
quality governance. The work is blocked because `nex` is an existing GitHub
user account rather than an organization, no organization `.github` repository
exists, and no Nex repositories have been transferred. No organization settings,
logos, avatars, READMEs, repository metadata, or brand assets were changed.

## 2. Background and Context

`GET /orgs/nex` returns 404; `users/nex` returns an existing user account ID 17336. `gh repo list nex` returns `nex/connectiq-apps`, a repository owned by
that user account, not an organization. The authenticated account remains
`GabrielAlmeidaFlores`; Nex UI and NexSignVault still have personal remotes and
personal repository ownership. IMP-0061/IMP-0064 are blocked on the same
precondition.

Existing brand assets were found locally:

- Nex UI: `storybook/public/branding/nex-ui-{logo-horizontal,logo-stacked,symbol}-{light,dark}.svg`.
- NexSignVault: `frontend/public/branding/nexsignvault-{logo-horizontal,logo-stacked,symbol}-{light,dark}.svg`.
  No organization `.github` repository or org profile README exists locally or in
  the available org API state. Visual identity approval is also explicitly
  required before replacing logos or uploading an avatar.

## 3. Problem Statement

Organization profile fields, pinned repositories, avatar upload, organization
profile README, and organization-wide repository metadata cannot be configured
because the target organization does not exist and repositories are not
transferred. Creating or guessing a new organization/name and replacing brand
assets without approval would violate the requested governance.

## 4. Motivation

A cohesive Nex ecosystem requires a real organization profile, approved visual
system, standardized repository presentation, centralized branding governance,
and a reusable onboarding skill. Proceeding before organization/ownership and
visual approval would create incorrect metadata and inconsistent brand assets.

## 5. Objectives

- Establish a professional organization profile and public `.github` profile
  README once the organization exists.
- Propose and obtain approval for a minimalist, Resend/Vercel/Linear-inspired
  Nex visual identity derived from existing Nex UI/NexSignVault branding.
- Standardize repository descriptions, topics, documentation links, README
  introductions, logo placement, social previews, metadata, and owner references
  across all transferred repositories.
- Create centralized branding governance and a reusable AI skill, referenced
  from AGENTS files without duplication.
- Validate rendered GitHub presentation, theme readability, assets, links,
  pipelines, and report manual actions.

## 6. Non-Objectives

- Do not create an organization, rename repositories, transfer repos, change
  visibility/archive state, or delete resources.
- Do not upload/replace organization avatar or project logos without approval.
- Do not invent descriptions, metrics, documentation URLs, or capabilities.
- Do not alter application business logic or weaken quality/security gates.
- Do not configure private repository metadata without proper authorization.

## 7. Requirements

- Verify a real `nex` organization exists, account is owner, and repositories are
  transferred before org-level changes.
- Present proposed visual identity for approval before replacing existing logos
  or uploading the organization avatar.
- Use existing Nex UI/NexSignVault assets as starting point; create complete
  SVG/PNG brand family (avatar, symbol, horizontal wordmark, light/dark,
  social previews) and verify readability at small sizes/themes.
- Standardize repository metadata/topics/links/README/social previews across
  public, private, and archived repositories without visibility/archive changes.
- Create organization `.github/profile/README.md`, centralized branding docs,
  and reusable AI skill; update AGENTS references without duplication.
- Preserve project identity, security settings, branch protections, quality
  gates, and implementation governance.
- Execute applicable quality pipelines and report changes/unresolved/manual work.

## 8. Acceptance Criteria

1. Real organization and ownership are verified before any organization change.
2. Visual identity proposal is approved before logo/avatar replacement.
3. Organization profile, README, pinned repos, description/bio/contact,
   repository metadata/topics/links/social previews are complete and accurate.
4. Centralized branding governance and AI skill exist and are referenced from
   AGENTS files; assets follow naming/theming/size conventions.
5. GitHub light/dark rendering, README, logos, social previews, pipelines, and
   links are verified; report lists changes and manual actions.

## 9. Existing Implementation Analysis

- No `nex` organization exists (`GET /orgs/nex` 404); `nex` is a user account.
- Authenticated account `GabrielAlmeidaFlores` owns 28 repositories; Nex UI and
  NexSignVault local remotes remain personal URLs.
- Existing local brand assets only for `nex-ui` and `nexsignvault` families;
  no organization avatar/horizontal org wordmark/social preview assets.
- No organization `.github` repository or profile README exists.
- Existing AGENTS and design governance live independently in Nex UI and
  NexSignVault; no shared organization branding skill/reference.
- IMP-0061 transfer, IMP-0062 references, IMP-0063 package migration, and
  IMP-0064 post-migration audit are blocked.

## 10. Impact Analysis

Future implementation would affect the organization `.github` repository,
organization profile settings/pins, all transferred repository metadata and
READMEs, social preview assets, brand asset folders, AGENTS/skill references,
and presentation documentation. No application logic changes.

## 11. Architecture and Design

Create a central `.github` org repository containing profile README, brand
assets (SVG sources + PNG exports), branding governance, social-preview assets,
and reusable AI skill. Repository-specific identities remain in their repos and
reference the central brand contract. Publish avatar/profile only after visual
approval; standardize metadata with verified facts and category conventions.

## 12. Alternatives Considered

- Treat user `nex` as the organization: rejected; type is User and ownership is
  not an organization.
- Generate/upload logo now: rejected pending org existence and visual approval.
- Blindly replace all repository descriptions/links: rejected; must audit and
  avoid fabricated capabilities.
- Put branding only in one project: rejected; centralized org governance and
  skill are required for consistency.

## 13. Technical Decisions

- Block all organization/branding changes until `nex` org exists and repos are
  transferred.
- Require explicit visual approval before replacing logos or uploading avatar.
- Keep project identities distinct within a Nex brand family.
- Preserve private/archived visibility and security/protection settings.

## 14. Implementation Strategy

1. Create/validate this blocked plan and changelog entry.
2. Obtain real organization/ownership/transfer confirmation and agenda.
3. Propose visual identity using existing Nex UI/NexSignVault assets; await
   approval; then create approved SVG/PNG/avatar/social assets.
4. Create/update organization `.github` profile README, branding governance,
   skill, and AGENTS references.
5. Audit/update transferred repository metadata/topics/links/README/social
   previews; verify GitHub rendering and quality pipelines; report manual actions.

## 15. Atomic Commit Plan

No staging/commits in runtime; blocked plan/changelog remain unstaged. Future
work should split into brand proposal/assets, org `.github` profile/governance/
skill, repository metadata/README standardization, and validation report.

## 16. Detailed Implementation

No organization metadata, logo, avatar, README, repository description/topic,
social preview, skill, or AGENTS file was changed because the organization and
approval prerequisites are missing.

## 17. Affected Files and Modules

Future affected: organization `.github/profile/README.md`, brand asset
repository/folders, centralized branding docs and AI skill, AGENTS files, and
transferred repository READMEs/metadata/social previews. Current record:
`docs/implementation-plan/0065-nex-organization-branding.md` and `CHANGELOG.md`.

## 18. Public API and Contract Changes

None now. Future organization branding/profile standards are presentation
contracts; no application API changes.

## 19. Dependencies

No dependencies changed. Prerequisites: real organization, repo transfers,
organization `.github` repository, and visual identity approval.

## 20. Data and State Changes

No organization/repository state changed; no assets uploaded or metadata edited.

## 21. Security Considerations

Do not weaken org/repository security, branch protections, rulesets, private
visibility, or package access. Do not expose private repo data or credentials.
Only use verified contact/website information; do not invent URLs.

## 22. Performance Considerations

Not applicable; branding assets should be optimized SVG/PNG and GitHub avatar/
social preview dimensions.

## 23. Accessibility Considerations

Logos/social assets must be readable at small sizes and on light/dark
backgrounds; README/profile content must have meaningful alt text and contrast.

## 24. Internationalization Considerations

Organization biography/profile content will be professional English per
request; preserve project-specific languages in individual repos.

## 25. Theme and UI/UX Considerations

Visual direction: minimalist, sophisticated, modern, technology-oriented,
inspired by Resend/Vercel/Linear; avoid generic AI patterns, excessive gradients,
and decoration; provide light/dark variants; preserve project identities.

## 26. Error Handling

Fail closed on missing org/ownership/transfer, missing visual approval, missing
description verification, broken links, unreadable logo sizes, or failed
quality gates. Report manual GitHub actions instead of bypassing.

## 27. Edge Cases

- `nex` is an existing user and `nex/connectiq-apps` is user-owned; never treat
  it as the target organization.
- Organization profile README requires a public `.github` repository.
- Private repos require care when adding descriptions/topics; do not expose
  sensitive details.
- Fork/profile/Pages repositories have special transfer/presentation behavior.
- Existing Nex UI/NexSignVault brand assets are project-specific; new org brand
  must not erase their identities.

## 28. Unit Testing Strategy

After unblocking and approvals, validate branding skill/catalog checks, markdown
links/screenshots/assets, SVG/PNG dimensions/readability, AGENTS references,
repository metadata validation, and full quality pipelines per applicable repo.
Blocked state: implementation governance validation only.

## 29. Actual Unit Test Results

No branding/skill/asset tests ran because organization and approval
prerequisites are missing. Governance validation is recorded in section 30.

## 30. Quality Gate Results

- `GET /orgs/nex` 404; `users/nex` existing user ID 17336.
- `gh repo list nex` returned only user-owned public repo `connectiq-apps`.
- Nex UI/NexSignVault remotes remain personal; no org metadata/assets changed.
- `pnpm implementation:validate` and targeted Prettier checks validate this
  blocked record/changelog.

## 31. Migration and Compatibility

No migration performed. Future brand system will preserve project identities,
historical docs, and owner references while standardizing presentation.

## 32. Rollback Strategy

No rollback needed; no org or asset changes. Future logo/avatar changes require
approval and versioned asset replacements.

## 33. Risks and Mitigations

- Wrong owner/org assumptions: blocked on API/type verification.
- Unapproved logo/avatar replacement: require visual approval gate.
- Fabricated descriptions/links: audit verified repo facts and validated links.
- Security/visibility regression: preserve protections/visibility; no destructive
  operations without approval.
- Generic AI aesthetic: follow minimal brand principles and manual review.

## 34. Known Limitations

Target organization does not exist; repos not transferred; no `.github` org repo;
visual identity not yet proposed/approved; CLI scopes/package state remain
blocked for org-level changes.

## 35. Implementation Deviations

None; stopped at organization/approval blocker.

## 36. Implementation Progress

- 2026-12-26: Audited org/user state, repo ownership/remotes, existing brand
  assets, local `.github` presence, and governance state; created blocked plan
  and changelog entry.

## 37. Related Resources

- [IMP-0061 transfer audit](./0061-github-personal-repository-transfer.md)
- [IMP-0064 post-migration audit](./0064-post-migration-nex-organization-audit.md)
- [Brand identity](../design/BRAND_IDENTITY.md)
- [Documentation standards](../engineering/DOCUMENTATION_STANDARDS.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Blocked. No organization profile, repository metadata, avatar, logos, README,
social previews, branding docs/skills, or AGENTS references were changed. Work
requires a real `nex` organization, transferred repositories, and explicit
approval of the proposed visual identity before asset replacement/upload.

## 39. Validation Plan

After organization/transfer and visual approval: verify org profile fields,
`.github` README rendering/links, avatar/logo readability at small sizes/light/
dark themes, repository descriptions/topics/social previews, metadata/repo links,
AGENTS/skill references, and full quality pipelines for every applicable repo;
report actual changes, unresolved issues, and manual GitHub actions. Blocked
validation uses `pnpm implementation:validate` and targeted Prettier checks.
