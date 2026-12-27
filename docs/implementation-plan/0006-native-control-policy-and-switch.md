---
id: IMP-0006
title: "Native control policy and Switch primitive"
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
  - "@gabrielalmeidaflores/nex-ui@0.7.0"
---

# IMP-0006 — Native control policy and Switch primitive

## 1. Executive Summary

Audit existing public controls and consuming UI for browser-default visual
controls, then add a generic Switch primitive with owned visuals, native form
semantics, public exports, gallery coverage, unit tests, and an ESLint ownership
boundary.

## 2. Scope and Evidence

The source audit searched Nex UI and NexSignVault implementation, showcase, and
Storybook-source scopes for native selection tags, native interactive inputs,
browser dialogs, and form validation APIs. No native `select`, `option`, or
`optgroup` markup was found. Nex UI's native button, input, and progress
elements are inside existing public owners; NexSignVault production
presentation has no direct native visual-control JSX. DOM inputs found under
NexSignVault are test setup, not rendered product controls.

The existing capability inventory lists `Switch` as missing. Existing
`Checkbox`, `CheckboxGroup`, `RadioGroup`, `Select`, `ThemeSwitcher`, Popover
configuration stories, and motion preference examples were verified in source.
Theme and motion preferences already use the public `Select`; the showcase
controls use public Nex UI components. Nex UI uses Floating UI through its
private adapter for overlay placement and Lucide through its icon adapter.
The existing Vite gallery is a custom showcase rather than Storybook.

## 3. Motivation

Boolean preferences need a distinct switch interaction and visual contract.
Consumers should not recreate it from unstyled browser markup, while the
underlying semantic checkbox remains useful for form submission and keyboard
support.

## 4. Objectives

- Add a controlled/uncontrolled Switch with semantic switch role and form
  interoperability.
- Restrict the generic TextInput to text-entry modes so it cannot expose
  browser-native date, time, color, file, range, number, or password controls.
- Provide disabled, loading, invalid, description, required, and caller-label
  states with theme tokens, visible focus, and reduced-motion behavior.
- Export and demonstrate the component using the existing gallery.
- Permit the native checkbox only in this narrowly owned implementation.
- Update inventories, public API documentation, agent instructions, and the
  NexSignVault motion audit that still described ThemeSwitcher as a native
  select.

## 5. Non-Objectives

This tranche does not complete the enterprise component catalog, add a
third-party control library, replace the custom gallery with Storybook, add
browser automation, or migrate a product feature that has no switch use case.
It does not claim that all accessibility, theme, responsive, or visual
requirements of the larger design-system request have been verified.

## 6. Architecture and Public Contract

`Switch` owns a labelled native checkbox with `role="switch"` and a CSS-module
track/thumb. `checked` controls parent-owned state; `defaultChecked` provides
uncontrolled initialization; `onCheckedChange` reports user changes. Existing
native input attributes, including `name`, `value`, `required`, and refs, are
preserved. Loading prevents duplicate changes and exposes `aria-busy`.
Descriptions and validation messages are connected through
`aria-describedby`; the visual state uses semantic Nex UI tokens.

No external dependency was added. Existing motion tokens and reduced-motion
media preferences are reused. The component does not perform I/O or own
application preference persistence.

## 7. Alternatives Considered

Reusing Checkbox without a distinct contract would expose checkbox visuals and
semantics for a switch request. Replacing the input with a `div` would lose
native form and keyboard behavior. A vendor switch would add dependency and
public API coupling without a demonstrated need. The selected primitive keeps
native semantics while styling the final user experience itself.

## 8. Accessibility, Theme, and Responsive Behavior

The checkbox role is exposed as `switch`; callers provide an accessible name
through visible content or standard ARIA naming attributes. Native keyboard
activation, required state, and form participation are preserved. Focus is
visible, descriptions and errors are programmatically associated, and loading
disables the control. Colors derive from semantic tokens, forced-colors
overrides remain available, and animations honor the system reduced-motion
preference. A 44px minimum label target is retained.

This establishes implementation-level support; it is not a WCAG conformance
claim or a completed manual light/dark/responsive review.

## 9. Unit Testing Strategy

Vitest and Testing Library cover uncontrolled updates, controlled-value
behavior, accessible naming and descriptions, validation state, loading
disablement, and native form submission. RuleTester covers the canonical
Switch-owned checkbox and the existing no-native-control boundary. No
browser-based tests are introduced.

