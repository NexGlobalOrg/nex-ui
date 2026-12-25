# Motion system

Nex UI owns reusable motion tokens, system preference resolution, and
interruptible presence behavior. Consuming applications own business state,
operation timing, localized copy, and which product surfaces should animate.
The implementation uses CSS transitions and the browser's media-query API; it
does not add an animation dependency.

## Public API

- `MotionProvider` accepts `mode="system" | "reduced" | "none"`. The default
  follows `prefers-reduced-motion` and reacts to system changes. `none`
  disables non-essential motion; `reduced` keeps only near-instant state
  changes.
- `useMotionPreference` exposes the requested mode, resolved preference, and
  `shouldReduceMotion` flag. Outside a provider it resolves the system default.
- `MotionPresence` keeps content mounted through an exit transition and
  supports `fade`, `fade-up`, `scale`, and `slide-up` presets. Its
  `onExitComplete` callback runs only after the exiting surface is removed.
- Exiting content is hidden from assistive technology and made inert by
  default. A full-screen blocking layer may use
  `blockInteractionsOnExit`; `accessibleWhileExiting` is reserved for a
  blocking dialog that must retain its accessible semantics until it exits.
- `Popover` and `CommandSearch` use presence internally. Controlled `open`
  state keeps the positioned layer mounted through its exit without replacing
  Floating UI's positioning transform. Popover content enters and exits toward
  its trigger using the resolved placement, including when collision handling
  changes the requested side.
- `DataTable` can opt into a short body reveal on mount. Reduced or disabled
  motion skips it, and current rows are rendered without waiting for animation.
- The `nexMotionReveal` CSS class applies the same opacity-only entrance to
  newly mounted content without adding a wrapper or retaining outgoing data.
  Use it only for localized replacements; reduced and disabled motion omit it.

## Semantic tokens

Durations and easing values live in `src/tokens/primitives.css`; presence
styles and reduced-motion overrides live in `src/motion/motion.css`.

| Token family                                                                                           | Intended use                                                         |
| ------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| `--nex-motion-instant`, `fast`, `normal`, `moderate`, `slow`, `extended`                               | Small state transitions, hover/focus, and deliberate surface changes |
| `--nex-motion-enter-duration`, `exit-duration`, `loading`                                              | Presence transitions and ongoing loading indicators                  |
| `--nex-motion-translate-sm`, `translate-sm-negative`, `translate-md`, `translate-hover`, `scale-enter` | Restrained entry/exit and hover offsets, including reverse travel    |
| `--nex-motion-stagger`, `delay-short`, `delay-long`                                                    | Coordinated sequences when order communicates hierarchy              |
| `--nex-motion-ease-standard`, `ease-enter`, `ease-exit`, `ease-emphasized`, `ease-linear`              | Consistent transition timing curves                                  |

Use the token that expresses the interaction's role rather than introducing
component-specific timing values. Do not apply a blanket transition to every
element or animate layout changes that make content harder to track.

## Accessibility and ownership

- Honor both the operating-system preference and an explicit application
  preference. A provider scopes reduced-motion token overrides to its subtree;
  body-level popover portals mirror that preference, and the stylesheet also
  provides a root media-query fallback.
- Reduced motion removes travel and long-running loading animation. Existing
  status text, progress semantics, focus handling, and operation results remain
  available.
- Start presence exits when presentation state changes, but never wait for an
  animation before completing a request, committing data, or reporting an
  operation result. Use `onExitComplete` only for presentation cleanup.
- Keep keyboard focus, dialog semantics, and modal interaction blocking valid
  for the full lifetime required by the interaction. Inert non-modal content
  as soon as its exit begins.

## Verification

Motion provider and presence behavior have focused tests for system changes,
explicit modes, server rendering, reduced motion, CSS duration parsing,
exit-event filtering, timer fallback, reversal, and accessible blocking
surfaces. The standalone component gallery includes a Motion Presence story
with a preference selector. Package quality and visual inspection must be
reported separately; a passing unit test does not establish visual behavior.
