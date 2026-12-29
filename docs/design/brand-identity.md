# Nex UI brand identity

This document owns the Nex UI logo, wordmark, and brand asset usage. The
broader visual language—color restraint, typography, surfaces, borders, radii,
whitespace, and theme parity—is defined by the
[visual identity](./visual-identity.md).

## Selected direction

Nex UI uses a modular **N** assembled from three separate geometric strokes.
The gaps express composition from reusable parts; the mark is distinct from
NexSignVault's continuous N. Both keep a neutral, high-contrast visual language
that works with the existing semantic design tokens and either theme.

The logo brands the documentation and standalone gallery. It is not part of
the reusable component runtime and does not change consumer branding.

## Concept review

Scores are a comparative design review from 1 (weak) to 5 (strong), not a
trademark or market-availability search.

| Concept                | Simplicity | Originality | Recall | Balance | 16 px | Monochrome | Light/dark | System fit | Nex relation | Decision                                                      |
| ---------------------- | ---------: | ----------: | -----: | ------: | ----: | ---------: | ---------: | ---------: | -----------: | ------------------------------------------------------------- |
| Three-stroke modular N |          4 |           4 |      4 |       4 |     4 |          5 |          5 |          5 |            5 | Selected: connects a clear N silhouette with composable parts |
| Four-cell tile         |          5 |           2 |      2 |       5 |     5 |          5 |          5 |          5 |            3 | Rejected: reads as a generic grid or dashboard                |
| Open brackets and dot  |          3 |           3 |      3 |       4 |     3 |          5 |          5 |          4 |            2 | Rejected: suggests a code editor more than a component system |

## Usage rules

- Use the exact wordmark **Nex UI**; keep the space between the words.
- Keep the logo monochrome using the approved asset colors: `#101012` on light
  surfaces and `#ffffff` on dark surfaces. Theme and consumer colors remain
  governed by the public semantic token contract; do not recolor the mark to a
  consumer accent.
- Use a logo variant matching the resolved theme. Do not rely on the operating
  system preference when the gallery's selected theme differs.
- Keep at least 4 px of clear space around the 24 px symbol. Do not stretch,
  rotate, crop, outline, add a shadow, or recolor individual strokes.
- The square icon is designed for 16–256 px. Prefer the logo at 100 px or wider;
  preserve the SVG aspect ratio and do not create a cropped or stacked variant
  without design approval.
- The logo uses system font fallbacks only; do not add a remote font.

## Assets

The standalone gallery assets are in
[`showcase/public/branding/`](../../showcase/public/branding/):

| Asset                                            | Intended use                        |
| ------------------------------------------------ | ----------------------------------- |
| `nex-ui-icon-light.svg` / `nex-ui-icon-dark.svg` | Gallery favicon and square app icon |
| `nex-ui-logo-light.svg` / `nex-ui-logo-dark.svg` | README, gallery header, and sidebar |

These are documentation assets; they are not added to the packed runtime
package. The component gallery selects the logo from the resolved Nex UI theme.

## Package boundaries

Nex UI remains independently buildable. Its runtime components stay generic,
the library does not import NexSignVault, and consumers continue to own their
application names and logos. See the [package architecture](../architecture/package-architecture.md)
and [design tokens](./design-tokens.md).

No license has been assigned to this project.
