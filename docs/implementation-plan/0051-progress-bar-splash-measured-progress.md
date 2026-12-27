---
id: IMP-0051
title: "Reliable progress bar indicator and measured splash progress"
repository: nex-ui
area: "loading-feedback"
type: "fix"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0048", "IMP-0017", "nexsignvault/frontend:IMP-0048"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0051 — Reliable progress bar indicator and measured splash progress

## 1. Executive Summary

Fix the Nex UI `ProgressBar` presentation so indeterminate progress renders
reliably instead of appearing full, empty, or browser-dependent, and extend
`SplashScreen` with optional measured progress properties while preserving its
existing indeterminate default. Keep native progress semantics, semantic theme
tokens, reduced-motion behavior, and existing public usage intact. Update
component tests, gallery documentation, generated reference, inventory, and
loading guidance, then validate the package and the NexSignVault consumer.

## 2. Background and Context

`ProgressBar` renders a native progress element and styles indeterminate
progress with `width: 35%` plus a transform animation on
`::-webkit-progress-value`. Browser inspection shows that this pseudo-element
presentation is unreliable: the indeterminate fill can be invisible in
Chromium, and the reported NexSignVault defect presented the bar as filled on
first display. `SplashScreen` always renders an indeterminate `ProgressBar`;
it currently has no way for a consumer to pass a measured value even when the
consumer knows real initialization stages.

## 3. Problem Statement

Indeterminate progress must communicate ongoing work without implying
completion. The current pseudo-element technique produces misleading or
invisible states, and `SplashScreen` cannot receive measured startup progress,
forcing consumers either to keep an indeterminate bar or to replace the
splash content with custom markup.

## 4. Motivation

A reliable shared indicator prevents misleading full-bar states, preserves
accessible native progress semantics, and gives consumers a supported way to
show real stage-based startup progress without duplicating progress UI.

## 5. Objectives

- Render indeterminate `ProgressBar` with a reliable track and moving indicator
  in supported browsers, using semantic tokens and reduced-motion handling.
- Keep determinate progress initialized at its supplied value (including zero),
  animate width changes smoothly, and expose native progress semantics.
- Add optional measured progress properties to `SplashScreen` and forward them
  to `ProgressBar`; omission remains indeterminate.
- Update motion CSS, CSS module declarations, tests, gallery documentation,
  generated TypeScript reference, component inventory, and async feedback
  guidance.
- Preserve light, dark, system-theme, and reduced-motion compatibility.
- Keep the fix additive and compatible with existing consumers.

## 6. Non-Objectives

- No timer-driven or fabricated progress; consumers own real measurement.
- No request lifecycle, retry policy, product copy, or NexSignVault workflow
  logic in Nex UI.
- No unrelated component, token, or documentation redesign.
- No new dependencies or browser automation.

## 7. Requirements

- Use public semantic tokens only; no raw colors, gradients, or hardcoded
  durations.
- Keep native progress role, label, value, and max semantics; indeterminate
  mode must not expose a value.
- Respect system and provider reduced-motion preferences for transitions and
  indeterminate animation.
- Keep `ProgressBar` and `SplashScreen` existing props unchanged; add only
  optional measured-progress props to `SplashScreen`.
- Test DOM semantics, values, recovery content, and theme/reduced-motion-safe
  CSS assumptions with isolated Vitest cases.
- Update gallery documentation so completeness and generated reference checks
  pass.

## 8. Acceptance Criteria

1. Indeterminate `ProgressBar` renders a visible moving indicator from a
   wrapper track while keeping an unvalued native progress element for
   semantics; determinate values including 0 render at the correct width.
2. `SplashScreen` accepts optional `progress` and `progressMax` values, passes
   them to `ProgressBar`, and remains indeterminate when omitted.
3. Existing recovery content replaces the progress indicator as before.
4. Motion CSS disables the new indeterminate indicator animation for provider
   and system reduced-motion preferences; tokens control transitions.
5. Focused tests, documentation checks, typecheck, lint, format, and package
   quality gates pass (or pre-existing unrelated blockers are recorded).
6. NexSignVault can consume the updated package with measured startup stages.

## 9. Existing Implementation Analysis

- `src/components/feedback/progress-bar.component.tsx` returns one native
  progress element with `data-nex-motion-indeterminate` and
  `data-nex-motion-progress`.
- `progress-bar.module.css` styles the native track/value pseudo-elements and
  applies `width: 35%` plus `progress-indeterminate` transform animation to
  `::-webkit-progress-value` when `value` is absent. Chromium inspection showed
  an empty track for both indeterminate and measured bars in the running app,
  and the indeterminate pseudo-element approach is not reliable across
  browsers.
