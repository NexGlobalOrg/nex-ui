# Showcase deployment

The component showcase under `showcase/` is published as a public GitHub Pages
site at <https://nexglobalorg.github.io/nex-ui/>. The site is a static Vite
build of the existing route-based documentation gallery; it does not replace
the gallery with a separate documentation framework.

## Production build

`pnpm build:showcase` builds `showcase/` into `showcase/dist/` with the
production base path `/nex-ui/`. `pnpm showcase:build` remains an alias for the
same command. The output contains:

- `index.html` with hashed JavaScript and CSS references under `/nex-ui/assets/`.
- `assets/` bundles for the application, React, Floating UI, icons, and syntax
  highlighting.
- `branding/` logos and favicons copied from `showcase/public/branding/`.
- `404.html`, an exact copy of `index.html`, and `.nojekyll` for GitHub Pages
  deep-link fallback and to disable Jekyll processing.

The output is generated and ignored by Git through `/showcase/dist/` in
`.gitignore`; never commit compiled showcase assets.

Local development (`pnpm showcase` or `pnpm storybook`) keeps the root base
path `/`. Set `SHOWCASE_BASE_PATH` only to test another production base path:

```sh
SHOWCASE_BASE_PATH=/nex-ui/ pnpm build:showcase
```

## Base path and routing

`showcase/vite.config.ts` selects the base path from the command and
`SHOWCASE_BASE_PATH`, defaulting to `/nex-ui/` for production builds and `/`
for the development server. Vite rewrites HTML asset, favicon, JavaScript, and
CSS URLs with that base.

`showcase/src/routing.ts` keeps canonical route paths free of deployment
prefixes. It normalizes the Vite base, strips it before route parsing, prefixes
generated links and home paths, and resolves public branding assets through the
same base. This keeps development URLs at `/components/...` while production
links and history entries use `/nex-ui/components/...`.

GitHub Pages does not rewrite unknown paths to `index.html`, so the build copies
`index.html` to `404.html`. Direct visits and reloads of routes such as
`/nex-ui/components/actions/button` receive the application shell from
`404.html`; the client router then reads the base-prefixed pathname and renders
the requested route. Light and dark theme selection and system preference
handling are unchanged. Limitations of the static host apply: the initial
fallback response has status 404 before the client renders, and static
dependency graphs cannot represent runtime-only routes beyond the existing
showcase route parsing.

## GitHub Actions workflow

`.github/workflows/pages.yml` deploys the showcase only for pushes to `main`
and explicit `workflow_dispatch` runs. The `build` job:

1. Checks out the repository and configures the pinned Node.js `24.18.0` and
   pnpm `12.18.0` versions with the pnpm store cache.
2. Restores the `.cache` validation cache keyed by the lockfile and validation
   configuration.
3. Installs dependencies with `pnpm install --frozen-lockfile`.
4. Validates the incoming commit range through the centralized governance
   resolver, passing raw `BASE_SHA`, `HEAD_SHA`, and `DEFAULT_BRANCH` event
   values, and runs `pnpm audit` against the public npm registry.
5. Runs the complete canonical `pnpm quality` pipeline.
6. Builds the showcase with `pnpm build:showcase`.
7. Configures and uploads the `showcase/dist` artifact with the official
   `actions/configure-pages` and `actions/upload-pages-artifact` actions.

The `deploy` job depends on `build`, runs in the `github-pages` environment,
and uses the official `actions/deploy-pages` action. Permissions are limited to
`contents: read` and `pages: read` for the build job and `pages: write` plus
`id-token: write` for the deploy job. A `pages` concurrency group with
`cancel-in-progress: false` prevents overlapping deployments from cancelling a
running release. Failed quality gates or showcase builds stop the upload, so
deployment cannot proceed from an unvalidated commit. Feature branches and pull
requests never trigger deployment.

The showcase workflow is independent of the GitHub Packages release workflow in
`.github/workflows/release.yml`. Library package publication continues to run
only from validated `main` pushes through the release pipeline; showcase
deployment creates no commits containing compiled assets.

## Repository configuration

Enable GitHub Pages in repository settings with **Source: GitHub Actions**
(`build_type: workflow`, for example with
`gh api -X POST repos/NexGlobalOrg/nex-ui/pages -f build_type=workflow`). No
`gh-pages` branch or `docs/` publishing source is used. Until that setting
exists, `actions/configure-pages` fails with a missing Pages site error even
when every earlier job step passed, and `GET /repos/…/pages` answers 404 with
`has_pages: false`.

Keep the repository homepage URL at <https://nexglobalorg.github.io/nex-ui/>
and keep the package manifest `homepage` aligned; `pnpm docs:check` enforces
the package metadata contract. README links to the live site and to this
guide.

## Validation

Run `pnpm build:showcase`, then inspect `showcase/dist/index.html` and
`showcase/dist/404.html` for `/nex-ui/` asset and favicon URLs, confirm the
`assets/` JavaScript and CSS files and `branding/` assets exist, and verify
route tests cover base normalization, base-prefixed links, deep-link parsing,
and asset paths. Manual browser or static-server verification covers direct
URL access, reloads, internal navigation, both themes, and branding images.
`pnpm quality` remains the mandatory comprehensive gate. Deployment success is
only reported after the public site has been verified following an authorized
merge and push.

## Artifact verification

`pnpm verify:showcase` validates the built artifact before upload and runs
inside `pnpm quality` right after `pnpm build:showcase`. It fails when
`index.html`, `404.html`, `.nojekyll`, `assets/`, or `branding/` are missing,
when `404.html` is not an exact copy of `index.html`, when any referenced
asset is absent, when a reference does not use the `/nex-ui/` base path, or
when the JavaScript or CSS bundle is missing.

## Validation

Run `pnpm build:showcase` and `pnpm verify:showcase`, then confirm the
Deploy Showcase run succeeds and open the deployed URL. Root, direct component
routes, refresh on nested routes, search, theme switching, and mobile
navigation are verified in a browser; deep links still answer with the 404
fallback status before the client router renders, which is the documented
GitHub Pages static-host limitation.
