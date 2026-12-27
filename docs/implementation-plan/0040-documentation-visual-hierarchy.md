---
id: IMP-0040
title: "Shared documentation typography and visual hierarchy"
repository: nex-ui
area: "docs"
type: "refactor"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0023", "IMP-0029", "IMP-0035", "IMP-0038", "IMP-0039"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0040 — Shared documentation typography and visual hierarchy

## 1. Executive Summary

Improve the readability and visual hierarchy of the Nex UI documentation by
introducing one shared documentation stylesheet and one consistent typography
scale for page titles, section headings, subsections, body copy, lists, inline
code, code blocks, technical metadata, and example surfaces. Flatten the
component documentation outer card, normalize heading semantics, constrain
reading widths, standardize section rhythm, and remove per-page typography
overrides. The showcase shell retains its routed navigation, sidebar, and mobile
drawer. Controls continue to consume semantic tokens so light, dark, and system
themes stay equivalent. Validation includes focused tests, quality gates, and a
recorded visual limitation when browser inspection is unavailable.

## 2. Background and Context

- `storybook/main.tsx` imports `src/showcase/showcase.css` and
  `src/styles.css`, then mounts `Showcase`. All showcase documentation styling
  currently lives in the 1,100-line global `showcase.css` alongside shell,
  sidebar, navigation, drawer, example, and legacy gallery rules.
- `src/showcase/documentation/component-doc-view.tsx` renders one
  `.showcaseDoc` card containing a header, `h4` section headings, `h5` example
  headings, `.showcaseDocText` paragraphs, `.showcaseDocList` lists,
  `.showcaseDocPreview` preview boxes, copyable `.showcaseCode` blocks, and a
  bordered properties table. The outer `.showcaseDoc` card nests preview and
  code surfaces inside another bordered surface.
- `src/showcase/documentation/guide-pages.tsx` defines guide pages with a
  separate `.showcaseGuide`, `.showcaseGuideSection`, and `.showcaseGuideList`
  styling path and page-header markup instead of the component documentation
  classes.
- `src/showcase/documentation/composition-guide.tsx` renders an article with an
  `h3` header and `h4` sections inside the composition-patterns category page,
  which already has an `h1` page header. The header `h3` has no shared rule.
- `src/showcase/showcase.css` defines page header typography, `.showcaseDoc*`
  rules, `.showcaseGuide*` rules, code blocks, and property tables separately;
  body copy, list text, and summaries are all `sm` plus relaxed line-height,
  making headings, paragraphs, code, and examples weakly differentiated.
- IMP-0039 is currently uncommitted and leaves two pre-existing lint blockers
  (missing JSDoc on inline guide prop members and native `<button>` elements in
  `showcase.tsx`) that must be cleared to validate this work.
- The authoritative design direction comes from
  `docs/design/VISUAL_IDENTITY.md` (Resend-derived neutral, restrained,
  compact hierarchy), `docs/design/DESIGN_TOKENS.md` (typography roles and
  density ranges), and `docs/design/COMPOSITION_PATTERNS.md` (restrained
  containers, no nested cards or decorative shadows). shadcn/ui and Resend
  documentation are structural and typographic references: persistent
  navigation, flat reading surfaces, clear section rhythm, code in muted
  monospaced blocks, and bounded prose measure.

## 3. Problem Statement

Documentation pages do not let readers quickly distinguish page titles,
section headings, explanatory paragraphs, inline code, code blocks, technical
metadata, and interactive examples. Section headings skip document outline
levels, component documentation nests bordered cards inside a bordered article,
guide pages duplicate component documentation typography with separate classes,
body copy and example support text share nearly the same size and weight, and
the page mixes unstyled composition headings with separately styled guide and
component sections. Vertical spacing and line measure are inconsistent across
surfaces.

## 4. Motivation

