---
id: IMP-0044
title: "Shared contract-aware component playground architecture"
repository: nex-ui
area: "docs"
type: "refactor"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0023", "IMP-0038", "IMP-0040", "IMP-0042", "IMP-0043"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0044 — Shared contract-aware component playground architecture

## 1. Executive Summary

Redesign interactive component playgrounds around one shared, contract-aware
set of playground primitives and a shared layout. The playground separates
property controls, live preview, and generated source into clearly labelled
regions; keeps generated source synchronized with selected properties; adds a
reset-to-defaults action; shows a visible label for every control; supports
independent preview theme selection and responsive viewport previews where
relevant; uses control kinds aligned with TypeScript property contracts
(boolean, select, number, text, optional-content presence); prevents invalid
property combinations through declarative control dependencies; and preserves
realistic component behavior and accessibility. Extend playground metadata and
helpers, centralize the playground renderer in `component-playground.tsx`, migrate
affected per-component controls/renderers, add unit/validation tests, and run
quality gates. Mantine and Storybook Controls are the structural references.

## 2. Background and Context

- `src/showcase/documentation/component-doc-view.tsx` currently renders
  `ComponentPlaygroundView`: a single flat stack containing description,
  controls (Switch for booleans, Select for string selects), preview box, and
  copyable source. It lacks reset, preview theme selection, viewport previews,
  and explicit regions for controls/preview/source.
- `documentation-model.ts` defines `PropertyControlKind = "boolean" | "select"`,
  `PlaygroundValue = string | boolean`, and `ComponentPlayground { description,
controls, code, render }`. `getPlaygroundInitialValues` builds initial state;
  `readPlaygroundBoolean`/`readPlaygroundOption` read typed values.
- 41 component documentation entries define playgrounds with 98 controls:
  55 boolean and 43 select. Numeric properties are often represented as string
  selects (e.g., `totalItems`, `size`, `value`, `lines`, `rows`, `progress`,
  `minRows`, `pageSize`, `debounce`). Several controls are derived toggles
  (`EmptyState` showDetail/showAction, `Spinner` showLabel, `LoadingState`
  showDetail, `PageHeader` showActions/showBreadcrumbs/showContext, `Dialog`
  showFooter, `ProgressBar` indeterminate, `SkeletonGrid` count,
  `SkeletonTable` columns). `AsyncSelect` uses control id `debounce` while the
  public prop is `debounceMs`. Optional content props can currently be toggled
  independently of related controls (for example `ProgressBar` indeterminate +
  value; `FileUpload` progress while status is not `uploading`).
- Existing control rendering uses Nex UI `Switch`/`Select` with visible labels,
  but control kind/options/default metadata is hand-authored and not checked
  against generated component contracts. 7 entries have no playground
  metadata; the template renders a Playground fallback.
- ThemeScope (`ThemeScopeProps { resolvedTheme?: "light" | "dark"; ... }`)
  provides nested semantic-token theming; ThemeProvider exposes `resolvedTheme`
  for the page. Playgrounds currently inherit the page theme only.
- Mantine and Storybook Controls references use a preview canvas with a
  toolbar, a dedicated controls panel with labelled inputs appropriate to
  property types, reset controls, independent preview theme/viewport options,
  and generated code synchronized with control state.

## 3. Problem Statement

Interactive playgrounds are a flat stack with weak separation between controls,
preview, and source. There is no reset action, no independent preview theme or
viewport preview, and control types/options are not tied to the public
TypeScript contracts. Numeric properties appear as string selects, some control
identifiers differ from actual prop names, optional-content toggles are
ambiguous, and invalid property combinations (e.g., indeterminate progress with
a value, progress while status is not uploading) remain selectable. Future
playgrounds could drift further without a shared architecture and validation.

## 4. Motivation

