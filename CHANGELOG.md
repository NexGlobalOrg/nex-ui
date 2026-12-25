# Changelog

## [Unreleased]

### Fixed

- [IMP-0016 — Modal-anchored popover layering](docs/implementation-plan/0016-modal-anchored-popover-layering.md): Completed: modal-anchored Popovers use a token-backed layer above Dialog; NexSignVault adopted the verified package and validated pointer/keyboard selection in light/dark desktop and mobile layouts.

- [IMP-0013 — Responsive pagination](docs/implementation-plan/0013-responsive-pagination.md): In progress: replacing wrapped desktop controls with container-based desktop, tablet and mobile pagination compositions.

- [IMP-0012 — Storybook layout and alignment audit](docs/implementation-plan/0012-storybook-layout-and-alignment-audit.md): In progress: correcting popover corner positioning and motion-control row alignment in the component gallery.

- [IMP-0011 — Responsive spacing and overflow](docs/implementation-plan/0011-responsive-spacing-and-overflow.md):
  In progress: improved skeleton composition spacing, scrollable tables and
  constrained control layouts; responsive audit and consumer adoption remain open.

- [IMP-0008 — Visual consistency and dimension stability](docs/implementation-plan/0008-visual-consistency-and-dimension-stability.md):
  In progress: stabilized search action slots, selection trigger composition,
  anchor-width overlays, loading button layout, custom text and direction-aware
  indicator placement, skeleton sizing and visibility, and containment of
  visually hidden skeleton headings; preserved sortable table headers during
  loading, added an opt-in motion-aware table-body reveal, and standardized
  table and pagination icons. Loading announcements sit outside their busy
  regions to avoid deferring the status itself, including multi-select and
  standalone loading messages. A shared, opt-in opacity reveal supports local
  content replacements as well as table bodies, without delaying data or
  adding wrappers. The reveal respects reduced and disabled motion.
- Established skeleton-loading-first guidance for new asynchronous content,
  with explicit exceptions for operations better represented by progress.
- Added explicit pending feedback for `CommandSearch` retries while preserving
  the error message and returning focus to the search input.
  Select and MultiSelect now show a decorative spinner in their existing
  trigger icon slot while options load.
  Expanded public gallery examples for constrained
  selections, form alignment, search states, and scoped overlays. Full
  responsive visual review remains open.

### Added

- [IMP-0015 — Public file dropzone and upload components](docs/implementation-plan/0015-public-file-dropzone-and-upload.md):
  Added generic public file dropzone and upload item components with native
  selection, drag feedback, validation callbacks, removal, caller-supplied
  progress and retry actions; no upload transport or fake progress is included.

- [IMP-0014 — Complete design system experience](docs/implementation-plan/0014-complete-design-system-experience.md):
  Added generic accessible Dialog, AlertDialog and Toast components with
  semantic themes, motion lifecycle, focus restoration and public gallery coverage.

- [IMP-0010 — Accessible file input](docs/implementation-plan/0010-file-input.md):
  Add a generic, accessible file-selection primitive with native form
  semantics, localized labels, and theme-aware focus and disabled states.

- [IMP-0007 — MultiSelect composition](docs/implementation-plan/0007-multi-select.md):
  Added a form-compatible multi-value picker composed from CheckboxGroup and a
  named Popover dialog, with selection feedback, loading and validation states,
  repeated native form values, gallery and public API coverage, focused unit
  tests, and an isolated consumer verification. Built Nex UI 0.8.0 and adopted
  its unpublished local artifact in NexSignVault.
- [IMP-0006 — Native control policy and Switch primitive](docs/implementation-plan/0006-native-control-policy-and-switch.md):
  Added a public, form-compatible Switch with owned visuals, loading and
  validation states, semantic theme tokens, reduced-motion behavior, gallery
  coverage, and a narrowly authorized native checkbox implementation.
  Restricted TextInput to text-entry modes so it cannot expose unowned native
  picker and number-spinner controls. Built and verified Nex UI 0.7.0 and
  adopted its versioned local artifact in NexSignVault; no public publication
  occurred.
