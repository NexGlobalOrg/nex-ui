# Documentation design standards

This document is the canonical standard for Nex UI component documentation and
showcase design. It applies to documentation routes, navigation, templates,
prose, code blocks, live examples, playgrounds, API tables, themes, responsive
behavior, and visual review. Visual values come from
[DESIGN_TOKENS.md](./DESIGN_TOKENS.md); component composition comes from
[COMPOSITION_PATTERNS.md](./COMPOSITION_PATTERNS.md); brand character comes from
[VISUAL_IDENTITY.md](./VISUAL_IDENTITY.md).

## Reference analysis

| Reference      | Adopted principle                                                                                                                   | Nex UI translation                                                                                                                                    |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Resend         | Calm neutral documentation surfaces, restrained accent, clear reading hierarchy, compact navigation and code blocks.                | Neutral semantic surfaces, subtle borders, monospace code on muted surfaces, clear page/section/body scale, accent only for active/primary states.    |
| shadcn/ui      | Direct per-component documentation routes, persistent sidebar navigation, contextual table of contents, clear code/demo separation. | One direct route per public component, persistent grouped sidebar, heading-derived On this page panel with fragment links and active scroll state.    |
| Material UI    | Comprehensive API reference tables with clear prop/type/default/description columns and expandable complex details.                 | One shared contract-driven API table with standardized five columns, shared header/cell alignment, wrapping, and expandable complex TypeScript types. |
| Mantine        | Focused examples with interactive controls separated from preview and source, predictable reset/controls behavior.                  | Shared playground architecture with Controls, Preview, and Generated source regions, reset, independent preview theme, and conditional viewports.     |
| Adobe Spectrum | Structured usage/accessibility guidance with progressive disclosure for advanced technical details.                                 | Overview/Playground/API primary sections with complete guidance preserved in accessible progressive-disclosure contracts.                             |

These are structural and visual references only; Nex UI does not copy branding,
copy, assets, or product-specific layouts.

## Route-based component documentation

- Every public component has a dedicated, directly addressable documentation
  route; categories, guides, composition patterns, and not-found states also have
  routes. Route resolution supports direct URLs, browser history/back-forward,
  refresh, and URL fragments.
- One shared component documentation template renders Overview, Playground, and
  API sections for every component; pages must not implement independent layouts
  or custom section orders.
- Only the selected route's documentation, examples, and playground render.
  Never render every component documentation entry on one page.
- Route parsing and navigation stay in the shared routing module; links use real
  anchors and History API navigation preserves modifier/middle clicks.
- Automated validation must cover route parsing/resolution, selected-only
  rendering, deep links/fragments, titles, and active navigation state.

## Persistent navigation and contextual table of contents

- Desktop documentation uses a persistent grouped sidebar with active-route
  highlighting, collapsible categories, independent sidebar scrolling, and a
  responsive mobile drawer. Header/topbar actions include global search and the
  theme switcher.
- Each documentation article renders a contextual table of contents derived
  automatically from the current article's rendered headings; never manually
  duplicate heading names in navigation configuration.
- The table of contents is sticky and visible on desktop, hidden or adapted on
  smaller screens, supports direct section links/URL fragments, highlights the
  currently visible section while scrolling, and respects reduced motion.
- Global search indexes component names, descriptions, categories, sections, and
  public properties from existing documentation sources and routes selections to
  component or section anchors.
- Navigation and outline links use semantic anchors, `aria-current`, visible
  focus states, logical tab order, and accessible landmark labels.
- Sticky documentation chrome derives offsets from one centralized header-height
  and layout-gap contract using design-system tokens. The right outline stays
  entirely below the header, computes its independently scrollable height from
  the remaining viewport minus required spacing, and uses the same sticky offset
  for heading anchor `scroll-margin-top`. Never mask overlap with z-index
  escalation, clipped overflow, or page-specific offset workarounds.

## Typography and spacing

- Documentation uses one shared token-based typography scale:
  - page title: `2xl`, semibold, tight line-height and letter-spacing;
  - section heading: `lg`, semibold, tight;
  - subsection/example heading: `md`, semibold, tight;
  - body copy, summaries, and list items: `md`, normal, relaxed line-height,
    secondary text, bounded to a readable `68ch` measure;
  - technical metadata, eyebrows, and table headers: `xs` medium muted;
  - inline code and code blocks: monospace `sm` with readable line-height;
  - table values: `sm` normal.
