# Shared composition patterns

These are application-independent structural contracts, not new public
components. Use existing public APIs from the
[component inventory](./COMPONENT_INVENTORY.md); consumers own business state,
localized copy, routes, data fetching, and product-specific decisions.

## Page and resource archetypes

| Archetype                       | Structure and actions                                                                                                                                                                | Responsive behavior, states, and accessibility                                                                                                                                                                |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dashboard                       | Page header, a small set of decision-relevant metrics, then prioritized activity or resources. Reserve one page-level primary action for the main task.                              | Reflow metric groups to one column when needed. Use contextual skeletons and explicit empty/error states; each metric needs a meaningful accessible name and unit.                                            |
| Resource listing                | Page header, resource toolbar, then a table or card collection and pagination. Keep search/filter state separate from record actions.                                                | Choose a table for comparison across stable fields; choose cards for a small amount of record-specific metadata. Confine table scrolling to its surface, preserve header/cell alignment, and wrap pagination. |
| Card grid                       | Header and filters precede equal-width cards. Each card presents one title, concise supporting metadata, then a grouped action area.                                                 | Use `minmax(0, 1fr)` columns and collapse to one column at narrow widths. Give cards deliberate padding and spacing; content and skeleton geometry must agree.                                                |
| Resource detail                 | Header identifies the resource; key status and summary precede grouped sections. Put the primary task in the header and secondary/destructive actions in a contextual region.        | Stack sections rather than compressing metadata. Label definition lists, preserve heading order, and provide loading, not-found, and recoverable error states.                                                |
| Creation form                   | Use a dialog for a short, interruptible task; use a dedicated page for long, contextual, or multi-step creation. Group labeled fields before actions.                                | Dialogs fit the viewport and keep actions reachable. Use visible labels, validation text associated with fields, pending feedback, and a recoverable error state.                                             |
| Editing form                    | Prefer a focused inline editor for a small local change; use a dialog or dedicated page when multiple sections or navigation context are required.                                   | Preserve entered values on recoverable failure. Keep save as the single primary action, cancel visually subordinate, and restore focus to the invoking control.                                               |
| Settings                        | Group settings by user goal, with section headings and explicit save/apply scope. Avoid presenting unrelated settings as one dense form.                                             | Stack groups on small screens; explain irreversible or workspace-wide effects before confirmation. Announce saved and failed states accessibly.                                                               |
| Multi-step workflow             | A dedicated route or clearly scoped dialog contains one step, a progress indication, back/continue actions, and a summary before final submission.                                   | Preserve entered data when moving between steps. Progress must be textual, keyboard reachable, announced on change, and never rely on color alone.                                                            |
| Document viewer                 | Keep document identity and viewer controls near the rendered content; place download or close actions in a stable toolbar.                                                           | Constrain the canvas to the viewport and contain zoom/pan overflow within the viewer. Provide loading/error recovery and an accessible alternative when rendered pages are images.                            |
| Rich-text editor                | Separate the editable canvas from a compact formatting toolbar and a clear save/publish area. Keep selection-specific controls contextual.                                           | Toolbars wrap or become scrollable within their own surface. Every tool has a name, keyboard operation, focus indication, and a non-color-only state.                                                         |
| Workflow editor                 | Give the canvas the available space and keep node configuration in a distinct inspector or focused editor. Do not mix canvas navigation with document scrolling.                     | Support keyboard alternatives to drag, readable node labels, bounded zoom/pan, and a useful empty/error state. This archetype does not itself implement workflow behavior.                                    |
| Empty, loading, and error state | Keep the surrounding page identity and explain what is happening or how to recover. Empty states may offer the page's primary action; errors provide retry only when retry is valid. | Use localized status/alert semantics, no fake interactive skeleton rows, and no repeated competing calls to action. Keep cached results during background refresh.                                            |
| Authentication                  | A focused page presents the current authentication task and only the controls required to complete it. Do not expose application navigation before the flow requires it.             | Support password managers, visible labels, keyboard navigation, error recovery, and small viewport reflow. Consumer authentication requirements determine the actual flow.                                    |

