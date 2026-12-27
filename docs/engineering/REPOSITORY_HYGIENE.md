# Repository hygiene and Git ignore policy

## Ownership

The root `.gitignore` owns Nex UI's project-wide exclusions. Add nested ignore
files only for distinct local artifacts, and avoid duplicating root rules.
Keep shared project configuration, source code, docs, skills, CI workflows,
and Husky hook source eligible for version control.

## Artifact ownership and retention

| Category                                                                            | Tracked                  | Ignored or cleanup-only                 | Owner                        |
| ----------------------------------------------------------------------------------- | ------------------------ | --------------------------------------- | ---------------------------- |
| Source, tests, tokens, themes, Storybook source, configs                            | Yes                      | No                                      | Component and package owners |
| Manifests and `pnpm-lock.yaml`                                                      | Yes                      | No                                      | Package owner                |
| Build output (`dist/`, `*.tsbuildinfo`, `storybook-static/`)                        | No                       | Ignore and delete                       | Build owner                  |
| Dependencies, package-manager state, and debug logs                                 | No                       | Ignore and delete                       | Local developer              |
| Coverage and unit test reports (`coverage/`, `test-results/`, `playwright-report/`) | No                       | Ignore and delete                       | Quality owner                |
| Environment files and credentials                                                   | Sanitized templates only | Ignore local files and delete           | Local developer              |
| Graphify core outputs (graph, report, visualization, manifest, labels, root)        | Yes                      | Retain shared snapshots                 | Repository governance        |
| Graphify caches, build state, pending labels, partition cache                       | No                       | Ignore and delete                       | Local developer              |
| README screenshots and branding SVG sources                                         | Yes                      | Retain intentional assets               | Documentation owner          |
| Generated component reference (`showcase/src/generated/component-reference.ts`)     | Yes                      | Regenerate with `docs:components:write` | Documentation owner          |
| Temporary screenshots, archives, and logs                                           | No                       | Ignore and delete                       | Local developer              |

## Generated files and package distribution

Ignore installed dependencies, local package-manager state, TypeScript build
metadata and the generated root `dist/`.
Preserve `package.json`, `pnpm-lock.yaml`, and `pnpm-workspace.yaml` for
reproducible installs.

The package manifest's `files` allowlist explicitly includes `dist/`,
`README.md`, and `LICENSE`; `pnpm package:verify` enforces the exact published
artifact set and rejects internal files regardless of ignore rules.
`.gitignore` controls Git tracking and is not a substitute for package
verification. Keep source, public interfaces, design tokens, themes, styles,
component tests, Storybook source, and release documentation in the repository
while allowing only compiled production artifacts, package metadata, README,
and the UNLICENSED license notice in the tarball. Keep manual screenshots and
Storybook assets only where they support documentation or manual preview; do
not add automated visual baselines or snapshot suites.

## Environment and credentials

Keep `.env`, local environment secrets, private keys, and private certificate
bundles out of Git. Preserve sanitized `.env.example` and `.env.template`
files. The project `.npmrc` is shared package-manager configuration and must
remain credential-free; use user-level npm configuration or environment
variables for registry authentication.

## Graphify and agent knowledge

Keep Graphify's generated graph, report, visualization, manifest, labels, and
root marker eligible for version control because their shared-tracking policy
is not established. Ignore only confirmed transient caches and pending label
state under `graphify-out/`. Never add a blanket directory exclusion without
verifying Git history and the current workflow. Keep Graphify configuration,
`AGENTS.md`, skills, and curated architecture documentation outside the
generated output directory. The generated directory is excluded from
Prettier, not Git, because its contents are tool output rather than
hand-authored source.

## Temporary files and safe cleanup

Temporary package archives, root screenshots, and logs stay out of Git via
root-anchored patterns. Do not add broad exclusions that hide source,
documentation, generated component reference, or intentional Graphify and
screenshot assets.

Safe cleanup commands remove only repository-owned generated and ignored paths.
Run them from the repository root; they never delete tracked source, tests,
contracts, or intentional assets:

```sh
rm -rf node_modules dist coverage showcase/dist storybook-static test-results playwright-report
rm -f tsconfig.tsbuildinfo ./*.tsbuildinfo ./*.tgz ./*.log ./.playwright-*.png ./playwright-*.png
rm -rf graphify-out/cache
rm -f graphify-out/.graphify_build_state.json \
  graphify-out/.graphify_partition_cache.json \
  graphify-out/.graphify_labels.pending.json
pnpm install --frozen-lockfile
```

Never use `git clean -fdX` across the repository; it can remove intentional
local configuration or retained untracked assets.

## Reviewing ignore changes

Inspect actual build, test, and package configuration before adding patterns.
Use `git check-ignore -v --no-index <path>` for positive and negative probes,
then inspect `git status --short --ignored` and
`git ls-files -ci --exclude-standard`. Preserve source, tests, snapshot
baselines, contracts, configuration, docs, hooks, and skills. Never use ignore
rules to conceal failing checks or remove files from tracking; do not untrack
or delete existing files without verifying their ownership and purpose.