- Vertical rhythm uses semantic spacing tokens: major sections and examples use
  `space-6`, inside sections/playgrounds `space-3`/`space-4`, columns `space-5`.
  Do not add ad-hoc section margins or page-specific overrides.
- Documentation articles are flat reading surfaces: no outer article card,
  background, border, padding, or header divider. Previews, code blocks, and API
  tables may use restrained borders/surfaces to delimit interactive/code areas.
- Every spacing, radius, typography, color, focus, and motion declaration uses
  semantic tokens; raw literals, uppercase transforms, decorative shadows, and
  gradients are prohibited.

## Content separation and code presentation

- Clearly separate explanatory prose, inline code, code blocks, live previews,
  property controls, generated source, and API reference tables.
- Inline code is visually distinct from prose using monospace `sm` text on a
  muted surface with subtle padding/radius; code blocks use a monospace block
  with language identification, optional filename/line numbers, copy feedback,
  and horizontal scrolling contained within the block.
- Playgrounds render three labelled regions: Controls, Preview, and Generated
  source. Property controls use visible labels and contract-appropriate control
  kinds (boolean, select, number, text); generated source stays synchronized with
  selected values; reset-to-defaults, independent preview theme selection, and
  responsive viewport previews are shared architecture rather than per-component
  layouts.
- API reference tables use one shared component with standardized Property, Type,
  Default, Required, and Description columns, one shared alignment configuration
  for headers/cells, distinct monospace technical values versus plain
  descriptions, and expandable details for complex TypeScript types.
- Content is not repeated across sections: each documentation field renders in
  one intended place; import code, properties, callbacks, defaults, and guidance
  are not duplicated.

## Complete component documentation

- Every exported public component must have a complete documentation entry with
  name, slug, category, summary, purpose, usage, avoidance, import example, live
  examples, interactive playground where meaningful, variants, sizes, states,
  keyboard, accessibility, responsive, theme, motion, composition, mistakes,
  recommended/discouraged patterns, and related exported types.
- Technical property information (names, types, optional/required status,
  defaults, callbacks, descriptions) is derived from actual public TypeScript
  contracts through the generated component reference; never hand-maintain
  duplicate contract metadata.
- Documentation completeness and generated-reference freshness are enforced:
  every public component has an entry, entries use valid slugs, required fields
  contain meaningful content, examples are complete, and generated references
  match current contracts.
- Documentation section titles shared by the template, search index, and anchor
  generation live in one source; search metadata is generated from existing
  documentation data rather than manual manifests.

## Accessible light and dark themes

- Documentation must render equivalently in light, dark, and system themes using
  semantic tokens only. Component/documentation CSS must contain no hardcoded
  colors, mode-specific selectors, or `prefers-color-scheme` component overrides.
- Theme parity, token completeness, reference validity, and primary-derived
  interaction roles are enforced by the theme token checker. Contrast must remain
  readable for body copy, metadata, code/syntax, borders, active states, and
  focus rings in both themes.
- Interactive controls keep native/Nex UI semantics, visible focus, keyboard
  operation, reduced-motion support, and accessible names. The theme switcher and
  independent preview theme use the shared theme system.

## Responsive layouts

- Documentation must remain readable and operable across wide desktop, tablet,
  and narrow mobile viewports. Desktop shows persistent sidebar + content +
  contextual outline; at `64rem` and below the sidebar/outline hide or adapt and
  content uses one column; at `48rem` and below padding/widths narrow and
  topbars/columns stack.
- Two-column documentation sections, playground controls/output, search/outline
  panels, and API tables must collapse or scroll without overlapping, clipping, or
  pushing primary content off-screen.
- Wide tables and code blocks own horizontal scrolling inside bounded containers;
  long words, types, and descriptions wrap or scroll inside their region so the
  documentation page never overflows horizontally.
