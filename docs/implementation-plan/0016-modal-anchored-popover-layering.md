---
id: IMP-0016
title: "Modal-anchored popover layering"
repository: nex-ui
area: "overlay-system"
type: "fix"
status: COMPLETED
created: 2026-12-24
updated: 2026-12-24
completed: 2026-12-24
related_implementations: ["nexsignvault/frontend:IMP-0023"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: ["@gabrielalmeidaflores/nex-ui@0.9.6"]
---

# IMP-0016 — Modal-anchored popover layering

## 1. Executive Summary

Ensure a Popover anchored inside a modal remains above that modal's surface,
including Select option lists, without changing layering for page-level
popovers.

## 2. Background and Context

Popover content is portalled to the document body and receives the shared
`--nex-z-popover` layer. Dialog surfaces use `--nex-z-dialog`, which is
currently higher. Portalling escapes clipping but does not preserve the
trigger's modal stacking context.

## 3. Problem Statement

A popover opened from an interactive control inside Dialog can render beneath
the dialog surface, preventing pointer interaction with its options.

## 4. Motivation

Select and other Popover-based controls must remain usable in modal forms,
while ordinary page-level overlay ordering remains unchanged.

## 5. Objectives

- Detect whether the anchor belongs to a modal dialog.
- Apply a semantic layer above that modal only to its anchored Popover.
- Cover the distinction with focused unit tests.
- Adopt a verified, versioned local package in NexSignVault.

## 6. Non-Objectives

Do not redesign Dialog, change Popover's public API, alter focus ownership,
add a new overlay dependency, or change page-level popover ordering.

## 7. Requirements

Preserve clipping-safe portal behavior, collision placement, dismissal,
focus, motion, theme scopes, and existing control semantics. Use semantic
z-index tokens and the repository's unit-only testing policy.

## 8. Acceptance Criteria

- A Popover anchored in an `aria-modal="true"` surface receives a layer above
  the dialog.
- A page-level Popover retains its existing layer.
- A Select inside a modal is interactable by pointer and keyboard.
- Focused unit tests and the applicable Nex UI quality gates pass.
- NexSignVault consumes a verified local package artifact without publication.

## 9. Existing Implementation Analysis

`Popover` renders through `FloatingLayer` into a body-level portal and mirrors
theme and motion scopes. Its surface currently uses `--nex-z-popover` (40),
while `Dialog` uses `--nex-z-dialog` (50). Select composes Popover for its
options.

## 10. Impact Analysis

The change affects the internal floating-layer adapter, Popover surface CSS,
primitive z-index tokens, Popover unit tests, design-token documentation, the
Nex UI package artifact, and the NexSignVault dependency lock.

## 11. Architecture and Design

At render time, Popover checks the anchor's modal ancestry. The private
floating-layer surface receives an internal data attribute only for modal
anchors. A dedicated primitive z-index token is consumed by that selector;
the existing page-level selector remains unchanged.

## 12. Alternatives Considered

Raising every Popover above every Dialog would also raise page-level overlays
and could allow unrelated popovers to cover modal surfaces. Application CSS
overrides would duplicate a shared component responsibility and conceal the
layering contract. Conditional semantic layering preserves both contexts.

## 13. Technical Decisions

Use the native modal marker `aria-modal="true"` as the ancestry boundary. Keep
the marker internal to the portalled surface and define its layer as a
primitive token. Revisit only if the library introduces additional modal
surface semantics that do not expose this marker.

## 14. Implementation Strategy

1. Add the record and changelog entry.
2. Add the modal-context marker, token-backed CSS layer, and focused regression
   test.
3. Run focused tests and all applicable Nex UI quality gates.
4. Build and verify a local versioned package, update the NexSignVault
   dependency and lockfile, then validate the consumer and browser interaction.
5. Record exact outcomes and remaining limitations.

## 15. Atomic Commit Plan

The intended changes are a Nex UI overlay fix and a separate NexSignVault local
artifact adoption, each referencing this record or the related IMP-0023 record.
Commit creation is deferred while pre-existing uncommitted changes occupy the
affected repositories; no unrelated work will be staged.

## 16. Detailed Implementation

Implementation and consumer validation are complete. No public component API
change was introduced.

## 17. Affected Files and Modules

- Popover: determine modal ancestry and pass an internal layer marker.
- FloatingLayer: expose the internal marker on its portalled surface.
- Popover CSS: consume a semantic modal-popover layer token.
- Primitive tokens and design-token docs: define and explain modal overlay
  ordering.
- Popover tests: cover modal and page-level layer selection.
- Package and consumer manifests: version and adopt the local artifact.

## 18. Public API and Contract Changes

None. The change is an internal rendering correction for existing Popover and
Select APIs.

## 19. Dependencies

No runtime dependency changes. NexSignVault will adopt a local package
artifact through its existing Nex UI dependency boundary.

## 20. Data and State Changes

None.

## 21. Security Considerations

No new data handling or trust boundary. The modal marker is derived from the
consumer-owned anchor's DOM ancestry and does not accept executable input.

## 22. Performance Considerations

One bounded `closest` lookup occurs when Popover renders; no observers,
listeners, or repeated layout measurements are added.

## 23. Accessibility Considerations

The change preserves native dialog semantics, Popover focus management,
keyboard dismissal, and Select keyboard navigation. It restores pointer access
to options without changing focus behavior.

## 24. Internationalization Considerations

None. No visible or accessible text changes.

## 25. Theme and UI/UX Considerations

The same theme-aware surface is rendered. Only its stacking order changes when
its anchor belongs to a modal; page-level Popovers retain current presentation.

## 26. Error Handling

No new recoverable runtime operation or error state is introduced. Missing
modal ancestry selects the existing page-level layer.

## 27. Edge Cases

Test a page-level Popover and a Popover inside a modal. Anchors in nested
elements are handled by `closest`; non-modal dialogs do not receive the
modal-specific layer.

## 28. Unit Testing Strategy

Use Vitest and Testing Library to verify the internal layer marker for a
modal-anchored Popover and its absence for a page-level Popover. Preserve the
unit-only policy; browser interaction is manually verified in the consumer.

## 29. Actual Unit Test Results

The focused Popover suite passes all 11 tests, including the modal-context
layer marker and unchanged page-level behavior.

## 30. Quality Gate Results

`VITEST_MAX_WORKERS=2 pnpm quality` passed, including lint, typecheck,
Stylelint, token validation, architecture, 200 unit tests, documentation and
format checks, package build and verification, and isolated consumer
verification. Coverage was 93.39% statements, 87.36% branches, 90.16%
functions, and 93.45% lines. NexSignVault adopted the verified local 0.9.6
artifact and its full quality pipeline passed.

## 31. Migration and Compatibility

The public API remains compatible. NexSignVault will update its local package
artifact reference and lockfile; no package publication is included.

## 32. Rollback Strategy

Revert the isolated internal layering and token changes and restore the
previous local package artifact reference. Do not remove or rewrite unrelated
worktree changes.

## 33. Risks and Mitigations

A page-level Popover must not inherit the higher modal layer. The context
attribute is conditional on modal ancestry, and a regression test covers the
default layer.

## 34. Known Limitations

The browser check covers the envelope contact Select, not every Popover-based
control in every consumer.

## 35. Implementation Deviations

None identified.

## 36. Implementation Progress

- 2026-12-24: Confirmed Popover's body portal uses z-index 40 while Dialog uses
  z-index 50; recorded the shared-component correction before implementation.
- 2026-12-24: Added modal-aware layer tagging, a token-backed dialog overlay
  layer, and a unit regression test. Focused Popover tests pass (11 tests);
  the complete Nex UI quality pipeline also passes.
- 2026-12-24: Adopted the verified Nex UI 0.9.6 artifact in NexSignVault.
  Manual browser checks confirmed contact selection by pointer and keyboard
  inside the dialog at 1024x768 and 390x844, in light and dark themes. At the
  narrow viewport, the dialog and Popover remained within the 390px document
  width; the modal Popover retained its semantic layer at z-index 60.

## 37. Related Resources

- `nexsignvault/frontend:IMP-0023` — consumer flow exposing the issue.
- `docs/design/DESIGN_TOKENS.md` — primitive token contract.
- `src/components/overlays/popover.component.tsx` — existing Popover behavior.
- `src/components/overlays/dialog.component.tsx` — modal marker and layer.

## 38. Final Outcome

Completed for the modal-anchored Popover layering behavior. Broader product
visual verification remains tracked by NexSignVault IMP-0023.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
