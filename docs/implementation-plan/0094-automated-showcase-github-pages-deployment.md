---
id: IMP-0094
title: "Automated showcase deployment to GitHub Pages"
repository: nex-ui
area: "documentation-deployment"
type: "tooling"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: []
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0094 — Automated showcase deployment to GitHub Pages

## 1. Executive Summary

Publish the existing Vite/React showcase as a public static GitHub Pages site at `https://nexglobalorg.github.io/nex-ui/` while preserving the current showcase architecture. Add a canonical `pnpm build:showcase` production build, base-path and static-host routing compatibility, a main-only GitHub Actions deployment workflow using official Pages actions, repository metadata and documentation updates, and focused validation evidence.

## 2. Background and Context

The showcase under `showcase/` is an existing Vite application with route-based pathname navigation (`showcase/src/routing.ts`), root-relative branding URLs, and `pnpm showcase:build` producing `showcase/dist`. The repository already has isolated quality, release, and CodeQL workflows. GitHub Pages project sites serve the repository under `/nex-ui/` and do not provide a server rewrite for deep links.

## 3. Problem Statement

The showcase cannot be published as-is: production builds use the root base path, internal links and branding URLs assume `/`, deep links and reloads on GitHub Pages return 404, no canonical production build command exists, and no validated main-only deployment workflow exists.

## 4. Motivation

A public, continuously validated documentation site makes the component gallery and API documentation directly accessible, while keeping library package publication independent and preserving all quality gates.

## 5. Objectives

Provide `pnpm build:showcase` producing a complete static artifact with index.html, hashed JS/CSS bundles, branding assets, favicon references, and a GitHub Pages deep-link fallback; support the `/nex-ui/` base in production while keeping local development at `/`; deploy only from validated `main` through official GitHub Pages actions with least privilege and concurrency; update metadata, README, docs, and navigation references; validate every introduced command.

## 6. Non-Objectives

Do not replace the showcase or add a documentation framework, do not introduce E2E/integration or browser automation suites, do not commit generated `showcase/dist` artifacts, do not alter GitHub Packages release publication behavior, and do not deploy feature branches or unvalidated commits.

## 7. Requirements

Use the existing showcase and Vite configuration; expose `pnpm build:showcase`; configure base `/nex-ui/` for production builds; keep dev base `/`; make routing, links, favicon/branding assets, redirects, themes, and reloads base-aware; add a 404 fallback for direct URLs; add a main-only Pages workflow with pinned setup, caches, frozen install, `pnpm quality`, showcase build, artifact upload, and official deploy actions; configure minimal permissions and concurrency; update README (prominent Live Documentation link), documentation links, package metadata, and Pages documentation; configure repository Pages source to GitHub Actions (documented manual setting); preserve independent package release workflow; validate all commands.

## 8. Acceptance Criteria

- `pnpm build:showcase` succeeds and emits `showcase/dist/index.html`, JS/CSS bundles, branding assets, and `404.html`.
- Built asset and link URLs resolve under `/nex-ui/`; dev server still serves `/`.
- Pathname routing strips the configured base, emits base-prefixed links, handles deep links/reloads via `404.html`, and preserves theme behavior.
- `pages.yml` triggers only on `main` pushes and explicit dispatch, runs frozen install, `pnpm quality`, showcase build, upload, and deploy with `pages: write`/`id-token: write` only on the deploy job, and uses concurrency.
- Package metadata, README, docs, and navigation reference the live site; README has a prominent live documentation link.
- Existing release workflow remains independent.
- Focused unit tests, lint, typecheck, docs/format/architecture checks, package build, showcase build, and full `pnpm quality` pass; public deployment is not claimed without post-merge verification.

## 9. Existing Implementation Analysis

`showcase/vite.config.ts` defines root, aliases, manual chunks, and no base. `showcase/index.html` references `/branding/...` favicons. `showcase/src/showcase.tsx` renders `/branding/nex-ui-logo-${theme}.svg` and uses `window.location.pathname` with `history.pushState`; route paths are root-relative. `showcase/src/routing.ts` parses pathname only. `package.json` exposes `showcase`, `showcase:build`, and `storybook`; `quality` runs `showcase:build`. Workflows include `quality.yml`, `release.yml`, and `codeql.yml`; none deploy Pages. Governance enforces package homepage and README links.

