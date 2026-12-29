# Screenshot generation

README screenshots are captured from the locally running documentation gallery;
do not create mockups or hand-edited recreations. Current README assets live in
[`docs/screenshots/readme/`](../screenshots/readme/) and follow the shared
[screenshot contract](./documentation-standards.md#screenshots-and-visual-assets).

## Current assets

| File                                         | Route                        | Theme | Viewport  | Framing/state                                                                                 |
| -------------------------------------------- | ---------------------------- | ----- | --------- | --------------------------------------------------------------------------------------------- |
| `showcase-overview-light-desktop.webp`       | `/`                          | Light | 1440×1000 | Page top: grouped sidebar, topbar search/theme switcher, overview heading, and category cards |
| `showcase-overview-dark-desktop.webp`        | `/`                          | Dark  | 1440×1000 | Same route, scroll position, and framing as the light pair                                    |
| `component-documentation-light-desktop.webp` | `/components/actions/button` | Light | 1440×1000 | Page top: sidebar, topbar/search, component header, Overview, Import code, and live example   |
| `component-documentation-dark-desktop.webp`  | `/components/actions/button` | Dark  | 1440×1000 | Same route, scroll position, and framing as the light pair                                    |
| `playground-api-light-desktop.webp`          | `/components/inputs/select`  | Light | 1440×1000 | Playground scrolled into view with Controls/Preview/Generated source and API properties table |
| `playground-api-dark-desktop.webp`           | `/components/inputs/select`  | Dark  | 1440×1000 | Same route, scroll position, and framing as the light pair; Preview theme set to Dark         |

| `component-collection-light-desktop.webp` | `/components/inputs` | Light | 1440×1000 | Category page top: grouped sidebar, component collection cards, and category overview |
| `component-collection-dark-desktop.webp` | `/components/inputs` | Dark | 1440×1000 | Same route, scroll position, and framing as the light pair |
| `data-table-light-desktop.webp` | `/components/data-display/data-table` | Light | 1440×1000 | Table example scrolled into view with rendered rows and content controls |
| `data-table-dark-desktop.webp` | `/components/data-display/data-table` | Dark | 1440×1000 | Same route, scroll position, and framing as the light pair |
| `dropdown-menu-light-desktop.webp` | `/components/overlays/dropdown-menu` | Light | 1440×1000 | Page top: sidebar, overview guidance, import, and live menu example |
| `dropdown-menu-dark-desktop.webp` | `/components/overlays/dropdown-menu` | Dark | 1440×1000 | Same route, scroll position, and framing as the light pair |
| `skeleton-light-desktop.webp` | `/components/feedback/skeleton` | Light | 1440×1000 | Page top: sidebar, overview guidance, import, and skeleton loading examples |
| `skeleton-dark-desktop.webp` | `/components/feedback/skeleton` | Dark | 1440×1000 | Same route, scroll position, and framing as the light pair |
| `design-tokens-light-desktop.webp` | `/docs/design-tokens` | Light | 1440×1000 | Guide top: sidebar, token hierarchy, spacing, typography, and customization sections |
| `design-tokens-dark-desktop.webp` | `/docs/design-tokens` | Dark | 1440×1000 | Same route, scroll position, and framing as the light pair |
| `responsive-light-mobile.webp` | `/components/inputs/select` | Light | 390×844 | Mobile viewport top: responsive topbar, search, and component overview |
| `responsive-dark-mobile.webp` | `/components/inputs/select` | Dark | 390×844 | Same route, scroll position, and framing as the light pair |

## Prerequisites and launch

Use Node.js `>=24.18.0` and pnpm `12.18.0`. From the repository root:

```sh
pnpm install --frozen-lockfile
pnpm storybook
```

Open the local Vite URL printed by the command (default
`http://127.0.0.1:5173/`). If that port is occupied, pass another strict port:

```sh
pnpm storybook --port 5174 --strictPort
```

## Capture procedure

1. Use a desktop browser viewport of **1440×1000 CSS pixels**, browser zoom 100%,
   and device scale 1. Capture the viewport itself—not full-page screenshots and
   not browser chrome, tabs, address bar, or developer tools.
2. Select the page theme with the topbar **Theme mode** control, or set the
   persisted preference and reload:

   ```js
   localStorage.setItem("nex-ui:theme-preference", "light"); // or "dark"
   location.reload();
   ```

3. For the showcase overview pair, navigate to `http://127.0.0.1:5173/`, scroll
   to the top (`window.scrollTo(0, 0)`), wait for `document.fonts.ready`, then
   capture the grouped sidebar and category overview.
4. For the component documentation pair, navigate to
   `http://127.0.0.1:5173/components/actions/button`, scroll to the top
   (`window.scrollTo(0, 0)`), wait for `document.fonts.ready`, then capture.
5. For the playground/API pair, navigate to
   `http://127.0.0.1:5173/components/inputs/select` and scroll the Playground
   heading into view near the sticky topbar:

   ```js
   const el = document.getElementById("playground");
   const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
   window.scrollTo(0, Math.max(0, top - 96));
   ```

   Set the playground **Preview theme** selector to the same theme as the page
   (`Light` or `Dark`) so the preview surface matches the captured theme while
   still demonstrating the independent preview-theme control.

6. Before capturing, wait for fonts and lazy content, close any menus/popovers,
   move the pointer away from interactive elements, and blur any focused input
   or select so hover/focus outlines do not appear.
7. Capture the viewport in light and dark themes. Capture the paired theme from
   the same route and scroll position so dimensions, proportions, and framing
   match exactly.
8. Inspect every capture before use: no Vite error overlay, loading skeleton,
   hover/focus artifact, cursor, clipped primary content, browser chrome,
   developer tools, or unrelated transient UI. Confirm the sidebar, component
   page, code presentation, playground regions, and API table are readable in
   both themes.

## Optimize and save assets

Save screenshots under `docs/screenshots/readme/` using the descriptive
`surface-theme-viewport.webp` filenames in the table above. Optimize the
captured PNGs to WebP (quality 85, metadata stripped) without changing
dimensions or proportions:

```sh
magick component-documentation-light-desktop.png -strip -quality 85 \
  docs/screenshots/readme/component-documentation-light-desktop.webp
```

Repeat for all captures, then verify dimensions and visual readability:

```sh
magick identify docs/screenshots/readme/*.webp
```

All current assets must remain `1440×1000` with readable text in light and dark
themes. Keep files optimized and consistent; do not downscale below a legible
screenshot size.

## Update references and validate

1. Update the screenshot table in `README.md` with the new paths, captions, and
   descriptive alt text naming the visible page, components, and theme.
2. Update the current-assets table in this guide so every README screenshot is
   listed.
3. Run documentation validation and formatting:

   ```sh
   pnpm test:docs
   pnpm docs:check
   pnpm format:check
   ```

4. Before deleting an obsolete screenshot, verify it is no longer referenced by
   current README/tests/scripts/docs (historical implementation records may
   mention old paths without referencing the files):

   ```sh
   rg -n 'showcase-overview-|component-documentation-|playground-api-|nex-ui-(light|dark)' \
     README.md tests scripts docs .github \
     --glob '!docs/implementation-plan/00*.md'
   ```

5. Remove obsolete files only after that check. The documentation validator
   rejects unreferenced files in `docs/screenshots/readme/`, missing guide
   entries, wrong dimensions, unpaired themes, and loose screenshot files
   directly under `docs/screenshots/`.
6. Rerun `pnpm test:docs` and `pnpm quality`.

## Review checklist

- [ ] Light/dark pairs use identical viewport size, route, scroll alignment, and framing.
- [ ] Sidebar/categories, component header, code examples, playground controls,
      preview, generated source, and API table are visible and readable.
- [ ] No browser chrome, dev overlays, error overlays, loaders, cursors, hover,
      or focus artifacts appear.
- [ ] Files are WebP, optimized, named `surface-theme-viewport.webp`, stored
      under `docs/screenshots/readme/`, listed in this guide, and referenced with
      meaningful alt text in README.
- [ ] `pnpm test:docs` passes and obsolete assets have no active references.
