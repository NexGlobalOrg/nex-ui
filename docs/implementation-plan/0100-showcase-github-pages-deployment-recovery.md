---
id: IMP-0100
title: "Showcase GitHub Pages deployment recovery"
repository: nex-ui
area: "documentation-deployment"
type: "governance"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0094", "IMP-0099"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0100 — Showcase GitHub Pages deployment recovery

## 1. Executive Summary

Restore the public showcase deployment at
https://nexglobalorg.github.io/nex-ui/. The Deploy Showcase workflow never
reached its upload step because the required commit-range check rejected the
squash commit on `main`, and GitHub Pages itself had never been enabled for the
repository. Pages is now configured with the GitHub Actions build type, the
repository homepage points at the published site, and the deployment contract
is documented with the exact setting that was missing.

## 2. Background and Context

`showcase/` is a Vite application built by `pnpm build:showcase` into
`showcase/dist/` with the `/nex-ui/` base path, `404.html` fallback, and
`.nojekyll`. `.github/workflows/pages.yml` uploads that directory with
`actions/upload-pages-artifact` and deploys it with `actions/deploy-pages` into
the `github-pages` environment on `main` pushes and `workflow_dispatch`.

## 3. Problem Statement

Run 52118050806 failed at "Validate implementation records and commit range",
so the artifact was never produced, and `GET /repos/NexGlobalOrg/nex-ui/pages`
returned 404 with `has_pages: false`, so `actions/configure-pages` would fail
even after the range check passed.

## 4. Motivation

The README and the package manifest advertise the public documentation site;
the deployment pipeline must actually publish it from validated `main` commits.

## 5. Objectives

Resolve the traceability blocker through IMP-0099; enable GitHub Pages with the
GitHub Actions build type; point the repository homepage at the site; document
the missing setting and the recovery evidence.

## 6. Non-Objectives

Do not commit build output, create a `gh-pages` branch, replace the Vite
showcase, introduce another host, or add end-to-end tests.

## 7. Requirements

Keep the existing `showcase/` architecture and pinned official Pages actions;
keep `workflow_dispatch`; keep deployment limited to `main`; keep package
builds from removing `showcase/dist`.

## 8. Acceptance Criteria

Pages reports `build_type: workflow` and
`html_url: https://nexglobalorg.github.io/nex-ui/`; repository homepage uses
that URL; the production build contains `index.html`, `404.html`, `.nojekyll`,
`assets/`, and `branding/` with `/nex-ui/` references; the Deploy Showcase run
on the corrective `main` commit completes and the public site responds.

## 9. Existing Implementation Analysis

The local production build already emitted the expected artifact; the workflow
already used the pinned `actions/configure-pages`, `actions/upload-pages-artifact`
and `actions/deploy-pages` steps with `pages: read`, `pages: write` and
`id-token: write`; only the repository Pages enablement was missing.

## 10. Impact Analysis

Repository Pages configuration and repository homepage metadata; deployment
documentation; implementation records and changelog. No application source
changes.

## 11. Architecture and Design

The workflow remains the single publisher: validated `main` commit → quality
pipeline → `pnpm build:showcase` → Pages artifact → `github-pages` deployment.

## 12. Alternatives Considered

Committing built files or publishing from a `gh-pages` branch was rejected
because it contradicts the repository policy and the existing automated
pipeline; replacing the host was rejected as out of scope.

## 13. Technical Decisions

Enable Pages through the API with `build_type: workflow`, which matches the
workflow-driven source documented in the deployment guide, and keep the
artifact produced by GitHub Actions.

## 14. Implementation Strategy

Resolve the commit-range blocker (IMP-0099), enable Pages, align repository
metadata, document the requirement, and verify the deployment after the
corrective pull request merges.

## 15. Atomic Commit Plan

One commit: `docs(governance): record showcase GitHub Pages deployment recovery`.

## 16. Detailed Implementation

Enable Pages with `build_type: workflow`, set the repository homepage to the
published URL, extend the deployment guide with the required setting and the
failure symptom, and add this record with the verification evidence.

## 17. Affected Files and Modules

`docs/distribution/SHOWCASE_DEPLOYMENT.md`, `CHANGELOG.md`, this record, and
repository Pages and homepage settings.

## 18. Public API and Contract Changes

None.

## 19. Dependencies

None.

## 20. Data and State Changes

GitHub Pages is enabled for the repository with the GitHub Actions build type;
the repository homepage is the published showcase URL.

