# Asynchronous feedback

Nex UI owns generic visual and accessibility primitives. Consuming applications
own request state, retry policy, cancellation, business transitions, and
localized operation copy.

## Skeleton loading first

Every new asynchronous content component requires a contextual skeleton
unless the operation explicitly justifies another representation. Skeletons
must preserve [skeleton-to-content structural parity](./COMPOSITION_PATTERNS.md#skeleton-to-content-structural-parity):
the same row or card count, padding, column sizing, and header structure as the
loaded content. Consumers
define initial loading, background refresh, success, empty and error states
for every new page. An unfinished loading experience prevents feature
completion. Use action-level feedback for submissions and measured progress for
transfers; do not fabricate percentages or delay results.

Skeleton geometry, responsiveness, theme contrast and visual transitions
require manual inspection. Static rules and unit tests cannot establish that a
placeholder faithfully matches its rendered content.

## Component contracts

- Use `SplashScreen` only while essential application initialization prevents
  the shell from rendering. Supply branding and localized copy from the
  application; dismiss it without delaying readiness. Ordinary requests use
  contextual skeletons or action-level feedback instead.
- Use `Button.loading` and `IconButton.loading` for an action that is currently
  pending. The native control stays disabled and busy; `loadingLabel` gives the
  pending operation a localized status without replacing its accessible name.
  A regular button keeps its label group centered with the spinner inline;
  `IconButton` replaces its decorative glyph with one centered spinner.
- Use `LoadingState` for a standalone pending message. Its label is required
  and supplied by the consumer.
- Use `SkeletonText`, `SkeletonList`, `SkeletonGrid`, or `SkeletonTable` when
  the structure of the pending content is predictable. Use `SkeletonRegion`
  when a consumer composes a different content shape. Their localized labels
  remain consumer-owned, and placeholder geometry is never interactive.
  Their live status is outside the busy region so `aria-busy` does not defer
  the status itself. Multi-select follows the same separation, and a standalone
  `LoadingState` does not mark its own live message as busy.
- `CommandSearch` can preserve its error message while an explicit retry is
  pending. The consumer supplies `retrying` and a localized
  `retryLoadingLabel`; the retry action is disabled and focus returns to the
  search input.
  Keep previously loaded content visible during background refresh instead of
  replacing it with placeholders.
- `DataTable` keeps its real column headers and sort controls mounted while
  unavailable rows are replaced with decorative skeletons. This preserves
  keyboard focus; the caller must keep query state and displayed rows aligned.
  `animateBodyOnMount` optionally fades a newly mounted row body with the
  shared entry token; reduced and disabled motion omit that animation. Data
  and interactions never wait for the transition. The loading status remains
  outside the busy table region.
- `nexMotionReveal` offers the same optional entry for another newly mounted
  data region without an extra wrapper or delayed state update.
- Use the `Skeleton` primitive for a single decorative shape. It provides
  geometry, theme colors, and reduced-motion behavior but does not announce
  loading or own the surrounding layout.
- Card padding belongs to the composition; mirror the loaded layout rather
  than padding every skeleton shape. `SkeletonTable` provides a focusable
  scrolling region; use its column sizing properties and the corresponding
  `DataTable` column properties to preserve intended proportions.
- Use structured skeleton rows instead of spinners for search results and
  asynchronously populated options. Keep loading messages outside selectable
  options so keyboard navigation cannot mistake placeholders for results.
- Use `ProgressBar` without a value for indeterminate work. Use determinate
  progress components only when a measured value exists; do not fabricate
  percentages or imply completion. `SplashScreen` accepts optional `progress`
  and `progressMax` values for real measured startup stages and remains
  indeterminate when no reliable measurement exists.
- Use `Spinner` for a compact inline indicator. An unlabeled spinner is
  decorative; a labelled one exposes a status.

Loading animation uses the shared motion token and respects
`prefers-reduced-motion`. Component colors use semantic theme tokens in both
light and dark modes. Nex UI does not start HTTP requests or own product
translations. `AsyncSelect` coordinates consumer-supplied load callbacks: it
owns configurable search debounce, pagination resets on search changes,
near-bottom page loading, request abort/generation guards, and initial or
pagination retry triggers, while the callback owns transport, caching, and API
mapping. Its loading rows are non-interactive skeletons and never become
options.

## Verification

Every public loading primitive needs a gallery example and behavior tests for
its accessible semantics. Consumer workflows should additionally cover initial
loading, background refresh, terminal errors, duplicate-action prevention, and
preservation of available data.
