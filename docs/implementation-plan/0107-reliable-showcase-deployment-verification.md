---
id: IMP-0107
title: "Reliable showcase deployment verification"
repository: nex-ui
area: "documentation-deployment"
type: "tooling"
status: IN_PROGRESS
created: 2026-12-27
updated: 2026-12-27
completed: null
related_implementations: ["IMP-0100"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0107 — Reliable showcase deployment verification

## 1. Executive Summary

Validate the production showcase artifact before it is uploaded to GitHub
Pages. The build output is now checked inside `pnpm quality` for the required
files, the `/nex-ui/` base path, referenced assets, the SPA fallback copy, and
the presence of JavaScript and CSS bundles.

## 2. Background and Context

`.github/workflows/pages.yml` builds `showcase/dist` with `pnpm build:showcase`
and uploads it with `actions/upload-pages-artifact`. Deploy Showcase run
52132829778 deployed the previous main commit successfully, but nothing
validated the artifact content before upload.

## 3. Problem Statement

A build regression could upload a broken artifact without failing quality: a
missing `404.html`, a wrong base path, or a missing referenced asset would only
be discovered after deployment.

## 4. Motivation

Publication must be verified before it happens, not only after.

## 5. Objectives

Add a reusable artifact verifier with unit tests, run it inside `pnpm quality`
after the showcase build, document the checks, and confirm the deployed site.

## 6. Non-Objectives

Do not commit generated artifacts, replace GitHub Actions deployment, or add
browser automation.

## 7. Requirements

The verifier reads only the artifact directory, checks required files, base
paths, referenced assets, the fallback copy, and bundle presence.

## 8. Acceptance Criteria

`pnpm verify:showcase` passes on a built artifact; unit tests cover positive and
negative cases; `pnpm quality` passes; the deployed site serves the merged
commit.

## 9. Existing Implementation Analysis

`showcase/vite.config.ts` emits `index.html`, `404.html`, `.nojekyll`,
`assets/` and `branding/`. `pnpm quality` built the showcase without checking
the output.

## 10. Impact Analysis

`scripts/documentation/verify-showcase-artifact.mjs` and its test, `package.json`,
`docs/distribution/SHOWCASE_DEPLOYMENT.md`, `CHANGELOG.md`, and this record.

## 11. Architecture and Design

One exported pure function validates the artifact directory; the CLI wraps it
with exit status handling; vitest exercises positive and negative artifacts.

## 12. Alternatives Considered

A custom Vite plugin assertion was rejected because validating the real output
after the build is simpler; Playwright checks were rejected by the unit-test-only
policy.

## 13. Technical Decisions

Checks: required root files, `#root` mount, every root-relative reference
starts with `/nex-ui/` and exists, JavaScript and CSS bundles present,
`404.html` equals `index.html`.

## 14. Implementation Strategy

Add the validator and tests, wire it into `quality`, document the checks, run
the pipeline, merge, and verify the deployment.

## 15. Atomic Commit Plan

One commit: `test(showcase): verify the deployable artifact`.

## 16. Detailed Implementation

`referencedAssetPaths` extracts root-relative URLs and
`verifyShowcaseArtifact` resolves each one inside the artifact directory.

## 17. Affected Files and Modules

See section 10.

## 18. Public API and Contract Changes

`pnpm verify:showcase` becomes part of `pnpm quality`.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

No permission or workflow change.

## 22. Performance Considerations

The check reads only the built artifact.

## 23. Accessibility Considerations

The showcase accessibility behaviour is unchanged.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

Theme tokens remain in the built CSS bundle and the showcase is verified
manually in light and dark themes.

## 26. Error Handling

Findings name the missing file or invalid reference.

## 27. Edge Cases

Missing root files, wrong base paths, missing referenced assets, mismatched
404 copy, and missing bundles.

## 28. Unit Testing Strategy

Three vitest cases cover a valid artifact, missing files, and wrong paths.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/verify-showcase-artifact.test.mjs` → 1 file,
3 tests passed.

## 30. Quality Gate Results

`pnpm quality` exited 0 with 75 test files and 440 tests, coverage 94.84%
statements, 88.33% branches, 97.89% functions, and 94.89% lines; the showcase
artifact check reported "Showcase artifact is deployable under /nex-ui/".

## 31. Migration and Compatibility

No deployment change.

## 32. Rollback Strategy

Revert the commit; quality returns to building without verifying the artifact.

## 33. Risks and Mitigations

Risk: checks pass but the site still fails — mitigated by verifying the deployed
URL after merge.

## 34. Known Limitations

Deep links still answer with the 404 fallback status before the client router
renders; that is the documented GitHub Pages static-host limitation.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: Artifact verifier, tests, quality wiring, and documentation added;
verification pending after merge.

## 37. Related Resources

`.github/workflows/pages.yml`, `showcase/vite.config.ts`,
`docs/distribution/SHOWCASE_DEPLOYMENT.md`, IMP-0100.

## 38. Final Outcome

The showcase artifact is validated before upload and the deployed site is
verified after merge.

## 39. Validation Plan

Run `pnpm build:showcase`, `pnpm verify:showcase`,
`pnpm exec vitest run scripts/verify-showcase-artifact.test.mjs`,
`pnpm implementation:validate`, and `pnpm quality`; after merge verify the
Deploy Showcase run and the public URL.

## 40. Mandatory Implementation Workflow

1. Read AGENTS and skills. 2. Workflow and live site inspected. 3. Record and
   changelog created. 4. Verifier and tests added. 5. Quality wired. 6. Canonical
   pipeline run. 7. Pull request opened and merged. 8. Deployment verified.