Resend and shadcn/ui documentation use a calm neutral reading surface, one
clear page title, restrained section headings, generous body line-height, a
bounded prose measure, monospaced technical metadata and code, and simple
bordered demo/code surfaces instead of nested cards. Applying one shared
documentation scale makes long component pages and guides easier to scan,
keeps light and dark themes consistent through semantic tokens, reduces visual
noise, and prevents future documentation pages from adding local overrides.

## 5. Objectives

- Create one shared documentation stylesheet
  (`src/showcase/documentation/documentation.css`) imported once by the
  showcase bootstrap for component docs, guides, composition guide, and
  documentation page headers, with shell/navigation styles remaining in
  `showcase.css`.
- Establish and apply one documentation typography scale:
  - page title: `--nex-font-size-2xl`, semibold, tight line-height, tight
    letter-spacing, primary text;
  - section heading: `--nex-font-size-lg`, semibold, tight heading, primary;
  - subsection/example heading: `--nex-font-size-md`, semibold, tight,
    primary;
  - body/summary/list copy: `--nex-font-size-md`, normal, relaxed line-height,
    secondary text, bounded to a readable `68ch` measure;
  - technical metadata (category/eyebrow, table header, caption): `xs` medium
    muted; table values `sm` normal; table rows on token padding with 44px+
    height; monospace identifiers/code;
  - inline code: monospace on `surface-muted` with subtle padding/radius;
  - code blocks: monospace `sm` in a `surface-muted` bordered block;
  - examples: subsection heading plus description, bordered `surface-muted`
    preview surface, and copyable code block separated by token gaps.
- Normalize heading semantics: page `h1`, section `h2`, subsection/example `h3`
  across component docs, guides, and composition guide.
- Flatten documentation cards: remove the outer `.showcaseDoc` border,
  background, radius, and padding; remove the header divider; retain subtle
  borders only on code blocks, demo previews, and the properties table.
- Standardize vertical rhythm via shared grid gaps
  (`--nex-space-6` between major sections/examples, `--nex-space-3` inside
  sections/examples, `--nex-space-5` between columns) and remove ad-hoc
  section margins.
- Move guide pages onto the shared `.showcaseDoc*` classes and static code
  block styling; remove `.showcaseGuide*` page-specific rules.
- Keep all documentation styles token-only (semantic colors, spacing,
  typography, radius, motion) and maintain light/dark/system parity.
- Clear the pre-existing IMP-0039 lint blockers so `pnpm lint` and
  `pnpm quality` can run.
- Add focused tests for the shared documentation stylesheet and heading
  semantics; update existing heading/class assertions; record actual gate and
  visual outcomes.

## 6. Non-Objectives

- Changing public component APIs, component styles, tokens, themes, or
  NexSignVault.
- Changing the routed showcase structure, sidebar, collapsible groups, mobile
  drawer behavior, or component documentation content/examples.
- Adding a documentation framework, Markdown renderer, CSS framework, or
  dependency.
- Redesigning component examples or interactive playgrounds.
- Adding browser automation or E2E tests.

## 7. Requirements

- One shared documentation stylesheet owns documentation typography, doc
  layout, code blocks, inline code, properties tables, preview surfaces, and
  guide/composition document content.
- Page titles, section headings, subsection/example headings, body text,
  summaries, lists, inline code, code blocks, technical metadata, and examples
  are visibly and token-consistently distinct.
- Body copy/lists/summaries use a consistent comfortable reading size and
  line-height with a bounded measure; tables and code stay full content width.
- Documentation heading outline uses `h1` page titles, `h2` section headings,
  and `h3` subsection/example headings across component docs, guides, and
  composition guide.
- Component docs are flat articles: no outer card border/background/padding;
  no header divider; nested preview/code/table surfaces use subtle borders and
  muted surfaces only.
- Guide pages reuse shared component documentation classes; composition guide
  uses shared doc heading and section styles.
- Section spacing is uniform and token-based; no per-page margins or overrides
  for documentation typography.
- All documentation CSS declarations use semantic tokens (or permitted
  clamp/normal/inherit values); no literal colors, uppercase transforms,
  static shadows, gradients, backdrop filters, or mode-specific selectors.
