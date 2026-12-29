# Implementation records

This directory is the canonical historical record for meaningful Nex UI
changes. The current schema, lifecycle, changelog relationship, and commit
policy are defined in
[implementation traceability](../engineering/implementation-traceability.md).
Use [TEMPLATE.md](./TEMPLATE.md) when creating a record. Every record follows
the [mandatory implementation workflow](../engineering/implementation-workflow.md);
the template includes the required checklist and Validation Plan.

## Identifier and filename rules

Allocate the next unused repository-local identifier in the form `IMP-001`.
Never reuse or renumber an identifier. Name the file
`001-descriptive-kebab-case-title.md`; the numeric prefix must match the
frontmatter identifier. Check the entire directory before allocation so
concurrent work cannot claim the same identifier.

## Lifecycle

Use only `PLANNED`, `IN_PROGRESS`, `BLOCKED`, `COMPLETED`, `CANCELLED`, or
`SUPERSEDED`. Create the record before substantive implementation, preserve
the original plan, and update progress as work is completed. Every record must
include a Validation Plan section describing the concrete tests, manual
checks, commands, and acceptance evidence to run; follow that plan while
implementing and record the actual outcomes in the test and quality-gate
sections. A record can be `COMPLETED` only after its acceptance criteria and
applicable quality gates have passed. Do not invent historical motivations,
validation, releases, or external references.

## Changelog and commit linkage

Every active meaningful implementation has one concise entry under
`CHANGELOG.md` → `[Unreleased]`, with a category and a relative link to this
record. Every implementation commit references its record in the
`Implementation` trailer. Commit completed, coherent units of work atomically
as each feature, fix, or documentation change is finished; do not batch
unrelated changes into one commit. Keep detailed rationale in the record
rather than duplicating it in the changelog.

For cross-repository work, create a local record in each affected repository
and link them with qualified identifiers such as `nexsignvault/frontend:IMP-001`.

## Sequencing and remediation

Strict prospective sequencing prevents a later active or completed record from
overtaking an earlier active record. When explicit governance or security
remediation must proceed first, list every earlier active blocker in the
frontmatter `remediation_of` array and add a substantive `remediation_reason`
of at least 20 characters. Targets must be earlier existing active records;
self-targets and forward/circular references are rejected. Planned queues remain
allowed, and completion still requires observed delivery evidence.

## Scope of active history

The active directory begins with `001-engineering-baseline.md`. Earlier
implementation records were intentionally removed during the owner-authorized
history reset. Do not recreate, reference or reconcile them; make new decisions
through the current numbered record and changelog process.
