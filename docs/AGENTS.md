# Canonical documentation

- Keep architecture, component inventory, dependency, design-token, and
  distribution policies accurate to the implementation. Every documentation or
  governance change follows the
  [mandatory implementation workflow](./engineering/IMPLEMENTATION_WORKFLOW.md).
- Keep design and composition authority discoverable through
  [design governance](./design/README.md); link to existing contracts instead
  of copying their component, token, or responsive details.
- Link to one authoritative source rather than duplicating long procedures.
- Follow [documentation standards](./engineering/DOCUMENTATION_STANDARDS.md)
  for README and maintained repository Markdown. Keep local links, assets,
  anchors, and README screenshots valid; update README, screenshots, and the
  screenshot guide when documented behavior, commands, architecture, or visual
  examples change.
- Distinguish implemented, planned, and blocked capabilities.
- Update relevant documentation in the same change as behavior.
- Derive architecture and enforcement descriptions from verified source.
- Keep design guidance accessible in both themes and inventory status current.
- Distribution instructions must be reproducible and never imply publication;
  follow the package release governance skill and release/build contracts for registry, immutable version, credential, and consumer rules.
- Align quality, dependency licenses, hygiene and remediation with tooling;
  verify direct dependency metadata and report only checks actually run.
- Use clear names and current cross-references for ADRs and audit records;
  identify historical conclusions rather than presenting them as current.
- Do not create credentials, remotes or publishing workflows without approval.
