---
id: IMP-0003
title: "Reusable skeleton loading system"
repository: nex-ui
area: "loading-feedback"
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
  - "@gabrielalmeidaflores/nex-ui@0.4.0"
---

# IMP-0003 — Reusable skeleton loading system

## 1. Executive Summary

Added reusable, accessible skeleton compositions for predictable text, grid,
list, and table layouts. Nex UI owns only generic presentation; consuming
applications provide the loading label, data state, and content geometry.

## 2. Background and Context

Before this change, `Skeleton` provided one decorative shape and `LoadingState`
provided a standalone status. Consumers that needed a realistic pending layout
had to assemble rows and table placeholders independently.

## 3. Problem Statement

The package lacked shared compositions that could communicate a busy state
without exposing placeholder rows as controls, options, or fake table data.

## 4. Motivation

Consistent structure reduces layout jumps and gives assistive technology a
localized pending announcement while preserving the package's independent,
product-neutral architecture.

## 5. Objectives

- Add public region, text, grid, list, and table skeleton compositions.
- Keep status copy consumer-owned and placeholders decorative.
- Reuse the compositions in select and command-search loading states.
- Respect existing theme and reduced-motion systems.
- Verify public exports through the packed consumer artifact.

## 6. Non-Objectives

Nex UI does not fetch data, own query or retry state, choose product wording,
preserve consumer caches, or define application-specific row schemas. The
single `Skeleton` primitive and `LoadingState` remain supported.

## 7. Requirements

The change preserves strict TypeScript, semantic theme tokens, English source
documentation, unit-test-only validation, and the independent package
boundary. Loading regions announce caller-provided copy; row placeholders are
hidden from assistive technology and never become interactive elements.

## 8. Acceptance Criteria

All five compositions are exported and documented; invalid row/line counts
fail explicitly; select loading does not expose stale options; command search
uses structured placeholders; focused tests, package verification, consumer
type-check/build, and the full package quality pipeline pass.

## 9. Existing Implementation Analysis

`Skeleton` already supplied a decorative themed shape and motion token.
`LoadingState` supplied localized status semantics, while `Select` and
`CommandSearch` owned their interaction behavior. The new compositions reuse
these existing package contracts rather than introducing request state.

## 10. Impact Analysis

The additive API affects feedback components, the select popover's loading
semantics, command-search results, the public package index, showcase stories,
component inventory, and consumers that opt into the new exports.

## 11. Architecture and Design

`SkeletonRegion` owns the labelled busy region and status announcement.
`SkeletonText`, `SkeletonGrid`, `SkeletonList`, and `SkeletonTable` compose
decorative shapes inside that boundary; list/table row counts and table column
labels remain consumer inputs. The package does not infer a product model.

## 12. Alternatives Considered

Application-owned copies were rejected because they duplicate accessible
semantics and geometry. Replacing pending content with a spinner was rejected
because it does not preserve the expected layout. Browser automation was not
used because the active repository policy authorizes unit tests only.

## 13. Technical Decisions

The region announces one localized status while hiding placeholder shapes.
Table headings remain available to assistive technology while the placeholder
body is hidden. Loading selects render no stale options, clear their active
descendant, and prevent keyboard selection until loading settles.

## 14. Implementation Strategy

Implemented the composition API and validation, added focused behavior tests,
connected select and command-search pending states, demonstrated layout and
motion preferences in the showcase, then built and packed the additive `0.4.0`
consumer artifact.

## 15. Atomic Commit Plan

No commits were created. The repository already contained extensive mixed and
untracked changes, so an implementation-only staged snapshot could not be
established safely. A later commit should isolate the public loading API from
consumer adoption where the repository baseline permits.

## 16. Detailed Implementation

Added `SkeletonRegion`, `SkeletonText`, `SkeletonGrid`, `SkeletonList`, and
`SkeletonTable`, including positive-integer validation for generated rows and
lines. Updated select loading to announce status outside its listbox and
prevent stale selection; command search now renders structured, inert result
rows. The showcase includes a motion-preference example.

## 17. Affected Files and Modules

`src/components/feedback/skeleton-composition.component.tsx` defines the public
compositions; its CSS module controls layout. `src/components/inputs/select.*`
and `src/components/overlays/command-search.*` apply them to pending states.
`src/index.ts` exports the API. Component tests, `verify-consumer.mjs`,
`docs/design/ASYNC_FEEDBACK.md`, the component inventory, and the changelog
document and verify the feature.

## 18. Public API and Contract Changes

The package now exports the five skeleton compositions and
`SkeletonTableColumn`. These are additive React APIs; callers supply labels,
row counts, table columns, and optional children/classes. Package version
`@gabrielalmeidaflores/nex-ui@0.4.0` carries the new exports.