Mantine and Storybook Controls make playgrounds predictable: the preview is a
distinct canvas, controls use the right input type for each contract, source
mirrors control state, users can reset defaults, and preview theme/viewport can
be inspected without changing the surrounding docs. A shared playground
architecture removes per-component layout duplication, prevents invalid
combinations, improves accessibility with visible labels/regions, and gives
contract-driven validation a single place to enforce quality.

## 5. Objectives

- Create one shared `ComponentPlayground` module/component in
  `src/showcase/documentation/component-playground.tsx` owning state, layout,
  controls, toolbar, preview, and source; `component-doc-view.tsx` delegates to
  it for every playground.
- Clearly separate three labelled regions: **Controls**, **Preview**, and
  **Generated source**, with visible region labels, semantic sections, and
  responsive layout (side controls + preview/source on wide screens; stacked on
  narrow screens).
- Keep generated source synchronized with control values via
  `playground.code(values)` and the shared `DocumentationCodeBlock`, preserving
  copy button labels and existing example interactions.
- Add a visible **Reset to defaults** action that restores initial control
  values/code and is disabled when values are already at defaults.
- Render a visible label for every control through the shared control factory.
- Add an independent **Preview theme** selector (Light/Dark/System) using
  `ThemeScope` with local system-theme resolution, without changing the page's
  document theme; preview surface reports its resolved theme.
- Add **Preview viewport** support (Full width/Tablet/Mobile) via
  `ComponentPlayground.viewportPreview` metadata enabled for components whose
  responsive behavior matters; preview canvas updates `data-viewport` width.
- Extend control metadata/helpers for contract-appropriate kinds:
  `boolean`, `select`, `number`, `text`; optional `min/max/step/placeholder`;
  `enabledWhen` dependencies; `presence` for optional-content boolean toggles;
  `inherited` for inherited/native attributes; `derived` for preview-only
  controls. Add `readPlaygroundNumber`/`readPlaygroundText`,
  `isPlaygroundControlEnabled`, and `arePlaygroundValuesAtDefaults` helpers.
- Migrate numeric property controls from string selects to `number` controls
  with numeric defaults/bounds; migrate optional string presence toggles to
  `text` controls where appropriate; rename controls to match public prop
  identifiers; mark optional ReactNode/slot presence toggles, inherited native
  controls, and derived controls explicitly.
- Avoid invalid property combinations with declarative `enabledWhen` rules
  (e.g., ProgressBar value disabled when indeterminate; FileUpload progress
  disabled unless status is uploading) and disabled control states; keep render
  and generated source omitting inactive props.
- Preserve realistic component behavior/accessibility: keep existing preview
  renderers and interactive examples; use Nex UI controls (`Switch`, `Select`,
  `TextInput`, `Button`, `ThemeScope`) with visible labels and accessible
  regions; no invalid combos/code.
- Add unit/validation tests for the shared playground architecture, control
  metadata contract alignment, source synchronization, reset, preview theme,
  viewport previews, dependent controls, and visible labels; update existing
  tests if needed; run all quality gates and record visual limitations.

## 6. Non-Objectives

- Changing public package component APIs, props, styles, tokens, themes, or
  NexSignVault.
- Adding public package components (e.g., a new Slider/ColorPicker).
- Rewriting component documentation content, examples, API sections, or template
  sections outside the Playground section.
- Adding Storybook runtime or a new dependency.
- Replacing all preview render functions with automatic prop-driven rendering.
- Adding browser/E2E or screenshot tests.

## 7. Requirements

- Shared playground component is the only place rendering playground layout,
  control state, reset, preview theme/viewport toolbar, preview surface, and
  generated source; no per-component layout duplication.
- Controls, Preview, and Generated source regions are clearly separated with
  visible labels and programmatic labelling (`section`/`aria-labelledby` or
  `role="region"`), stack responsively on narrow screens, and preserve the
  single generated-source code block per playground.
- Generated source remains `playground.code(values)` and updates immediately
  when any control changes; reset restores the initial generated source.