## Design quality requirements

These are the canonical composition quality requirements for Nex UI's shared
patterns and for consumers composing Nex UI primitives. They state the expected
composition outcome; consumers own product content, state, and localized copy.

### Dense task-first SaaS composition

Compose dense, calm, task-first surfaces with a clear title, one primary
action, compact metadata, and alignment to the shared container. Consumers may
use Resend as a visual quality reference without copying its branding, assets,
or product structure.

### Information density

Show the information needed to decide and act; omit decorative filler. Prefer
compact rows, grouped metadata, and token spacing over oversized hero panels,
marketing copy, or dead whitespace that pushes work below the fold.

### Visual hierarchy

Establish one dominant title, one primary action per context, and subordinate
secondary actions. Use the type scale and weight tokens; do not render
metadata, labels, and actions at competing sizes or make everything bold.

### Cards, tables, lists and containers

Choose the container from the data: a table for comparable fields, a compact
list for ordered entries, cards for a few resource-specific facts, a detail
view when context matters. Avoid wrapping every section in a card; use
deliberate padding and consistent internal gaps.

### Spacing, alignment and typography

Use semantic spacing, radius, and type tokens, and align controls and metadata
to a shared baseline. Avoid one-off pixel offsets, arbitrary font sizes, and
local type scales that disagree with the shared tokens.

### Table column alignment

Every table column must use one authoritative horizontal alignment configuration,
shared by its header, body cells, sortable control, composite content group,
and loading skeleton. Use the column's single `alignment` field; never configure
header and body alignment separately or override cell alignment with page CSS.

Semantic defaults: text, names, descriptions, identifiers, dates, and timestamps
align left; numeric values, quantities, percentages, and amounts align right;
status badges, selection controls, and action/icon-only columns align center.
Explicit column alignment overrides the default consistently for all parts of
the column.

Keep composite cells (icon + text, avatar + name, badges, buttons, menus) as one
group that inherits the column alignment. Do not add width-stretching wrappers,
extra indentation, margins, or inline padding that disconnect content from its
header. Header and body horizontal padding must match; sortable labels and icons
form one group whose gap and reserved icon width prevent state-change shifts.

```tsx
// Correct: one alignment on the column, inherited by header, body, sorting and skeleton.
const columns = [
  { id: "name", header: "Name", alignment: "left", renderCell: (row) => row.name },
  { id: "status", header: "Status", alignment: "center", renderCell: (row) => <Badge>{row.status}</Badge> },
  { id: "amount", header: "Amount", alignment: "right", renderCell: (row) => row.amount },
];

// Incorrect: header and content configured independently or indented by page CSS.
<th style={{ textAlign: "left" }}>Amount</th>
<td><div className="amount-cell" style={{ width: "100%", justifyContent: "flex-end" }}>{amount}</div></td>
```

### Pagination footers

Every pagination footer must provide consistent internal padding around its
content, maintain adequate separation from adjacent table elements, and use the
shared design system spacing tokens. The shared `Pagination` component owns
footer padding, group and control gaps, minimum footer height, and navigation
control target dimensions; pages must not add margins or padding to compensate
for spacing or to move controls away from a table separator.

Use `--nex-space-4` (16px) vertical footer padding, `--nex-space-3` (12px)
horizontal padding matching table header/body cell padding, `--nex-space-4`
between result-range, page-size and navigation control groups, and
`--nex-space-2` (8px) between navigation buttons. Keep controls vertically
centered, reserve consistent 44px targets, and preserve the same footer
dimensions across empty, disabled, loading placeholder and interactive states.
Responsive layouts stack control groups without losing footer padding or
allowing overlap.

```tsx
// Correct: the shared footer owns its padding and spacing.
<Pagination {...paginationProps} />

// Incorrect: page CSS pushes controls away from the table separator or changes padding.
.pagination { padding: 0 var(--nex-space-5); min-height: 47px; }
```