- Existing routed pages, sidebar/drawer, component documentation content,
  examples, playground controls, and tests remain functional.
- The pre-existing IMP-0039 lint blockers are resolved without weakening any
  validation gate.

## 8. Acceptance Criteria

- One shared documentation stylesheet exists and is imported once by the
  showcase bootstrap; component docs, guides, composition guide, and page
  headers use shared classes rather than separate page-specific typography.
- Documentation renders a clear hierarchy: 24px page title, 18px section
  heading, 16px subsection/example heading, 16px relaxed body copy bounded to
  ~68ch, 12px metadata/table headers, 14px table values/code blocks, and
  monospaced inline code on a muted surface.
- Component documentation is not wrapped in an outer bordered card; preview,
  code, and properties surfaces remain distinct without stacked cards,
  decorative shadows, or gradients.
- Guides and composition guide use shared heading levels (`h1`/`h2`/`h3`) and
  shared document section spacing.
- Light and dark themes retain readable contrast and equivalent hierarchy using
  semantic tokens only.
- Existing showcase/routing/interaction tests pass with updated heading/class
  assertions; new documentation-style tests pass; `pnpm typecheck`,
  `pnpm lint:styles`, `pnpm check:theme`, `pnpm lint`, `pnpm docs:check`,
  `pnpm format:check`, and `pnpm quality` pass (or blockers are reported
  honestly).
- Visual inspection is reported honestly: if browser inspection is
  unavailable, record `Visual gate: NOT VERIFIED — browser inspection
unavailable` with the uninspected states.

## 9. Existing Implementation Analysis

- `src/showcase/showcase.css` contains:
  - legacy/layout: `.showcase`, `.showcaseHeader`, `.showcaseDescription`,
    `.showcaseCategory*`, `.showcaseDocs`, `.showcaseDoc*`,
    `.showcaseDocPreview`, `.showcaseCode*`, `.showcaseProps*`;
  - page header: `.showcasePage`, `.showcasePageHeader h1`,
    `.showcasePageEyebrow`, `.showcaseDescription`;
  - shell/nav: `.showcaseShell`, sidebar, topbar, drawer, focus styles;
  - guide-specific: `.showcaseGuide`, `.showcaseGuideSection h2`,
    `.showcaseGuideList`, `.showcaseGuideCode`.
- `component-doc-view.tsx` uses `h4` section headings, `h5` example titles,
  `.showcaseDocColumns`, `.showcaseDocPreview`, `.showcaseCodeBlock`, and
  `.showcasePropsTable` with `th`/`td` cells.
- `guide-pages.tsx` uses `.showcasePage`/`.showcasePageHeader` and guide-specific
  section/list classes plus `pre.showcaseCode.showcaseGuideCode`.
- `composition-guide.tsx` uses `.showcaseDoc` with `h3` header and `h4`
  sections; tests assert heading levels 3 and 4.
- `showcase.test.tsx` asserts `.showcaseDoc` counts (component route 1, home /
  category / guide routes 0) and composition-guide heading levels; guide pages
  will now render `.showcaseDoc`, so those assertions must change to 1 on guide
  routes.
- `tests/typography-standards.test.ts` reads `src/showcase/showcase.css` and
  requires it to contain a `2xl` font-size, `relaxed` line-height, and no
  uppercase/clamp patterns. `tests/density-standards.test.ts` requires legacy
  `.showcaseCategory`, `.showcaseDocs`, and `.showcaseCategoryCard` strings to
  remain in `showcase.css`; those legacy rules stay untouched.
- `storybook/main.tsx` imports `showcase.css` and `styles.css`; new shared
  documentation CSS must be imported here.
- `scripts/documentation/validate-source-comments.mjs` prohibits CSS comments; the new stylesheet
  must contain declarations only. `stylelint` disallows raw spacing/radius/
  typography values and uppercase transforms; `check-theme-tokens.mjs` scans all
  CSS under `src` for literal colors and mode-specific selectors.
