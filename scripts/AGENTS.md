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