- Reset-to-defaults button is visible for every playground, restores initial
  control values from `getPlaygroundInitialValues`, and is disabled when values
  are unchanged from defaults.
- Every control has a visible label and accessible name; boolean → Switch,
  select → Select with options, number → numeric TextInput with visible label,
  text → TextInput with visible label.
- Preview theme selector has visible label, options Light/Dark/System, and
  wraps preview in `ThemeScope` with resolved light/dark theme without changing
  the page theme; system resolves safely via `matchMedia` with fallback and
  updates on preference change.
- Viewport selector appears only when `playground.viewportPreview` is true,
  has visible label and Full width/Tablet/Mobile options, sets preview canvas
  `data-viewport`, and constrains canvas width via token/rem-based CSS without
  overflowing layout.
- Control metadata supports `kind`, `options`, `min`, `max`, `step`,
  `placeholder`, `enabledWhen`, `presence`, `inherited`, `derived`; existing
  `label` stays required/visible; defaults remain typed `PlaygroundValue`.
- Contract-appropriate control kinds are used for direct public props:
  boolean props → boolean; numeric props → number; literal-union/string props →
  select/text; optional content props may use boolean presence toggles marked
  `presence`; inherited native controls marked `inherited`; preview-only
  controls marked `derived`.
- Numeric controls use numeric defaults/values; migrated render/code paths read
  numbers with `readPlaygroundNumber`; text controls read strings with
  `readPlaygroundText`; code snippets remain valid JSX.
- Declarative `enabledWhen` dependencies disable dependent controls when
  prerequisite values do not match; render/code omit inactive props; at minimum
  ProgressBar value/indeterminate and FileUpload progress/status combinations
  are prevented. `reset` restores a valid default combination.
- Existing playground test expectations for accessible control names, copy
  labels, and preview interactions continue to pass (or are updated only for
  intentional label/identifier changes).
- Tests validate control metadata completeness and contract alignment for all
  playgrounds: labels non-empty, valid kinds/options/defaults, numeric bounds,
  `enabledWhen` references valid controls/values, control ids valid props or
  explicitly marked presence/inherited/derived, and own-prop kind compatibility.
- All styles are semantic-token based, consistent with documentation visual
  hierarchy, responsive, light/dark/system compatible, and reduced-motion safe.

## 8. Acceptance Criteria

- Component pages render one shared playground with distinct Controls, Preview,
  and Generated source regions and no per-component layout code.
- Changing controls updates preview and generated source; Reset to defaults
  restores defaults, updates source/preview, and becomes disabled.
- Every control has a visible label and the appropriate control type for its
  property contract; numeric/text controls work; optional-content presence and
  derived/inherited controls are explicitly classified.
- Preview theme selection independently changes the preview's resolved theme
  (light/dark/system) without changing the document theme; viewport selection
  changes preview width only for marked components.
- Invalid combinations are blocked: ProgressBar value disabled when
  indeterminate; FileUpload progress disabled unless status is uploading.
- Existing component playground interactions, examples, copy labels, and
  template structure tests pass; new playground tests/validation pass.
- `pnpm quality` passes (or remaining blockers reported exactly), and visual
  review is recorded honestly with the browser-inspection limitation.

## 9. Existing Implementation Analysis

- `ComponentPlaygroundView` in `component-doc-view.tsx` maps controls to Switch
  or Select, renders `PreviewComponent values`, and passes source to
  `DocumentationCodeBlock` with label `${componentName} playground source`.
  Playground section currently renders description, controls, preview, source
  in a flat stack (template wraps in `data-doc-section="playground"`).
- `documentation-model.ts`: `PropertyControlKind` only boolean/select;
  `PlaygroundValue` string|boolean; helpers `getPlaygroundInitialValues`,
  `readPlaygroundBoolean`, `readPlaygroundOption`, `jsxSnippet`. No number/text,
  reset defaults comparison, dependencies, or metadata classification.
