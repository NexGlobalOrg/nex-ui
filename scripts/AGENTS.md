# Quality tooling

- Keep scripts focused on repository-wide checks that source-level ESLint or
  Stylelint cannot enforce.
- Parse actual source comments; do not use substring scans that confuse strings
  or documentation with comments.
- Emit actionable paths and exit nonzero on any finding. Never swallow errors.
- Build cleanup may remove only the package's generated `dist/` output.
- Add positive and negative tests for custom validators.
- Documentation validation checks README structure, local Markdown links,
  assets, anchors, screenshots, and source-of-truth commands without network
  access; update its positive and negative tests when rules change.

## Tooling ownership categories

- `build`: deterministic build cleanup and packaging build steps.
- `design`: theme-token and visual-contract validation.
- `documentation`: component/design/source documentation and showcase checks.
- `governance`: implementation records, repository policy, scripts, workflows.
- `package`: package artifact and isolated consumer verification.
- `release`: release metadata and publish/finalize orchestration.
- `shared`: affected-module graph validation and content-aware caches.

Keep algorithms out of Husky, Makefiles and GitHub Actions; scripts invoke
established tools or focused repository policy validators and expose their
behavior through package scripts.

## Organization and naming

- Keep executable scripts out of the `scripts/` root; only this file and
  responsibility subdirectories live there.
- Use lowercase kebab-case directory names grouped by responsibility
  (`build`, `design`, `documentation`, `governance`, `package`, `release`,
  `shared`). Create a directory only when it owns at least one script.
- Name scripts with an action prefix that states the responsibility:
  `validate-`, `verify-`, `generate-`, `clean-`, `build-`, `publish-`,
  `orchestrate-`, `rewrite-`. Avoid `check-`, `utils`, `helpers`, `common`, and
  `main`.
- Keep each unit test beside its implementation with the same base name.
- Resolve repository paths from `process.cwd()` or two levels above the script
  file (`new URL("../../", import.meta.url)`), never one level.
- Add a script only when ESLint, Stylelint, or dependency-cruiser cannot
  express the requirement.

## Structural checks

Governance validation rejects nested `.github` directories outside dependency,
generated and fixture subtrees, obsolete root `skills/`, `frontend/` and
`.opencode/skills` directories, and misplaced skill definitions. Keep tests
positive/negative and exclude generated/dependency trees from false positives.

## Lifecycle governance

Extend existing status values with LOCALLY_VALIDATED and AWAITING_DELIVERY; require unit-test and quality evidence for local validation, precise blocker/action for BLOCKED, and sequencing enforcement so unrelated work does not start while mandatory work is incomplete.