- `src/motion/motion.css` disables the old pseudo-element animation using
  `::-webkit-progress-value` selectors.
- `SplashScreen` composes `ProgressBar` without any value and uses optional
  children for recovery or preview content.
- Tests assert native progressbar role/label/value absence for indeterminate
  mode and recovery content behavior; no test covers measured splash progress.

## 10. Impact Analysis

- `ProgressBar` DOM gains a wrapper track while retaining the native progress
  element; `className` applies to the wrapper for layout composition.
- `progress-bar.module.css`, `progress-bar.module.d.css.ts`, and
  `src/motion/motion.css` change.
- `SplashScreen` public props gain optional `progress` and `progressMax`;
  generated component reference and gallery docs update.
- `components.test.tsx`, `splash-screen.test.tsx`, and file-upload tests are
  affected; consumer package artifact may be refreshed by NexSignVault.
- No runtime dependencies, tokens, or theme contracts change.

## 11. Architecture and Design

`ProgressBar` renders a `span` root that owns track geometry, border radius,
overflow clipping, and the semantic surface background. Inside it, the native
progress element keeps its label/value/max semantics and determinate visual
value styling. For indeterminate mode the root exposes an indicator
pseudo-element with token color, fixed proportional width, and the shared
loading animation; the native value is visually suppressed so browser
pseudo-element differences cannot produce a full or empty bar. Reduced-motion
selectors stop the indicator animation. `SplashScreen` forwards optional
measured progress to `ProgressBar`, otherwise omitting value for indeterminate
mode.

## 12. Alternatives Considered

- Keep native pseudo-element indeterminate animation and change only width or
  selectors: rejected because rendering remains browser-dependent.
- Replace `ProgressBar` with a div role progressbar: rejected to preserve
  native progress semantics and existing consumers.
- Add a timer-driven splash progress: rejected by requirement and async
  feedback policy.
- Implement progress only in NexSignVault via custom markup: rejected because
  the defect is in the shared component.

## 13. Technical Decisions

- Use a wrapper element plus a `::before` indeterminate indicator; keep native
  `<progress>` for accessibility and determinate rendering.
- Use `--nex-color-primary` for the fill to match semantic progress/primary
  documentation and consumer brand overrides while preserving neutral defaults.
- Keep the wrapper and native bar at the existing token height and radius.
- Keep `data-nex-motion-progress` on the progress element and expose
  `data-nex-motion-indeterminate="true"` on the root for motion CSS.
- Add optional `progress`/`progressMax` to `SplashScreen`, defaulting to
  indeterminate behavior and default max 100.

## 14. Implementation Strategy

1. Validate this record and planned changelog entry.
2. Update `ProgressBar` markup/CSS/module declarations and motion CSS.
3. Extend `SplashScreen` props and documentation.
4. Add/update focused tests for progress values, indeterminate DOM structure,
   measured splash progress, recovery, and existing upload usage.
5. Run `pnpm docs:components:write`, documentation checks, lint, typecheck,
   format, tests, and quality; record results.
6. Finalize record and changelog; leave changes unstaged because Git mutation
   is prohibited.

## 15. Atomic Commit Plan

- Fix boundary: ProgressBar component/CSS/motion changes and tests.
- Splash boundary: SplashScreen props, gallery/docs/generated reference, and
  tests.
- Final traceability boundary: record and changelog validation results.

The runtime prohibits staging and commits; all changes remain unstaged.

## 16. Detailed Implementation

Implementation has not started. Exact edits and outcomes will be recorded after
execution.

## 17. Affected Files and Modules

- `src/components/feedback/progress-bar.component.tsx`
- `src/components/feedback/progress-bar.module.css`
- `src/components/feedback/progress-bar.module.d.css.ts`
- `src/components/feedback/splash-screen.component.tsx`
- `src/showcase/documentation/feedback.tsx` and generated component reference
- `src/components/data-display/components.test.tsx`
- `src/components/feedback/splash-screen.test.tsx`
- `src/motion/motion.css` and affected motion tests if needed
- `docs/design/ASYNC_FEEDBACK.md`, `docs/design/COMPONENT_INVENTORY.md`
- `docs/implementation-plan/0051-progress-bar-splash-measured-progress.md` and
  `CHANGELOG.md`

## 18. Public API and Contract Changes

