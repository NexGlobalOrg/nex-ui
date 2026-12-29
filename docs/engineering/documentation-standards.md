# Documentation standards

This document is the canonical contract for the README, repository Markdown
documents, screenshots, and documentation maintenance in Nex UI. Component
gallery and showcase documentation design are governed separately by
[documentation design standards](../design/documentation-design.md); this
standard covers the repository entry point and maintained documentation set.

NexSignVault applies the same documentation contract with its own brand,
paths, commands, and product content. Each repository owns a self-contained
copy of this standard and its own documentation validator.

## Scope and authority

- This standard applies to `README.md`, maintained Markdown documents under
  `docs/`, `.github/skills/`, package READMEs, and repository policy files.
  Historical implementation records and audits retain their original evidence
  but must not contain broken in-repository links.
- The README is the concise product entry point. Detailed procedures belong in
  the canonical documents it links to rather than being duplicated in the
  README.
- [Brand identity](../design/brand-identity.md) owns logo assets and usage.
  [Screenshot generation](./screenshot-generation.md) owns the reproducible
  capture procedure and the current screenshot inventory.
- Keep one authoritative source per policy. Link to it from README, AGENTS, and
  skills instead of copying mutable details.

## README identity block

The README opens with one centered wrapper containing, in order:

1. One light/dark horizontal wordmark built from the existing SVG assets with
   a dark color-scheme source and a light fallback image.
2. One concise description paragraph that states what the project is and who it
   serves.
3. One centered badge row when meaningful badges exist.
4. One centered navigation row of local section links.
5. An optional short status or limitation note when the project is a prototype
   or has important scope limits.

Branding and text rules:

- Use the exact product name `Nex UI`. Do not add a Markdown level-one title or
  repeat the logo/wordmark elsewhere in the README.
- Keep the logo monochrome and use the theme-specific SVG pair; never stretch,
  crop, recolor, or substitute a raster logo.
- Preserve the SVG aspect ratio with explicit integer `width` and `height`
  attributes. The approved README display size is `188×76` for the current
  `376×152` logo asset; widths below 100px are not acceptable for README
  display.
- GitHub light and dark themes must both show a readable, correctly sized
  wordmark through the supported picture source mechanism.

## Badges and navigation

- Place badges in one centered row directly after the description. Use at most
  four meaningful badges; each image must have descriptive alt text.
- Allowed badge sources are the repository's GitHub Actions workflow badge
  endpoints, linked to existing workflow files, and factual static
  `img.shields.io` badges for status, stack, or license facts. Do not add
  decorative, vanity, coverage, star, or download badges.
- Place navigation links in one centered row using `·` separators. Link only to
  real top-level README headings, in the same order those headings appear in the
  document, with no duplicate or dead anchors. Include the primary reader
  journeys such as capabilities, documentation, installation/development, and
  contributing.
- Every navigation label must be descriptive and must match the corresponding
  section heading or its established short form.

## README content and writing

- Write concise, natural, professional technical English. Prefer concrete,
  verified statements over generic marketing language, adjectives, or inflated
  claims.
- Do not use emojis, decorative callouts, placeholder text, or generic filler
  introductions. Use sentence-case headings and keep heading depth shallow.
- State implemented capabilities and planned or missing capabilities separately.
  Link to the component inventory, public API, distribution, and design
  documents for details instead of enumerating volatile inventories in the
  README.
- Verify installation, development, build, and quality commands against
  `package.json`, lockfile/workspace requirements, and workflow files. Do not
  document removed scripts, unpublished releases as published, or commands that
  do not exist.
- Keep security and license statements accurate. Never imply publication,
  security guarantees, or legal status that is not verified.
- Local links, images, and anchors must resolve inside the repository. External
  URLs are limited to authoritative project, registry, workflow, and badge
  targets; validation does not fetch external URLs.

## Screenshots and visual assets

- Store README screenshots only in `docs/screenshots/readme/`. Other
  documentation screenshots, if added, use a separate subdirectory under
  `docs/screenshots/`; never place loose image files directly in
  `docs/screenshots/`.