- Current lint blockers: `guide-pages.tsx` has eight `jsdoc/require-jsdoc`
  errors on inline destructured prop members; `showcase.tsx` has two
  `nex-ui/no-unauthorized-native-controls` errors for the category toggle and
  drawer backdrop native buttons.

## 10. Impact Analysis

Affected files:

- `src/showcase/documentation/documentation.css` (new): shared documentation
  typography, layout, code, inline code, table, preview, list, and guide
  document rules.
- `src/showcase/showcase.css` (edit): move documentation-content rules out of
  the showcase stylesheet while retaining shell/nav/page/legacy rules needed by
  existing tests; remove guide-specific rules.
- `storybook/main.tsx` (edit): import the shared documentation stylesheet.
- `src/showcase/documentation/component-doc-view.tsx` (edit): normalize section
  and example heading levels (`h2`/`h3`); keep existing examples and controls.
- `src/showcase/documentation/guide-pages.tsx` (edit): reuse `.showcaseDoc`,
  `.showcaseDocHeader`, `.showcaseDocSection`, `.showcaseDocList`, and
  `.showcaseCode` shared markup; fix missing JSDoc on prop members.
- `src/showcase/documentation/composition-guide.tsx` (edit): normalize `h3` →
  `h2` article title and `h4` → `h3` sections.
- `src/showcase/showcase.test.tsx` (edit): update guide `.showcaseDoc` count
  and composition-guide heading levels; retain route/sidebar/interaction tests.
- `tests/documentation-typography.test.ts` (new): source-level assertions for
  the shared stylesheet scale and shared class usage.
- `src/showcase/showcase.tsx` (edit): resolve existing native button lint
  blockers with canonical Nex UI `Button` usage.
- Record/changelog.

No change to public package exports, components, themes, tokens, NexSignVault,
or component documentation content/playgrounds.

## 11. Architecture and Design

- Shared stylesheet boundary:
  - `showcase.css` owns the application shell, sidebar, topbar, navigation,
    drawer, page containers, overview/category cards, and legacy gallery demo
    helpers.
  - `documentation/documentation.css` owns all documentation reading surfaces:
    `.showcasePage`/page headers, `.showcaseDoc` article, header/title/summary,
    section headings, body text, lists, inline code, code blocks, examples,
    previews, playground control spacing, properties tables, and guide document
    content. It is imported once from `storybook/main.tsx`.
- Typography scale (shared selectors):
  - `.showcasePageHeader h1, .showcaseDocHeader h1` — page title.
  - `.showcaseDocHeader h2, .showcaseDocSection h2` — section heading.
  - `.showcaseDocSection h3, .showcaseDocExample h3` — subsection heading.
  - `.showcaseDocText, .showcaseDocList li` — body copy.
  - `.showcaseDescription, .showcaseDocSummary` — lead description.
  - `.showcasePageEyebrow, .showcaseDocCategory` — metadata; `DocCategory`
    uses monospace as technical metadata.
  - `.showcasePropsTable` — technical table; headers/captions metadata scale,
    cells `sm` normal, monospace code values, token row padding.
  - `.showcaseCode` — code block; `.showcaseDocText code` — inline code chip.
- Layout:
  - `.showcasePage` and `.showcaseDoc` are grids with `--nex-space-6` gap;
    `.showcaseDocSection` grid gap `--nex-space-3`; `.showcaseDocExample` grid
    gap `--nex-space-3`; `.showcaseDocExamples` gap `--nex-space-5`;
    `.showcaseDocColumns` gap `--nex-space-5`.
  - Prose/list/summary/description max-width `68ch`; tables/previews/code full
    width of the content column.
  - `.showcaseDoc` has no border, background, radius, or padding; header has no
    border/padding bottom. Previews, code blocks, and props table retain
    subtle `border-subtle` containers with `surface-muted` where appropriate.
- Heading semantics:
  - Component docs: page h1 → section h2 → example h3.
  - Guides: page h1 in `.showcaseDocHeader` → section h2.
  - Composition guide (inside category page h1): article heading h2 → sections
    h3.