## 10. Impact Analysis

Affected: `showcase/vite.config.ts`, `showcase/index.html`, `showcase/src/routing.ts`, `showcase/src/showcase.tsx`, routing/showcase tests, `package.json`, `.github/workflows/pages.yml`, `scripts/governance/validate-repository-governance.mjs` and tests, README, engineering/distribution docs, skills/AGENTS references, plan and changelog. No library public API or package export changes.

## 11. Architecture and Design

Derive the base path from Vite `import.meta.env.BASE_URL` (`/nex-ui/` for production build, `/` for dev/test). Add pure routing helpers to normalize the base, strip it when parsing pathname, prefix generated hrefs, and resolve public assets. Build emits index.html referencing base-aware assets; a Vite `closeBundle` plugin copies `index.html` to `404.html` and writes `.nojekyll`. GitHub Pages serves `404.html` for deep links, after which client routing selects the route. Workflow: `build` job runs setup, cached frozen install, `pnpm quality`, `pnpm build:showcase`, configure-pages, upload-pages-artifact; `deploy` job needs build, uses `github-pages` environment, and deploy-pages. Concurrency group `pages` without cancel-in-progress. Package release workflow untouched.

## 12. Alternatives Considered

Hash routing was rejected because it changes existing canonical pathname routes and tests. A new docs framework was rejected by requirements. Deploying from the release workflow was rejected to keep package release and documentation deployment independent. A custom 404 redirect script or Jekyll redirect plugin was rejected in favor of standard static SPA fallback.

## 13. Technical Decisions

Use `base` from env `SHOWCASE_BASE_PATH` defaulted to `/nex-ui/` for build and `/` for serve. Keep canonical route strings base-free in routing logic and apply base at I/O boundaries. Use relative-free absolute paths via helper for branding/favicons. Use official `actions/configure-pages`, `actions/upload-pages-artifact`, and `actions/deploy-pages` with documented major versions. Update package homepage metadata to the live site and align governance validation/tests.

## 14. Implementation Strategy

Create record/changelog and validate; add base-aware routing/assets and 404 fallback; add `build:showcase` and update quality; add pages workflow; update README/docs/metadata/governance tests; run focused tests, builds, manual artifact inspection, and full quality; record evidence.

## 15. Atomic Commit Plan

1. Showcase base-path routing, assets, and fallback with tests. 2) Canonical `build:showcase`, Pages workflow, and governance/metadata alignment. 3) README, documentation, plan, and changelog. Manual only; runtime prohibits Git mutation.

## 16. Detailed Implementation

Implement routing base helpers and use them for hrefs, pathname parsing, and branding URLs; configure Vite base and closeBundle fallback; add build:showcase script and quality reference; add pages workflow; update README/docs/package homepage and governance validation; add tests for base normalization, stripping, href building, and asset paths.

## 17. Affected Files and Modules

`showcase/vite.config.ts` (base, fallback), `showcase/index.html` (if favicon base handling requires), `showcase/src/routing.ts` (base helpers), `showcase/src/showcase.tsx` (asset URLs), routing/showcase tests, `package.json`, `.github/workflows/pages.yml`, `scripts/governance/validate-repository-governance.mjs`, `scripts/check-governance.test.mjs`, README, `docs/distribution/SHOWCASE_DEPLOYMENT.md`, `docs/engineering/QUALITY_GATES.md`, `docs/engineering/IMPLEMENTATION_WORKFLOW.md` if command references, `AGENTS.md`/skill references if needed, plan/changelog.

## 18. Public API and Contract Changes

No library public API changes. New repository commands/workflow and documentation URL only.

## 19. Dependencies

No new runtime dependencies. Uses existing Vite and official GitHub Actions.

## 20. Data and State Changes

No persistence changes; build emits ignored `showcase/dist` artifacts only.

## 21. Security Considerations

Workflow uses minimal permissions per job (`contents: read` build; `pages: write`, `id-token: write` deploy), pinned setup actions, no secrets or registry credentials, no write commits, main-only deployment. No credentials in docs.

## 22. Performance Considerations

Static build is small; action caches pnpm store and validation cache; concurrency limits deployments; build runs quality once per main push.

## 23. Accessibility Considerations

No component behavior changes; base-aware links and favicons preserve existing accessible navigation and theme behavior; manual inspection covers both themes.