## 21. Security Considerations

Pages publishing stays limited to the workflow with least-privilege job
permissions; no secret or token is stored in the repository.

## 22. Performance Considerations

No runtime change; deployment only runs on `main` pushes and manual dispatch.

## 23. Accessibility Considerations

The deployed showcase keeps its existing accessible routes, labels, and themes.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

No visual change; the production build keeps light, dark, and system themes.

## 26. Error Handling

The workflow fails loudly when the Pages site is unavailable or the range check
fails; the guide now names the required Pages setting and its symptom.

## 27. Edge Cases

Manual dispatch on a non-`main` ref skips both jobs; a repository without an
enabled Pages site fails at `configure-pages`; missing `404.html` would break
deep links.

## 28. Unit Testing Strategy

The build output is verified by the existing showcase route and build checks
plus the canonical quality pipeline; browser automation remains prohibited, so
the deployed site is verified manually.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/implementation-governance.test.mjs` → 18 tests
passed; `pnpm build:showcase` produced `index.html`, `404.html`, `.nojekyll`,
`assets/` (6 files) and `branding/` (4 files) with `/nex-ui/` references.

## 30. Quality Gate Results

`pnpm quality` exited 0 with 72 test files and 424 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions and 94.89% lines; lint,
governance, typecheck, Stylelint, theme, architecture, documentation, design,
component-documentation and README checks, Prettier, showcase build, package
build, package verification and isolated consumer verification passed.

## 31. Migration and Compatibility

No migration; the public URL is unchanged.

## 32. Rollback Strategy

Disable Pages or revert the record and documentation commit; the workflow is
unchanged.

## 33. Risks and Mitigations

Risk: deployment fails again for a different reason — mitigated by continuing
to inspect the workflow logs until the run and the public site are verified.

## 34. Known Limitations

The static host still serves `404.html` with status 404 for deep links before
the client router renders; browser automation remains prohibited by repository
policy.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: Pages enabled with `build_type: workflow`
(`gh api -X POST repos/NexGlobalOrg/nex-ui/pages -f build_type=workflow`), the
`github-pages` environment already existed; repository homepage set to
https://nexglobalorg.github.io/nex-ui/; deployment guide and records updated;
production showcase build verified locally.

Deployment evidence: `Deploy Showcase` run 52122390934 (`workflow_dispatch` on
`main` at `2f3473d`) succeeded — build job 161170044140 (1m34s) and deploy job
161170696779 (11s); GitHub Pages deployment 8882576184 reported state
`success` with environment URL https://nexglobalorg.github.io/nex-ui/.

Public site verification: `/nex-ui/` and `/nex-ui/404.html` return 200;
`/nex-ui/components/actions/button` and `/nex-ui/components/inputs/select`
return the application shell from the 404 fallback and render in a browser;
all `/nex-ui/assets/*` JavaScript and CSS files and both branding SVGs return
200 with correct content types. Browser inspection confirmed the documentation
home, the Button and Select pages (API table, code samples, playground
controls, 69 sidebar links), documentation search (48 results for "button"),
theme switching to dark with `data-nex-theme=dark` and persisted preference,
no horizontal overflow at 390px and 1440px, and a single console entry: the
document request status 404 for deep links, the documented static-host
limitation.

## 37. Related Resources

`.github/workflows/pages.yml`, `showcase/vite.config.ts`,
`docs/distribution/SHOWCASE_DEPLOYMENT.md`, IMP-0094, IMP-0099.

## 38. Final Outcome

GitHub Pages is enabled for the repository, the public showcase is published
and reachable at https://nexglobalorg.github.io/nex-ui/, the deployment
contract and its previously missing setting are documented, and this record
carries the verification evidence.

## 39. Validation Plan

Run `pnpm build:showcase` and inspect `showcase/dist` for `index.html`,
`404.html`, `.nojekyll`, `assets/`, and `branding/` with `/nex-ui/` references;
run `pnpm quality`; confirm GitHub Pages reports `build_type: workflow` and the
published URL; after merging, verify the latest Quality and Deploy Showcase
runs and open https://nexglobalorg.github.io/nex-ui/ plus direct component
routes in a browser.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Workflow logs and Pages settings inspected.
2. Records created. 4. Pages enabled and metadata aligned. 5. Guide updated.
3. Focused checks run. 7. Production build verified. 8. Full `pnpm quality`
   run. 9. Evidence recorded. 10. Change submitted through the pull request
   workflow.