## 10. Affected Areas

- `src/components/inputs/switch.*`
- `src/components/inputs/text-input.component.tsx`
- `src/index.ts` and `src/showcase/stories.tsx`
- `packages/eslint-plugin-nex-ui` native-control owner rule and RuleTester
- component inventory, public API, package architecture, and changelog
- Nex UI component-development instructions
- NexSignVault frontend architecture guidance and motion audit

## 11. Validation Results

Focused tests, typecheck, ESLint, Stylelint, package build, coverage, consumer
verification, and Graphify refresh are pending final execution.

## 12. Remaining Design-System Work

The master expansion remains incomplete. The existing inventory records
substantial unimplemented areas, including MultiSelect/Combobox, form
compositions, dialogs and menus, date/time and file/media controls, navigation,
advanced tables, application layouts, charts, editors, providers, and expanded
showcase documentation. Each capability must be implemented and verified in a
separate coherent tranche; none is represented by a placeholder here.

## 13. Technical Decisions

The semantic input is a checkbox with `role="switch"` rather than a clickable
`div`; this preserves keyboard activation and form participation. TextInput
accepts only text-entry modes. The custom ownership rule allows this specific
native checkbox only when the file, component name, `type`, and `role` all
match.

## 14. Implementation Strategy

Audit source and public API first, implement the component and type boundary,
register the exact native owner, add focused RuleTester and component tests,
then update the gallery, API and inventory documentation before running
quality gates.

## 15. Atomic Commit Plan

The intended commit is `feat(inputs): add native-semantics Switch (IMP-0006)`.
The Nex UI worktree contains extensive pre-existing changes, including edits to
the public index, gallery, component inventory, and controls rule. Those files
cannot currently be staged as an isolated, trustworthy patch; no commit is
created in this tranche.

## 16. Detailed Implementation

Added a dedicated Switch implementation and CSS module; added controlled and
uncontrolled behavior, loading/error/description states, form attributes,
reduced-motion and forced-colors styles; exported and demonstrated it; updated
the TextInput type contract; and expanded native ownership to permit only the
named switch input.

## 17. Affected Files and Modules

The change touches `src/components/inputs/switch.*`,
`src/components/inputs/text-input.component.tsx`, `src/index.ts`,
`src/showcase/stories.tsx`, `scripts/package/verify-isolated-package-consumer.mjs`, the Nex UI controls
ESLint plugin and its tests, component/API/package documentation, agent
instructions, and the NexSignVault motion and compliance audits.

## 18. Public API and Contract Changes

Added `Switch` and `SwitchProps` to the root public API and added the
`TextInputType` export with allowed text-entry modes. Existing consumers using
`TextInput` with date, time, color, file, range, number, or password types must
use a future dedicated component instead. Existing email text fields remain
supported.

## 19. Dependencies

No dependency was added. The existing React peer dependency, CSS modules,
semantic tokens, and reduced-motion styles are sufficient for this
implementation.

## 20. Data and State Changes

The component stores only its uncontrolled checked boolean. Controlled state
and persisted preference values remain consumer-owned. No application data
schema changes.

## 21. Security Considerations

The Switch does not accept or render untrusted markup and performs no
networking, storage, or HTML injection. Standard input name/value semantics
are preserved.

## 22. Performance Considerations

The component adds no runtime package and keeps state local. The Switch CSS is
included with the existing package stylesheet export; no chart, editor, or
other feature implementation is loaded.

## 23. Accessibility Considerations

The control exposes the switch role and checked state, keeps native keyboard
and form behavior, accepts standard accessible naming, associates
descriptions/errors, exposes busy/invalid/disabled states, preserves visible
focus, and honors reduced motion. Unit tests cover naming, descriptions,
validation, and submission. No full WCAG or manual assistive-technology claim
is made.

## 24. Internationalization Considerations

The component defines no translation keys. Labels, descriptions, errors, and
loading semantics remain caller-supplied so consuming applications can
localize them.

## 25. Theme and UI/UX Considerations

Visual states use semantic input, text, accent, danger, focus, and muted-surface
tokens. The switch has a minimum 44px interactive label surface and
reduced-motion/forced-colors adaptations. Light/dark visual inspection remains
pending.

