<!--
The pull request title becomes the squash commit subject on main. Use a
Conventional Commit header with a required scope and at most 72 characters,
for example: feat(overlays): bound dropdown positioning to viewport space
-->

## Change

Describe the user-visible or internal change, and why it is needed.

## Verification

- [ ] `pnpm quality` passes.
- [ ] Public API docs, tests, and gallery examples are updated where needed.
- [ ] No credentials or unapproved license changes are included.

## Release impact

Describe whether this requires a package version or release note change.

<!--
Keep every body line within 100 characters: this body becomes the squash commit
body. Keep the trailers below as the final paragraph and replace the
placeholder with one Implementation: IMP-#### line per implementation record
changed by this pull request. A missing, malformed, unknown, unchanged, or
unreleased reference fails the required quality check.
-->

## Implementation traceability

Implementation: IMP-####