### Measurable visual standards

Use the [design token standards](./DESIGN_TOKENS.md#measurable-visual-standards)
as concrete acceptance criteria rather than adjectives such as "modern" or
"minimalist":

- **Spacing:** 4px scale (`--nex-space-1` to `--nex-space-12`); component
  padding and gaps use tokens; no raw pixel/rem spacing declarations. Section
  gaps use `--nex-layout-section-gap`.
- **Radius:** `--nex-radius-md` (8px) for controls, inputs, cards, panels and
  menus; `--nex-radius-sm` (6px) for small inner elements; `--nex-radius-lg`
  (12px) for dialogs/overlays; `--nex-radius-full` for pills/avatars. Avoid
  `--nex-radius-xl` for ordinary content.
- **Typography:** follow the [typography roles](./DESIGN_TOKENS.md#typography-roles):
  product page titles cap at 24px (`--nex-font-size-2xl`); semibold only for
  titles/headings; medium for form labels, table headers, group legends and
  selected indicators; normal for values/body/descriptions/secondary metadata.
  Table headers are `xs` medium muted sentence case and values `sm` normal.
  Avoid oversized hero headings, all-bold interfaces, and decorative uppercase
  labels/transforms.
- **Controls:** 32/38/44px control heights with 44px minimum interactive
  targets; stable dimensions across hover/focus/active/selected/disabled/loading.
- **Surfaces and elevation:** neutral surfaces with 1px subtle borders;
  content surfaces have no decorative shadow; `--nex-shadow-md` is reserved for
  overlays.
- **Motion:** use documented fast/normal/moderate durations and standard easing,
  with reduced/none motion alternatives; no decorative or delayed animation.
- **Density and responsiveness:** show the next useful action/information above
  the fold; use min-width-safe grids/flex and existing responsive container
  thresholds rather than fixed page widths. Keep density measurable: page/
  collection gaps 16–24px, dense toolbar padding 8px, rows 44–52px, card/panel
  padding 16–20px, modal 20px, empty state 20–24px, compact dropzone 88–104px.
  Spacing must express parent/child and sibling relationships; remove oversized
  empty areas rather than shrinking interactive targets.

### AI-generated UI anti-patterns

Generic AI-generated interfaces cluster around decorative excess and
repetition. Do not ship these patterns when they lack a functional purpose:

- **Over-rounded everything:** `--nex-radius-lg`/`xl` applied to every input,
  badge, card, and panel. Use role-based radii above.
- **Card walls:** wrapping every section and row in a bordered/elevated card;
  prefer tables/lists/sections with clear spacing and occasional cards.
- **Nested containers and duplicated padding:** a card inside a panel inside a
  page wrapper, each adding padding; let one owner define spacing.
- **Decorative gradients, glows, blobs, noise or shadows:** none on ordinary
  product surfaces; color and elevation communicate hierarchy/status only.
- **Oversized headings/buttons and redundant eyebrows/subtitles:** one clear
  page title and concise description; do not repeat the same label as eyebrow,
  title, and card heading, or dress every action as a large primary button.
- **Accent/status noise:** multiple primary buttons, colored cards, or badges
  for every metadata item; accent marks the primary task/selection and status
  colors mark real states.
- **Arbitrary spacing and page-local overrides:** raw pixel/rem values, margins
  added to fix shared components, or duplicated control styling.
- **Generic empty/loading states and icon filler:** use contextual skeletons,
  explain the absent content, and offer one relevant next step; avoid decorative
  icons or badges that carry no information.
- **Inconsistent iconography/composition:** mixed icon sizes/stroke styles,
  padding, radii, and action placement across equivalent pages.

Approved pattern: one neutral page surface, concise header, one primary action,
compact controls with 8px radius/1px borders, a dense data table with aligned
columns, quiet secondary actions, and a token-padded pagination footer.
Discouraged pattern: an uppercase eyebrow duplicated by the title, a large
hero/gradient card, three shadowed cards for metrics, pill badges on every
cell, and full-width primary buttons throughout a row.

### Measurable acceptance criteria

Before completing any UI change, apply this visual quality gate: mark each
criterion PASS or FAIL and record evidence. Any FAIL blocks completion; passing
lint, TypeScript, build, or unit tests is not visual acceptance.

- [ ] Every padding, margin, gap, and radius uses documented tokens; no raw
      spacing/radius units remain and Stylelint spacing/radius rules pass.
- [ ] Radius roles match the standard (6px small, 8px controls/cards/panels,
      12px overlays, full pills), surfaces are neutral/border-only, content cards
      have no decorative shadow, and product page titles are <=24px.
- [ ] One primary action per context; secondary actions are quiet; no redundant
      eyebrow/title/subtitle repetition; accent/status/badge color is restrained.
- [ ] No card walls, nested padded containers, decorative gradients/glows, or
      generic empty/loading filler remain.
- [ ] Tables, pagination, forms, dropdowns, and dialogs use shared Nex UI
      defaults; no page CSS overrides alignment, spacing, or component geometry.
- [ ] Light/dark/system themes, responsive widths, long content, loading,
      empty, error, hover, focus, active, and disabled states were inspected; if
      browser inspection is unavailable, record that limitation explicitly rather
      than claiming PASS.

### Button variants and action hierarchy

Use exactly one primary variant per interaction context; secondary or ghost for
subordinate actions; destructive styling only for irreversible outcomes; cancel
visually subordinate. Compose actions in a wrapping group with consistent gap.

### Accent color restraint

Accent marks the primary task, a meaningful selected state, or brand identity;
surfaces and ordinary content stay neutral. Do not style every button, badge,
icon, or card with accent color, and reserve semantic colors for real status.

### Responsive composition

Layouts shrink, wrap, and reflow: use min-width-safe children, effective table
widths, local scrolling inside tables, and container-aware layouts. Stack
actions at narrow widths instead of compressing or hiding function.

### Skeleton-to-content structural parity

Contextual skeletons reserve the loaded geometry: same row or card count,
padding, column sizing, and header structure. Use the public skeleton
compositions, keep loading labels outside busy regions, never make placeholder
rows actionable, and keep cached content visible during background refresh.

### Component dimensions

Keep control heights, padding, icon slots, and radii stable across rest,
hover, focus, loading, selected, and disabled states. Reserve action slots and
align indicators and chevrons to the trailing edge.

### Theme compatibility

Use semantic theme tokens; never hardcode colors or mode-specific selectors.
Every composition stays legible and consistent in light, dark, and system
themes and with scoped branding. Respect reduced motion.

### Public component reuse

Consume public package exports for generic controls, overlays, tables,
pagination, progress, feedback, and skeletons. Do not reimplement generic
primitives in consumer CSS, expose browser-default control visuals, or add a
second component library.

## Acceptable and unacceptable compositions

The overall visual character, reference-derived principles, and additional
acceptable/unacceptable visual examples are defined in the
[visual identity](./VISUAL_IDENTITY.md). These pairs focus on composition
quality.

These pairs make the design quality requirements concrete. They illustrate the
expected composition, not a delivered product screen.

### Unacceptable composition

```tsx
<div className="page">
  <h1>Documents</h1>
  <p>Manage every document your team signs.</p>

  <Card className="hero-card">
    <h2>Document library</h2>
    <p>A complete workspace for all your files.</p>
    <Button>Upload</Button>
    <Button>New template</Button>
    <Button>Add contact</Button>
  </Card>

  <div className="card-grid">
    {documents.map((document) => (
      <Card key={document.id} className="document-card">
        <h3>{document.name}</h3>
        <p>{document.id}</p>
        <Button>Rename</Button>
        <Button>Duplicate</Button>
        <Button>Delete</Button>
      </Card>
    ))}
  </div>
</div>
```

Why it fails: the oversized hero card pushes the collection below the fold;
there is no single primary action; every action uses the primary variant;
cards replace a comparable table; the raw identifier leads the metadata.

### Acceptable composition

```tsx
<div className="workspace-collection-page">
  <PageHeader
    title="Documents"
    description="Upload, review, and organize workspace documents."
    actions={<Button>Upload</Button>}
  />

  <div className="workspace-collection-toolbar">
    <SearchInput aria-label="Search documents" />
    <Select aria-label="Filter by size" options={sizeOptions} value={size} />
  </div>

  <DataTable
    columns={documentColumns}
    rows={documents}
    loading={documentQuery.isPending}
    loadingLabel="Loading documents"
  />

  <div className="workspace-collection-actions">
    <Button variant="secondary" aria-label="Rename Annual report">
      Rename
    </Button>
    <Button variant="ghost" aria-label="Duplicate Annual report">
      Duplicate
    </Button>
    <Button variant="destructive" aria-label="Delete Annual report">
      Delete
    </Button>
  </div>
</div>
```

Why it works: one page-level primary action; search and filters before the
collection; a table for comparable fields whose loading state matches loaded
geometry; neutral surfaces with accent reserved for the primary task; record
actions use reduced emphasis with wrapped, consistent spacing.

## Contextual action menus

Listings and cards keep only a justified primary action directly visible. Move
secondary entity actions such as rename, duplicate, archive/restore and delete
into the public `DropdownMenu` triggered by a compact three-dot icon with a
localized contextual label. Visible item labels stay short and must not repeat
entity names; use contextual accessible labels where needed. Give related
actions consistent icons, separate destructive items visually, and keep
destructive confirmation consumer-owned. Do not build a page-specific menu
overlay or leave repeated inline action groups in rows or cards.

## Dialog composition

Compose standard dialogs from the public `Dialog` and `AlertDialog` components
rather than building a custom modal surface. A dialog has three parts:

- **Header** — caller-owned title and concise description, plus a labelled
  close action when dismissal is appropriate. Do not repeat the title inside
  the body.
- **Body** — the task fields or content. The body scrolls independently while
  the header and footer remain visible.
- **Footer** — action controls in the Dialog `footer` slot. Place cancel before
  the primary action so the primary action is trailing in left-to-right
  layouts; keep cancel and secondary actions visually subordinate.

Choose the `sm`, `md` (default), or `lg` size variant that fits the task and
let the component constrain width and height to the viewport. Do not set local
dialog widths, offsets, extra padding, shadows, or oversized button groups.
Long content scrolls in the body, footer actions wrap at narrow widths, and the
composition stays consistent in light, dark, and system themes. Consumers own
labels, validation, focus target choice, and dismissal policy.

## Composition rules

- Use `PageHeader` for a title, optional description, and one prominent page
  action. Keep secondary actions visually quieter.
- Place search and filters together before the collection. Keep filter
  selection distinguishable from commands without creating competing
  page-level primary actions.
- Group related actions with consistent spacing. Use menus only when an
  existing public primitive fits; do not build a generic menu inside a page.
- Show the information needed to identify and compare resources. Put
  technical identifiers and infrequent metadata behind a details affordance.
- Use semantic tokens and public controls in every theme. Avoid fixed widths
  that exceed the available container.
- Define initial loading, background refresh, success, empty, and recoverable
  error behavior for asynchronous collections; use the
  [asynchronous feedback contract](./ASYNC_FEEDBACK.md).

## Review boundary

These patterns and quality requirements guide composition; they do not prove a
page is visually successful. Before a UI change is complete, inspect existing
public components, stories, and patterns, then perform and record a visual
self-review of the affected surface at representative desktop, tablet, and
mobile widths in light, dark, and system themes. Report any states that could
not be inspected. Do not add browser automation to the unit-only testing policy.
`pnpm design:check` verifies these canonical requirements and example sections
remain present; it cannot certify rendered visual quality.