- Guide pages use the same shared classes as component docs rather than
  guide-specific CSS; guide code uses a shared static-code variant class.
- Token use: semantic color roles (`text-primary`, `text-secondary`,
  `text-muted`, `surface-muted`, `border-subtle`, `background`), spacing,
  typography, radius, focus, and motion tokens only.

## 12. Alternatives Considered

- Keep all documentation styles in `showcase.css`: rejected because the file
  already mixes shell/navigation/demo styles with docs typography and makes
  shared documentation styling harder to govern; a dedicated stylesheet
  imported once cleanly separates shared docs styles.
- Keep guide-specific classes and restyle them separately: rejected because it
  duplicates the component documentation scale and violates the requirement to
  apply shared documentation styles rather than per-page overrides.
- Keep the outer `.showcaseDoc` card and only adjust typography: rejected
  because nested bordered previews/code inside a bordered article create the
  card-heavy look the task asks to avoid.
- Introduce a CSS framework or docs component library: rejected; the existing
  Vite/React showcase needs only token-based shared CSS.
- Keep `h4`/`h5` headings and merely style them: rejected because heading
  outline remains semantically inconsistent and accessibility hierarchy stays
  broken; normalizing to `h1`/`h2`/`h3` is low-risk with updated tests.

## 13. Technical Decisions

- Add `src/showcase/documentation/documentation.css` imported after
  `showcase.css` and before `styles.css` in `storybook/main.tsx`.
- Use global `showcase*` classes in the shared documentation stylesheet,
  matching the existing showcase styling approach (no CSS modules adopted for
  the showcase shell).
- Use `68ch` bounded measure for prose/list/summary/description; keep
  previews/code/tables at content width.
- Use `h2` for component documentation sections and composition-guide article
  title; `h3` for example titles and composition subsections.
- Remove `.showcaseGuide*` CSS and migrate guides to `.showcaseDoc*` markup.
- Retain legacy `.showcaseCategory`, `.showcaseDocs`, and page header rules in
  `showcase.css` only where existing typography/density tests require them; move
  active documentation page header rules into the shared documentation sheet
  without duplicating conflicts (or keep shared selectors in one place).
- Fix IMP-0039 lint blockers with canonical Nex UI `Button` controls and
  complete JSDoc on inline guide prop members; no suppressions.

## 14. Implementation Strategy

1. Create and validate this implementation record and its `CHANGELOG.md` entry.
2. Clear the two pre-existing IMP-0039 lint blockers (JSDoc on inline guide prop
   members; replace native toggle/backdrop buttons with canonical Nex UI
   `Button` while preserving styles, semantics, focus, and tests).
3. Add `src/showcase/documentation/documentation.css` with the shared
   documentation typography scale, layout rhythm, inline code, code block,
   example, table, list, and page-header rules. Import it from
   `storybook/main.tsx`.
4. Move active documentation rules out of `showcase.css` into the shared
   stylesheet; retain shell/nav/legacy rules needed by tests and remove
   guide-specific documentation rules.
5. Update `component-doc-view.tsx` heading levels (`h4`→`h2`, `h5`→`h3`), move
   `guide-pages.tsx` onto shared `.showcaseDoc*` classes, and normalize
   `composition-guide.tsx` heading levels (`h3`→`h2`, `h4`→`h3`).
6. Update showcase tests for guide `.showcaseDoc` presence and composition
   heading levels; add focused source-level documentation typography tests.
7. Run focused tests, `pnpm typecheck`, `pnpm lint:styles`, `pnpm check:theme`,
   `pnpm lint`, `pnpm docs:check`, `pnpm format:check`, `pnpm test`, and
   `pnpm quality`.
8. Attempt browser inspection of component/guide/composition pages in light,
   dark, and system themes at wide and narrow widths; otherwise record
   `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
   uninspected states.
9. Update this record's implementation/results sections and change the
   changelog entry from Planned to Completed. Re-run
   `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI commit covering the shared documentation stylesheet, documentation