- Capture screenshots from the running application or documentation gallery.
  Do not use mockups, generated images, or hand-edited interface recreations.
- File naming is `surface-theme-viewport.webp`, where `surface` is a descriptive
  kebab-case view name, `theme` is `light` or `dark`, and `viewport` is
  `desktop` or `mobile`. Examples:
  `component-documentation-light-desktop.webp`,
  `component-documentation-dark-desktop.webp`.
- Use optimized WebP files (quality 85, metadata stripped) with no upscaling.
  Desktop viewport captures are `1440×1000` CSS pixels; mobile viewport captures
  are `390×844` CSS pixels. Capture at browser zoom 100% and device scale 1.
- Every light image needs a dark pair for the same surface and viewport. Pairs
  must use identical dimensions, route, scroll position, and framing. Capture
  the viewport, not full-page output, browser chrome, developer tools, or
  overlays.
- Before capture, wait for fonts and content, close menus/popovers, move the
  pointer away, and blur focused controls. Reject captures showing loading
  skeletons, error overlays, cursors, hover/focus artifacts, or clipped primary
  content.
- Alt text must describe the visible view and theme in product context, not
  repeat the filename. Pair members must have distinct light/dark descriptions.
- Keep every file in `docs/screenshots/readme/` referenced by the README and
  listed in [screenshot-generation.md](./screenshot-generation.md). Remove
  obsolete images only after verifying no active reference remains.

## Documentation maintenance

Update the README and affected documentation in the same change whenever
implementation work changes documented behavior, public capabilities, commands,
configuration, architecture, distribution instructions, or visual examples.
This includes component APIs, gallery routes, screenshots, design-system
contracts, quality scripts, and installation/auth steps.

When a visible gallery or component example changes, check whether README
screenshots still represent the current interface; recapture affected pairs and
update the screenshot inventory. When a policy changes, update the canonical
document and keep README, AGENTS, and skill references pointing to it rather
than duplicating the policy. Run the documentation validation before completing
the change.

## Automated validation

`pnpm test:docs` runs the focused documentation validation suite, which checks:

- README identity-block structure, single light/dark logo and ratio, allowed
  HTML/attributes, no duplicate title/logo, badge rules, ordered navigation,
  required sections, commands, package references, and public API examples;
- all in-repository Markdown links, local assets, and same-file or
  cross-document heading anchors, ignoring code spans and cross-repository
  references outside the repository root;
- README screenshot names, WebP headers and viewport dimensions, light/dark
  pair completeness, alt text, screenshot-guide inventory, and orphaned assets;
- writing constraints such as emoji, placeholder markers, and banned generic
  marketing language.

`pnpm docs:check` includes the documentation validation suite alongside
governance, design-governance, and component-documentation checks. `pnpm
quality` runs the canonical aggregate gate. Validation never fetches the
network or depends on a browser.

## Manual review

Automated checks reject objective structural regressions only. Before
completing README or documentation changes, review the rendered GitHub page
when browser inspection is available in light and dark mode, checking wordmark
proportions, centered alignment, badge row balance, navigation wrapping, table
widths, screenshot legibility, and link presentation. Record what was actually
inspected; if rendered GitHub inspection is unavailable, state that limitation
instead of claiming visual verification. Screenshot captures themselves should
be visually inspected before they are committed.

- Organize maintained documentation by enduring subject and responsibility; use descriptive lowercase kebab-case directory and file names while preserving `AGENTS.md`, `README.md`, `CHANGELOG.md`, `TEMPLATE.md`, numbered implementation plans/ADRs, screenshots and intentional assets.
- Do not add date-based, timestamp-based, temporary milestone, consolidation/readiness snapshot, empty or duplicate documentation directories. Keep implementation/audit findings and validation evidence in implementation records, CHANGELOG and Git history, not dated documentation snapshots.
- Maintain one authoritative document per subject; remove obsolete documentation only after preserving unresolved findings and updating all references.
