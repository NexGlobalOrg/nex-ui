# Nex UI visual identity

This document is the authoritative visual identity for Nex UI components,
themes, documentation, and showcase compositions. It defines the character of
the system and how approved visual decisions are recognized. Exact token values
live in [design tokens](./DESIGN_TOKENS.md); composition requirements and
quality criteria live in [shared composition patterns](./COMPOSITION_PATTERNS.md).
When this document and an example disagree, the token contract and composition
requirements take precedence.

Nex UI's visual identity uses neutral surfaces, restrained accent color, subtle
borders, compact controls, intentional whitespace, and clear typographic
hierarchy in light and dark themes. Reference analysis of Resend informs these
principles without copying its branding, assets, or product layout.

## Reference analysis: Resend

Resend's public homepage and documentation were studied as the primary visual
reference. Only design principles and measurable tendencies were extracted;
Nex UI does not copy Resend's logo, wordmark, illustrations, marketing layout,
copy, or proprietary assets.

| Observed principle                                    | Translation for Nex UI                                                                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Neutral grayscale surfaces with high-contrast ink     | Keep surfaces neutral (`surface`, `surface-muted`, `surface-overlay`), body text neutral, and reserve semantic status colors for real status.                      |
| Restrained accent color                               | Use `primary`/`accent` for the primary action or meaningful selected/active state; never paint every control, badge, or panel.                                     |
| Inter-like sans with monospace metadata               | Use the shared sans stack for product content and `--nex-font-family-mono` selectively for identifiers, code, counters, or technical metadata—not body paragraphs. |
| Compact product controls and clear hierarchy          | Keep control heights at the documented 32/38/44px scale with 44px minimum targets; one page title capped at 24px, semibold headings, medium controls.              |
| Thin 1px borders and minimal content elevation        | Use `--nex-border-width` with `border`/`border-subtle`; content surfaces stay border-only with no decorative shadow; reserve `--nex-shadow-md` for overlays.       |
| Subtle product radii (~8px), pills only when semantic | Use role radii: `sm` 6px, `md` 8px for controls/cards/panels/menus, `lg` 12px for overlays, `full` for pills/avatars. Avoid `xl` on ordinary content.              |
| Intentional whitespace and dense information          | Use the 4px spacing scale and section rhythm; prefer compact rows, grouped metadata and clear sections over oversized cards or dead space.                         |
| Predictable interactive states                        | Stable dimensions across rest/hover/focus/active/selected/disabled/loading; visible focus ring; no layout shift from state styling.                                |

## Core visual principles

Nex UI expresses precision, reliability, and calm technical clarity. Every
visual choice must have a functional or informational purpose.

| Principle              | Measurable expression                                                                                                                                         |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Neutral-first surfaces | Backgrounds use `background`, `surface`, `surface-muted`, or `surface-overlay`; ordinary content stays neutral.                                               |
| Restrained color       | Accent marks the primary task or selected state; status colors mark real success/warning/danger/info states.                                                  |
| Typographic hierarchy  | `--nex-font-size-sm`/`md` for body, `xs` for metadata, product page titles capped at `--nex-font-size-2xl` (24px); weight contrast 400/500/600, not all bold. |
| Compact components     | Control heights 32/38/44px with `--nex-interactive-target-min-size` 44px minimum targets; icon sizes 16px inline / 18–20px standalone.                        |
| Subtle borders         | 1px `--nex-color-border` or `-border-subtle`; no heavy outlines or decorative frames.                                                                         |
| Intentional whitespace | 4px token scale; card/panel inset `--nex-space-5`; section rhythm `--nex-layout-section-gap`; no arbitrary offsets.                                           |
| Minimal elevation      | Content surfaces are border-only; overlays use `--nex-shadow-md`; no decorative card glow/gradient.                                                           |
| Stable interaction     | Identical dimensions across hover/focus/active/selected/disabled/loading; 2px focus ring with offset; reduced-motion support.                                 |
| Theme parity           | Light, dark, and system themes apply the same hierarchy, spacing, radii, border roles, and state behavior using semantic tokens.                              |

## Approved visual language

### Surface, color, and elevation

- Use neutral `--nex-color-background`, `--nex-color-surface`,
  `--nex-color-surface-muted`, and `--nex-color-surface-overlay`; keep ordinary
  content neutral and borders subtle.