- `ThemeScope` supports `resolvedTheme` light/dark; ThemeProvider context has
  `resolvedTheme` and system resolution logic in provider.
- Existing tests query controls by role/name:
  `Button` Loading switch, Variant combobox; FileUpload Status combobox/Retry;
  Popover/Dropdown/Motion/Toast/FilterChip/Pagination inputs; template test
  asserts one TSX code block in Playground and Loading switch. These labels must
  be preserved where controls keep their meaning.
- Numeric controls found: Icon size, Pagination totalItems, FilterCount count,
  Spinner size, SkeletonText lines, SkeletonList rows, SkeletonGrid count,
  SkeletonTable rows/columns, SkeletonRegion tabIndex, ProgressBar value,
  CircularProgress value/size, TextArea minRows, FileUpload progress,
  AsyncSelect debounce (prop debounceMs)/pageSize. Text/presence candidates:
  Spinner showLabel, LoadingState showDetail, EmptyState showDetail/showAction,
  PageHeader showActions/showBreadcrumbs/showContext, Dialog showFooter.
- Valid CSS/density expectations live in `tests/documentation-typography.test.ts`;
  showcase layout/panel styles in `showcase.css`; documentation code and
  table styles in `documentation.css`.

## 10. Impact Analysis

Affected:

- `src/showcase/documentation/documentation-model.ts`: extend control/value
  types, helpers, validation metadata.
- `src/showcase/documentation/component-playground.tsx` (new): shared
  playground layout/state/toolbar/controls/preview/source/reset/theme/viewport.
- `src/showcase/documentation/component-doc-view.tsx`: replace
  `ComponentPlaygroundView` with shared `ComponentPlayground`.
- `src/showcase/documentation/*.tsx` documentation entries for affected
  playgrounds: numeric/text control migrations, id renames, presence/inherited/
  derived markers, dependencies, and `viewportPreview` flags.
- `src/showcase/documentation/documentation.css` (or `showcase.css` where
  docs styles live): playground layout/regions/controls/canvas/viewport/theme
  styles; token-only, responsive, no decorative cards/shadows.
- `tests/component-playground.test.tsx` (new): behavior and metadata tests.
- `tests/component-documentation-template.test.tsx` / `src/showcase/showcase.test.tsx`:
  adjust if new toolbar controls/region labels affect queries; preserve
  interactions.
- `tests/documentation-typography.test.ts` if playground CSS source assertions
  are added.
- Record/changelog.

No public API/runtime/dependency changes; no guide/composition/template content
changes except Playground section internals.

## 11. Architecture and Design

- Model (`documentation-model.ts`):
  - `PropertyControlKind = "boolean" | "select" | "number" | "text"`.
  - `PlaygroundValue = string | boolean | number`.
  - `PropertyControl` adds optional `min`, `max`, `step`, `placeholder`,
    `enabledWhen?: Readonly<Record<string, PlaygroundValue>>`, `presence`,
    `inherited`, `derived`; existing `id`, `label`, `kind`, `options`,
    `defaultValue` remain.
  - `ComponentPlayground` adds optional `viewportPreview?: boolean`.
  - Helpers: `getPlaygroundInitialValues`, `readPlaygroundBoolean`,
    `readPlaygroundOption`, `readPlaygroundNumber` (finite fallback + optional
    clamp?), `readPlaygroundText`, `isPlaygroundControlEnabled(control, values)`,
    `arePlaygroundValuesAtDefaults(values, controls)`.
