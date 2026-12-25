# Implementation records

This directory is the canonical historical record for meaningful Nex UI
changes. The current schema, lifecycle, changelog relationship, and commit
policy are defined in
[implementation traceability](../engineering/IMPLEMENTATION_TRACEABILITY.md).
Use [TEMPLATE.md](./TEMPLATE.md) when creating a record.

## Identifier and filename rules

Allocate the next unused repository-local identifier in the form `IMP-0001`.
Never reuse or renumber an identifier. Name the file
`0001-descriptive-kebab-case-title.md`; the numeric prefix must match the
frontmatter identifier. Check the entire directory before allocation so
concurrent work cannot claim the same identifier.

## Lifecycle

Use only `PLANNED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`, or
`SUPERSEDED`. Create the record before substantive implementation, preserve
the original plan, and update progress as work is completed. A record can be
`COMPLETED` only after its acceptance criteria and applicable quality gates
have passed. Do not invent historical motivations, validation, releases, or
external references.

## Changelog and commit linkage

Every active meaningful implementation has one concise entry under
`CHANGELOG.md` → `[Unreleased]`, with a category and a relative link to this
record. Every implementation commit references its record in the
`Implementation` trailer. Keep detailed rationale in the record rather than
duplicating it in the changelog.

For cross-repository work, create a local record in each affected repository
and link them with qualified identifiers such as `nexsignvault/frontend:IMP-0001`.

## Historical records

Retrospective records must state that they are retrospective and distinguish
verified repository evidence from unknown original intent. Do not alter old
commit messages or fabricate a plan that was never recorded.
