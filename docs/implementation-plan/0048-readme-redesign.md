---
id: IMP-0048
title: "Professional minimalist README redesign and validation"
repository: nex-ui
area: "documentation"
type: "documentation"
status: COMPLETED
created: 2026-12-26
updated: 2026-12-26
completed: 2026-12-26
related_implementations: ["IMP-0047", "IMP-0029", "IMP-0035"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0048 — Professional minimalist README redesign and validation

## 1. Executive Summary

Redesign `README.md` as a concise, visually calm, professional GitHub project
landing page using the existing Nex UI branding and only Markdown/GitHub-supported
HTML. Remove the duplicate project heading and repeated brand text, center a
theme-aware horizontal logo at documented proportions, organize meaningful
workflow badges, add section navigation links, and replace the outdated component
list/prose with accurate capability groups derived from the current public package
API. Preserve essential technical information—architectural independence from
NexSignVault, public package identity/version and GitHub Packages authentication,
local development and gallery commands, brand-asset boundaries, design/quality
documentation links, and the unassigned-license note. Add an automated README
validation test for links, anchors, assets, HTML/Markdown constraints, workflow
badges, commands, package name/exports/version references, and logo dimensions;
run quality gates and record browser-render limitations.

## 2. Background and Context

- Current `README.md` begins with both a level-one `# Nex UI` heading and a
  light/dark picture logo whose alt text is also `Nex UI`, duplicating the
  brand. The logo is left-aligned at 106×32 and there is only a Quality workflow
  badge.
- The README describes an outdated implemented/planned component status
  (for example, `DataTable`, `Toast`, `AlertDialog`, `Select`, `MultiSelect`,
  `DropdownMenu`, `CommandSearch`, and others are described as planned or
  omitted despite being implemented and exported).
- Existing important information includes: independent package architecture
  (no NexSignVault dependency), package identity `@gabrielalmeidaflores/nex-ui`
  version `0.12.0` as an unpublished local integration build with the registry
  example pinned to the published `0.1.0` release, GitHub Packages authentication
  and read-only token guidance, Node.js `>=24.18.0` and pnpm `12.18.0`, local
  quality/gallery commands, gallery route behavior, brand assets living only in
  gallery/docs, documentation links, custom theme guidance, and the no-license
  statement.
- Existing branding assets live in `storybook/public/branding/`: horizontal
  light/dark SVGs are 106×32 (ratio 3.3125), stacked light/dark SVGs are 120×60,
  and symbol light/dark SVGs are 24×24. `docs/design/BRAND_IDENTITY.md` permits
  the horizontal wordmark at 100px or wider and requires monochrome theme-matched
  variants.
- Existing screenshots live under `docs/screenshots/` and show light/dark
  desktop/mobile gallery views. GitHub workflow files are
  `.github/workflows/quality.yml` and `.github/workflows/codeql.yml`.
- Available additional documentation links include
  `docs/design/COMPONENT_INVENTORY.md`, `docs/architecture/PUBLIC_API.md`,
  `docs/architecture/PACKAGE_ARCHITECTURE.md`, design docs, quality gates,
  distribution docs, `CONTRIBUTING.md`, `SECURITY.md`, and `CHANGELOG.md`.
- Reference README patterns from shadcn/ui, Mantine, and Resend GitHub
  repositories use centered brand presentation, a concise description, a small
  set of meaningful badges, clear navigation, direct installation/usage examples,
  and contributor/links sections without marketing filler.

## 3. Problem Statement

The README presents duplicated branding, inconsistent alignment, outdated
capability statements, a sparse badge row, no section navigation, long
component-specific prose, and mixed technical/visual hierarchy. It lacks
automated validation, so links, assets, commands, package references, or logo
dimensions can drift from the repository and package manifest. Readers cannot
quickly understand the library, install it, open the gallery, see usage, or find
documentation/contributing links.

## 4. Motivation

A centered, minimalist README gives the project a credible GitHub landing page
consistent with its design system, communicates what Nex UI is and is not, helps
readers install and use the actual public API, preserves operational details,
and removes outdated claims. Automated README validation prevents broken links,
missing assets, invalid commands, package reference drift, unsupported HTML, or
duplicated branding from entering the repository.

## 5. Objectives

- Create a centered introduction with the existing light/dark horizontal Nex UI
  wordmark via a GitHub-supported picture/source/img structure, at a documented
  aspect ratio and readable size, with clear alt text and no redundant `Nex UI`
  project heading or duplicate logo/brand markup.
- Write a concise, compelling, non-marketing description of Nex UI covering
  accessible React components, semantic design tokens, typed contracts,
  light/dark/system theming, independent documentation, and package
  independence from NexSignVault.
- Organize meaningful workflow badges consistently in a centered row (Quality
  and CodeQL) linking to existing workflow files; avoid decorative or
  unverifiable badges.
- Add centered section navigation links to Documentation, Installation,
  Component gallery, Usage, and Contributing, with matching anchor IDs and
  accessible labels.
- Improve content hierarchy and readability: concise paragraphs, small
  purposeful heading set, clean Markdown spacing, accurate capability groups,
  no generic AI marketing language, no emojis, no decorative separators.
- Replace outdated component prose with an accurate capability overview and
  complete grouped component list derived from actual `src/index.ts` exports and
  component inventory; note remaining capability gaps and link the authoritative
  inventory.
- Preserve important technical information: package identity/version/registry
  auth/read-only token guidance, current unpublished build vs published install
  pin, Node/pnpm requirements, quality/gallery commands, direct component route
  behavior, brand assets docs-only boundary, theme customization link, public
  package import/styles usage, documentation/engineering links, and no-license
  statement.
- Provide practical installation and usage examples using the actual public
  package API: package install from GitHub Packages, `ThemeProvider`, `Button`,
  `ThemeSwitcher` (with caller-localized labels), and stylesheet import.
- Add `tests/readme.test.ts` to validate README structure and rendered Markdown/
  HTML constraints: allowed GitHub HTML tags, picture/img attributes, logo aspect
  ratio/dimensions, light/dark asset existence, workflow badges/workflow links,
  section anchors/navigation links, local link/asset existence, package
  name/version/export references, import specifiers, and pnpm script commands.
- Preserve existing gallery screenshots or an appropriately concise subset with
  valid paths/alts.
- Run quality gates and record that actual GitHub rendering was not
  browser-inspected when unavailable.

## 6. Non-Objectives

- Adding a license, changing repository visibility, publishing packages, or
  altering workflows.
- Changing public package APIs, source components, styles, tokens, themes, or
  consumer applications.
- Adding a hosted documentation site or external image/badge services beyond
  existing GitHub workflow badges.
- Redesigning `CONTRIBUTING.md`, `SECURITY.md`, or other documentation content
  beyond links from README.
- Adding browser/E2E automation or screenshot generation.

## 7. Requirements

- README uses only Markdown and GitHub-supported HTML tags: picture, source,
  img, p, a, and optional br/details/summary/sub/sup; no script/style/iframe/
  forms/unsupported tags.
- Centered intro contains exactly one logo image/picture with alt "Nex UI",
  horizontal light/dark SVG sources matching theme, explicit width/height
  preserving the SVG 106:32 ratio, width >=100px, and no duplicate `# Nex UI`
  heading or repeated brand logo.
- Badge row contains only meaningful badges (Quality, CodeQL) centered, with
  links to real workflow pages and images matching existing workflow files.
- Navigation links include anchors for Documentation, Installation, Component
  gallery, Usage, and Contributing; every internal anchor resolves to a README
  heading slug; contributing links to existing `CONTRIBUTING.md`.
- Sections are purposeful and minimal: concise intro/capabilities, Documentation,
  Installation, Component gallery, Usage, Contributing (plus optional compact
  architecture/links area). No generic marketing language, exaggerated claims,
  emojis, decorative separators, or unnecessary sections.
- Capability/component information accurately reflects actual `src/index.ts`
  exports (all implemented components grouped logically) and preserves the
  authoritative inventory link for remaining planned gaps.
- Installation section preserves Node/pnpm requirements, GitHub Packages
  registry/auth instructions, read-only token warning, current package version
  note, unpublished-build/published-release caveat, install command with actual
  package name, and no-credential-in-project warning.
- Usage section uses actual public exports/import specifier/styles export and
  valid component props (`ThemeProvider`, `Button`, `ThemeSwitcher` labels).
- Gallery section includes local setup/gallery commands that exist in
  `package.json`, direct component route example, and existing screenshots with
  valid paths/alts.
- Technical information preserved: architectural independence, package public
  exports only, brand-asset docs-only boundary, documentation and quality links,
  no license assigned note, local development/release process links.
- `tests/readme.test.ts` validates all measurable requirements and fails
  actionably for missing/incorrect links, anchors, assets, HTML tags, logo
  dimensions, badges, commands, or package references; existing repository tests
  and quality gates remain green.
- Rendered GitHub README visual inspection is recorded honestly; static
  Markdown/HTML/assets/links validation is documented.

## 8. Acceptance Criteria

- README renders a centered, theme-aware horizontal Nex UI logo with correct
  dimensions/spacing and no duplicated project title/logo.
- Concise description, organized badges, and navigation links appear centered
  and are accurate/accessibile.
- Documentation, Installation, Component gallery, Usage, and Contributing
  sections are well-structured, accurate, and free of outdated capability claims
  or marketing filler.
- Installation/usage commands and code examples match package name, version
  notes, export map, and actual public component APIs; GitHub Packages auth and
  security warnings remain.
- Existing important technical information, screenshots, assets, and links are
  preserved or accurately linked.
- `tests/readme.test.ts` passes and catches negative mutations for links, assets,
  anchors, HTML, logo dimensions, badges, commands, package references; existing
  tests and `pnpm quality` pass (or blockers reported exactly).
- Implementation record/changelog updated; rendered-README inspection limitation
  recorded when browser/GitHub rendering is unavailable.

## 9. Existing Implementation Analysis

- README currently has `# Nex UI`, duplicated alt/logo, one Quality badge, long
  sections (Component gallery, Public components, Development, Design and
  architecture), and outdated planned/implemented statements.
- `src/index.ts` exports actions (Button, IconButton, Icon), inputs (TextInput,
  TextArea, FileInput, FileDropzone, FileUpload, SearchInput, AsyncSelect,
  Select, MultiSelect, Checkbox, CheckboxGroup, Switch, RadioGroup), data/display
  (Badge, DataTable, FilterChip, FilterChipGroup, FilterCount, Pagination, Card,
  PageHeader), feedback (SplashScreen, EmptyState, Spinner, Skeleton
  compositions, LoadingState, ProgressBar, CircularProgress, MotionPresence,
  Toast), overlays/search (Popover, DropdownMenu, Dialog, AlertDialog,
  FilterPopover, CommandSearch), and theme/motion providers/controls
  (ThemeProvider, ThemeScope, ThemeSwitcher, MotionProvider, hooks/configuration).
- `package.json`: name `@gabrielalmeidaflores/nex-ui`, version `0.12.0`, exports
  root and `./styles.css`, scripts quality/storybook/verify etc; Node
  `>=24.18.0`, pnpm `12.18.0`.
- Assets and links listed in Background are verified present in the repository.
- Existing tests do not validate README content; `pnpm format:check` formats it
  and package verification includes README in tarball.

## 10. Impact Analysis

Affected files:

- `README.md`: complete editorial/layout redesign.
- `tests/readme.test.ts` (new): automated README validation.
- `docs/implementation-plan/0048-readme-redesign.md` and `CHANGELOG.md`.

No source components/pages/styles/tokens/workflows/package manifest/runtime
changes. Package tarball changes only README content/size.

## 11. Architecture and Design

- Centered header: centered paragraph containing a picture element with dark
  source media for `(prefers-color-scheme: dark)` and light image fallback
  (`width="159" height="48"`, alt "Nex UI", matching horizontal SVG ratio and
  brand minimum width). No `# Nex UI` heading.
- Centered tagline paragraph, centered workflow badge row (Quality + CodeQL
  linked to existing workflows), centered navigation anchor row.
- Content sections: concise intro paragraph(s) plus capability summary;
  `## Documentation` (authoritative links), `## Installation` (requirements,
  GitHub Packages auth, install command, version note), `## Component gallery`
  (commands, route example, compact screenshots), `## Usage` (actual public API
  example + theme link), `## Contributing` (CONTRIBUTING/SECURITY/release/local
  dev/quality links + no-license/brand-assets notes). Headings are minimal and
  purposeful; paragraphs natural, concise, no emojis/marketing language.
- Validation test (`tests/readme.test.ts`):
  - reads README plus package.json/branding SVGs/workflow files;
  - parses Markdown links/images and HTML href/src/anchors; verifies local files
    exist and relative targets resolve; extracts heading slugs and validates
    internal anchors/navigation links; verifies external URLs are limited to
    known GitHub repository/workflow links/badges;
  - validates allowed HTML tags and picture/source/img structure/attrs;
  - parses SVG viewBox and verifies logo width/height ratio, >=100px width,
    unique alt/logo, no duplicate `# Nex UI` heading;
  - validates workflow badge image/link targets against existing workflow files;
  - extracts code fences/lines for package commands/imports and verifies package
    name, package.json version note, `./styles.css` export, `pnpm` script names
    exist, and public API identifiers used in usage example exist in src/index.ts;
  - checks required content/links/sections and forbids emojis/unsupported tags;
  - negative mutation tests prove failures for broken local link, missing
    asset, bad anchor, duplicate title/logo, invalid HTML tag, wrong logo ratio,
    broken badge workflow, unknown pnpm script, mismatched package name/version.
- Rendered GitHub preview cannot be browser-inspected in this environment;
  Markdown/HTML and assets are validated statically and limitation recorded.

## 12. Alternatives Considered

- Keeping left-aligned `# Nex UI` plus logo but centering CSS: rejected; Markdown
  cannot center heading reliably and duplicates brand; picture+centered p is
  standard GitHub pattern.
- Using stacked logo centered: considered; horizontal wordmark better matches
  reference READMEs and brand doc's 100px+ horizontal readme rule while keeping
  compact vertical height; choose horizontal 159×48.
- Adding shields for version/license/downloads: rejected; no license assigned,
  package registry is GitHub Packages requiring auth, and unnecessary/decorative
  badges violate the request; only real workflow badges.
- Keeping exhaustive per-component prose: rejected as outdated/noisy; use concise
  capability groups derived from actual exports plus inventory link.
- Keeping published 0.1.0 install only without current version caveat: rejected;
  preserve existing nuanced package identity/auth information.
- Adding hosted docs images/badges: rejected; no external assets beyond existing
  GitHub workflow badges and repo-local assets.

## 13. Technical Decisions

- Logo: horizontal light/dark SVGs in centered picture, width 159/height 48
  (1.5× intrinsic 106×32), alt "Nex UI", no duplicate title.
- Badges: Quality and CodeQL workflow badges linked to actual workflow pages,
  centered in one row.
- Navigation: centered HTML anchors for `#documentation`, `#installation`,
  `#component-gallery`, `#usage`, `#contributing` plus CONTRIBUTING link.
- Sections: overview/capabilities prose and five required nav sections; no
  unnecessary extras; preserve key docs links under Documentation/Contributing.
- Installation: keep existing GitHub Packages auth/read-only token guidance and
  unpublished-current-build/published-release caveat; use `pnpm add` command with
  actual package name/version pin.
- Usage example: actual `ThemeProvider`, `ThemeSwitcher`, `Button`, stylesheet
  import from package exports with valid props.
- Validation: add Vitest test using Node fs/path and string/structure checks;
  no new dependencies or Markdown renderer; static asset/HTML/Markdown checks and
  explicit GitHub-render limitation.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Rewrite `README.md` following the centered intro/structure/content decisions
   and actual public API/capabilities.
3. Add `tests/readme.test.ts` validating rendered Markdown/HTML constraints,
   assets, links/anchors, badges/workflows, commands, package references, logo
   geometry, navigation, and required content; add negative mutation cases.
4. Run focused README tests, `pnpm format:check` (README formatting), `pnpm
docs:check`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, and `pnpm quality`.
5. Attempt/record GitHub rendered README inspection; if unavailable record
   `Visual gate: NOT VERIFIED — browser inspection unavailable` and what was
   statically validated instead.
6. Update implementation record results/status and changelog; rerun
   `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI documentation commit covering README redesign, README validation test,
record, and changelog. Runtime Git mutation is prohibited; leave changes unstaged
and report the boundary (workspace also contains prior uncommitted
IMP-0038–IMP-0047 work).

## 16. Detailed Implementation

Rewrote `README.md` as a centered, minimalist GitHub landing page. The header
uses a single horizontal light/dark Nex UI wordmark through a centered picture
element (159×48, preserving the 106×32 SVG ratio), and removes the duplicate
`# Nex UI` title and repeated branding. A concise description, centered Quality
and CodeQL workflow badges linked to existing workflow files, and centered
navigation anchors for Documentation, Installation, Component gallery, Usage,
and Contributing introduce the project.

Replaced the outdated component prose with an accurate grouped capability list
covering all currently implemented public component exports, noted planned gaps
(`Calendar`/`DatePicker`, `Tabs`, broader catalog), and linked the authoritative
component inventory/public API. Added full documentation links to architecture,
design governance, documentation design, quality gates, and changelog while
explaining that brand assets are documentation-only and not shipped in the
runtime package. Preserved package identity/version nuance, GitHub Packages auth
and read-only token guidance, install command, Node/pnpm requirements, gallery
commands/direct routes/screenshots, theme architecture/customization links,
contributing/security/release links, and the unassigned-license statement.

Added `tests/readme.test.ts` validating allowed GitHub HTML tags, logo
uniqueness/alt/dimensions/light-dark SVG sources/ratio, absence of duplicate H1
branding, required heading anchors and navigation links, all local Markdown/HTML
links and asset existence, workflow badge/workflow targets, pnpm script
commands, package name/version/styles export/import/JSX public API references,
required technical content, no marketing buzzwords/emoji, and full capability
coverage of exported public components. The test includes negative mutations for
broken links/anchors/assets, duplicate branding/unsupported HTML/logo geometry,
workflow/script/package drift, missing technical content, and marketing
language.

## 17. Affected Files and Modules

- `README.md`
- `tests/readme.test.ts` (new)
- `docs/implementation-plan/0048-readme-redesign.md`, `CHANGELOG.md`

## 18. Public API and Contract Changes

None. README examples must use existing public exports/props only.

## 19. Dependencies

None added/removed; README uses existing assets and no new tools; tests use
built-in Node/Vitest functionality.

## 20. Data and State Changes

None; static documentation and assets only.

## 21. Security Considerations

Preserve GitHub Packages authentication guidance: user-level `.npmrc` scope/token,
read-only `read:packages` token, do not commit tokens/project `.npmrc`, no
unnecessary repository permissions. No secrets/links changed in package config.

## 22. Performance Considerations

README becomes shorter/more scannable; existing local SVG/screenshots remain;
no runtime/package bundle impact (README-only tarball content change).

## 23. Accessibility Considerations

Logo has meaningful alt "Nex UI"; dark/light sources follow GitHub color scheme;
navigation anchors are descriptive links; screenshots retain descriptive alt
text; heading hierarchy is logical; code examples use readable fenced blocks;
no color-only or emoji-only information; link text is meaningful.

## 24. Internationalization Considerations

README remains English repository documentation; example ThemeSwitcher labels
show explicit caller-localized labels object; no package locale changes.

## 25. Theme and UI/UX Considerations

Visual presentation follows minimalist/restrained design: centered logo with
theme-aware monochrome variants, compact badge/navigation rows, limited heading
levels, natural paragraphs, concise bullets, no decorative emojis/separators/
marketing badges. Works in GitHub light/dark via picture sources; no unsupported
HTML/CSS.

## 26. Error Handling

Validation test reports actionable README path/target/reference findings and
fails on broken links/assets/anchors/HTML/commands/package references. No
runtime error paths changed.

## 27. Edge Cases

- Relative links containing anchors or URL-encoded paths; external URLs limited
  to repository/workflow/package endpoints; anchor slugs approximated like
  GitHub (lowercase, punctuation removal, spaces→hyphens) and tested against
  actual headings.
- SVG viewBox/width/height ratio comparison tolerance; require integer explicit
  dimensions matching ratio.
- Dark/light picture sources both present and local; fallback img present.
- Code fences contain shell commands vs TSX/INI; command validation only applies
  to shell fences/known package commands.
- Version references: current package version must match package.json; published
  release pin and registry examples must use actual package name and documented
  caveat.
- Blank/optional sections not rendered; no duplicate navigation/branding.

## 28. Unit Testing Strategy

- `tests/readme.test.ts`:
  - allowed HTML tags and well-formed picture/source/img structure/attributes;
  - logo uniqueness/alt/dimensions/aspect ratio/light-dark asset existence;
  - no duplicate `# Nex UI` heading/brand logo;
  - workflow badges/link/image targets exist; required nav links resolve to
    headings/ files;
  - all local Markdown/HTML links and assets resolve; external URLs match
    known repo/workflow endpoints;
  - package name/current version/styles export/import/fields match package.json
    and src exports; pnpm commands reference existing scripts;
  - required sections/technical content preserved; no emojis;
  - negative mutation tests for broken link/asset/anchor, duplicate title/logo,
    invalid HTML tag, incorrect logo ratio, broken badge, unknown script, wrong
    package name/version.
- Existing tests/quality gates remain green.

## 29. Actual Unit Test Results

Focused validation passed:

- `pnpm exec vitest run tests/readme.test.ts` → 5 tests passed (positive current
  README validation plus negative cases for broken links/anchors/assets,
  duplicate branding/HTML/logo dimensions, workflow badges/scripts/package API
  drift, missing technical content, and marketing language).
- Full `pnpm test` → 66 files, 355 tests passed.

## 30. Quality Gate Results

`pnpm quality` passed end to end: source-comment policy, governance, docs/design
checks (11 design governance documents, 19 composition requirements, 19
documentation design source invariants), component documentation coverage and
generated contract freshness, ESLint, TypeScript, Stylelint, theme token
validation, dependency architecture, all tests with coverage, Prettier, build,
package verification (57 files, 101053 compressed bytes — README content
included), and isolated consumer verification. Coverage summary: 92.61%
statements, 85.63% branches, 91.11% functions, 92.79% lines.

Visual gate: NOT VERIFIED — browser inspection unavailable. Actual GitHub
rendering (light/dark GitHub themes, narrow/wide layout, badge/image spacing,
typography wrapping) was not inspected in a browser. Static Markdown/HTML,
asset, ratio, link, workflow badge, command, and package reference validation
passed; no browser automation or screenshots were added.

## 31. Migration and Compatibility

No consumer/package API migration. README content changes only; existing
documentation links/assets preserved; package tarball README updated.

## 32. Rollback Strategy

Revert README, README validation test, record, and changelog. No runtime/data
migration.

## 33. Risks and Mitigations

- Risk of broken anchors/slugs: test approximates GitHub heading slugs and checks
  nav/internal links against actual headings; use simple stable headings.
- Risk of stale component list: derive capability groups from current
  `src/index.ts` and inventory; test required component names/package references.
- Risk of logo distortion/theme mismatch: explicit dimensions matching SVG ratio,
  both light/dark picture sources and asset existence test.
- Risk of losing technical info: map preserved content checklist in test
  (independence, auth/token warning, versions, commands, brand assets/no-license,
  docs links).
- Risk of unsupported HTML/GitHub rendering differences: restrict tags to known
  GitHub-supported subset and record manual rendered-preview limitation.
- Risk of test brittleness to future README edits: structural assertions target
  explicit requirements and allow reasonable content changes; still catch broken
  references/commands/package drift.

## 34. Known Limitations

Actual GitHub-rendered README appearance (light/dark GitHub themes, narrow/mobile
view, badge rendering, image layout, spacing) cannot be inspected in this
headless environment. Static Markdown/HTML/assets/links/package checks validate
structure and references but not exact GitHub CSS/layout. Record
`Visual gate: NOT VERIFIED — browser inspection unavailable` for the rendered
README and list uninspected states; no browser automation/screenshots added.

## 35. Implementation Deviations

Used the horizontal light/dark wordmark centered at explicit 159×48 dimensions
rather than the previously left-aligned 106×32 header; removed the redundant H1
title. Kept only two meaningful workflow badges (Quality and CodeQL) linked to
existing workflow files. Preserved the existing package identity note (current
working version 0.12.0 unpublished local build; registry example pinned to
published 0.1.0) and GitHub Packages auth guidance while reorganizing the text.
Added `tests/readme.test.ts` for automated static validation; actual GitHub
rendering remains uninspected.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md`/skills and natural-documentation
  guidance; audited README, assets, package/workflows/docs/public API; created
  and validated record/changelog.
- 2026-12-26: Rewrote README with centered theme-aware logo, badges, navigation,
  accurate capabilities, installation/auth, gallery, usage, and contributing
  content; added README validation test and negative mutations.
- 2026-12-26: Focused README tests, full test suite, and `pnpm quality` passed;
  record and changelog finalized.

## 37. Related Resources

- [Brand identity and logo usage](../../docs/design/BRAND_IDENTITY.md)
- [Component inventory](../../docs/design/COMPONENT_INVENTORY.md)
- [Public API](../../docs/architecture/PUBLIC_API.md)
- [Package architecture](../../docs/architecture/PACKAGE_ARCHITECTURE.md)
- [Contributing](../../CONTRIBUTING.md)
- [Release process](../../docs/distribution/RELEASE_PROCESS.md)
- [Documentation design standards](../../docs/design/DOCUMENTATION_DESIGN.md)
- [IMP-0047 documentation design skills audit](./0047-documentation-design-skills-audit.md)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Completed. README now presents Nex UI with centered light/dark branding and no
duplicated title/logo, organized workflow badges and section navigation, an
accurate grouped capability overview derived from current public exports,
preserved installation/GitHub Packages security guidance and architectural
independence, gallery setup/screenshots, real public API usage, and contributor/
security/release/license information. Automated README validation covers links,
anchors, assets, logo geometry/themes, HTML restrictions, badges, commands,
package/version/exports/imports, required technical content, and capability
coverage, with negative mutation cases. All tests and `pnpm quality` passed;
actual GitHub visual rendering remains explicitly unverified in this headless
environment.

## 39. Validation Plan

Focused validation during implementation:

- `pnpm exec vitest run tests/readme.test.ts`
- Verify Markdown/HTML parse structure, allowed tags, links/anchors/assets,
  logo dimensions/sources, workflow badges, commands/scripts, package
  name/version/exports/imports, required sections/technical content, and
  negative mutations.

Quality gates:

- `pnpm format:check`
- `pnpm docs:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- README validation test passes and fails for each negative mutation.
- All README links, internal anchors, relative asset paths, local docs links,
  workflow badge links, commands, package name/version/exports, and public API
  example identifiers resolve/validate against repository/package sources.
- Existing tests and full `pnpm quality` pass end to end (or remaining blockers
  reported with exact output).
- Manual/GitHub rendered README review attempted; if unavailable record
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
  uninspected states (GitHub light/dark, narrow/wide rendering, badge/image
  layout, spacing).
- Update sections 29/30/35/36/38 and `CHANGELOG.md` with actual results.
