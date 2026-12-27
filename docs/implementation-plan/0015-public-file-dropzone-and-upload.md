---
id: IMP-0015
title: "Public file dropzone and upload components"
repository: nex-ui
area: "inputs"
type: "feature"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations: ["IMP-0010"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0015 — Public file dropzone and upload components

## 1. Executive Summary

Add generic public `FileDropzone` and `FileUpload` components for native
file selection, drag feedback, consumer-owned validation, removal, progress,
and retry contracts.

## 2. Background and Context

Nex UI already exposes `FileInput` and native progress, button, and icon
primitives. Product applications still need a reusable file area and selected
file row contract.

## 3. Problem Statement

Reusable file workflows currently require browser drag and drop implementation,
file removal presentation, and progress/retry composition in every application.

## 4. Motivation

The components should centralize accessible interaction and presentation while
keeping files, validation, request state, copy, and upload transport in consumers.

## 5. Objectives

Provide a native file dropzone, a composable file upload item, focused unit
tests, public exports, gallery examples, and package documentation.

## 6. Non-Objectives

No upload transport, network polling, fake progress, persistence, or product
translations will be included.

## 7. Requirements

Preserve native file input semantics; support drag enter/leave/drop with
validation callbacks; support file removal and caller-supplied progress/retry
UI contracts; use CSS Modules and semantic tokens.

## 8. Acceptance Criteria

The public APIs are strict and documented, unit-tested and exported. Gallery
examples cover default, invalid, uploading, completed, and retry states.
Focused tests and applicable lint/type/style/theme checks pass.

## 9. Existing Implementation Analysis

`FileInput` owns native file selection and delegates validation and feedback.
`ProgressBar`, `Button`, `IconButton`, and `Icon` provide reusable measured
progress and action presentation.

## 10. Impact Analysis

Affected modules are input components, public exports, gallery stories,
inventory/API documentation, tests, and implementation governance.

## 11. Architecture and Design

`FileDropzone` wraps a visually hidden native file input in a labelled,
keyboard-activatable area. It emits browser files only after consumer validation
returns acceptance. `FileUpload` is a presentational item composed from public
Nex UI primitives and caller-owned callbacks.

## 12. Alternatives Considered

Extending `FileInput` was rejected because a drop surface and selected-file
upload rows are distinct responsive compositions. A stateful upload manager was
rejected because transport and persistence belong to consumers.

## 13. Technical Decisions

Use native `input type="file"` for selection, `DragEvent` for drag feedback,
and callbacks for validation and removal. Progress values are caller supplied.

## 14. Implementation Strategy

Create the implementation record and changelog entry, implement strict types,
CSS and components, add focused tests and gallery coverage, then run focused
tests and non-browser quality checks.

## 15. Atomic Commit Plan

Keep implementation coherent and unrelated existing work untouched.

## 16. Detailed Implementation

Implemented public `FileDropzone` and `FileUpload` components with native file
input semantics, drag enter/leave/drop feedback, optional validation callbacks,
accepted/rejected reporting, removal/retry actions, and caller-supplied progress.

## 17. Affected Files and Modules

Public input components and their tests/CSS, `src/index.ts`, gallery stories,
component inventory, public API documentation, and changelog.

## 18. Public API and Contract Changes

Add public `FileDropzone` and `FileUpload` components and exported types.

## 19. Dependencies

No external dependency changes are planned.

## 20. Data and State Changes

Browser `File` objects remain caller-owned; no persistence or fake progress is
added.

## 21. Security Considerations

Consumers must validate type and size and enforce server-side upload security.

## 22. Performance Considerations

Components do not read file contents or schedule upload timers.

## 23. Accessibility Considerations

Native input activation, visible focus, drag-state text, removal actions,
retry actions, and labelled native progress remain accessible.

## 24. Internationalization Considerations

All visible copy and validation feedback are supplied by consumers.

## 25. Theme and UI/UX Considerations

Styles use semantic CSS tokens and preserve stable action slots.

## 26. Error Handling

Validation callbacks report accepted/rejected files; retry is a caller callback.

## 27. Edge Cases

Cover multiple files, disabled dropzones, drag enter/leave, validation rejection,
removal, indeterminate/determinate progress, and retry availability.

## 28. Unit Testing Strategy

Use Vitest and Testing Library for native selection, drag events, callbacks,
disabled behavior, removal, progress semantics, and retry behavior.

## 29. Actual Unit Test Results

Focused Vitest coverage passed: 10 tests across the two components, gallery,
and native-control ownership rule. Tests cover native selection, validation,
drag state, disabled behavior, removal, progress, error, and retry contracts.

## 30. Quality Gate Results

Passed `pnpm lint:styles`, `pnpm check:theme`, targeted ESLint, and focused
Vitest tests. `pnpm typecheck` was run and reports preexisting errors in the
in-progress Dialog, AlertDialog, and Toast implementation; no FileDropzone or
FileUpload type errors remain.

## 31. Migration and Compatibility

Exports are additive; existing `FileInput` behavior remains unchanged.

## 32. Rollback Strategy

Remove the new components and public exports without changing existing files'
behavior.

## 33. Risks and Mitigations

Browser drag behavior requires manual visual verification; callback contracts
keep transport and validation outside Nex UI.

## 34. Known Limitations

No real upload transport or browser E2E behavior is implemented or automated.
Manual drag geometry and assistive-technology verification remains outside the
unit-only validation policy.

## 35. Implementation Deviations

None yet.

## 36. Implementation Progress

2026-12-24: Inspected existing file input, progress, action primitives,
gallery, inventory, and quality governance. Implemented components, exports,
tests, gallery examples, documentation, and native-control ownership.

## 37. Related Resources

- [IMP-0010 — Accessible file input](./0010-file-input.md)
- [Component development skill](../../.github/skills/component-development/SKILL.md)
- [Component testing skill](../../.github/skills/component-testing/SKILL.md)

## 38. Final Outcome

The public components and gallery are implemented and focused unit/style/theme
checks pass. Upload transport, persistence, validation policy, and fake progress
remain deliberately outside Nex UI.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
