---
id: IMP-0004
title: "Responsive page headers and controls"
repository: nex-ui
area: "responsive-layout"
type: "feature"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations:
  - "nexsignvault/frontend:IMP-0005"
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions:
  - "@gabrielalmeidaflores/nex-ui@0.5.0"
---

# IMP-0004 — Responsive page headers and controls

## 1. Executive Summary

Add a reusable Nex UI page-header composition that reorganizes its content and
action slot based on available container width, and normalize action target
dimensions through shared tokens.

## 2. Background and Context

Nex UI is an independent React component package. It currently exposes
`Button` size variants and semantic spacing, typography, radius, and control
height tokens, but no public page-header or action-group composition.

## 3. Problem Statement

NexSignVault implements page headings locally with a horizontal flex layout.
That layout lets the primary action take space needed by the title and
description on narrow screens.

## 4. Motivation

Consumers need an accessible, reusable layout that responds to its actual
container width and preserves clear visual hierarchy without copying generic
responsive CSS into each application.

## 5. Objectives

Provide a semantic PageHeader with caller-owned breadcrumbs, eyebrow, title,
description, actions, and contextual content; stack the action area when the
container cannot support a horizontal composition; preserve wrapping and
accessible button targets.

## 6. Non-Objectives

Do not add product-specific data, translations, navigation, viewport-detection
JavaScript, a general page framework, or a duplicate overflow-menu component.

## 7. Requirements

Use the public Nex UI API, strict TypeScript, meaningful English
documentation, CSS Modules, semantic tokens, unit tests, and gallery examples.
Use container-aware styling and retain compatibility with light, dark,
system, and custom themes.

## 8. Acceptance Criteria

The public PageHeader renders semantic heading content and caller-composed
actions, uses available container width to select horizontal or stacked
layout, and wraps action content without squeezing the title. Button sizing
remains compact by visual variant and preserves a 44px minimum interactive
target where practical.

## 9. Existing Implementation Analysis

The current public API in `src/index.ts` has Button, IconButton, Card, and
other primitive exports but no PageHeader. Button has `sm`, `md`, `lg`, and
`icon` sizes; base control-height tokens are 32px, 38px, and 44px respectively.

## 10. Impact Analysis

Changes affect the Nex UI public export, new layout component and styles,
shared control tokens and Button styling, component tests, gallery stories,
component inventory, architecture/API documentation, and the coordinated
NexSignVault package artifact.

## 11. Architecture and Design

PageHeader will own generic semantic structure and a container-query layout.
Callers own text, localization, business state, and action composition. The
actions slot supports controlled wrapping; consumers remain responsible for
choosing whether lower-priority actions belong in an existing menu.

## 12. Alternatives Considered

Duplicating header CSS in every consumer preserves the current source of
inconsistency. Viewport-driven JavaScript is unnecessary for a layout-only
change. A broader layout framework or new overflow menu would exceed the
verified reusable need.

## 13. Technical Decisions

Use CSS container queries on a semantic header root and a separate inner layout
to allow the layout to respond to the root's available inline size. Use shared
Nex UI tokens rather than consumer-specific button dimension overrides.

## 14. Implementation Strategy

Implement the public component and minimal prop contract; update accessible
button target sizing with centralized tokens; add focused unit coverage and a
wide/narrow gallery composition; update component/API docs; build and pack the
new version for the consuming frontend.

## 15. Atomic Commit Plan

The planned boundaries were the public component and tests, then package/API
documentation and release artifact. No commit was created because the Nex UI
worktree contains extensive pre-existing changes and cannot safely isolate
this task without including unrelated work.

## 16. Detailed Implementation

Added the public PageHeader with caller-owned content slots and a container
query that stacks actions below 32rem, focused semantic unit tests, and
full-width and constrained gallery examples. Button size variants use shared
target, spacing, padding, and typography tokens and retain a 44px minimum
target. The gallery constrains its wide header example and keeps the skeleton
table's required horizontal scrolling inside a keyboard-accessible region.
NexSignVault consumes the versioned `0.5.0` artifact.

## 17. Affected Files and Modules

Code paths include `src/components/layout/page-header.component.tsx`,
`src/components/layout/page-header.module.css`,
`src/components/layout/page-header.test.tsx`, `src/index.ts`,
`src/components/actions/button.module.css`, and `src/tokens/primitives.css`.
Verification and documentation paths include `src/showcase/stories.tsx`,
`docs/design/COMPONENT_INVENTORY.md`, `docs/design/DESIGN_TOKENS.md`, and the
public API documentation.