- Shared component (`component-playground.tsx`):
  - Props: `componentName`, `playground`, maybe `viewportPreview` from metadata.
  - State: `values` initial defaults; `previewTheme` light/dark/system
    (default `system`); `viewport` full/tablet/mobile (default full); local
    `systemTheme` resolved via matchMedia listener; derived `resolvedPreviewTheme`.
  - Reset action: `Button variant="outline" size="sm"` labelled
    "Reset to defaults", `disabled={arePlaygroundValuesAtDefaults(...)}`,
    restores `getPlaygroundInitialValues`.
  - Toolbar: visible-labeled `Select` "Preview theme" (Light/Dark/System) and
    conditional `Select` "Preview viewport" (Full width/Tablet/Mobile) when
    `playground.viewportPreview`; help text optional.
  - Layout regions:
    - Controls panel `<section aria-labelledby>` with visible label "Controls";
      shared `PlaygroundControl` renders Switch/Select/TextInput (number/text)
      with visible label and disabled when `enabledWhen` fails; updates values.
    - Preview region `<section aria-labelledby>` with visible label "Preview";
      `ThemeScope` wrapper with `resolvedTheme`, `data-preview-theme` and canvas
      `data-viewport`; renders `<PreviewComponent values={values} />`.
    - Source region `<section aria-labelledby>` with visible label "Generated
      source"; `DocumentationCodeBlock` source/language tsx/label preserved.
  - Layout: CSS grid with controls column + preview/source column on desktop,
    single column at `<=64rem`/narrow; region labels metadata typography,
    preview canvas bounded/scrollable, viewport widths via `data-viewport`
    (`tablet`/`mobile` max widths using rem tokens/values), preview theme
    surface token background/border; no cards/shadows.
  - Control kind rendering:
    - boolean → Nex UI Switch with `label`; disabled per dependency.
    - select → Nex UI Select with `label`, options, disabled.
    - number → visible `<label>` + Nex UI TextInput (`inputMode="decimal"`,
      `value` string state synced, parse finite number, min/max clamp optional).
    - text → visible `<label>` + Nex UI TextInput value update.
  - Contract/classification metadata:
    - `presence: true` for boolean toggles of optional content props (id matches
      actual prop name): `EmptyState action`, `PageHeader actions/breadcrumbs/
context`, `Dialog footer`, `DataTable loading` (object prop presence).
    - `inherited: true` for inherited/native props: Button disabled; IconButton
      size/disabled/loading; TextInput disabled/readOnly; TextArea disabled;
      FileInput accept/multiple/disabled; FileDropzone multiple/disabled;
      SearchInput disabled; Checkbox disabled; Switch disabled.
    - `derived: true` for preview-only derived controls: ProgressBar
      indeterminate; SkeletonGrid count; SkeletonTable columns.
    - Rename controls to prop IDs: AsyncSelect `debounce` → `debounceMs`;
      EmptyState showDetail/showAction → detail text/action presence; Spinner
      showLabel → label text; LoadingState showDetail → detail text; PageHeader
      show* → actions/breadcrumbs/context; Dialog showFooter → footer.
    - numeric migrations to number kind/defaults/bounds and numeric reads:
      Icon size, Pagination totalItems, FilterCount count, Spinner size,
      SkeletonText lines, SkeletonList rows, SkeletonGrid count, SkeletonTable
      rows/columns, SkeletonRegion tabIndex, ProgressBar value, CircularProgress
      value/size, TextArea minRows, FileUpload progress, AsyncSelect debounceMs/
      pageSize.
    - Dependencies: ProgressBar value enabledWhen `{ indeterminate: false }`;
      FileUpload progress enabledWhen `{ status: "uploading" }`.
    - Viewport preview flags: DataTable, Pagination, PageHeader, Dialog, Toast,
      Popover, DropdownMenu (representative responsive components).
- Reference pattern: Mantine/Storybook Controls preview + controls + source
  layout, reset button, preview theme/inspector toolbar, and typed controls.

## 12. Alternatives Considered

- **Keep existing flat `ComponentPlaygroundView` and add ad-hoc features per
  component**: rejected; duplicates layout and prevents consistent validation/
  reset/theme/viewport behavior.
- **Generate controls fully automatically from componentReference**: rejected as
  it would expose required props/children/callbacks and lose realistic preview
  composition; chosen approach derives control kind/options from hand-authored
  metadata but validates them against contracts and classifies derived/
  inherited/presence controls.
