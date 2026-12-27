---
id: IMP-0034
title: "Refined file upload experience in shared components"
repository: nex-ui
area: "design-system"
type: "refactor"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0033", "IMP-0032", "nexsignvault/frontend:IMP-0041"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0034 — Refined file upload experience in shared components

## 1. Executive Summary

Refine the shared Nex UI `FileDropzone` and `FileUpload` presentation so file
selection and selected files feel cohesive and aligned with the approved
Resend-inspired identity. Add a compact upload affordance to the dropzone and
turn `FileUpload` into a structured file item with leading file iconography,
clear name and metadata hierarchy, aligned removal action, token-based padding,
semantic progress/error states, and restrained state transitions. Keep the
public API, validation behavior, accessibility semantics, and both themes
intact. Update Storybook, unit tests, documentation, and the coordinated
NexSignVault adoption (IMP-0041).

## 2. Background and Context

Audit of `src/components/inputs/file-dropzone.component.tsx` and
`file-dropzone.module.css` shows a centered label plus description inside a
dashed surface (min-height 5.5rem, padding space-3) with no upload iconography.
`src/components/inputs/file-upload.component.tsx` and `file-upload.module.css`
render a padded card-like vertical stack of name, size, status, error, progress
and retry controls. The remove control sits beside the name group rather than
as a consistently aligned trailing action, there is no file icon, and the
metadata is not grouped into a clear summary row. The NexSignVault document
upload currently renders its own plain text list and text remove buttons
instead of the shared `FileUpload` rows, compounding the disconnected look.

## 3. Problem Statement

The shared upload area reads as generic: the dropzone has no upload
affordance, selected files are presented as loose text rows with inconsistent
action placement, and progress/error states do not share a structured layout.
Consumers are forced to build their own file items, which diverges from the
shared visual language.

## 4. Motivation

A cohesive upload experience keeps the user oriented from dropzone to queued
file to status/error recovery. Structured file items with consistent
iconography, aligned actions, compact padding, and semantic state treatment
match the restrained product identity while remaining accessible and themeable.

## 5. Objectives

- Refine `FileDropzone` into a compact, refined surface with a token-based
  upload icon, preserved native input semantics, dragging/disabled/focus
  states, and smooth token-timed border/background transitions.
- Refine `FileUpload` into a structured file item: leading file icon, file name
  and metadata (size + status) hierarchy, trailing aligned remove control,
  progress row, and error row with optional retry.
- Use consistent internal padding, typography roles, semantic state colors, and
  motion tokens across all upload states.
- Preserve existing public props, statuses, validation callbacks, accessible
  names/roles, progress semantics, disabled behavior, and reduced-motion
  behavior.
- Update Storybook documentation, stories/playground, and focused unit tests.
- Coordinate NexSignVault consumption through the local vendor artifact in
  IMP-0041.

## 6. Non-Objectives

- Changing upload transport, validation rules, queue ownership, or HTTP
  contracts.
- Adding new public components, props, or a second file queue abstraction.
- Redesigning NexSignVault pages beyond adopting the shared component.
- Adding browser/E2E or visual-regression infrastructure.
- Changing unrelated components or global tokens.

## 7. Requirements

- `FileDropzone` keeps its public props and native input contract; renders a
  decorative `arrow-up` icon inside the label row, keeps `min-height: 5.5rem`
  and `padding: var(--nex-space-3)`, and retains `data-dragging`, focus-visible
  outline, and disabled styling.
- `FileUpload` keeps `FileUploadProps` and `FileUploadStatus` unchanged and
  renders a structured grid: leading `file-text` icon, content column with name
  and metadata, trailing removal `IconButton`, progress bar, and error row.
- Status metadata (`role="status"`), error (`role="alert"`), progress label and
  value semantics, `article` accessible name, and action labels remain intact.
- Internal padding and gaps use existing spacing tokens; typography uses the
  documented compact roles; colors use semantic tokens only; state transitions
  use motion tokens with a reduced/none alternative.
- Remove action aligns consistently at the trailing edge with a stable target
  size; retry remains a secondary button associated with the error state.
- Storybook documentation and stories describe the structured file item and
  state transitions; tests cover the preserved/added presentation behavior.
- No raw spacing, radius, typography, or color values; Stylelint, theme,
  documentation, and quality gates pass.

## 8. Acceptance Criteria

- Dropzone and file rows present a compact, structured upload experience with
  consistent iconography, padding, alignment, and state treatment.
- Public APIs and existing behavior tests remain valid; focused new tests
  describe the structured item and state presentation.
- Storybook documentation/stories and component inventory remain accurate.
- Light and dark themes use semantic tokens; reduced motion disables
  transitions; long names and narrow widths reflow without clipping.
