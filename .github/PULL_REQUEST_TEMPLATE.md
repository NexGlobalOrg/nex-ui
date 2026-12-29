<!--
The pull request title becomes the squash commit subject on main. Use a
Conventional Commit header with a required scope and at most 72 characters,
for example: feat(overlays): bound dropdown positioning to viewport space
-->

## Change

Describe the scope, motivation and user-visible or internal changes, including
why the change is needed.

## Validation evidence

List the exact commands and checks actually run with their results and CI links.

- [ ] Full canonical `pnpm quality` passes.
- [ ] Applicable implementation, architecture, security and documentation checks pass.
- [ ] Public API docs, tests, and gallery examples are updated where needed.
- [ ] No credentials or unapproved license changes are included.

## Independent review and merge ownership

- [ ] Independent PR review verified the actual diff, traceability, architecture, security, documentation, stale data, reviewed HEAD, base freshness and required CI checks.
- [ ] All PR findings were corrected and required validations rerun.
- [ ] This PR remains open for manual owner merge. Never automatically merge or enable auto-merge; never bypass hooks or branch protection.

## Release impact

Describe whether this requires a package version or release note change.

<!--
Keep every body line within 100 characters: this body becomes the squash commit
body. Keep the trailers below as the final paragraph and replace the
placeholder with one Implementation: IMP-### line per implementation record
changed by this pull request. A missing, malformed, unknown, unchanged, or
unreleased reference fails the required quality check.
-->

## Implementation traceability

Implementation: IMP-###
