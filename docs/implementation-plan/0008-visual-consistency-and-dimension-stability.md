---
id: IMP-0008
title: "Visual consistency and dimension stability"
repository: nex-ui
area: "component-presentation"
type: "fix"
status: IN_PROGRESS
created: 2026-12-24
updated: 2026-12-24
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.8.1"
  - "@gabrielalmeidaflores/nex-ui@0.8.2"
  - "@gabrielalmeidaflores/nex-ui@0.8.3"
  - "@gabrielalmeidaflores/nex-ui@0.8.4"
  - "@gabrielalmeidaflores/nex-ui@0.8.5"
  - "@gabrielalmeidaflores/nex-ui@0.8.6"
  - "@gabrielalmeidaflores/nex-ui@0.8.7"
  - "@gabrielalmeidaflores/nex-ui@0.8.8"
  - "@gabrielalmeidaflores/nex-ui@0.8.9"
  - "@gabrielalmeidaflores/nex-ui@0.9.0"
  - "@gabrielalmeidaflores/nex-ui@0.9.1"
  - "@gabrielalmeidaflores/nex-ui@0.9.2"
  - "@gabrielalmeidaflores/nex-ui@0.9.3"
---

# IMP-0008 — Visual consistency and dimension stability

## 1. Executive Summary

Improve shared component geometry, selection overlays, and loading
presentation without introducing application-specific overrides.

## 2. Background and Context

The independent React package owns fields, buttons, loading placeholders,
semantic tokens, and a Floating UI adapter shared by portaled overlays.

## 3. Problem Statement

Search actions change the available input space, selection controls wrap their
content inside the Button label, and the Select popover does not request the
existing anchor-width behavior. Skeleton and overlay appearance also require
runtime investigation.

## 4. Motivation

Correct shared presentation once so consumers do not need local workarounds.

## 5. Objectives

Stabilize search and selection controls, preserve their accessible behavior,
improve loading layouts and overlay surfaces, and verify consumer packaging.

## 6. Non-Objectives

Do not introduce a second positioning system, browser test suites, product
business logic, publication, or application-local visual workarounds.

## 7. Requirements

Preserve strict TypeScript, unit-only tests, public package boundaries,
semantic tokens, focus visibility, theme scopes, motion preferences, and
existing quality thresholds.

## 8. Acceptance Criteria

Verify stable field and trigger layouts, responsive anchored overlays, visible
placeholders, accessible interactions, themes, motion, and the full package
quality gate. Report any behavior not actually verified.

## 9. Existing Implementation Analysis

SearchInput conditionally renders both trailing actions. Button's default
content wrapper keeps selection content at its intrinsic width. The existing
floating adapter already exposes size middleware and anchor-width matching;
Select does not enable it. MultiSelect enables it but sets a minimum width.
The overlay surface token currently uses 96% opacity.

## 10. Impact Analysis

Fields, actions, selection overlays, skeleton compositions, tokens, table and
pagination indicators, gallery examples, and consuming applications are
affected. The positioning dependency remains unchanged.

## 11. Architecture and Design

Search reserves permanent progress and action slots. Selection triggers use
Button's existing custom content layout and delegate width to the shared
floating adapter's size middleware. Skeleton wrappers stretch within their
available container.

## 12. Alternatives Considered

Consumer CSS would replicate fixes and fail to protect other applications.
Replacing the existing positioning library would duplicate collision and
portal behavior already supplied by the shared adapter.

## 13. Technical Decisions

Reserve space for progress and clear independently so either can change
without moving the text. Keep generic popovers independently sized and opt
selection popovers into reference-width behavior.

## 14. Implementation Strategy

Implement shared fixes, add isolated regression cases, run package quality,
adopt the local archive in NexSignVault, and perform manual visual checks.

## 15. Atomic Commit Plan

Keep package and consumer adoption in separate coherent commits only when
their changes can be isolated from the pre-existing mixed worktrees.

## 16. Detailed Implementation

