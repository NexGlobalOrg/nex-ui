# Workflow automation

Repository-owned engineering delivery follows the permanent tool-independent
standard in [the mandatory implementation workflow](./IMPLEMENTATION_WORKFLOW.md).
Nex UI keeps its own branches, commits, pull requests, reviews, required CI,
manual owner merge and post-merge evidence; no external orchestration framework
or sibling repository is required for canonical quality commands.

## Configuration ownership

- **Global:** `~/.config/opencode/opencode.jsonc` owns user-global MCP servers,
  global plugins, and global agents/skills.
- **Workspace:** `nex-workspace/opencode.jsonc` owns shared repository skill
  sources for sessions opened at the workspace root.
- **Repository:** this repository's root `opencode.jsonc` retains only the
  repository-specific `./.github/skills` discovery source. Shared orchestration
  keys such as `plugins` and global MCP servers must not be duplicated here.
  Project-specific MCP integrations may still be configured under `mcp.servers`
  when they are not shared global servers.

## Validation

Nex UI validates only its own repository configuration ownership through
`pnpm lint`; product quality gates are independent of global/workspace
configuration and sibling repositories.

See [repository hygiene](./REPOSITORY_HYGIENE.md) and [quality gates](./QUALITY_GATES.md).
