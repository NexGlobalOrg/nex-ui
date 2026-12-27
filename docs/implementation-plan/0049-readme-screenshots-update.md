---
id: IMP-0049
title: "Update README documentation screenshots from the running gallery"
repository: nex-ui
area: "documentation-assets"
type: "documentation"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations: ["IMP-0048", "IMP-0043", "IMP-0046"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0049 — Update README documentation screenshots from the running gallery

## 1. Executive Summary

Replace the obsolete single-page gallery screenshots referenced by `README.md`
with real screenshots captured from the current documentation application running
via `pnpm storybook`. Capture representative routes in light and dark themes at a
consistent desktop viewport, showing the persistent sidebar/categories,
route-based component documentation, live examples/code blocks, interactive
playground regions, and API reference tables. Store the images in an organized
documentation screenshots directory with descriptive names and accessible alt
text, optimize files without harming readability, document a reproducible
capture process, update README references and automated README validation, and
remove the obsolete screenshot files only after confirming no remaining
references. Do not use mockups or artificial visuals; all images must reflect the
actual running implementation.

## 2. Background and Context

- `README.md` currently references four old screenshots in `docs/screenshots/`:
  `nex-ui-light-desktop.png`, `nex-ui-dark-desktop.png`,
  `nex-ui-light-mobile.png`, and `nex-ui-dark-mobile.png`.
- Those images predate the route-based documentation architecture, persistent
  sidebar/search, contextual outline, shared component template, interactive
  playground architecture, code presentation system, and standardized API tables.
- `README.md` belongs to the implementation-record/traceability system and is
  validated by `tests/readme.test.ts` (links, assets, logo, badges, commands,
  package references). Existing negative asset mutation uses the old
  `./docs/screenshots/nex-ui-light-desktop.png` path and must be updated.
- The current documentation app is served by `pnpm storybook`
  (`vite.storybook.config.ts` root `storybook/`, host `127.0.0.1`, default Vite
  port). Theme preference persists at localStorage key
  `nex-ui:theme-preference` (`light`/`dark`/`system`) and the UI exposes a
  `Theme mode` selector.
- Browser tooling is available for launching the page, resizing viewports,
  navigating routes, evaluating theme state, and taking real screenshots. Image
  tools (`sips`, `magick`) are available for inspection/optimization. Adding
  browser/E2E test infrastructure to the repository remains prohibited.
- Existing screenshot documentation does not describe how to regenerate README
  images from the running app; there is no dedicated screenshot-generation guide.

## 3. Problem Statement

README screenshots show an old single-page gallery layout and no longer represent
the current sidebar navigation, component routes, playgrounds, code blocks,
contextual outline, search, or API reference. They have inconsistent relevance
and do not show both themes with a documented reproducible process. Without a
documented capture workflow and validation, future documentation UI changes can
leave README imagery stale or broken.

## 4. Motivation

Accurate, current screenshots present the actual documentation experience,
showcase the library's real capabilities, and keep the project presentation
professional. A reproducible capture process and automated reference/dimension
checks prevent broken paths, inconsistent framing, or stale assets after future
UI changes.

## 5. Objectives

- Launch the current documentation application with `pnpm storybook` and verify
  it loads without runtime errors.
- Capture real browser screenshots (no mockups) at consistent desktop viewport
  dimensions for light and dark themes, with no browser chrome, dev overlays,
  open dev tools, error overlays, cursors, or irrelevant transient UI.
- Capture representative documentation states:
  - a component documentation page top view showing the persistent sidebar,
    category/component navigation, component header, overview/import/example
    content and code presentation;
  - a representative rich component's playground/API view showing property
    controls, live preview, generated source, and API reference table.
- Use representative actual components (for example Button for actions/overview
  and Select/DataTable for playground/API richness) and verify all displayed
  content is real implementation.
- Store screenshots in an organized directory under `docs/screenshots/` with
  descriptive filenames and update README alt text to describe each view/theme.
- Optimize image file sizes without reducing readability below useful screenshot
  detail; verify dimensions and visual quality.
- Document the reproducible screenshot generation process (routes, viewport,
  theme selection, scroll/framing, capture, optimization, verification,
  obsolete-asset removal checks) under `docs/engineering/` and link it from
  README documentation links.
- Update `README.md` image references/table captions/alts; update
  `tests/readme.test.ts` asset mutation paths and add screenshot dimension/
  validity checks (consistent viewport/proportions, all referenced images exist).
- Verify obsolete README assets are no longer referenced anywhere before
  removing them; do not delete assets still used by docs/tests.
- Validate final README links/assets/dimensions and run the full quality suite;
  record visual review evidence and any rendered-README limitation.

## 6. Non-Objectives

- Changing documentation UI/components/styles or unrelated application pages.
- Adding screenshot automation tests, Playwright dependencies, CI browser jobs,
  or visual-regression monitors to the repository.
- Creating mockups, illustrated diagrams, or artificial marketing images.
- Adding new brand assets or changing logo/theme design.
- Rewriting README copy/structure beyond image references/captions and linking
  the screenshot process; README redesign was handled by IMP-0048.
- Publishing or externally uploading screenshots.

## 7. Requirements

- Screenshots must be captured from the actual locally running documentation
  application (`pnpm storybook`), not fabricated.
- Both light and dark themes captured for each representative view using the
  real theme switcher/local preference.
- Consistent viewport dimensions and image proportions for all README screenshots;
  same framing/scroll alignment and no browser chrome/dev overlay.
- Representative content covers persistent sidebar/categories, component page
  header/overview/examples/code, interactive playground controls/preview/source,
  and API reference; chosen routes/components demonstrate real capabilities.
- Descriptive filenames, organized directory (e.g.
  `docs/screenshots/documentation/`), and meaningful alt text/captions.
- Optimized PNG/image sizes with dimensions/proportions preserved and readable
  code/table text at README display sizes.
- Screenshot generation process documented with exact launch command, routes,
  theme key/control, viewport dimensions, scroll targets/framing, capture steps,
  optimization commands, README reference updates, validation test command, and
  obsolete-asset removal check.
- Obsolete screenshots removed only after a repository-wide reference check
  confirms no remaining references; remove references in README/tests/scripts as
  appropriate without rewriting historical implementation records.
- `tests/readme.test.ts` updated for new image paths and additional checks:
  referenced screenshot assets exist, are non-empty, light/dark pairs share
  dimensions and aspect ratio, all README screenshots have descriptive alt text,
  and negative mutations still fail.
- Final README links/assets and image references validated; full quality gates
  pass (or exact blockers reported). Record visual inspection evidence and any
  remaining GitHub-rendering limitation.

## 8. Acceptance Criteria

- Running `pnpm storybook` serves the current docs app; screenshots are captured
  from the live app and visually inspected for accurate current UI.
- At least light/dark screenshot pairs exist for a component documentation page
  (sidebar/component page/code/examples) and a playground/API view, stored under a
  descriptive documentation screenshots directory.
- All README screenshots have the same viewport dimensions/proportions, clean
  framing, no browser chrome/dev overlays, readable content, and optimized file
  sizes.
- README references only new screenshots with descriptive alt text/captions and a
  link to the reproducible screenshot generation guide.
- Old screenshot files are removed only after repository search confirms no
  remaining references; `tests/readme.test.ts` passes with updated paths and
  dimension/validity checks.
- `pnpm quality` passes end to end; visual review of captured images is recorded
  in the implementation record, with GitHub Markdown rendering limitation stated
  if not directly inspected.

## 9. Existing Implementation Analysis

- Current docs app: `pnpm storybook` (Vite root `storybook/`), routes resolved in
  `src/showcase/routing.ts`; component docs use `/components/{category}/{slug}`;
  guides use `/docs/{guide}`; `#playground`, `#api`, `#properties` anchors exist.
- Component documentation template includes persistent sidebar/topbar/search/
  outline, component header, Overview with import/examples/code, Playground
  controls/preview/source, API tables, and technical disclosures.
- Theme preference stored in localStorage key `nex-ui:theme-preference` and
  selectable via topbar ThemeSwitcher; system theme uses OS preference.
- Existing screenshot files are tracked under `docs/screenshots/` and referenced
  only by README and README test mutation (plus historical implementation plan
  mentions).
- `tests/readme.test.ts` validates all local image targets/alt text; mutation
  currently targets old desktop light path. No dimension or pair consistency
  validation exists.
- `magick`/`sips` available for image inspection/optimization; Playwright browser
  tools available in the session for real capture; repository tests must remain
  browser-free.

## 10. Impact Analysis

Affected:

- `docs/screenshots/documentation/*.png` (new screenshot assets; exact names
  determined during capture)
- obsolete `README.md` screenshot assets under `docs/screenshots/` (removed after
  reference verification)
- `README.md` (screenshot image references/alt/captions and screenshot guide link)
- `docs/engineering/SCREENSHOT_GENERATION.md` (new reproducible process guide)
- `tests/readme.test.ts` (new screenshot paths, dimension/pair validation,
  negative mutation)
- `docs/implementation-plan/0049-readme-screenshots-update.md`, `CHANGELOG.md`
- Possibly docs index/quality docs link to screenshot guide if needed.

No source UI/component/CSS/token/package/runtime changes; no code screenshots or
mockups.

## 11. Architecture and Design

- Capture setup: launch `pnpm storybook` on 127.0.0.1; configure Playwright
  desktop viewport (e.g., 1440×1000 CSS pixels) and light/dark theme via the real
  ThemeSwitcher/localStorage preference; wait for fonts/styles; clear hover/focus
  and transient overlays; capture viewport screenshots (not browser chrome) with
  consistent scroll framing.
- Representative views:
  1. Component documentation page top (e.g., `/components/actions/button`) in
     light and dark, showing sidebar categories/components, topbar/search/theme,
     component header, Overview/Import/live example code.
  2. Interactive playground/API view (e.g., a rich component such as Select or
     DataTable scrolled to its Playground/API section) in light and dark, showing
     controls/preview/generated source/API table.
     Exact route/scroll target confirmed visually during capture; all four images
     use identical viewport dimensions and proportion.
- Storage: `docs/screenshots/documentation/` with descriptive filenames; alt
  text/captions in README table. Remove old `nex-ui-*-*.png` files after `rg`
  confirms only README/README-test references are updated and historical plan
  text does not require physical assets.
- Optimization: capture PNG, strip metadata/compress with `magick` (or `sips`
  equivalent) while keeping PNG dimensions and code readability; compare file
  sizes and inspect final images.
- Process doc: `docs/engineering/SCREENSHOT_GENERATION.md` documents prerequisites,
  launch command, URLs/routes, theme selection/localStorage key, viewport, scroll/
  framing, capture steps, optimization command, README update/alt text, commit/
  reference check, validation command, and obsolete-asset cleanup.
- Validation: `tests/readme.test.ts` validates new paths, alt text, PNG existence,
  non-empty sizes, light/dark pair equal dimensions, consistent dimensions across
  README screenshots, and negative mutation. Manual visual review inspects
  captured images in the session.

## 12. Alternatives Considered

- Keeping old screenshots or capturing old single-page route: rejected; does not
  represent current routed docs/playground/API implementation.
- Generating mockup images with image generation tools: rejected explicitly;
  screenshots must be from the running app.
- Full-page very tall screenshots: rejected; unreadable at README widths and
  inconsistent proportions; use consistent desktop viewport with curated route/
  scroll framing showing required regions.
- Capturing every component/page: rejected; unnecessary and README-heavy;
  representative component overview and playground/API views suffice.
- Adding Playwright browser tests/scripts: rejected by unit-only repository
  policy; use browser tooling only for real capture and document manual
  reproducible process, keep tests static/unit.
- WebP conversion: considered for optimization; PNG with metadata stripping/
  compression preserves compatibility/readability; choose format after size/
  visual comparison (README/tests can validate whichever chosen; PNG preferred
  for standard GitHub image support and simple dimension parsing).

## 13. Technical Decisions

- Use real browser capture from `pnpm storybook` using available browser tools;
  viewport 1440×1000 CSS px, scale css; no fullPage; no browser chrome.
- Theme set via actual UI ThemeSwitcher or persisted `nex-ui:theme-preference`
  before reload; capture light then dark with identical route/scroll.
- Screenshot location `docs/screenshots/documentation/`; descriptive files:
  planned `component-page-light.png`, `component-page-dark.png`,
  `playground-api-light.png`, `playground-api-dark.png`.
- Representative components: actions Button page for sidebar/overview/examples/
  code; inputs/overlays rich component (Select) for playground/API.
- Optimize PNG via metadata strip/compression; verify dimensions/readability.
- Update README table with 4 images, clear alt text/captions, and link to
  `docs/engineering/SCREENSHOT_GENERATION.md`.
- Update README test asset mutation path and add PNG IHDR dimension/pair
  validation; remove old screenshots after reference check.

## 14. Implementation Strategy

1. Create and validate this record and linked changelog entry.
2. Launch `pnpm storybook`, navigate with browser tooling, verify current routes/
   themes and choose exact component routes/scroll framing; capture light/dark
   desktop screenshots into `docs/screenshots/documentation/`.
3. Inspect captured screenshots visually (read images/browser snapshot) and via
   `magick identify`; reject/retake any with browser chrome/dev overlay/clipped
   framing/loading artifacts; optimize files while preserving dimensions/readability.
4. Write `docs/engineering/SCREENSHOT_GENERATION.md` documenting reproducible
   process and exact asset mapping.
5. Update README screenshot table/alt text/captions and link screenshot guide.
6. Update `tests/readme.test.ts` image paths, negative mutation, screenshot file/
   alt/dimension/pair validations; run focused README test.
7. Verify no remaining references to old screenshots (`rg`), then remove obsolete
   old files; re-run README test and format/docs checks.
8. Run `pnpm quality`; try rendered README inspection if available, or record
   GitHub-render limitation; finalize record/changelog and validate governance.

## 15. Atomic Commit Plan

One Nex UI documentation-assets commit covering new screenshots, README
references/captions, screenshot generation guide, README validation test update,
removal of obsolete screenshot assets, implementation record, and changelog.
Runtime Git mutation is prohibited; leave changes unstaged and report the
boundary (workspace also retains prior uncommitted IMP-0038–IMP-0048 work).

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `docs/screenshots/documentation/` (new screenshot files)
- obsolete `docs/screenshots/nex-ui-*.png` files (removed after verification)
- `README.md`
- `docs/engineering/SCREENSHOT_GENERATION.md` (new)
- `tests/readme.test.ts`
- `docs/implementation-plan/0049-readme-screenshots-update.md`, `CHANGELOG.md`

## 18. Public API and Contract Changes

None. Screenshots/README/docs/test validation only.

## 19. Dependencies

None added/removed. Browser capture uses session tooling only; image optimization
uses available local image tools (`magick`/`sips`) without adding package
dependencies or browser tests.

## 20. Data and State Changes

No runtime data/state changes. Theme preference/localStorage only used during
local capture; no persistent app changes.

## 21. Security Considerations

Capture only local documentation app at 127.0.0.1; no external services or
credentials. README/screenshot guide must not include secrets or local paths
outside repository. Screenshots show generic example content only.

## 22. Performance Considerations

Optimized screenshot PNGs reduce README download weight while preserving
readability; no runtime/bundle impact. Capture/session tooling not shipped.

## 23. Accessibility Considerations

All README screenshot images have descriptive alt text naming view/theme/content;
captions are clear; visual content shows accessible high-contrast light/dark
documentation; screenshots avoid transient focus/hover/cursor artifacts and
partial overlays. Screenshot guide documents accessible alt/caption updates.

## 24. Internationalization Considerations

Screenshots show English documentation content; no package locale changes.
Guide/README text remains English repository documentation.

## 25. Theme and UI/UX Considerations

Light and dark screenshots use actual theme tokens and consistent viewport/
framing; no browser chrome/dev overlays; framing shows sidebar, component
content, playground controls/source, and API reference clearly. README remains
minimalist with a compact 2×2 screenshot table and clear captions.

## 26. Error Handling

If docs app fails to start or page fails to load, inspect console/network and
resolve before capture; retake screenshots on transient loading/overlay states.
Reference validation/test fails on missing asset/dimensions mismatch; guide
documents cleanup/reference checks.

## 27. Edge Cases

- Theme toggle updates document root attributes/localStorage; wait for resolved
  theme and CSS variables before capture; clear persisted theme state only in
  browser session (not repo).
- Vite/HMR overlays or cursor/focus rings can appear transiently; wait for
  network idle/settled UI, move mouse away/blur active input, avoid hover.
- Scroll targets (`#playground`, `#api`) need topbar offset; choose scroll
  position to include controls/preview/source and API heading/table cleanly.
- Same component/route screenshot pairs must have identical dimensions and
  framing; route differences only between rows.
- Obsolete assets still mentioned in historical implementation records are not
  active references; verify README/tests/scripts/current docs before deletion.
- If PNG optimization changes color/readability, prefer lossless compression or
  retain PNG; verify visually.

## 28. Unit Testing Strategy

- Update `tests/readme.test.ts`:
  - image refs use new paths; alt text non-empty/descriptive; all assets exist;
  - read PNG IHDR dimensions; require all README screenshot assets to be valid
    non-empty PNGs, same width/height/aspect ratio (consistent viewport), and
    expected positive dimensions;
  - negative mutation for missing screenshot uses new asset path;
  - optionally assert screenshot directory has no unreferenced obsolete files
    after cleanup (or only verify referenced ones + explicit absence of old names
    in README).
- Keep all existing README link/badge/logo/command/package tests passing;
  run full test/quality gates.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No package/API migration. README references move to current documentation
screenshots; obsolete screenshot assets removed after confirm; historical
implementation records unchanged.

## 32. Rollback Strategy

Revert README/screenshot guide/test changes, restore old screenshot assets if
needed from version control, remove new screenshot directory, revert record/
changelog. No runtime/data migration.

## 33. Risks and Mitigations

- Risk of capturing stale/overlay/loading UI: wait/verify page settled and
  inspect screenshots visually; retake if needed.
- Risk of inconsistent dimensions/framing: fixed viewport and scroll state for
  light/dark pairs; PNG dimension tests; inspect images.
- Risk of unreadable small text: choose 1440px viewport with focused content,
  optimize losslessly/reasonably, inspect at README display scale.
- Risk of removing still-referenced assets: `rg` reference check for old
  filenames before deletion; keep historical docs mentions only if no active
  env/test references.
- Risk of README/GitHub rendering differences: static README validation plus
  record rendered-README limitation if not inspectable.
- Risk of policy conflict adding browser tests/scripts: do not add Playwright to
  repo/tests/CI; capture with session browser tooling and document manual steps.

## 34. Known Limitations

Actual GitHub Markdown rendering (responsive table layout, image scaling,
light/dark GitHub theme presentation) cannot be directly inspected in this
environment; captured screenshots themselves can be visually inspected. GitHub
may apply its own image scaling/borders/backgrounds around README images. No
browser automation or screenshot tests are added to the repository.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md`/skills; audited README, assets,
  package scripts, theme storage, routing, screenshot references, browser/image
  tooling; created record; implementation not started.

## 37. Related Resources

- [IMP-0048 README redesign](./0048-readme-redesign.md)
- [Documentation design standards](../../docs/design/DOCUMENTATION_DESIGN.md)
- [Brand identity and logo usage](../../docs/design/BRAND_IDENTITY.md)
- [README](../../README.md)
- [README validation test](../../tests/readme.test.ts)
- [CHANGELOG](../../CHANGELOG.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Capture/process checks:

- Launch `pnpm storybook`; confirm app responds at local URL and no console/build
  errors; navigate representative routes; capture light/dark viewport screenshots
  at a fixed desktop size; inspect images and dimensions (`magick identify`/read)
  for clean framing, no chrome/overlays, consistent proportions, readable
  content, optimized sizes.
- Update screenshot-generation guide with exact reproducible steps.

Automated/quality checks:

- `pnpm exec vitest run tests/readme.test.ts`
- Reference search for old screenshot filenames after README/test updates before
  deleting old assets.
- `pnpm format:check`
- `pnpm docs:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- New light/dark screenshots referenced by README exist in organized directory,
  have descriptive alt text and consistent dimensions, and pass README test.
- Old assets have no remaining active references and are removed; README test
  negative mutation uses new path and dimension/pair checks exist.
- `pnpm quality` passes end to end (or remaining blockers reported exactly).
- Record screenshot inspection evidence (routes/viewport/themes/visual findings)
  and README/GitHub rendering limitation if applicable; update sections
  29/30/35/36/38 and CHANGELOG with actual results.