- [IMP-0005 — Controlled data table and filter primitives](docs/implementation-plan/0005-controlled-data-table-and-filter-primitives.md):
  Added controlled generic table and pagination APIs, reusable anchored
  filtering and search presentation, gallery examples, and unit coverage.
  Built and verified the versioned local consumer artifact `0.6.0`. A
  subsequent narrow-screen review updated Pagination to stack page-size
  selection and wrap page controls without document-level horizontal overflow.
- [IMP-0004 — Responsive page headers and controls](docs/implementation-plan/0004-responsive-page-header-and-controls.md):
  Added the public, container-aware PageHeader composition, full-width and
  constrained gallery examples, and shared layout/button tokens; Button
  variants preserve a 44px minimum interactive target. Gallery table overflow
  is contained in a keyboard-accessible region. The consumer artifact is
  versioned as `0.5.0`.
- [IMP-0003 — Reusable skeleton loading system](docs/implementation-plan/0003-reusable-skeleton-loading-system.md):
  Added themed skeleton region, text, grid, list, and table compositions with
  localized busy-status announcements and decorative, non-interactive rows.
  Built and verified the versioned local consumer artifact `0.4.0`.

### Changed

- [IMP-0009 — Consolidation and readiness audit](docs/implementation-plan/0009-consolidation-and-readiness-audit.md): In progress: strengthened release and testing governance, including lint checks for common focused or disabled tests; readiness verification remains incomplete.

- [IMP-0002 — Unit-only testing governance](docs/implementation-plan/0002-unit-only-testing-governance.md):
  Removed Nex UI E2E, integration, browser, and visual automation infrastructure
  and dependencies; added centralized unit-only governance while preserving
  Vitest coverage gates and manual Storybook/preview functionality.
- [IMP-0001 — Implementation traceability and commit governance](docs/implementation-plan/0001-implementation-traceability-governance.md):
  Implemented repository-local record validation, Commitlint hooks, CI and
  release checks, and agent guidance; local atomic commits remain blocked by
  the preexisting mixed worktree.

## 0.3.3 (unreleased)

- Add themed Checkbox and CheckboxGroup controls with mixed, loading,
  disabled, validation, ref, and native form semantics.
- Add RadioGroup with typed choices, native keyboard behavior, disabled
  options, controlled state, and associated validation feedback.
- Demonstrate selection control states in the public component gallery and
  restrict native input ownership to their canonical implementations.

## 0.3.2 (unreleased)

- Add a typed select-only combobox with grouped options, keyboard navigation,
  typeahead, controlled values, validation copy, and a collision-aware listbox.
- Compose ThemeSwitcher and gallery controls from the canonical Select.
- Forward Button refs and support direct compound content for design-system
  consumers that own a custom button layout.

## 0.3.1 (unreleased)

- Keep body-level overlays as positioned boxes while mirroring motion-provider
  state, so their geometry and scoped reduced-motion behavior remain intact.

- Escape clipping ancestors with a body-level popover portal while preserving
  scoped Nex UI theme values and motion preferences.
- Add configurable preferred-side fallback and automatic best-fit placement,
  dynamically constrained sizing, and placement-aware popover transitions.

## 0.2.0 (unreleased)

- Add the generic, accessible `CommandSearch` overlay with grouped options,
  keyboard navigation, explicit selection, focus restoration, and responsive
  sizing.
- Derive primary interaction, focus, accent, and selection roles from the
  scoped brand color.
- Expose the complete semantic color set through validated theme
  configuration.
- Apply semantic selected-state styling to pressed or expanded icon buttons.
- Enforce primary-derived theme roles and reject hardcoded or mode-specific
  component colors.

## 0.1.0

- Publish the versioned component package on GitHub Packages.
- Establish an independent React package with public ESM and declaration
  outputs.
- Add semantic light/dark/system theme contracts, validated customization,
  and persistent preferences.
- Provide Button, IconButton, Icon, TextInput, Badge, Card, EmptyState,
  Spinner, Popover, and ThemeSwitcher primitives.
- Include all icon names required by the current Nexdoc consumer behind the
  Nex UI icon adapter.
- Add a runnable public-component gallery and independent quality governance.