Additive `SplashScreenProps` fields: optional `progress` measured value and
optional `progressMax` maximum (default 100). Existing `ProgressBarProps` and
semantics stay unchanged; `className` now sizes the wrapper track containing
the native progress element.

## 19. Dependencies

No dependency changes.

## 20. Data and State Changes

No persistence or state changes; progress values are controlled by consumers.

## 21. Security Considerations

No network, storage, or credential behavior changes. Progress never exposes
untrusted content; native progress label and value remain caller-provided.

## 22. Performance Considerations

The wrapper and CSS indicator are lightweight; no timers or script animations
are added. CSS transitions use existing motion tokens.

## 23. Accessibility Considerations

Native progressbar role, accessible label, value, and max remain. Indeterminate
mode omits value. The visual indicator is CSS decoration; reduced motion stops
the animation. Splash recovery content remains an alert with retry action.

## 24. Internationalization Considerations

No new user-visible strings; consumers continue providing localized labels and
recovery text.

## 25. Theme and UI/UX Considerations

Fill uses semantic primary and track uses surface-muted; light, dark, system,
and custom branded themes inherit tokens. Wrapper preserves bar dimensions and
radius. Manual gallery inspection will cover light/dark and indeterminate/
measured states when available.

## 26. Error Handling

No new error paths. Existing SplashScreen recovery children replace progress;
ProgressBar remains non-interactive.

## 27. Edge Cases

- Value 0 renders an empty determinate bar and exposes value 0.
- Value at max renders full; omitted value is indeterminate.
- Missing value on a measured component remains native indeterminate semantics.
- Reduced-motion users see a static indicator instead of motion.
- Long labels are owned by consumer layout; progress fills available width.

## 28. Unit Testing Strategy

Update/extend focused Vitest cases:

- determinate value 0/partial/max exposes native progress attributes and no
  indeterminate root marker;
- indeterminate omits value and renders an indeterminate wrapper marker with
  native progressbar semantics;
- SplashScreen forwards progress/progressMax, omits value by default, and
  preserves recovery content without progressbar;
- existing file-upload measurable/indeterminate progress tests continue pass.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

Additive API and internal DOM wrapper; existing consumers using role query,
label, value, max, or layout classes remain compatible. No consumer code
migration required.

## 32. Rollback Strategy

Restore previous ProgressBar/SplashScreen components, CSS, motion rules, tests,
docs, record, and changelog. No data migration needed.

## 33. Risks and Mitigations

- Risk of regression in FileUpload/SplashScreen layout: preserve token height/
  width and test existing consumers; inspect gallery manually.
- Risk of motion CSS selectors not matching wrapper: update both provider and
  system reduced-motion selectors and test source invariants if present.
- Risk of generated docs drift: run `pnpm docs:components:write` and docs check.
- Risk of package consumer mismatch: coordinate with NexSignVault record and
  vendor artifact validation if needed.

## 34. Known Limitations

Real browser rendering is validated through available manual browser inspection;
no cross-browser automation is added by policy. Static unit tests cannot prove
CSS pseudo-element rendering, so manual light/dark and reduced-motion checks
are recorded separately.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable AGENTS/skills, inspected ProgressBar/SplashScreen
  source, CSS, motion rules, tests, docs, and running browser behavior; created
  record and planned changelog entry. Implementation has not started.

## 37. Related Resources

- [NexSignVault counterpart record](../../../NexSignVault/frontend/docs/implementation-plan/0048-staged-splash-initialization-progress.md)
- [SplashScreen record](./0017-application-splash-screen.md)
- [Async feedback](../design/ASYNC_FEEDBACK.md)
- [Component inventory](../design/COMPONENT_INVENTORY.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation and validation.

## 39. Validation Plan

Before implementation: `pnpm implementation:validate` and targeted Prettier.

During implementation:

- Verify indeterminate ProgressBar DOM contains unvalued native progressbar
  plus wrapper marker; determinate 0/40/100 values render correct native values.
- Verify SplashScreen progress/progressMax forwarding and recovery exclusion.
- Inspect gallery in browser light/dark, reduced motion, and indeterminate /
  measured / zero states if browser tooling is available.

Commands:
`pnpm exec vitest run src/components/data-display/components.test.tsx src/components/feedback/splash-screen.test.tsx src/components/inputs/file-upload.test.tsx`,
`pnpm docs:components:write`, `pnpm docs:check`, `pnpm format:check`,
`pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm quality`.

Acceptance evidence: focused tests and full quality pass (or exact unrelated
blocker recorded); generated component reference synchronized; manual visual
review recorded; record/changelog finalized with actual results.