- **Add a new public Slider/NumberInput component**: rejected; no public API
  changes, use Nex UI TextInput with numeric inputMode and validation.
- **Render preview in tabs**: rejected; requiring separate preview/controls/
  source regions visible with clear separation, not hidden tabs.
- **Apply preview theme by changing document theme**: rejected; preview theme
  must be independent via ThemeScope.
- **Smooth scrolling/animations for layout changes**: avoided; respect reduced
  motion and keep static layout.

## 13. Technical Decisions

- Shared `ComponentPlayground` owns all playground chrome and state; per-component
  metadata keeps only `description`, `controls`, `code`, `render`, optional
  `viewportPreview`.
- Control kinds map directly to contract types with explicit classification
  flags (`presence`, `inherited`, `derived`) for non-direct own-prop controls;
  validation test requires classification.
- Preview theme defaults to `system`, resolved via guarded `matchMedia` with
  listener/fallback; ThemeScope renders the preview in the resolved light/dark
  scope without touching document theme.
- Viewport previews are opt-in via `viewportPreview`; widths Full/Tablet/Mobile
  are CSS data attributes on the preview canvas.
- Reset only resets property control values to defaults (preview theme/viewport
  are preview chrome and remain user-selected); reset disabled when unchanged.
- No new dependencies; all controls reuse public Nex UI components.
- Existing copy button accessible names and control labels for existing tests
  preserved where meaningful.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Extend `documentation-model.ts` types/helpers and add unit tests for helpers/
   metadata validation.
3. Add shared `component-playground.tsx` with regions, control factory, reset,
   theme selector/ThemeScope, viewport selector/canvas, source sync; wire into
   `component-doc-view.tsx`.
4. Migrate playground metadata/render/code functions across documentation files:
   numeric/text kinds, id renames, presence/inherited/derived markers,
   dependencies, viewport flags; preserve existing behavior/labels.
5. Add shared playground CSS (regions/toolbar/controls/canvas/viewport) using
   tokens; responsive stack; reduced-motion safe.
6. Add/adjust tests for playground regions, visible labels, source sync, reset,
   preview theme independence, viewport selector, dependent controls, metadata
   contract validation; update existing tests if queries changed.
7. Run focused tests, `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
   `pnpm check:theme`, `pnpm format:check`, `pnpm test`, and `pnpm quality`.
8. Attempt browser review of playground layout, controls, theme/viewport, reset,
   source, responsive stacking, light/dark themes; otherwise record
   `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
   uninspected states.
9. Update record results/status and changelog; rerun
   `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI playground-architecture commit covering model/helpers, shared
component, documentation migrations, CSS, tests, record, and changelog. Runtime
Git mutation is prohibited; leave changes unstaged and report the boundary
(workspace also contains prior uncommitted IMP-0038–0043 work).

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/showcase/documentation/documentation-model.ts`
- `src/showcase/documentation/component-playground.tsx` (new)
- `src/showcase/documentation/component-doc-view.tsx`
- `src/showcase/documentation/actions.tsx`, `data-display.tsx`, `empty-state`
  and other documentation modules (`feedback.tsx`, `foundations.tsx`,
  `inputs.tsx`, `layout.tsx`, `motion.tsx`, `overlays.tsx`) for metadata/render/
  code migrations.
- `src/showcase/documentation/documentation.css`
- `tests/component-playground.test.tsx` (new)
- `tests/component-documentation-template.test.tsx` / `src/showcase/showcase.test.tsx`
  (only if queries change)
- `tests/documentation-typography.test.ts` (if CSS source assertions added)
- `docs/implementation-plan/0044-shared-playground-architecture.md`,
  `CHANGELOG.md`

## 18. Public API and Contract Changes