## 26. Error Handling

The component reports validation state through `aria-invalid` and associates
caller-supplied error text. It does not validate application preferences or
swallow consumer callback errors.

## 27. Edge Cases

Tests cover controlled and uncontrolled values, labelled and ARIA-labelled
use, descriptions/errors, loading disablement, and native form submission.
Explicit disabled/invalid combinations and scoped custom-theme screenshots are
not yet manually verified.

## 28. Unit Testing Strategy

Use Vitest/Testing Library for isolated behavior and ESLint RuleTester for
ownership checks. Browser automation and visual regression remain prohibited.

## 29. Actual Unit Test Results

The full unit-only Vitest coverage run passed 36 files and 146 tests. Coverage
was 93.73% statements, 93.84% lines, 90.84% functions, and 86.30% branches,
above all configured minimums. Focused Switch and native-control RuleTester
runs also passed two files and four selected cases.

## 30. Quality Gate Results

`pnpm quality` passed: source-comment governance, implementation governance,
ESLint, TypeScript, Stylelint, theme-token checks, dependency-cruiser, unit
coverage, documentation checks, Prettier, build, package verification, and
isolated consumer verification. The package was rebuilt as
`@gabrielalmeidaflores/nex-ui@0.7.0`; its 44-file tarball and isolated consumer
passed. NexSignVault adopted the versioned local artifact, passed frozen
offline installation and its complete `pnpm quality` pipeline, and retained
92.26% statements, 92.25% lines, 94.55% functions, and 85.08% branches.
Neither package was published.

## 31. Migration and Compatibility

No runtime migration is required. The narrowed TextInput type is a compile-time
compatibility restriction only for callers that previously selected browser-
owned specialized controls through the generic text field.

## 32. Rollback Strategy

Revert only this tranche's isolated Switch files and corresponding index,
type, rule, test, gallery, and documentation updates after establishing a
safe source-control baseline. Do not reset or stage unrelated worktree changes.

## 33. Risks and Mitigations

The main risk is treating the role as sufficient while custom visuals or
loading behavior regress. A native checkbox, focused behavior tests, a narrow
owner rule, semantic tokens, and explicit loading/validation states reduce
that risk. Manual visual and assistive-technology checks remain outstanding.

## 34. Known Limitations

The broader design-system expansion is not complete. MultiSelect, Combobox,
forms, overlays/menus, date/time, file/media, navigation, advanced data
presentation, application layouts, charts, editors, providers, and a complete
component catalog remain unimplemented or unverified. Storybook is not
configured as a real Storybook build; the current documentation surface is the
custom Vite gallery.

## 35. Implementation Deviations

The generic TextInput type restriction was added after the audit found that its
unrestricted native `type` property could expose browser picker and number
spinner UI despite all current JSX examples using safe text-entry modes.

## 36. Implementation Progress

- Confirmed existing ThemeSwitcher, Popover side/alignment/placement controls,
  motion preference controls, and gallery actions use public Nex UI components.
- Confirmed no direct native select/option/optgroup markup in the audited source
  and showcase paths; existing native controls remain inside canonical owners.
- Added Switch and tests, narrowed TextInput input types, and adjusted the
  named-function owner resolution required by the `forwardRef` implementation.
- Focused tests, ESLint, TypeScript, and Stylelint passed. Full quality gates
  remain in progress.

## 37. Related Resources

- `docs/design/COMPONENT_INVENTORY.md`
- `docs/audits/2026-12-23-consolidation-readiness/COMPONENT_INVENTORY.md`
- `docs/architecture/PUBLIC_API.md`
- `packages/eslint-plugin-nex-ui/README.md`
- NexSignVault `frontend/docs/audits/MOTION_INTEGRATION.md`

## 38. Final Outcome

The native-control audit found no direct native select/option/optgroup markup
in the audited production sources or showcase. Existing theme, motion, and
Popover demonstrations use Nex UI `Select`. The generic TextInput can no
longer expose browser-owned picker/spinner input types; Switch is public,
documented, unit-tested, and consumed through the verified 0.7.0 tarball.
Both repositories' full quality pipelines passed. This record completes only
the Switch/native-control tranche. The requested full design-system catalog,
manual visual/accessibility review, and remaining component migrations are
still incomplete.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