## 18. Public API and Contract Changes

This work is expected to add the public `PageHeader` component and its props
type. The API remains additive; no vendor component types or NexSignVault
contracts are exposed.

## 19. Dependencies

No dependency addition is planned. The component uses React types already
present in the package.

## 20. Data and State Changes

The component is presentation-only and introduces no persistence or runtime
state.

## 21. Security Considerations

No new trust boundary or data handling is planned. Caller-provided content is
rendered through React rather than interpreted as markup.

## 22. Performance Considerations

Responsive selection is delegated to CSS container queries; no resize
listeners, layout effects, or duplicate desktop/mobile trees are planned.

## 23. Accessibility Considerations

Use a semantic header and one page-level heading, preserve caller-provided
accessible semantics for actions and breadcrumbs, and maintain visible focus
and usable touch targets.

## 24. Internationalization Considerations

Nex UI remains language-neutral. Consumers provide localized titles,
descriptions, breadcrumbs, and button labels.

## 25. Theme and UI/UX Considerations

The header uses semantic typography, spacing, radius, and surface tokens where
needed. Layout rules do not depend on light/dark mode or alter the established
color palette.

## 26. Error Handling

The component has no expected runtime errors beyond React's normal rendering
contract; it must not silently synthesize missing headings or actions.

## 27. Edge Cases

Validate behavior for absent optional slots, long title/description content,
multiple wrapping actions, caller-owned action groups, narrow containers, and
loading buttons retaining their dimensions.

## 28. Unit Testing Strategy

Unit tests will verify semantic header/heading output, optional slot rendering,
and composition of multiple named actions. CSS geometry remains a manual
Storybook review and will not be claimed as verified by jsdom.

## 29. Actual Unit Test Results

The complete unit-only run passed: 30 test files and 125 tests. Overall
coverage is 93.73% statements, 93.76% lines, 91.24% functions, and 86.37%
branches, exceeding the configured minimums.

## 30. Quality Gate Results

`pnpm quality` passed, including source-comment and repository governance,
ESLint, TypeScript, Stylelint, theme-token and architecture checks, coverage,
documentation and formatting validation, production build, package
verification, and isolated consumer verification. The packed consumer
artifact is `@gabrielalmeidaflores/nex-ui@0.5.0`.
Graphify was force-refreshed and `graphify check-update .` passed: 1,315 nodes,
2,015 edges, and 128 communities. Forty-two supported code files yielded no
symbols; community labels were not sent for LLM relabeling.

## 31. Migration and Compatibility

The API is additive. NexSignVault adopted the public component from the new
versioned local package artifact; no other existing consumer is required to
migrate.

## 32. Rollback Strategy

Consumers can revert to their previous page composition and package artifact.
The component can be removed in a future version only if no public consumer
depends on it.

## 33. Risks and Mitigations

An overly broad API could become a generic layout framework; keep the contract
limited to page-header content slots. Container thresholds can vary by content;
validate a representative narrow and wide container manually and let callers
compose actions.

## 34. Known Limitations

Unit tests cannot establish actual browser layout geometry. Manual gallery
review is required at narrow and wide container sizes and across themes.

## 35. Implementation Deviations

No implementation deviations have been made.

## 36. Implementation Progress

Complete: PageHeader API, container-aware styles, Button target tokens, unit
tests, package artifact, and responsive gallery examples are implemented and
validated. Manual gallery review at 320, 375, 768, 1024, and 1440px confirmed
stacking and horizontal-action layouts respond to container width without
page-level overflow. Light and dark themes, the Select listbox, command-search
dialog, and collision-aware popover were also reviewed. The matching
NexSignVault implementation record is `nexsignvault/frontend:IMP-0005`.

## 37. Related Resources

See [component architecture](../architecture/COMPONENT_ARCHITECTURE.md),
[component inventory](../design/COMPONENT_INVENTORY.md), the
[component-development skill](../../.github/skills/component-development/SKILL.md),
and [NexSignVault IMP-0005](../../../NexSignVault/frontend/docs/implementation-plan/0005-global-responsive-layouts.md).

## 38. Final Outcome

Complete. The public API, consumer artifact, unit-only quality gates, package
verification, and manual responsive/theme/overlay review meet the acceptance
criteria. CSS geometry remains manually reviewed rather than asserted through
jsdom.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
