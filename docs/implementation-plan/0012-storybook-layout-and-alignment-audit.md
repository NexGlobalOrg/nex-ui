---
id: IMP-0012
title: "Storybook layout and alignment audit"
repository: nex-ui
area: "showcase"
type: "fix"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-26
related_implementations: ["IMP-0011"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0012 — Storybook layout and alignment audit

## 1. Executive Summary

Audit the Nex UI component gallery and correct demonstration positioning,
control alignment and responsive composition.

## 2. Background and Context

The standalone gallery uses public components and a local showcase stylesheet.
The popover corner and motion-presence demonstrations contain layout wrappers
that control visual geometry independently from shared components.

## 3. Problem Statement

Absolute popover corner buttons can compete for a stage edge and the motion
button can align to a field wrapper instead of the Select trigger boundary.

## 4. Motivation

Storybook must remain a reliable visual reference in light and dark themes,
with correct spacing and behavior at mobile, tablet and desktop widths.

## 5. Objectives

Replace overlapping demonstration positioning with an explicit responsive
grid and align controls by their interactive boundaries.

## 6. Non-Objectives

Do not change public component APIs or add browser automation or visual
regression infrastructure.

## 7. Requirements

Use semantic tokens and existing showcase primitives. Unit tests may verify
semantic composition and not actual browser geometry.

## 8. Acceptance Criteria

Corner buttons occupy separate areas, motion controls share a baseline,
the gallery wraps on narrow screens and no page-level horizontal overflow is
introduced.

## 9. Existing Implementation Analysis

The popover story applies absolute offsets directly to buttons. The motion story
uses a generic flex row that does not align a button to a Select label wrapper.

## 10. Impact Analysis

Only showcase composition and CSS are affected unless a shared component defect
is demonstrated by the audit.

## 11. Architecture and Design

Correct the demo composition locally. Use CSS grid for corners and flex-end
alignment for motion controls.

## 12. Alternatives Considered

Magic offsets and additional wrapper absolute positioning were rejected. Shared
component changes are unnecessary for these verified demonstration defects.

## 13. Technical Decisions

Use CSS grid areas with tokenized padding and a 2-column/2-row stage. Stack
popover controls and motion controls at narrow widths.

## 14. Implementation Strategy

Inspect and patch the showcase, add focused unit assertions, run the full
quality suite and perform manual browser review where available.

## 15. Atomic Commit Plan

No commits are planned in the shared worktree until requested.

## 16. Detailed Implementation

The popover stage now uses a 2x2 CSS grid. Each corner trigger owns a
separate grid area and tokenized stage padding. The showcase wrap behavior
uses responsive grid columns and no absolute positioning for corner buttons.
The motion row owns a dedicated flex-end composition and stacks below 32rem.
The field label remains on the public Select label contract rather than a
separate offset wrapper.

## 17. Affected Files and Modules

`src/showcase/stories.tsx`, `src/showcase/showcase.css`, showcase tests and docs.

## 18. Public API and Contract Changes

None planned.

## 19. Dependencies

None planned.

## 20. Data and State Changes

None.

## 21. Security Considerations

None.

## 22. Performance Considerations

CSS-only layout changes.

## 23. Accessibility Considerations

Preserve button names, popover triggers and Select semantics.

## 24. Internationalization Considerations

Corner labels remain translated outside the demo data.

## 25. Theme and UI/UX Considerations

Use existing spacing and surfaces; inspect light and dark rendering.

## 26. Error Handling

No new error behavior.

## 27. Edge Cases

Narrow parent widths, long labels and both motion states.

## 28. Unit Testing Strategy

Verify every story is named and the affected demo exposes separate corner
triggers and aligned control composition.

## 29. Actual Unit Test Results

Three showcase tests passed, including separate popover corner triggers and
bottom-aligned motion control composition.

## 30. Quality Gate Results

`pnpm quality` passed with 175 unit tests and 93.59% statements, 86.97%
branches, 90.75% functions and 93.69% lines. Build, package verification and
isolated consumer verification passed.
Graphify rebuilt 1,722 nodes and 2,629 edges.

## 31. Migration and Compatibility

No migration.

## 32. Rollback Strategy

Revert only showcase files and documentation.

## 33. Risks and Mitigations

Broad gallery changes could affect unrelated demos; keep fixes local to
positioning and row composition.

## 34. Known Limitations

Unit tests cannot prove visual geometry. Browser viewport validation remains
manual and runtime-controlled.

## 35. Implementation Deviations

Pending.

## 36. Implementation Progress

2026-12-24: Audited popover and motion source and identified showcase-only root
causes.
2026-12-24: Replaced corner absolute positioning with a responsive grid,
aligned the motion row and added focused showcase assertions.
2026-12-24: Measured 320 through 1920px in the real browser page; no page-level
horizontal overflow or corner overlap was observed. Wide tables remained inside
their intentional local scroll regions.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0012 as COMPLETED. Reconciled as COMPLETED (IMP-0085): showcase layout/alignment fixes, focused showcase tests and recorded 320–1920px browser measurements verify the acceptance criteria; current quality remains green.

## 37. Related Resources

[Component gallery](../../showcase/src/stories.tsx),
[showcase stylesheet](../../showcase/src/showcase.css).

## 38. Final Outcome

Reconciled as COMPLETED (IMP-0085): showcase layout/alignment fixes, focused showcase tests and recorded 320–1920px browser measurements verify the acceptance criteria; current quality remains green.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