- `pnpm quality` passes; limitations recorded honestly.

## 9. Existing Implementation Analysis

- `src/components/inputs/file-dropzone.component.tsx`: label-based dropzone
  with hidden native input, drag-depth handling, validation callbacks, label
  and description spans; no icon.
- `src/components/inputs/file-dropzone.module.css`: flex column, centered,
  min-height 5.5rem, padding space-3, gap space-1, dashed border, dragging
  border/background tokens, focus-visible on label, disabled opacity.
- `src/components/inputs/file-upload.component.tsx`: article with metadata
  row (name group + IconButton), optional ProgressBar, status span, error
  span, optional retry Button; no file icon, no structured metadata row.
- `src/components/inputs/file-upload.module.css`: flex column, padding
  space-4, gap space-2, subtle border, radius-md, name medium; size/status sm;
  error danger sm; no transitions or status border accents.
- Tests: `file-upload.test.tsx` asserts article name, progress values,
  remove/retry callbacks, disabled actions, alerts, status text;
  `file-dropzone.test.tsx` asserts native input, accessibility, drag state,
  disabled behavior.
- Quality constraints: `tests/density-standards.test.ts` asserts dropzone
  min-height 5.5rem and padding space-3; `tests/decorative-standards.test.ts`
  asserts FileUpload subtle border and radius-md; typography tests assert
  medium table headers etc. (no upload assertions).

## 10. Impact Analysis

Affected: `file-dropzone.component.tsx`, `file-dropzone.module.css`,
`file-upload.component.tsx`, `file-upload.module.css`, their unit tests,
Storybook documentation (`src/showcase/documentation/inputs.tsx`),
stories (`src/showcase/stories.tsx`), and optionally component inventory
description. No API/export changes, no token changes, no consumer code in this
repository. NexSignVault adoption is tracked in IMP-0041.

## 11. Architecture and Design

- Keep both components presentational and caller-owned for state/validation.
- `FileUpload` structure: article grid with icon column and content column;
  header row inside content holds name group and trailing remove action; name
  group stacks the file name and a metadata line for size and status; progress
  and error rows span the content column. Use semantic state accents on the
  icon/status and error border only where meaningful.
- `FileDropzone` structure: label row contains the decorative icon and label
  text; description stays below; native input remains first in DOM for focus
  targeting.
- Motion: transition border/background/color with fast/normal token durations;
  disable under `prefers-reduced-motion: reduce`.

## 12. Alternatives Considered

- Building new upload components or a queue abstraction was rejected; the
  public presentational components already own this surface.
- Adding file-size formatting into Nex UI was rejected; Nex UI stays
  locale-agnostic and consumes `sizeLabel` from consumers.
- Removing the retry button was rejected; failed-file recovery remains
  consumer-driven through the existing prop.
- Styling uploads only in NexSignVault was rejected; the generic upload
  experience must be fixed at the shared component source.

## 13. Technical Decisions

- `FileUpload` padding: `var(--nex-space-3)` with `gap: var(--nex-space-3)`
  between icon and content and `var(--nex-space-2)` within content groups.
- Remove control uses `IconButton` at trailing edge with `size="icon"` and a
  stable 44px target; retry uses `Button size="sm" variant="secondary"` in the
  error row.
- Status iconography: leading `file-text` icon; success/error state indicator
  icons use the existing `check` and `alert-circle` names; remove uses `x`;
  dropzone uses `arrow-up`.
- State accents: default subtle border; error uses danger border and danger
  text/icon; success uses success status icon/text; uploading relies on the
  progress bar and status text. No decorative backgrounds or shadows.
- Transitions: `border-color`, `background-color`, and `color` with
  `--nex-motion-fast`/`--nex-motion-normal` and reduced-motion fallback.

## 14. Implementation Strategy

1. Create this record and planned changelog entry; create coordinated
   NexSignVault IMP-0041; validate both with `pnpm implementation:validate`.
2. Refine `FileDropzone` component and CSS (icon, transitions, preserved
   states).
3. Refine `FileUpload` component and CSS (structured item, aligned actions,
   metadata, progress/error states, transitions).
4. Update Storybook documentation and stories; update focused unit tests.
5. Run focused tests, Stylelint, theme/documentation checks, and `pnpm quality`.
6. Update sections 16/29/30/35/36/38 and changelog with actual results.

## 15. Atomic Commit Plan

