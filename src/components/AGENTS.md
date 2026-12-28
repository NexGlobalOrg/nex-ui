# Component ownership

- Components provide generic UI capabilities and must not contain NexSignVault
  entities, translations, API calls, persistence, or business status mappings.
- Prefer composition and native semantics over new abstractions or dependency
  wrappers.
- Keep public props owned by Nex UI; do not expose vendor types.
- Use semantic tokens, visible keyboard focus, and appropriate disabled,
  loading, invalid, and selected states.
- Follow [responsive component policy](../../docs/design/RESPONSIVE_COMPONENTS.md)
  for spacing, narrow containers, overflow and manual visual verification.
- Table columns require effective minimum widths and one authoritative column
  alignment (`left`, `center`, or `right`) shared by the header, body cells,
  sortable control, composite cell group, and loading skeleton. Use the shared
  `dataTableColumnAlignments` semantic defaults; never configure header and body
  alignment independently or compensate with page CSS, extra padding, or
  width-stretching wrappers. Keep scrolling inside the table region and
  pagination outside it; never truncate pagination labels or hide columns for
  mobile. Localize controls and verify narrow containers in both themes. The shared
  Pagination footer owns balanced token-based padding, group/control gaps,
  minimum height, and consistent navigation targets; pages must not add local
  padding or margins to separate it from a table. Keep loading placeholders on
  the same footer padding and height tokens.
- Reserve action space across state changes and keep single-line content
  shrinkable. Selection triggers retain a trailing chevron and use the shared
  anchor-width overlay behavior; avoid product-specific sizing overrides.
- Every implemented public component needs gallery examples and observable
  behavior tests. See `.github/skills/component-development/SKILL.md`.
- Design minimal typed, composable APIs; support controlled/uncontrolled state
  when applicable, responsive layouts, localized caller content, empty and
  error states, and light/dark themes. Test interactions with isolated unit
  tests and use manual Storybook preview for visual review.
- Actions preserve native form behavior, button type, keyboard and accessible
  names; icons go through the public icon API and adapter.
- Inputs preserve autofill, password managers, native attributes and mobile
  behavior; consumers own labels and validation copy, connected via ARIA.
- `Checkbox` owns semantic checkbox inputs, and `RadioGroup` owns semantic radio
  inputs. `CheckboxGroup` composes `Checkbox`; consumers compose these public
  controls rather than introducing native checkbox or radio markup.
- Generic status variants are token-backed; domain mappings belong to consumers.
- Feedback indicators must not announce decoration as status, require
  accessible progress labels for active work, and respect reduced motion.
- Prefer `SkeletonText`, `SkeletonList`, `SkeletonGrid`, or `SkeletonTable`
  when pending content has a predictable shape. Use `SkeletonRegion` for
  consumer-composed layouts, keep labels consumer-localized, and never expose
  placeholder rows as options, buttons, or links.
- Use `SplashScreen` only for blocking startup, contextual skeletons for
  structured content, and action-level loading for individual operations.
  Never invent progress or delays; use shared motion and theme tokens.
- Overlays retain theme scope and require accessible names, Escape/outside
  dismissal, focus entry/restoration, and modal-appropriate Tab behavior.
  Keep positioning, collision handling and portal behavior in the shared
  adapter; consumers must not compensate with product-specific offsets.
- Theme controls accept localized labels and test system, persistence and
  runtime changes. Test each applicable contract and state in the gallery.
