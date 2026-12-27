---
id: IMP-0017
title: "Application splash screen"
repository: nex-ui
area: "loading-feedback"
type: "feature"
status: IN_PROGRESS
created: 2026-12-25
updated: 2026-12-25
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0017 — Application splash screen

## 1. Executive Summary

Provide a brand-neutral startup surface for application-blocking initialization.

## 2. Background and Context

Nex UI already provides theme, motion presence and indeterminate progress
primitives. NexSignVault currently renders a shell skeleton during bootstrap.

## 3. Problem Statement

The application has no branded reusable startup surface or styled recovery UI.

## 4. Motivation

Give applications a consistent startup identity and recovery surface instead
of an unstyled or generic blocking state.

## 5. Objectives

Support caller-provided identity and copy, accessibility, responsive layout,
theme tokens and reduced-motion-aware entry and exit.

## 6. Non-Objectives

Application request orchestration, product branding, translations, and
domain-specific skeletons remain the consumer's responsibility.

## 7. Requirements

Keep requests, branding, translations and errors consumer-owned. Do not delay
application readiness or introduce artificial progress.

## 8. Acceptance Criteria

The component accepts consumer identity and copy, renders an accessible
indeterminate state or recovery content, and exits without delaying its
consumer. Verify themes, motion preferences, and viewport behavior in a browser.

## 9. Existing Implementation Analysis

`ProgressBar`, `MotionPresence` and the theme provider already own the shared
semantics, animation lifecycle and branding tokens.

## 10. Impact Analysis

Feedback exports, showcase, documentation, tests, and the NexSignVault
consumer are affected. Existing components and their contracts remain intact.

## 11. Architecture and Design

The consumer controls visibility, identity and recovery. `SplashScreen`
composes shared motion presence and progress primitives; it owns no requests.

## 12. Alternatives Considered

Product-specific startup components duplicate shared presentation. Blocking
until all page requests finish would unnecessarily delay usable content.

## 13. Technical Decisions

Keep startup dependencies and recovery consumer-owned. An exit transition may
briefly overlay the ready interface but does not delay its initialization.

## 14. Implementation Strategy

Implement and export the primitive, cover its semantics and dismissal, document
usage, integrate the consumer and run both canonical quality gates. Inspect
real startup states across themes and viewports before declaring completion.

## 15. Atomic Commit Plan

Keep shared component and consumer integration independently reviewable; no
commit has been created for this in-progress work.

## 16. Detailed Implementation

Added a brand-neutral `SplashScreen` using `MotionPresence` and `ProgressBar`,
with consumer-owned identity, optional copy and recovery content. The
NexSignVault bootstrap uses it with real branding and localized recovery.

## 17. Affected Files and Modules

The feedback component and CSS implement the surface; the index exports its
API. Showcase and component tests exercise it. Async feedback documentation
and component policy describe its intended use.

## 18. Public API and Contract Changes

The additive `SplashScreen` export accepts application name, optional logo and
message, visibility, and optional recovery children.

## 19. Dependencies

The component uses existing Nex UI primitives; it adds no external dependency.

## 20. Data and State Changes

No persistence or migration is introduced. Visibility is consumer-controlled;
motion presence retains the surface temporarily while its exit completes.

## 21. Security Considerations

The component does not access credentials or application services. Consumers
must provide safe error messages rather than internal exception details.

## 22. Performance Considerations

The component is small and starts no network requests or artificial timers.
No browser performance measurement has been recorded.

## 23. Accessibility Considerations

The loading message uses a status and progress receives a label. Recovery
controls are supplied by the consumer; motion preferences are respected by
the shared presence component. Announcement timing needs manual validation.

## 24. Internationalization Considerations

The consumer supplies all visible and accessible text; no product locale or
branding is embedded in Nex UI.

## 25. Theme and UI/UX Considerations

The surface uses existing theme and spacing tokens, viewport sizing and safe
area insets. Real mobile, desktop and light/dark inspection remains open.

## 26. Error Handling

The consumer owns timeout, diagnostics and recovery. Optional children replace
progress with a caller-provided recovery state.

## 27. Edge Cases

The message and logo are optional; long application names can wrap. Reduced
motion is delegated to the existing presence mechanism.

## 28. Unit Testing Strategy

Cover supplied identity, status and progress semantics, recovery content,
visibility and reduced-motion dismissal with unit tests.

## 29. Actual Unit Test Results

The full Nex UI quality gate passed with 205 unit tests, including startup
semantics, consumer recovery content and reduced-motion dismissal.

## 30. Quality Gate Results

`pnpm quality` passed for Nex UI with 205 tests before subsequent
documentation changes. Rendered-browser validation remains outstanding.

## 31. Migration and Compatibility

The public API is additive. NexSignVault consumes the unpublished package
through its local versioned artifact.

## 32. Rollback Strategy

Revert the consumer integration and shared export in separate changes, then
restore the prior versioned package and rerun the applicable quality gates.

## 33. Risks and Mitigations

Startup failures before the application bundle executes cannot be handled by
this React component. Consumer startup recovery and browser validation remain
separate responsibilities.

## 34. Known Limitations

No current rendered-browser inspection has been performed. The wider
NexSignVault loading-state audit remains open.

## 35. Implementation Deviations

The initial integration and unit coverage exist, but real-browser inspection
and the wider application loading audit are not complete.

## 36. Implementation Progress

2026-12-25: added the shared component, documentation and consumer integration;
Nex UI quality passed. Visual validation and remaining application work are open.

- 2026-12-26 reconciliation (IMP-0085): classified IMP-0017 as IN_PROGRESS. Reconciled as IN_PROGRESS (IMP-0085): SplashScreen implementation, docs and unit tests exist and pass in current quality; the acceptance criteria still require rendered-browser theme, motion-preference and viewport evidence.

## 37. Related Resources

[Async feedback guidance](../design/ASYNC_FEEDBACK.md) and the component
inventory describe shared loading responsibilities.

## 38. Final Outcome

Reconciled as IN_PROGRESS (IMP-0085): SplashScreen implementation, docs and unit tests exist and pass in current quality; the acceptance criteria still require rendered-browser theme, motion-preference and viewport evidence.

## 39. Validation Plan

Validate this change by running the focused tests described in section 28,
recording their observed results in section 29, and then running `pnpm
quality` and recording applicable gate outcomes in section 30. Confirm each
acceptance criterion in section 8 with observed evidence, repeat any manual
visual or behavioral checks named in this record, and follow this plan during
implementation before marking the record complete.
