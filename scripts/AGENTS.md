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
