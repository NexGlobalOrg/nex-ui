---
id: IMP-0007
title: "MultiSelect composition"
repository: nex-ui
area: "selection-controls"
type: "feature"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.8.0"
---

# IMP-0007 — MultiSelect composition

## 1. Executive Summary

Add a public MultiSelect control that combines a labelled trigger, anchored
dialog, and CheckboxGroup for selecting multiple caller-provided string values.

## 2. Background and Context

Nex UI already provides a select-only `Select`, a standalone `CheckboxGroup`,
and a theme-aware, focus-managed `Popover`. They do not currently form one
reusable multi-value selection control.

## 3. Problem Statement

Consumers that need a compact multi-value picker must recreate the trigger,
selection summary, overlay, form naming, and dismissal behavior.

## 4. Motivation

A generic composition can reuse established checkbox and overlay semantics
without introducing a second custom listbox interaction model.

## 5. Objectives

- Export a typed, controlled-or-uncontrolled MultiSelect.
- Keep multiple selection in a named checkbox group inside a trigger-anchored
  dialog.
- Support disabled, loading, empty, descriptive, and invalid states.
- Add focused unit tests, a public gallery example, and API documentation.

## 6. Non-Objectives

Do not add option filtering, search, virtualization, asynchronous fetching,
consumer-specific selection limits, or a separate backend dependency.

## 7. Requirements

Use Nex UI public components, semantic theme tokens, caller-localized copy,
strict TypeScript, unit tests only, and the existing implementation governance.
Preserve repeated native checkbox form values and existing overlay focus rules.

## 8. Acceptance Criteria

- The public API supports controlled and uncontrolled arrays of string values.
- Selection remains open while options are checked and updates the trigger
  summary.
- Repeated selected values submit under the supplied form name.
- Empty, loading, disabled, invalid, description, and dismissal behaviors are
  covered by isolated unit tests.
- Gallery, inventory, public API documentation, changelog, and package consumer
  verification describe the delivered contract.

## 9. Existing Implementation Analysis

`src/components/inputs/checkbox.component.tsx` provides CheckboxGroup with
controlled values and repeated form names. `src/components/overlays/popover.component.tsx`
provides a named, non-modal dialog with focus entry, Escape/outside dismissal,
and focus restoration. `src/components/inputs/select.component.tsx` provides
the current single-value trigger pattern.

## 10. Impact Analysis

The change affects the input component and CSS module, public exports, gallery,
component and API inventories, tests, implementation documentation, and the
NexSignVault package consumer after a local package version is built.

## 11. Architecture and Design

MultiSelect owns an accessible trigger, local state when uncontrolled, and a
Popover dialog. It composes CheckboxGroup for option semantics and value
changes. Hidden inputs beside the trigger preserve repeated form values across
the dialog portal; the trigger summarizes selected option labels.

## 12. Alternatives Considered

A custom `role="listbox"` with `aria-multiselectable` would require a separate
active-descendant and keyboard-selection implementation. Reusing CheckboxGroup
inside a named dialog keeps familiar checkbox semantics and avoids duplicating
that interaction model.

## 13. Technical Decisions

Filtering remains outside the component; this control is not a searchable
combobox. The consumer supplies localized label, placeholder, loading, empty,
description, and error copy. Values remain string literal unions.

## 14. Implementation Strategy

Implement the typed composition and styles, add behavior tests, export and
showcase the public component, update API/inventory and implementation records,
then run focused and package quality checks before integrating a local artifact.

## 15. Atomic Commit Plan

The intended boundary is `feat(inputs): add MultiSelect composition` with
`Implementation: IMP-0007`. The existing worktree contains mixed prior changes;
stage or commit only if the feature can be isolated without including unrelated
work.

## 16. Detailed Implementation

Implemented and exported MultiSelect with controlled and uncontrolled values,
themed dialog and checkbox composition, repeated hidden form serialization,
external form association, localized feedback states, gallery coverage, and
focused unit and ownership-rule tests. Built and verified the versioned 0.8.0
package and adopted its local artifact in NexSignVault without publication.

## 17. Affected Files and Modules

Changes include `src/components/inputs/multi-select.*`, `src/index.ts`,
`src/showcase/stories.tsx`, `scripts/package/verify-isolated-package-consumer.mjs`, the native-control
ownership rule and tests, component/API documentation, and the NexSignVault
local package manifest, lockfile, and artifact.