No published package API changes. Showcase-only playground metadata types expand
(kinds number/text, dependencies, classification flags, viewportPreview); internal
documentation helpers are additive.

## 19. Dependencies

None added or removed. Reuses existing React, Nex UI `Switch`, `Select`,
`TextInput`, `Button`, `ThemeScope`, `Icon`, and `DocumentationCodeBlock`.

## 20. Data and State Changes

Playground-local state adds property values (string/boolean/number), preview
theme preference/system resolution, and viewport selection; reset restores
default values. No persistence or backend data changes.

## 21. Security Considerations

No user data, network, storage, or HTML injection. Preview/source content remain
static documentation content; control values are constrained by metadata and
render/code functions using known-safe component props.

## 22. Performance Considerations

Shared component renders small control sets; number/text input state is local;
system theme listener only attaches one media query; viewport/theme changes
update CSS attributes without rerendering unrelated docs. No draft/runtime
impact.

## 23. Accessibility Considerations

- Visible labels for every control (Switch/Select labels, explicit label +
  TextInput for number/text), associated names, and keyboard operation.
- Regions labelled via visible labels and `aria-labelledby`; reset button is a
  native Nex UI Button with disabled state; toolbar selects labelled.
- Disabled dependent controls remain visible/labelled and communicate disabled
  state; Reset disabled at defaults; no focus loss on control updates.
- Preview surface preserves component semantics; ThemeScope scoped theme leaves
  page theme/document attributes unchanged.

## 24. Internationalization Considerations

Documentation labels remain English showcase content; no package locale/consumer
copy changes. Existing localized component labels in previews remain.

## 25. Theme and UI/UX Considerations

- Playground layout uses neutral surfaces, subtle borders, token spacing,
  metadata labels (`xs` medium muted), compact controls, and no decorative
  cards/shadows/gradients; respects documentation typography scale.
- Preview canvas uses ThemeScope so preview light/dark/system selection is
  independent; preview surface tokens adapt; viewport widths constrain canvas
  (tablet/mobile) while keeping page layout stable.
- Responsive: controls and output columns stack at narrow viewports; controls
  wrap; long code remains in scrollable `DocumentationCodeBlock`.
- Reduced motion: no animated transitions beyond fast token transitions; no
  smooth scrolling/animations introduced.

## 26. Error Handling

- Invalid/empty numeric input keeps the last valid control value; parser ignores
  NaN; bounds clamp via control metadata.
- System theme resolution falls back to light when `matchMedia` unavailable.
- Dependency rules evaluate missing values safely; controls disable when
  prerequisites absent; render/code omit inactive props.
- Unknown/absent controls fall back to no changes; missing playground metadata
  still renders template fallback. No thrown errors from missing clear.

## 27. Edge Cases

- Control defaults must satisfy dependencies and option membership; validation
  tests enforce.
- Reset from changed values restores defaults and generated source; reset is
  disabled initially and after resetting.
- Preview theme system updates on OS change; independently selectable light/dark
  leaves page theme unchanged.
- Viewport selector appears only for marked components; full width restores
  unconstrained canvas; mobile/tablet canvas scrolls/wraps internally.
- Numeric/text inputs maintain visible labels and accessible names; control
  disabled by dependency still shows current value but cannot change.
- Renaming control IDs updates render/code defaults/options consistently so
  generated code remains valid JSX and contract-aligned.
- Existing tests referencing labels/roles must remain valid or be updated only
  for intentional metadata changes.

## 28. Unit Testing Strategy

- `documentation-model` helper tests: defaults, dirty comparison, number/text
  readers, dependency evaluation, all existing helper behavior.