## 24. Internationalization Considerations

No user-facing copy changes beyond README/doc links.

## 25. Theme and UI/UX Considerations

Light/dark branding and favicon URLs become base-aware; no visual redesign; inspect both themes in built output/dev server manually.

## 26. Error Handling

Unsupported or malformed base values normalize deterministically; missing fallback inputs fail build script with clear error; workflow fails on quality/build errors and does not deploy.

## 27. Edge Cases

Empty and root bases, trailing slashes, paths outside base, base-only pathname, deep component/guide routes, hash/query suffixes, reloads through 404.html, missing branding assets, dev/test base `/`, and non-main triggers are covered.

## 28. Unit Testing Strategy

Unit-only tests for base normalization, stripping prefix only when matched, href building, home path, parsing base-prefixed routes, and asset paths; existing showcase routing tests continue to pass; governance tests updated for homepage validation. No E2E/browser suites.

## 29. Actual Unit Test Results

Pending implementation; record exact commands and results after execution.

## 30. Quality Gate Results

Pending implementation; record lint, typecheck, docs, format, architecture, unit tests/coverage, package build, showcase production build, manual artifact/server inspection, and full `pnpm quality`.

## 31. Migration and Compatibility

Dev server at `/` remains compatible; existing route paths remain canonical without base in source. Existing `showcase:build` remains as alias to `build:showcase`. Package publication workflow unchanged.

## 32. Rollback Strategy

Revert workflow, routing/base changes, scripts, docs, and metadata together; no data migration. Disable Pages publishing in repository settings if required.

## 33. Risks and Mitigations

Risk: deep-link 404 on Pages — mitigated by 404.html fallback and manual verification. Risk: base path breaking local dev — mitigated by command-dependent base and unit tests. Risk: accidental deployment from unvalidated branch — mitigated by trigger and needs quality job. Risk: leaking credentials — mitigated by least privilege and no secrets.

## 34. Known Limitations

Public deployment verification requires authorized merge/push and GitHub environment access; cannot be claimed from local evidence. GitHub Pages serves 404.html with 404 status before client routing. Repository homepage and Pages publishing-source settings are documented manual GitHub configuration.

## 35. Implementation Deviations

None yet; record deviations during implementation.

## 36. Implementation Progress

2026-12-27: Audited showcase Vite config, routing, assets, README, workflows, and governance; created plan and changelog entry before implementation.

## 37. Related Resources

`showcase/vite.config.ts`, `showcase/src/routing.ts`, `showcase/src/showcase.tsx`, `docs/engineering/QUALITY_GATES.md`, `docs/distribution/RELEASE_PROCESS.md`, `.github/workflows/release.yml`, `scripts/governance/validate-repository-governance.mjs`.

## 38. Final Outcome

In progress. Do not mark complete until implementation, focused tests, builds, full quality, and manual artifact verification pass; public deployment remains unverified until post-merge check.

## 39. Validation Plan

Before implementation, validate this record and changelog with `pnpm implementation:validate`. After implementation: run focused unit tests (`pnpm exec vitest run showcase/src/routing.test.ts showcase/src/showcase.test.tsx scripts/check-governance.test.mjs`), `pnpm lint`, `pnpm typecheck`, `pnpm build:showcase`, inspect `showcase/dist` for index.html/base-prefixed assets/JS/CSS/branding/404.html, serve the built output under `/nex-ui/` and manually verify deep links, reloads, favicons/branding, navigation, and themes, and run full `pnpm quality`. Confirm no quality gate weakened and generated artifacts remain untracked. Record actual results in sections 29-30 and update the changelog. Public deployment verification is separate and must follow authorized merge/push.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files and skills.
- [x] 2. Create and validate this numbered plan and its CHANGELOG entry before edits.
- [ ] 3. Implement the changes.
- [ ] 4. Add or update relevant unit tests.
- [ ] 5. Execute applicable skills.
- [ ] 6. Execute relevant standard and custom lint validations.
- [ ] 7. Execute affected unit tests.
- [ ] 8. Execute applicable type checking.
- [ ] 9. Execute applicable build and architecture validations.
- [ ] 10. Correct all introduced or affected violations.
- [ ] 11. Record actual validation results.
- [ ] 12. Create atomic Conventional Commits.