- Responsive behavior is validated by source CSS and component tests where
  measurable; final responsive reading quality remains part of manual visual
  review. Measure the actual rendered header when it wraps at narrow widths and
  keep sticky sidebar/anchor offsets synchronized through the shared layout
  contract rather than hardcoded viewport-specific values.

## Padding, alignment, and table rules

- Use consistent token padding: documentation sections/cards use token padding,
  preview/demo surfaces and code blocks use `space-4`/`space-3`, API/table cells
  use `space-3`, and playground control panels use `space-3`. Row/cell spacing
  must preserve 44px+ readable table/list rows where interactive.
- Table columns use one authoritative alignment configuration inherited by column
  headers and body cells; never override header and body alignment independently
  or add compensating CSS. API tables standardize Property, Type, Default,
  Required, and Description with left alignment, shared widths, and wrapping.
- Controls, labels, previews, code headers, table cells, and navigation links align
  consistently within their shared grid/flex containers; no decorative offsets or
  arbitrary spacing overrides.
- Shared components own internal padding/alignment; documentation pages must not
  patch component geometry with local overrides.

## Minimalist visual composition

- Keep documentation neutral, restrained, and professional: neutral surfaces,
  subtle 1px borders, compact hierarchy, intentional whitespace, and accent color
  limited to active/selected/primary states.
- Avoid card walls, nested padded containers, decorative shadows/glows/gradients,
  backdrop filters, over-rounding, badges/eyebrows on every item, uppercase
  tracking, oversized headings, all-bold text walls, and competing primary
  actions.
- Previews and code surfaces are restrained single-level containers; the article
  itself remains flat. Sections are separated by spacing and headings rather than
  decorative frames.
- Visual hierarchy uses page title > section heading > subsection/example >
  primary content > secondary metadata; one clear primary reading path per page.

## Automated validation boundaries

Objectively measurable requirements are automated through:

- `pnpm design:check`: validates canonical design/documentation design documents,
  required headings/reference phrases, skill references, and source/CSS/package
  invariants for route-based docs, persistent navigation/outline/search,
  typography/spacing, prose/code/preview/control/API separation, complete
  documentation gates, theme-token policy, responsive breakpoints, padding/
  alignment, and minimalist prohibitions.
- `pnpm docs:check` / `pnpm docs:components`: governance, skill/section/line
  limits, design checks, component documentation completeness, generated
  TypeScript reference freshness, and the README/repository documentation
  checks defined by [documentation standards](../engineering/DOCUMENTATION_STANDARDS.md).
- `pnpm lint:styles`, `pnpm check:theme`, `pnpm lint`, `pnpm typecheck`,
  `pnpm format:check`, and `pnpm test`: token/typography/alignment/style rules,
  theme parity, contract types, formatting, and behavior/unit/integration tests
  for routes, template structure, outline, search, code blocks, playgrounds, and
  API tables.
- `pnpm quality`: canonical aggregate gate that must pass before completion.

Automated checks reject objective structural/style regressions only. They cannot
judge whether a rendered documentation page feels clear, balanced, calm, or
professional; that subjective design quality requires manual visual review.

## Manual visual review

Before declaring documentation UI or skill-driven documentation changes
complete, inspect the rendered documentation when browser inspection is
available and record the review in the implementation record/changelog:

- Screen/page, viewport widths, theme mode (light/dark/system), and key states
  inspected.
- Hierarchy and readability: title/section/body/code/metadata distinction, line
  length, contrast, and comfortable reading rhythm.
- Navigation and outline: persistent sidebar/outline usability, active state,
  fragment landing offsets, scroll behavior, mobile drawer/adaptation, and
  keyboard/focus visibility.
- Content separation and composition: prose/code/demo/controls/API table
  clarity, alignment/padding consistency, horizontal overflow containment, and
  absence of nested cards/decorative noise.
- Subjective professional quality: whitespace balance, minimalist composition,
  visual calm, interaction feel, responsive reading experience, and consistency
  with Resend, shadcn/ui, Material UI, Mantine, and Adobe Spectrum references.

If browser inspection is unavailable, explicitly record
`Visual gate: NOT VERIFIED — browser inspection unavailable` and list the
uninspected screens, viewports, themes, and states; never claim visual quality
passed from lint, tests, or build success alone.