## 19. Dependencies

No dependencies were added or removed. The local consumer artifact was rebuilt
from the existing package dependencies and checked through the package's
allowlisted archive and isolated Vite consumer validations.

## 20. Data and State Changes

No persistent data or application state was added. Loading state remains
controlled by each consumer.

## 21. Security Considerations

No network, storage, credential, or trust-boundary behavior was introduced.
Placeholder content is decorative and cannot submit or select data.

## 22. Performance Considerations

Composition rendering is linear in the caller-supplied row, line, and column
counts. The API rejects non-positive/non-integer row or line counts rather than
silently creating empty content. No runtime benchmark was required.

## 23. Accessibility Considerations

Loading regions expose a caller-named busy region and status. Placeholder
shapes and list rows do not enter the accessibility tree or keyboard order.
Table column headings remain available while decorative placeholder rows are
hidden. A loading select has no selectable stale options or active descendant.

## 24. Internationalization Considerations

All announcement labels are required consumer inputs; Nex UI adds no product
translations. The NexSignVault consumer supplies its localized search,
attention, and envelope-table labels.

## 25. Theme and UI/UX Considerations

Shapes use semantic theme tokens and the existing loading-motion token. The
showcase demonstrates preferred-motion behavior, and the stylesheet respects
reduced-motion preferences. Consumer-owned dimensions keep placeholders aligned
with actual content.

## 26. Error Handling

Invalid `lines`, `rows`, or table dimensions fail with explicit range errors.
The package does not convert invalid input into an empty or success-shaped
placeholder.

## 27. Edge Cases

Zero, negative, fractional, and otherwise invalid placeholder counts are
rejected. Empty children remain consumer-defined; loading copy is still
announced by the region. Select escape-to-close behavior remains available
while option navigation and selection are blocked.

## 28. Unit Testing Strategy

Vitest and Testing Library cover labelled busy regions, inert list/table
placeholders, visible table headings, grid composition, count validation,
select loading behavior, and command-search pending content. The packed
consumer test checks exported declarations and runtime bundling. No E2E,
integration, or browser automation tests were introduced.

## 29. Actual Unit Test Results

`pnpm test:coverage` passed 29 test files and 123 tests. Coverage was 93.71%
statements, 86.01% branches, 91.16% functions, and 93.74% lines.
`pnpm typecheck`, `pnpm package:verify`, and `pnpm verify:consumer` also passed.

## 30. Quality Gate Results

`pnpm quality` passed, including source-comment and governance checks, ESLint,
TypeScript, Stylelint, theme tokens, dependency architecture, unit coverage,
documentation, Prettier, production build, package archive validation, and
isolated consumer type-check/build.

## 31. Migration and Compatibility

Existing exports and the `Skeleton`/`LoadingState` behaviors remain intact.
Consumers can adopt the additive compositions independently. NexSignVault uses
the versioned local `0.4.0` tarball; the previous `0.3.3` artifact remains
available for rollback.

## 32. Rollback Strategy

Restore the NexSignVault dependency and lockfile to the retained
`nex-ui-react-0.3.3.tgz`, then remove use of the additive compositions from
consumer source. Do not rewrite repository history or publish the local build.

## 33. Risks and Mitigations

Consumers can choose placeholder geometry that differs from loaded content;
matching dimensions and columns remain explicit caller responsibilities.
Accessible labels are also consumer-owned and documented as required inputs.
Unit tests and the manual showcase cover structure, but not every production
viewport.

## 34. Known Limitations

Visual appearance was not inspected in a real browser because automated
browser testing is not authorized by the unit-only policy. The gallery example
is available for manual review. Skeletons are generic compositions rather
than a layout inference system.

## 35. Implementation Deviations

The select loading surface was refined to place its accessible status outside
the listbox; this prevents status text and placeholder shapes from being
announced as selectable options. No unrelated package dependencies or data
contracts were changed.

## 36. Implementation Progress

1. Audited the existing skeleton, motion, theme, select, and search contracts.
2. Implemented the five compositions and focused unit tests.
3. Integrated loading compositions into select, command search, and the
   NexSignVault consumer.
4. Built, packed, and verified `0.4.0`; both repositories' quality pipelines
   passed.

## 37. Related Resources

See [asynchronous feedback guidance](../design/ASYNC_FEEDBACK.md),
[component inventory](../design/COMPONENT_INVENTORY.md), and the package
[public API](../architecture/PUBLIC_API.md).

## 38. Final Outcome

The accessible skeleton composition API is available in Nex UI `0.4.0` and
consumed by NexSignVault's search, dashboard, select, and envelope table
loading states. Unit, coverage, lint, type, architecture, build, package, and
consumer gates passed. No automated browser validation or commits were added.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
