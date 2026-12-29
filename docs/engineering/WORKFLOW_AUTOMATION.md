# Workflow automation

OpenCode FlowGraph orchestration is centralized at the NexGlobal workspace level.
Nex UI has no `.flowgraph/` directory and no product-local FlowGraph dependency;
its canonical quality commands remain fully executable without OpenCode,
FlowGraph, or sibling repositories.

## Configuration ownership

- **Global:** `~/.config/opencode/opencode.jsonc` owns user-global MCP servers,
  global plugins, and global agents/skills in `~/.config/opencode/`.
- **Workspace:** `nex-workspace/opencode.jsonc` owns the pinned
  `@alvarolorentedev/opencode-flowgraph@2.0.1` plugin and the shared skill
  sources for the three product repositories.
- **Repository:** this repository's root `opencode.jsonc` retains only the
  repository-specific `./.agents/skills` discovery source. Shared orchestration
  keys such as `plugins` and global MCP servers must not be duplicated here.
  Project-specific MCP integrations may still be configured under `mcp.servers`
  when they are not shared global servers.

The FlowGraph workflows themselves live in the workspace `.flowgraph/` runtime
directory, with a byte-identical canonical copy in the organization staging at
`organization/workflows/workspace/`. Nex UI keeps no local workflow definitions.

## Validation

Workflow schema validation and runtime/canonical parity are performed at the
organization/workspace level using the pinned native FlowGraph CLI. Nex UI
validates only its own repository configuration ownership through
`pnpm lint`; it does not import or resolve the FlowGraph plugin.

See [repository hygiene](./REPOSITORY_HYGIENE.md) and [quality gates](./QUALITY_GATES.md).