Reserved search action slots, restored focus on clear, aligned selection
content through Button's existing custom layout, enabled anchor-width
matching for Select, constrained MultiSelect, and gave chevrons a motion-token
rotation. Skeleton regions and text stacks receive usable widths, overlay
tokens are opaque, and loading buttons retain their footprint while the
spinner replaces visible content. DataTable and Pagination use shared icons.
Skeletons use a dedicated customizable semantic color and a less pronounced
pulse so their default shapes remain distinguishable on light and dark surfaces.
Skeleton regions also establish a positioning context for visually hidden
table headings so their static position cannot escape a horizontally
scrollable region and widen the document.
The unpublished 0.8.5 build passed `pnpm quality` and the isolated consumer
check before local adoption. In a 320px NexSignVault preview, the document
width remained 320px during skeleton loading and after content appeared; the
table retained its own horizontal overflow. Other viewports and consumers
still need the broader visual review.
`DataTable` now keeps real header and sort controls mounted while replacing
unavailable rows with a decorative skeleton body, preserving keyboard focus
across a query change. The gallery exposes an explicit loading toggle.
An opt-in `DataTable` body reveal uses the shared entry duration and easing
without delaying data or retaining obsolete rows. Reduced and disabled motion
remove the animation. This change is being prepared for local package adoption.
Table and structured-skeleton status messages are siblings of their busy
regions; multi-select also separates its loading status, and standalone
loading messages do not mark themselves busy. This avoids deferring status
announcements because of their own busy state.
Visually hidden status and heading content is fixed within the viewport to
avoid widening a scrollable loading region.

## 17. Affected Files and Modules

Input and button CSS and components own field geometry; the overlay and
semantic tokens own surfaces; skeleton composition owns placeholder layout;
table and pagination use the icon adapter. Gallery, tests, governance, and
this record document and verify those changes.

## 18. Public API and Contract Changes

Added four generic icon names to the existing public IconName union and a
`skeleton` theme color role. DataTable adds an optional row-body reveal.
CommandSearch adds optional retry-pending state and a localized loading label.

## 19. Dependencies

No new third-party dependencies. NexSignVault consumes a local package build.

## 20. Data and State Changes

No persistence or data migration. Controlled search still reports values to
its consumer; clearing additionally restores input focus.

## 21. Security Considerations

No new network or data trust boundary is introduced.

## 22. Performance Considerations

No new data-dependent operations were added; no runtime performance benchmark
has been performed.

## 23. Accessibility Considerations

The search action retains its accessible name and native button semantics,
restores focus, and is omitted for disabled or read-only inputs. Selection
expanded state remains exposed through ARIA; indicators are decorative.

## 24. Internationalization Considerations

Consumers continue to supply labels and status messages. Gallery filter
labels are mapped independently from their internal values.

## 25. Theme and UI/UX Considerations

Overlay colors use semantic light and dark tokens; chevron transitions use
motion tokens. Real viewport and custom-theme geometry remains unverified.

## 26. Error Handling

Consumer callbacks retain their existing error propagation behavior.

## 27. Edge Cases

Empty, pending, disabled, and read-only search states retain reserved slots;
long selection values may shrink and truncate while accessible names remain.

## 28. Unit Testing Strategy

Exercise controlled search, clear/focus, disabled/read-only behavior, and
selection expansion with isolated unit tests. Verify actual geometry only by
manual preview, never by jsdom or a browser test suite.

## 29. Actual Unit Test Results

`pnpm quality` passed 158 tests across 37 files. Focused search tests cover
controlled edits, clearing, focus, disabled/read-only values, keyboard
activation, and persistent trailing slots. A focused Popover unit test also
checks that the sizing middleware propagates a changed reference width using
mocked dimensions; it does not establish real browser geometry.
The 0.8.7 run passed 166 tests across 38 files, including rapid table state
replacement under reduced and disabled motion.

## 30. Quality Gate Results

`pnpm quality` passed lint, typecheck, Stylelint, theme and architecture
checks, coverage, formatting, build, package verification, and the isolated
consumer build. Coverage: 93.90% statements, 94.00% lines, 91.25% functions,
and 86.98% branches.
The 0.8.7 `VITEST_MAX_WORKERS=2 pnpm quality` run also passed all gates.
Coverage was 93.56% statements, 93.66% lines, 90.65% functions, and 87.02%
branches.

## 31. Migration and Compatibility

NexSignVault resolves the unpublished package through its existing alias.
Version 0.8.7 was packed locally and installed with a frozen offline lockfile.
No application data migration is required.

## 32. Rollback Strategy

Revert only task-owned changes and restore the prior package pin and lockfile;
do not reset or discard unrelated work.

## 33. Risks and Mitigations

jsdom cannot verify CSS geometry. The unresolved manual viewport and theme
review remains explicitly open rather than being inferred from unit tests.

## 34. Known Limitations

Manual geometry and all requested viewport, theme, and motion combinations
remain unverified. A complete audit of every public component remains open.
jsdom cannot establish rendered width, opacity, alignment, or layout shifts.
The current unattended environment cannot enable desktop Computer Use, so the
requested manual window-resizing and measurement matrix cannot be completed
here without that capability.
Right-to-left loading indicator centering and custom-layout text hiding need
quantitative and cross-browser manual verification.

## 35. Implementation Deviations

Visual measurements and the full catalog audit remain pending.

## 36. Implementation Progress

- 2026-12-25: Established skeleton-loading-first in component and
  accessibility guidance, retaining justified action and progress exceptions.
  Product-wide visual inspection remains open.