## 18. Public API and Contract Changes

Add the generic `MultiSelect` component and its option and prop types. It accepts
controlled or initial selected-value arrays, an optional form name and external
form ID, localized state copy, and a callback with the complete next selection.

## 19. Dependencies

No dependency is planned. The component uses React and the existing public
CheckboxGroup, Button, Icon, and Popover.

## 20. Data and State Changes

Only selection state changes. Uncontrolled selection is local to the component;
controlled selection remains parent-owned. No persistent data or migration is
introduced.

## 21. Security Considerations

Option labels and descriptions are rendered as React content and are not
interpreted as HTML, commands, URLs, or queries. No sensitive data is stored.

## 22. Performance Considerations

Selected-label summarization and CheckboxGroup rendering are linear in the
provided option count. Virtualization is excluded and remains a limitation for
very large option sets.

## 23. Accessibility Considerations

The trigger has a localized accessible name and expanded state. The dialog is
named, uses the public checkbox group, and retains Popover focus entry,
Escape/outside dismissal, and trigger focus restoration.

## 24. Internationalization Considerations

Visible and accessible labels, descriptions, placeholder, loading, empty, and
validation copy are supplied by consumers. The summary uses caller-provided
option labels.

## 25. Theme and UI/UX Considerations

Styles use Nex UI semantic tokens and CSS Modules. The anchored dialog follows
the trigger's theme and motion scopes and is constrained by shared overlay
placement behavior.

## 26. Error Handling

Consumer callbacks are invoked directly; exceptions are not swallowed.
Validation copy is associated with the trigger and group without inventing
domain-specific recovery behavior.

## 27. Edge Cases

Verify empty options, no selected values, all options selected, disabled
options, loading with stale choices, controlled updates, and repeated form
values.

## 28. Unit Testing Strategy

Use Vitest and Testing Library for selection, controlled state, form submission,
disabled/loading/empty/invalid states, accessible naming, and dialog dismissal.
Do not add browser automation or integration suites.

## 29. Actual Unit Test Results

The MultiSelect suite passed 5 tests; the native-control RuleTester suite
passed 1 test case group. Full coverage executed 151 tests across 37 files.

## 30. Quality Gate Results

`pnpm quality` passed: 93.86% statements, 93.96% lines, 91.19% functions, and
86.87% branches. The 0.8.0 package contains 45 files; package verification and
the isolated consumer typecheck/build passed. NexSignVault's frozen offline
install and `make quality` also passed. Manual gallery review at a 390px
viewport confirmed focus entry, selection updates without closing, light/dark
presentation, and no document-level horizontal overflow.

## 31. Migration and Compatibility

The component is additive. A compatible local package artifact was installed
through NexSignVault's existing dependency boundary; public
publication is not included.

## 32. Rollback Strategy

Revert only the isolated additive component and consumer artifact changes.
Do not rewrite shared history or remove unrelated work.

## 33. Risks and Mitigations

The trigger summary may become long; constrain it visually while preserving
accessible labels. Large option sets are not virtualized and must be kept
within reasonable consumer-owned bounds.

## 34. Known Limitations

The control does not search, filter, virtualize, or fetch options. Those
capabilities require a separate searchable Combobox contract.

## 35. Implementation Deviations

No deviation from the planned CheckboxGroup and Popover composition. Responsive
Pagination behavior was addressed separately in IMP-0005.

## 36. Implementation Progress

- Confirmed Select, CheckboxGroup, and Popover are the reusable public
  foundations.
- Recorded this implementation before substantive component changes.
- Added MultiSelect, its focused behavior tests, gallery example, public
  exports, API documentation, inventory entry, and narrow native-control rule
  ownership.
- Passed the complete Nex UI quality pipeline, packed-consumer verification,
  frozen NexSignVault installation, and NexSignVault's complete quality gate.

## 37. Related Resources

- `docs/design/COMPONENT_INVENTORY.md`
- `docs/architecture/PUBLIC_API.md`
- `docs/implementation-plan/0006-native-control-policy-and-switch.md`

## 38. Final Outcome

Delivered the additive public MultiSelect API in Nex UI 0.8.0 and verified it
through an isolated package consumer and the NexSignVault dependency boundary.
Both repositories' full quality pipelines pass. The local artifact remains
unpublished, and no product workflow was changed without a concrete use case.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