One Nex UI commit covering upload component markup/CSS, Storybook
documentation/stories, tests, record and changelog. Runtime Git mutation is
prohibited; leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/components/inputs/file-dropzone.component.tsx`,
  `file-dropzone.module.css`
- `src/components/inputs/file-upload.component.tsx`,
  `file-upload.module.css`
- `src/components/inputs/file-upload.test.tsx`,
  `file-dropzone.test.tsx`
- `src/showcase/documentation/inputs.tsx`, `src/showcase/stories.tsx`
- `docs/design/COMPONENT_INVENTORY.md` (if description needs alignment)
- record and `CHANGELOG.md`

## 18. Public API and Contract Changes

None. `FileDropzoneProps`, `FileUploadProps`, `FileUploadStatus`,
`FileValidationResult`, and exports remain unchanged.

## 19. Dependencies

None.

## 20. Data and State Changes

None; state and validation ownership remains with consumers.

## 21. Security Considerations

None.

## 22. Performance Considerations

No complexity change; CSS transitions are limited to color/border/background
and respect reduced motion.

## 23. Accessibility Considerations

Preserve native file input semantics and label, accessible names, the
`article` file name, `role="status"` for status text, `role="alert"` for
errors, native progress semantics, keyboard reachability of remove/retry, and
44px interactive targets. Decorative icons are `aria-hidden` by the Icon
component.

## 24. Internationalization Considerations

No new copy inside Nex UI; all labels, status, size, error, and retry text
remain consumer-supplied. Storybook examples stay English documentation.

## 25. Theme and UI/UX Considerations

All colors, spacing, typography, radius, and motion use semantic tokens so the
structured item remains consistent in light, dark, and system themes. The
layout wraps at narrow widths without clipping names or actions.

## 26. Error Handling

The error state presents `errorMessage` with alert semantics and optional retry
button; no fabricated errors or progress.

## 27. Edge Cases

- Very long file names wrap or truncate within the content column without
  pushing actions off-screen.
- Multiple file rows stack with consistent gaps.
- Indeterminate versus measured progress preserves native semantics.
- Disabled state keeps actions disabled and preserves geometry.
- Dragging state updates the dropzone label and border/background tokens.
- Reduced motion removes transitions.

## 28. Unit Testing Strategy

Extend existing unit tests for structured item semantics: file icon presence,
status/error presentation, aligned remove action accessible name, progress
behavior, disabled actions, retry; preserve FileDropzone tests for native
input, drag, disabled, and focus. Add or extend source assertions only when they
protect token-only upload styling. Run full Nex UI suite and quality gates.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No API change; existing consumers keep the same props and behavior while
receiving the refined presentation. NexSignVault adopts it through vendor
refresh in IMP-0041.

## 32. Rollback Strategy

Revert the upload component/CSS, Storybook, tests, record, and changelog; no
data or API migration.

## 33. Risks and Mitigations

- Risk of breaking existing tests/accessibility expectations: keep roles,
  names, status/error/progress semantics unchanged and run focused tests.
- Risk of visual crowding in narrow containers: use min-width-safe grid
  columns, wrapping metadata, and bounded action slots.
- Risk of extra decoration: restrict to meaningful icons, subtle borders, and
  semantic status colors; no shadows/gradients.
- Risk of consumer mismatch: coordinate adoption and vendor refresh in
  IMP-0041.

## 34. Known Limitations

No browser screenshots in this headless session; rendered spacing, icon
alignment, transition smoothness, and theme contrast require manual visual
review. Unit tests cannot prove visual quality.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Upload component audit completed; record created; implementation
  not started.

## 37. Related Resources

- [NexSignVault upload adoption](../../../NexSignVault/frontend/docs/implementation-plan/0041-file-upload-experience-adoption.md)
- [Decorative restraint](./0033-decorative-styling-restraint.md)
- [Density and whitespace](./0032-density-whitespace-balance.md)
- [Typography hierarchy](./0031-typography-hierarchy-alignment.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Run focused tests:
`pnpm exec vitest run src/components/inputs/file-upload.test.tsx src/components/inputs/file-dropzone.test.tsx tests/density-standards.test.ts tests/decorative-standards.test.ts tests/typography-standards.test.ts src/showcase`.
Run `pnpm lint:styles`, `pnpm check:theme`, `pnpm docs:check`, `pnpm typecheck`,
and `pnpm quality` (governance, lint, Stylelint, tokens, architecture,
coverage, documentation, formatting, build, package and consumer
verification). Confirm the dropzone keeps compact token geometry and the
structured file item uses token-only padding, typography, colors, and motion.
Manually inspect the showcase upload states in light/dark themes and narrow
widths if browser inspection is available; otherwise record
`Visual gate: NOT VERIFIED — browser inspection unavailable` and list the
uninspected states. Update sections 29/30 with actual results and update the
changelog from planned to completed.