- 2026-12-24: Began source investigation and recorded verified initial causes.
- Implemented shared fixes and passed Nex UI's full quality pipeline.
- Opened the gallery and verified SearchInput clear returns focus and the
  Appearance list opens; quantitative visual measurements remain pending.
- Added a focused passing Popover unit test for initial and updated mocked
  reference widths.
- Desktop gallery review revealed faint skeleton shapes. Improved their
  semantic colors and pulse, and visually inspected the result in the default
  light and dark themes. Other theme and viewport combinations remain open.
- Corrected the loading indicator's horizontal positioning for right-to-left
  direction; real rendered centering remains unverified.
- Suppressed direct text painting during custom-layout loading without
  changing the child layout or the button's accessible name. A desktop
  preview showed the custom RTL example with hidden text and a centered
  spinner; cross-browser and quantitative checks remain open.
- Expanded the gallery with independent empty search, a narrow long-value
  selection, a multi-value summary, an aligned wrapping form, and a selection
  overlay in a custom theme scope. A unit case covers independent search state.
- Inspected the aligned form, truncated narrow selection, and scoped selection
  overlay in a desktop preview; viewport matrix and width measurements remain
  unverified.
- An earlier NexSignVault preview showed the 180ms animation declaration but
  did not verify an active animation or its keyframes; the later inspection
  below corrects that evidence.
- Version 0.9.0 retains the CommandSearch error during a pending retry, disables
  its retry action, supplies a localized status, and returns focus to the
  search input. Unit tests exercise these states. Gallery samples at 320px
  covered light, dark and a custom skeleton theme; reduced, disabled and
  system-reduced motion suppressed the sampled skeleton animation.
- The 0.9.0 quality pipeline passed 167 unit tests, package verification,
  and isolated consumer validation. Coverage was 93.57% statements, 93.67%
  lines, 90.68% functions, and 87.17% branches.
- Gallery inspection found that loaded option labels could remain visible but
  disabled during MultiSelect loading without a visible pending indicator.
  Select and MultiSelect now replace their trigger chevron with a decorative
  spinner of the same nominal size during loading. Existing status semantics
  and selection behavior remain unchanged; focused unit tests cover both
  transitions. At 320px the gallery document remained 320px wide and the
  MultiSelect spinner was visible in the open loading example.
- Version 0.9.1 passed the complete quality pipeline with 169 unit tests,
  93.57% statement, 93.67% line, 90.68% function, and 87.22% branch coverage;
  its package and isolated consumer were validated. The spinner had computed
  16px dimensions and no animation under emulated reduced motion. A direct
  disabled-motion CSS-scope simulation also removed its animation.
- The open loading MultiSelect stayed within the viewport and the gallery had
  no document-level overflow at sampled widths of 320px, 768px, and 1440px.
  The new trigger indicators were inspected in dark and emulated light themes;
  these samples do not establish all theme or browser combinations.
- Version 0.9.2 moves the table-body keyframes out of the system-reduced-motion
  media query and explicitly disables the animation inside that query. The
  previous declaration referenced keyframes unavailable in normal motion.
  Unit tests inspect both stylesheet rules. A gallery sample showed a running
  180ms reveal in normal motion, and `animation-name: none` under emulated
  system reduction and a simulated disabled-motion provider scope.
- `VITEST_MAX_WORKERS=2 pnpm quality` passed for 0.9.2: 171 unit tests,
  93.57% statements, 93.67% lines, 90.68% functions, and 87.22% branches.
  The distribution and isolated consumer checks passed; no publication occurred.
- Version 0.9.3 extracts the same entry effect into an opt-in shared CSS class,
  allowing applications to reveal localized data without an additional wrapper
  or retained outgoing content. Table bodies use the same class.
- `VITEST_MAX_WORKERS=2 pnpm quality` passed for 0.9.3: 171 unit tests,
  93.57% statements, 93.67% lines, 90.68% functions, and 87.22% branches.
  The distribution and isolated consumer checks passed. Gallery inspection
  observed a running 180ms table reveal in normal motion and no reveal under
  emulated reduced motion or a simulated disabled-motion scope.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0008 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): shared dimension/search/popover fixes and unit tests exist and current Nex UI quality passes; outstanding work is the product-wide manual visual verification across themes, motion and viewport states required by the original acceptance criteria.

## 37. Related Resources

- `docs/architecture/COMPONENT_ARCHITECTURE.md`
- NexSignVault frontend implementation record IMP-0009.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): shared dimension/search/popover fixes and unit tests exist and current Nex UI quality passes; outstanding work is the product-wide manual visual verification across themes, motion and viewport states required by the original acceptance criteria.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
