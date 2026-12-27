---
id: IMP-0010
title: "Accessible file input"
repository: nex-ui
area: "inputs"
type: "feature"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations: ["IMP-0006"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.9.4"
---

# IMP-0010 — Accessible file input

## 1. Executive Summary

Provide a generic file-selection primitive with consumer-localized copy.

## 2. Background and Context

TextInput deliberately excludes native file-picker presentation.

## 3. Problem Statement

Consumers lack a public, accessible file control owned by Nex UI.

## 4. Motivation

File workflows must not introduce native interactive controls in applications.

## 5. Objectives

Expose native file selection through an owned, theme-aware control.

## 6. Non-Objectives

Uploading, file validation, previews and domain-specific rules remain outside
the component.

## 7. Requirements

Retain keyboard, form, disabled, accessible-name and ref semantics; consumers
provide localized labels and accepted file types.

## 8. Acceptance Criteria

The public component, ownership rule, gallery, documentation and focused unit
tests are implemented; the package quality gate passes.

## 9. Existing Implementation Analysis

TextInput accepts only textual modes, and the native-control rule restricts
inputs to explicitly named owning implementations.

## 10. Impact Analysis

The component API, CSS, ownership rule, gallery, docs and unit tests change.

## 11. Architecture and Design

Wrap a visually hidden native file input with an owned, focus-visible label.
File content and change events remain native and consumer-controlled.

## 12. Alternatives Considered

Allowing file mode on TextInput would expose browser-specific picker visuals.
Programmatically creating an input in a consumer would bypass ownership.

## 13. Technical Decisions

Use the native input for accessible picker activation and form behavior.

## 14. Implementation Strategy

Implement and export the primitive, update ownership checks and gallery,
write isolated unit tests, then run package quality and verify distribution.

## 15. Atomic Commit Plan

The repository contains extensive preexisting work. Do not stage unrelated
changes or bypass hooks.

## 16. Detailed Implementation

Implemented a native file input wrapped by a token-backed action label. The
component forwards the native ref and file attributes and leaves validation
and selected-file presentation to consumers.

## 17. Affected Files and Modules

Inputs own the primitive; the plugin enforces its narrowly scoped ownership.

## 18. Public API and Contract Changes

Adds a public FileInput and its props.

## 19. Dependencies

No dependency changes are planned.

## 20. Data and State Changes

The browser owns selected files; the component does not persist them.

## 21. Security Considerations

File validation and upload security remain consumer responsibilities.

## 22. Performance Considerations

The component does not read or copy file contents.

## 23. Accessibility Considerations

Preserve the native input's accessible name, focus and keyboard activation.

## 24. Internationalization Considerations

The visible action label is supplied by the consumer.

## 25. Theme and UI/UX Considerations

Use semantic tokens for focus, disabled and interactive appearance.

## 26. Error Handling

Consumers own file validation and associated error copy.

## 27. Edge Cases

Cover disabled state, multiple selection, change events and forwarded refs.

## 28. Unit Testing Strategy

Use isolated React component tests and RuleTester; no browser automation.

## 29. Actual Unit Test Results

`pnpm exec vitest run src/components/inputs/file-input.test.tsx
packages/eslint-plugin-nex-ui/tests/rules/no-unauthorized-native-controls.test.mjs`:
three tests passed. The full coverage run passed 173 tests.

## 30. Quality Gate Results

`pnpm quality` passed with 93.59% statements, 93.69% lines, 90.75% functions,
and 87.22% branches. The 0.9.4 package was subsequently built and packed for
local consumption without publication.

## 31. Migration and Compatibility

The new export is additive; existing TextInput behavior remains unchanged.

## 32. Rollback Strategy

Revert reviewed files for this increment without disturbing the dirty worktree.

## 33. Risks and Mitigations

Real browser and assistive-technology behavior requires manual verification.

## 34. Known Limitations

No file upload or content processing is implemented in this component.

## 35. Implementation Deviations

The package version advanced to 0.9.4 for a distinct reproducible local
artifact; no registry release was performed.

## 36. Implementation Progress

2026-12-24: Inspected TextInput and the native-control ownership rule.
Implemented the public control, focused tests, gallery example, and narrowly
scoped ownership rule. The package quality gate passed.

## 37. Related Resources

[Native control policy](./0006-native-control-policy-and-switch.md).

## 38. Final Outcome

The file-selection primitive is implemented and unit-tested. Manual browser
and assistive-technology verification remains outside the automated unit
strategy; file validation and uploads remain consumer responsibilities.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
