---
id: IMP-0019
title: "TextArea component"
repository: nex-ui
area: "inputs"
type: "feature"
status: PLANNED
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: ["nexsignvault/frontend:IMP-0025", "nex-ui:IMP-0018"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0019 — TextArea component

## 1. Executive Summary

Add a public, generic TextArea component to Nex UI. It wraps the semantic HTML
textarea in Nex UI-owned visual styling using existing design tokens, supports
controlled and uncontrolled usage, labels, descriptions, validation messages,
required, disabled, read-only, and invalid states, configurable minimum and
maximum rows, optional automatic height adjustment, and optional character
limits with a caller-localized counter. The native-control ownership rule
authorizes the textarea markup only inside this component.

## 2. Background and Context

Nex UI owns generic accessible controls. `TextInput` wraps a native input with
Nex UI styling and accepts native attributes, a `scale` variant, and an
`invalid` flag. Field-level label, description, and error composition exists in
`Checkbox` through generated ids and `aria-describedby` merging. No multiline
control exists in the public API.

## 3. Problem Statement

Description fields currently use single-line text inputs, providing an
inadequate experience for entering longer content.

## 4. Motivation

A reusable multiline control keeps long-form editing comfortable, preserves
native text-editing, validation, and form behavior, and avoids applications
inventing independent textarea primitives with browser-default styling.

## 5. Objectives

- Ship a public `TextArea` component following existing input conventions.
- Own visual presentation through Nex UI CSS Modules and semantic tokens.
- Support controlled and uncontrolled usage and native form attributes.
- Support labels, descriptions, error messages, and accessible associations.
- Support required, disabled, read-only, and invalid states.
- Support minimum and maximum rows and optional automatic height adjustment.
- Support optional character limits and a localized character counter.
- Prevent horizontal resizing and horizontal overflow.
- Support light, dark, and system themes without mode-specific selectors.
- Export the component and its types through the public API.
- Provide gallery examples and comprehensive unit tests.
- Extend the native-control ownership rule to authorize this implementation.

## 6. Non-Objectives

- Rich-text editing, formatting toolbars, or content-based validation.
- Number, password, search, or other specialized input components.
- Changing unrelated form components or consumer workflows.
- Browser automation, visual-regression, or E2E testing.

## 7. Requirements

- Use a semantic native textarea internally and forward its ref.
- Preserve native attributes, form submission, and keyboard behavior.
- Use CSS Modules and existing semantic, spacing, radius, and type tokens.
- Keep colors semantic; never hardcode colors or mode-specific selectors.
- Merge caller `aria-describedby` with description, error, and counter ids.
- Keep localized counter formatting consumer-owned through a formatter prop.
- Never expose browser-default control visuals.
- Keep API minimal, typed, and free of vendor types.

## 8. Acceptance Criteria

- `TextArea` and its props type are exported from the public package entry.
- The component supports every state and requirement listed above.
- The native-control rule allows textarea only in the TextArea implementation
  and still rejects it elsewhere.
- The component has focused unit tests for behaviour and accessibility.
- The gallery includes interactive examples covering supported states.
- Documentation, inventory, and public API references are updated.
- `pnpm quality` passes without suppression.

## 9. Existing Implementation Analysis

Inspected `src/components/inputs/text-input.component.tsx` and its stylesheet
and tests, `src/components/inputs/checkbox.component.tsx` for field-level
accessible composition, `src/components/inputs/search-input.component.tsx`,
`src/components/data-display/pagination.component.tsx` for localized formatter
props, `src/index.ts`, `src/showcase/stories.tsx`, the theme token checker, and
`packages/eslint-plugin-nex-ui/src/rules/controls/no-unauthorized-native-controls.js`.
No TextArea exists. The rule already lists textarea as a native control but
has no authorized owner.

## 10. Impact Analysis

Affected: a new input component and stylesheet, the public entry point, the
native-control ownership rule and its tests, the gallery, unit tests, the
component inventory, public API documentation, and package metadata for the
local consumer artifact.

## 11. Architecture and Design

`TextArea` is a `forwardRef` component that renders a root wrapper containing
an optional label, the native textarea, a metadata row with optional
description and counter, and an optional error message. It generates ids with
`useId` unless the caller supplies an id. Controlled usage reads `value` and
forwards `onChange`; uncontrolled usage relies on native `defaultValue` while
mirroring the value for the counter and automatic height. Automatic height
measures computed line height, padding, and borders, applies `minRows` and
`maxRows` bounds, and keeps vertical overflow inside the textarea.

## 12. Alternatives Considered

Extending `TextInput` with a multiline mode was rejected because the semantics,
layout, text-editing behavior, and height management differ. Relying on a
third-party autosize library was rejected to avoid a dependency. A
contenteditable editor was rejected because rich text is out of scope and
native textarea semantics are required.

## 13. Technical Decisions

- Native `maxLength` remains the character limit; the counter is enabled by a
  caller-provided localized formatter and includes the limit when present.
- `minRows` replaces the native `rows` prop as the single initial-height
  source and defaults to three rows. `maxRows` bounds resizing and automatic
  height.
- Horizontal resizing is prevented in CSS with vertical-only resize and hidden
  horizontal overflow.
- The native-control ownership rule authorizes the textarea element only in
  `text-area.component.tsx` inside `renderTextArea`.

## 14. Implementation Strategy

Create the component, stylesheet, and tests; export the public API; update the
ownership rule and its tests; add gallery examples; update documentation and
inventory; bump the package version for local consumer adoption; run focused
tests and the quality pipeline.

## 15. Atomic Commit Plan

One coherent feature commit adding the public TextArea component, its tests,
gallery examples, ownership-rule authorization, and documentation.

## 16. Detailed Implementation

Replace this section with verified outcomes as work proceeds.

## 17. Affected Files and Modules

- `src/components/inputs/text-area.component.tsx` — public component.
- `src/components/inputs/text-area.module.css` — token-based presentation.
- `src/components/inputs/text-area.test.tsx` — behaviour and accessibility.
- `src/index.ts` — public exports.
- `src/showcase/stories.tsx` — interactive gallery examples.
- `src/showcase/showcase.test.tsx` — gallery coverage assertions.
- `packages/eslint-plugin-nex-ui/src/rules/controls/no-unauthorized-native-controls.js`
  — authorize the TextArea owner.
- `packages/eslint-plugin-nex-ui/tests/rules/no-unauthorized-native-controls.test.mjs`
  — ownership cases.
- `packages/eslint-plugin-nex-ui/README.md` — ownership documentation.
- `docs/design/COMPONENT_INVENTORY.md`, `docs/architecture/PUBLIC_API.md`,
  `README.md` — component documentation.
- `package.json`, `CHANGELOG.md` — version and traceability.

## 18. Public API and Contract Changes

Adds `TextArea` and `TextAreaProps` public exports. No existing public contract
changes.

## 19. Dependencies

No new dependencies.

## 20. Data and State Changes

No persistence or shared state changes.

## 21. Security Considerations

The component renders only caller-provided React content and native textarea
attributes; no HTML injection or browser validation prompts are introduced.

## 22. Performance Considerations

Automatic height measurement runs in an effect only when enabled or when row
bounds change. No layout measurement is performed while disabled.

## 23. Accessibility Considerations

The label is associated through `htmlFor`; description, error, and counter
messages are associated through `aria-describedby`; invalid state exposes
`aria-invalid`; the error uses an alert role; native textarea semantics,
required, disabled, read-only, and keyboard behavior are preserved.

## 24. Internationalization Considerations

All visible copy is supplied by the consumer, including labels, descriptions,
errors, and the optional character counter formatter. The component ships no
copy.

## 25. Theme and UI/UX Considerations

Component colors, borders, focus, disabled, and error states consume existing
semantic tokens. Layout uses spacing and radius tokens and reflows in narrow
containers with a full-width control.

## 26. Error Handling

Missing refs during imperative handle access throw a clear error consistent
with the Checkbox component. Invalid row bounds are normalized rather than
producing broken layout.

## 27. Edge Cases

Row values that are not finite, are zero, or are negative are normalized.
`maxRows` below `minRows` is clamped. Counter text handles controlled and
uncontrolled values. The counter marks an over-limit state when a caller sets
a value beyond the native limit.

## 28. Unit Testing Strategy

Cover controlled and uncontrolled values, labels, descriptions, error
association, required/disabled/read-only/invalid attributes, ref forwarding,
row attributes, automatic height with mocked element metrics, counter text and
over-limit marking, placeholder, and form submission interoperability.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Additive public API. Existing components and consumers are unaffected.

## 32. Rollback Strategy

Revert the feature commit; no persisted state requires migration.

## 33. Risks and Mitigations

Risk of layout instability from automatic height is mitigated by measuring
line height and padding, clamping to row bounds, and keeping overflow inside
the control. Risk of breaking native-control enforcement is mitigated by exact
owner matching and negative RuleTester cases.

## 34. Known Limitations

Automatic height relies on browser-computed styles; manual gallery inspection
remains required for visual verification. Counter updates for values set
programmatically without a change event are not observed.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-25: Record created; implementation not started.

## 37. Related Resources

- [Component development skill](../../.github/skills/component-development/SKILL.md)
- [Component inventory](../design/COMPONENT_INVENTORY.md)
- [Public API](../architecture/PUBLIC_API.md)
- [Responsive components](../design/RESPONSIVE_COMPONENTS.md)
- [Composition quality requirements](../design/COMPOSITION_PATTERNS.md#design-quality-requirements)
- [NexSignVault template description integration](../../../NexSignVault/frontend/docs/implementation-plan/0025-template-description-text-area.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
