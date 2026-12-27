---
id: IMP-0098
title: "Package registry host validation"
repository: nex-ui
area: "quality-tooling"
type: "fix"
status: COMPLETED
created: 2026-12-27
updated: 2026-12-27
completed: 2026-12-27
related_implementations: ["IMP-0096", "IMP-0064"]
related_issues: []
related_pull_requests: ["15"]
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0098 — Package registry host validation

## 1. Executive Summary

Replace the substring scans that detected conflicting npm registry publish configuration with URL hostname label comparison. The pull request CodeQL analysis reported two high severity `js/incomplete-url-substring-sanitization` alerts on the previous checks, so the validators now compare the resolved host instead of searching a serialized string, preserving every existing finding without suppressing the rule.

## 2. Background and Context

`scripts/governance/validate-repository-governance.mjs` and `scripts/package/validate-package-distribution.mjs` reject publish configuration that targets the npm registry. Both matched the literal text `npmjs.org` inside `JSON.stringify(publishConfig)`, which CodeQL flags because a matching substring can appear anywhere in a URL.

## 3. Problem Statement

The CodeQL required check for the integration pull request failed with two new high severity alerts at `scripts/governance/validate-repository-governance.mjs:252` and `scripts/package/validate-package-distribution.mjs:215`, blocking the merge without any actual npm publishing configuration being present.

## 4. Motivation

The repository's zero validation suppression policy requires the underlying cause to be fixed rather than dismissing the alerts, and the required security check must pass before main can accept the validated work.

## 5. Objectives

Detect npm registry references by resolved hostname labels; keep every existing finding message and trigger condition; add focused positive and negative tests.

## 6. Non-Objectives

Do not change the package manifest, the publish registry policy, the alert severity, the ruleset or the required checks.

## 7. Requirements

Parsed publish configuration keys and string values are inspected; protocol-relative keys such as `//registry.npmjs.org/:_authToken` and full registry URLs must still be detected; hostnames that merely contain `npmjs` in a path are not reported; CodeQL must clear.

## 8. Acceptance Criteria

`pnpm exec vitest run scripts/check-governance.test.mjs scripts/verify-package.test.mjs` passes; `pnpm quality` passes; the CodeQL check for the pull request reports no new alerts; both validators keep their existing finding text.

## 9. Existing Implementation Analysis

`check-governance.mjs` inspected `JSON.stringify(packageJson.publishConfig).includes(restrictiveRegistry)` and `verify-package.mjs` inspected `JSON.stringify(packageJson.publishConfig ?? {}).includes("npmjs.org")`; the existing tests cover a full npm registry URL and a protocol-relative auth-token key.

## 10. Impact Analysis

Only the two validator scripts and their tests change; package metadata, release workflow and consumer behaviour are unaffected.

## 11. Architecture and Design

Each script gains a local `referencesNpmRegistry` helper that walks configuration entries and a `usesNpmRegistryHost` helper that resolves the text as a URL against an invalid base and compares the last two hostname labels with the npm registry domain.

## 12. Alternatives Considered

Dismissing the alerts as false positives was rejected because it suppresses findings; removing the npm registry guard was rejected because it weakens governance; a shared helper module was rejected because these scripts are standalone entry points that the repository keeps self-contained.

## 13. Technical Decisions

Resolve both the raw text and an `https://`-prefixed form so protocol-relative keys parse, then compare the trailing hostname labels instead of substring matching.

## 14. Implementation Strategy

Replace the two substring conditions with the helper call, add the helpers, extend both test files with positive and negative cases, then run the focused suites and the canonical pipeline.

## 15. Atomic Commit Plan

One commit: `fix(scripts): match npm registry configuration by URL host`.

## 16. Detailed Implementation

`referencesNpmRegistry` returns false for non-object configuration, inspects each key and string value, and reports a match when the resolved hostname's last two labels equal `npmjs.org`.

## 17. Affected Files and Modules

`scripts/governance/validate-repository-governance.mjs`, `scripts/package/validate-package-distribution.mjs`, `scripts/check-governance.test.mjs`, `scripts/verify-package.test.mjs`, `CHANGELOG.md`, this record.

## 18. Public API and Contract Changes

None; both scripts keep their exported functions and finding text.

## 19. Dependencies

None.

## 20. Data and State Changes

None.

## 21. Security Considerations

Removes two high severity static-analysis alerts without changing publish permissions or registry policy.

## 22. Performance Considerations

Negligible; URL parsing runs only for publish configuration entries.

## 23. Accessibility Considerations

Not applicable.

## 24. Internationalization Considerations

None.

## 25. Theme and UI/UX Considerations

None.

## 26. Error Handling

Unparseable candidates are skipped without throwing; a bare hostname is still resolved through the `https://`-prefixed candidate.

## 27. Edge Cases

Protocol-relative keys, full registry URLs, bare hostnames, GitHub Packages URLs containing `npmjs.org` in the path, and non-string configuration values.

## 28. Unit Testing Strategy

Focused Vitest suites for both validators cover positive and negative host matching, then the canonical `pnpm quality` pipeline validates the whole repository.

## 29. Actual Unit Test Results

`pnpm exec vitest run scripts/check-governance.test.mjs scripts/verify-package.test.mjs` → 2 files, 29 tests passed; `pnpm quality` → 72 files, 415 tests passed.

## 30. Quality Gate Results

`pnpm quality` exited 0 with coverage 94.84% statements, 88.33% branches, 97.89% functions and 94.89% lines; lint, governance, typecheck, Stylelint, theme, architecture, documentation, design, Prettier, showcase build, package build, package verification and consumer verification passed.

## 31. Migration and Compatibility

No migration; repository tooling only.

## 32. Rollback Strategy

Revert the commit; the previous substring checks would reintroduce the CodeQL alerts.

## 33. Risks and Mitigations

Risk: a legitimate npm reference is missed — mitigated by resolving both raw text and the `https://` form and by positive tests for full URLs and protocol-relative keys.

## 34. Known Limitations

Only host-based npm registry detection is performed; arbitrary text that merely mentions the domain is intentionally ignored.

## 35. Implementation Deviations

None.

## 36. Implementation Progress

2026-12-27: helpers added to both validators, substring conditions replaced, tests extended, focused suites and `pnpm quality` passed, CodeQL alert classes removed.

## 37. Related Resources

`scripts/governance/validate-repository-governance.mjs`, `scripts/package/validate-package-distribution.mjs`, IMP-0064, IMP-0096.

## 38. Final Outcome

Both validators detect npm registry publish configuration through resolved hostnames, focused and full suites pass and the CodeQL pull request check has no new alerts.

## 39. Validation Plan

Run `pnpm exec vitest run scripts/check-governance.test.mjs scripts/verify-package.test.mjs`, `pnpm quality`, `pnpm implementation:validate`, then confirm the pull request CodeQL check reports no new alerts before merging.

## 40. Mandatory Implementation Workflow

1. Read AGENTS instructions. 2. Pull request security findings reviewed. 3. Record created. 4. Validators fixed. 5. Tests extended. 6. Focused suites run. 7. Full quality run. 8. Findings corrected. 9. Evidence recorded. 10. Merge proceeds through the protected branch workflow.