- `tests/component-playground.test.tsx`:
  - Button: Controls/Preview/Generated source regions with visible labels; all
    controls labelled; Variant/Loading updates preview and source; Reset disabled
    initially, enabled after change, restores defaults/source and disables;
    preview theme select changes scoped `data-nex-theme` (light/dark) without
    changing document theme; Button has no viewport selector.
  - PageHeader (or DataTable): viewport selector present; Full/Tablet/Mobile
    updates canvas `data-viewport`.
  - ProgressBar: indeterminate switch disables value control; turning off
    re-enables; generated source omits value when indeterminate; reset restores
    defaults.
  - FileUpload: progress control disabled unless status uploading.
  - Numeric/text migration sample (Spinner label/size or Pagination totalItems):
    visible labels, numeric/text updates source/preview.
- Metadata validation over all `componentDocumentations`: every playground
  control has label/kind/valid default/options/bounds; dependencies reference
  existing controls/values; own-prop controls use compatible kind; non-own
  controls explicitly marked presence/inherited/derived; viewport flags
  boolean; no duplicate control ids per playground.
- Existing showcase/template tests remain green with updated query assumptions.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Internal showcase only. Existing component examples, routes, API sections, code
block copy labels, and template structure remain compatible. Playground control
labels remain where unchanged; renamed derived/control ids only affect internal
metadata. No public package migration.

## 32. Rollback Strategy

Revert playground model/helpers, shared component, documentation metadata/render
migrations, CSS, tests, record, and changelog; restore flat
`ComponentPlaygroundView`. No data/package migration.

## 33. Risks and Mitigations

- Risk of breaking existing interaction tests: preserve labels/roles for
  unchanged controls, run focused showcase/template tests, update only intentional
  changes.
- Risk of large metadata migration errors: validate all control defaults/options/
  dependencies and contract alignment with tests; migrate module by module.
- Risk of ThemeScope not applying to portalled overlays: preview surface theme is
  independent; portal mirroring follows existing component logic; document
  limitation if observed manually (browser verification unavailable).
- Risk of CSS specificity with Nex UI controls: use contract-aware shared field
  markup and token-only CSS; Stylelint/theme checks.
- Risk of number input UX/parsing: keep visible label, sync valid string value,
  ignore invalid/empty intermediate, clamp bounds; test.
- Risk of invalid combos lingering: dependency metadata + disabled controls +
  render/code omission + tests.
- Risk of previous uncommitted work interacting: run full quality and report
  exact blockers if any.

## 34. Known Limitations

No browser visual inspection in this headless session. Playground layout
alignment, responsive stacking, preview theme contrast and portal behavior,
viewport canvas sizing, reset/source transitions, and light/dark/system
appearance require manual browser verification. No browser automation or
screenshots added. jsdom tests cannot prove geometry.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md` files/skills; audited current
  playground renderer, metadata, controls, and tests; created record;
  implementation not started.

## 37. Related Resources

- [IMP-0042 standardized component documentation template](./0042-standardized-component-documentation-template.md)
- [IMP-0040 documentation visual hierarchy](./0040-documentation-visual-hierarchy.md)
- [IMP-0041 code presentation system](./0041-code-presentation-system.md)
- [Component development skill](../../.github/skills/component-development/SKILL.md)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [Design tokens](../../docs/design/DESIGN_TOKENS.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Focused tests during implementation:

- `pnpm exec vitest run tests/component-playground.test.tsx tests/component-documentation-template.test.tsx tests/documentation-typography.test.ts src/showcase/showcase.test.tsx`

Static and quality gates:

- `pnpm lint:styles`
- `pnpm check:theme`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- Playground tests prove separated regions/labels, source synchronization,
  reset behavior, independent preview theme, conditional viewport previews,
  dependency-disabled invalid combinations, numeric/text controls, and metadata
  validation/contract alignment across all playgrounds.
- Existing template/showcase interactions and copy labels remain green.
- `pnpm quality` passes end to end (or remaining blockers are reported exactly).
- Manual/visual review of playground layout, controls, preview theme/viewport,
  reset/source updates, responsive stacking, and light/dark/system rendering;
  otherwise record `Visual gate: NOT VERIFIED — browser inspection unavailable`
  and list uninspected states.
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