markup/class migration, heading normalization, tests, the IMP-0039 lint cleanup
needed for a valid tree, this implementation record, and the changelog entry.
Runtime Git mutation is prohibited; leave changes unstaged and report the
boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/showcase/documentation/documentation.css` (new shared docs styles)
- `src/showcase/showcase.css` (shell/legacy separation)
- `storybook/main.tsx` (stylesheet import)
- `src/showcase/documentation/component-doc-view.tsx` (heading semantics)
- `src/showcase/documentation/guide-pages.tsx` (shared doc markup, JSDoc)
- `src/showcase/documentation/composition-guide.tsx` (heading semantics)
- `src/showcase/showcase.test.tsx` (heading/class assertions)
- `src/showcase/showcase.tsx` (lint blocker cleanup)
- `tests/documentation-typography.test.ts` (new source-level checks)
- `docs/implementation-plan/0040-documentation-visual-hierarchy.md`
- `CHANGELOG.md`

## 18. Public API and Contract Changes

None to the published package. Only internal showcase documentation stylesheet,
markup classes, and heading levels change. Plain component documentation content
and examples remain unchanged.

## 19. Dependencies

None added or removed. Existing Vite + React showcase and semantic token system
are reused.

## 20. Data and State Changes

No data or state changes. Documentation content continues to render from the
existing registries and route resolver; only styling and heading semantics
change.

## 21. Security Considerations

No trust boundaries, user input, network calls, or new HTML injection. Content
remains static documentation data rendered through React.

## 22. Performance Considerations

One additional static CSS file imported once; no runtime JS cost. Removing the
outer doc card and consolidating selectors keeps stylesheet size similar or
smaller. No effect on package output.

## 23. Accessibility Considerations

- Heading outline becomes `h1` → `h2` → `h3` across component docs, guides,
  and composition guide; tests assert updated levels.
- Existing semantics (article, sections, lists, table caption/scope, code/pre,
  link/button labels, focus styles) are preserved.
- Body text size/line-height and muted/technical contrast remain readable in
  light and dark themes through semantic tokens.
- Inline code and code blocks stay semantic `<code>`/`<pre>`.

## 24. Internationalization Considerations

Documentation copy remains English; no package locale or product copy changes.
Line measure and spacing token choices do not depend on locale.

## 25. Theme and UI/UX Considerations

- Light and dark themes use the same hierarchy, spacing, radius, and typography
  via semantic tokens; no mode-specific selectors.
- Neutral surfaces and subtle borders only; the outer doc card, header divider,
  static shadows, gradients, and decorative backgrounds are removed.
- Typography roles follow `DESIGN_TOKENS.md`: semibold for titles/headings,
  medium for metadata/labels/table headers, normal for body/values; no uppercase
  transforms.
- Example surfaces remain `surface-muted` with `border-subtle` and `md` radius;
  code blocks use the same restrained treatment.
- Responsive layout: existing `showcase.css` media queries continue to stack
  two-column documentation columns at `<=48rem`; documentation sheet rules avoid
  fixed widths beyond readable prose measure.

## 26. Error Handling

No new failure paths; rendering components and route resolution remain
unchanged. Missing guide metadata continues to render not-found through the
existing route resolver.

## 27. Edge Cases

- Guides render `.showcaseDoc` articles; tests expecting zero `.showcaseDoc` on
  guide routes must be updated to one.
- Composition guide appears under a category page `h1`; its article title is
  `h2` and its sections `h3`, while component docs use `h1` titles and `h2`
  sections.
- Component documentation with no declared properties still renders the shared
  text fallback and related types paragraph.
- Long type strings and code blocks scroll horizontally inside their bordered
  surfaces; prose wraps within `68ch`.
- Two-column documentation sections stack at narrow widths.
- Legacy gallery demo classes remain in `showcase.css` without affecting
  documentation typography.

## 28. Unit Testing Strategy

- Add `tests/documentation-typography.test.ts` asserting the shared
  documentation stylesheet exists, defines the page-title/section/subsection/
  body/metadata/code/table scale with semantic tokens, bounds prose measure,
  removes outer `.showcaseDoc` card styling, avoids raw colors/uppercase, and
  that `storybook/main.tsx` imports it once; assert guide pages use shared doc
  classes and no `.showcaseGuide*` rules remain.
- Update `src/showcase/showcase.test.tsx`: guide routes now render one
  `.showcaseDoc`; composition guide headings are `h2`/`h3`; keep all route,
  sidebar, drawer, and interactive example tests.
- Keep `tests/typography-standards.test.ts` and
  `tests/density-standards.test.ts` passing without weakening assertions.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No package consumer migration. Documentation URLs, sidebar navigation, component
examples, playgrounds, and content remain unchanged. Only internal showcase
styles and heading levels change.

## 32. Rollback Strategy

Revert the shared documentation stylesheet, stylesheet import, heading and
markup changes, tests, and record/changelog entries; shell/navigation and
component APIs remain unaffected.

## 33. Risks and Mitigations

- Risk of breaking existing source-string typography/density tests: keep
  required legacy/page header strings in `showcase.css` and run those tests
  first.
- Risk of duplicate or conflicting CSS between `showcase.css` and
  `documentation.css`: move documentation selectors once, import order fixed,
  and run Stylelint/theme checks.
- Risk of heading-level test regressions: update composition/guide assertions
  intentionally and verify all heading queries.
- Risk of over-constraining examples/tables with prose measure: apply `68ch`
  only to prose/list/summary/description, not previews, code, or tables.
- Risk of visual regressions undetected by jsdom: document the visual gate
  limitation and list uninspected themes/viewports/states.
- Risk of lint blockers blocking quality: resolve IMP-0039 JSDoc/native-button
  errors before final validation.

## 34. Known Limitations

No browser visual inspection capability is available in this headless session.
The rendered documentation hierarchy, line measure, code/inline-code
distinction, preview/code surface spacing, responsive columns, and light/dark/
system themes require manual browser verification. No browser automation or
screenshots are added.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md` files and skills, audited current
  showcase/documentation styles and heading structure, identified IMP-0039 lint
  blockers; record created; implementation not started.