- Reserve `--nex-color-primary` and `--nex-color-accent` for the primary action,
  selected states, focus, and meaningful brand moments.
- Reserve success, warning, danger, and info roles for actual status/feedback.
- Keep content surfaces flat with a 1px border. Do not apply shadows to static
  cards/panels, control thumbs, or inset-shadow borders; overlays may use
  `--nex-shadow-md`. Menus, anchored popovers, toasts and upload cards use
  `--nex-radius-md`; dialogs use `--nex-radius-lg`; compact count chips use
  `--nex-radius-sm`.

### Typography

- One clear page title per context using `--nex-font-size-2xl` max (24px), with
  a concise supporting description only when it adds meaning.
- Use semibold (600) only for real page/modal/section/state titles; use medium
  (500) for form labels, table headers, group legends, selected controls,
  counts/indicators and secondary emphasis; use normal (400) for values, body
  copy, descriptions and secondary metadata. See the
  [typography role table](./DESIGN_TOKENS.md#typography-roles).
- Table headers use `xs` medium muted text in sentence case; table values use
  `sm` normal. Avoid decorative `text-transform: uppercase`, repeated uppercase
  eyebrows, oversized marketing headlines, and all-bold text walls.
- Use tabular/monospace only for identifiers, counters, code, and similar
  technical values; body copy uses the shared sans stack.

### Radii, borders, and density

- Controls, inputs, cards, panels, and menus use `--nex-radius-md` (8px); small
  inner elements/badges use `--nex-radius-sm` (6px); dialogs/overlays use
  `--nex-radius-lg` (12px); pills/avatars use `--nex-radius-full`.
- Use compact, token-padded controls and dense tables/lists for comparable
  records. Cards are reserved for a few resource-specific facts, not every
  section.
- Padding/gaps use `--nex-space-*`; icons align to text with `--nex-space-2`
  gap; action groups wrap with consistent gaps and reserved slots.

### Whitespace and information hierarchy

- Establish hierarchy with one page title, one primary action per context,
  compact metadata, and content aligned to the shared page container.
- Prefer section rhythm and border separation over nested containers or large
  decorative whitespace. Show the next useful action/information above the fold.
- Use measurable density ranges: page/collection gaps 16–24px, dense toolbar
  block padding 8px, table/list rows 44–52px (target-safe), cards/panels 16–20px
  padding, modals 20px, empty states 20–24px, and compact shared FileDropzone
  88–104px. Whitespace between major groups must be larger than whitespace
  inside content; never use oversized upload zones or empty bands to fill space.
- Keep secondary/contextual actions quiet and grouped; place destructive actions
  separately and confirm irreversible outcomes.

### Interaction and focus

- Use the shared focus ring (`--nex-focus-width`, `--nex-color-focus-ring`,
  `--nex-focus-offset`), never remove visible focus, and keep keyboard and touch
  discoverability.
- Apply documented motion durations/easing with reduced/none alternatives;
  hover/focus/active/selected/disabled/loading states must not resize or shift
  content.

## Acceptable and unacceptable examples

### Acceptable examples

```tsx
// Compact neutral toolbar + table with one alignment per column and shared pagination footer.
<div className="workspace-collection-page">
  <PageHeader
    title="Documents"
    description="Upload, review, and organize workspace PDF documents."
    actions={<Button>Upload document</Button>}
  />
  <div className="workspace-collection-toolbar">
    <SearchInput
      aria-label="Search documents"
      value={query}
      onValueChange={setQuery}
    />
    <Button variant="outline">Filter</Button>
  </div>
  <DataTable
    columns={columns} // alignment configured once per column
    rows={documents}
    loading={loading}
    label="Documents"
  />
  <Pagination {...paginationProps} />
</div>
```

```tsx
// Calm neutral card with product radius, 1px border, token padding, no shadow.
<Card>
  <h2>Plan limits</h2>
  <p>Workspace storage and monthly sending allowance.</p>
</Card>

// Restrained status: text label first, semantic badge only for real status.
<Badge variant="success">Signed</Badge>
```

Why acceptable: neutral surfaces and 1px borders carry hierarchy; accent is
limited to the primary task; one page title and compact controls establish
typographic hierarchy; spacing/radii/alignment come from shared tokens; options
unchanged between light and dark themes.

### Unacceptable examples

```tsx
// Over-rounded card wall with gradients/shadows and competing accents.
<section className="dashboard-grid" style={{ gap: "1.4rem" }}>
  <div
    className="hero-card"
    style={{ borderRadius: "24px", boxShadow: "0 20px 50px rgba(0,0,0,.25)" }}
  >
    <span className="eyebrow">WORKSPACE</span>
    <h1>Documents</h1>
    <h1>Document library</h1>
    <Button>Upload</Button>
    <Button>New template</Button>
    <Button>Add contact</Button>
    <Badge variant="info">PDF</Badge>
    <Badge variant="success">Ready</Badge>
    <Badge variant="warning">Review</Badge>
  </div>
</section>
```

Why unacceptable: oversized/duplicate headings and redundant eyebrow; three
competing primary actions; arbitrary spacing and oversized radius/shadow;
card-wall layout where a table belongs; accent and badge noise instead of real
status hierarchy; gradients/shadows on content surfaces.

Discouraged patterns to replace:

- `border-radius: 24px`/`--nex-radius-xl` on ordinary controls/cards → role
  radii (`md` controls/cards, `lg` overlays).
- Static card `box-shadow`/gradients/glows → 1px subtle border + neutral surface.
- Raw `padding: 1.4rem` or page-level spacing overrides → spacing tokens and
  shared component defaults.
- Multiple filled primary buttons in one action group → one primary, quiet
  secondary/ghost/menu actions.
- Decorative icons/badges on every metadata value or generic "No data" filler →
  concise text/status and contextual empty/loading states.

## Light and dark themes

The visual identity is identical in light and dark themes; only semantic token
values change:

- Maintain the same spacing scale, radii, control heights, border widths,
  typography sizes/weights, icon sizes, layout density, and state geometry.
- Use semantic roles (`background`, `surface`, `surface-muted`,
  `surface-overlay`, `border`, `border-subtle`, `text-primary`,
  `text-secondary`, `text-muted`, `primary`, `accent`) rather than mode-specific
  selectors or literal colors.
- Preserve equivalent hierarchy: page title > section heading > primary content
  > secondary metadata; primary actions remain the only accent-filled actions.
- Re-check border contrast, overlay surfaces, focus rings, skeleton visibility,
  and status badges in both themes; system mode resolves to the same rules.
- Scoped custom themes (`ThemeScope`) keep the same identity—only validated
  color roles change.

## Token and composition authority

- Exact values, semantic light/dark parity, and measurable token standards:
  [design tokens](./DESIGN_TOKENS.md).
- Composition requirements, measurable visual standards, AI anti-patterns, and
  acceptance criteria: [shared composition patterns](./COMPOSITION_PATTERNS.md).
- Logo, wordmark, and asset usage: [brand identity](./BRAND_IDENTITY.md).
- Implementation and review workflow:
  [accessibility-visual-quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
  and [component-development skill](../../.github/skills/component-development/SKILL.md).

This document defines principles only; component APIs and token values remain
owned by their canonical files and must not be duplicated here.

## Visual review checklist

Before declaring any UI-related implementation complete, confirm PASS/FAIL and
record evidence from inspecting the rendered interface against the approved
Resend-inspired visual identity across typography, spacing, alignment,
component proportions, visual hierarchy, color usage, responsiveness,
interactive states, loading states, and light and dark themes:

- [ ] Neutral surfaces, subtle 1px borders, minimal elevation; no decorative
      gradients/glows/static shadows.
- [ ] Restrained accent and semantic status usage; no badge/accent noise.
- [ ] Typographic hierarchy is compact and legible; no oversized/redundant
      headings or eyebrows; no competing primary actions.
- [ ] Compact controls with stable 32/38/44px heights and 44px targets; role
      radii 6/8/12/full; icons aligned consistently.
- [ ] Intentional token-based whitespace; no arbitrary spacing or page-level
      overrides of shared components.
- [ ] Component proportions, alignment, and interactive/loading states remain
      stable at wide and narrow containers.
- [ ] Light and dark/system themes preserve the same identity, hierarchy, and
      state geometry.
- [ ] When browser inspection capabilities are available, before-and-after
      screenshots were captured and rendered components were compared against
      approved Nex UI Storybook examples.
- [ ] Approved/unacceptable examples above are respected. If visual inspection
      cannot be performed or browser inspection is unavailable, explicitly report
      the implementation as visually unverified instead of claiming PASS.
