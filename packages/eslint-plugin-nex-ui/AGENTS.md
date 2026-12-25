# Nex UI ESLint plugin

- This private, directly executable plugin owns all Nex UI custom ESLint rules.
- Evaluate existing maintained rules before adding a focused project-specific
  rule. Register it once, enable it at error severity in the appropriate scope,
  document it, and add positive, negative, and regression RuleTester cases.
- Preserve parser-based analysis, no inline overrides, and zero warnings. Do
  not introduce suppressions or weaken existing source policies.
- Keep non-JavaScript validation and repository-wide graph analysis in their
  respective tools. Follow the root quality and documentation policies.