## 37. Related Resources

- [Visual identity](../../docs/design/VISUAL_IDENTITY.md)
- [Design tokens](../../docs/design/DESIGN_TOKENS.md)
- [Composition patterns](../../docs/design/COMPOSITION_PATTERNS.md)
- [IMP-0038 route-based documentation](./0038-route-based-documentation-architecture.md)
- [IMP-0039 persistent documentation sidebar](./0039-persistent-documentation-sidebar.md)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)
- [Design system skill](../../.github/skills/design-system/SKILL.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Focused checks before final gates:

- `pnpm exec vitest run src/showcase/showcase.test.tsx src/showcase/routing.test.ts tests/typography-standards.test.ts tests/density-standards.test.ts tests/documentation-typography.test.ts`
- Confirm documentation stylesheet import, shared class usage, heading levels,
  guide/component/composition route rendering, sidebar/drawer behavior, and
  existing example interactions.

Static and quality gates:

- `pnpm lint:styles`
- `pnpm check:theme`
- `pnpm typecheck`
- `pnpm lint`
- `pnpm docs:check`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- Source-level documentation typography test passes and demonstrates the shared
  scale/token rules; existing typography/density tests pass unchanged.
- All showcase route/interaction tests pass with updated guide/composition
  heading/class expectations.
- `pnpm quality` passes end to end (or remaining blockers are reported with
  exact output).
- Manual/visual review: if browser inspection is available, verify component,
  guide, composition, overview, and category pages in light, dark, and system
  themes at wide and narrow widths, checking title/section/body/inline-code/
  code-block/table/example distinction, spacing rhythm, flat article hierarchy,
  and dark-theme contrast. If unavailable, record
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list the
  uninspected states (component/guide/composition pages; light/dark/system;
  wide/narrow viewports; hover/focus states).
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
