# Nex UI skill catalog

These skills use the native `.github/skills/<name>/SKILL.md` discovery
location supported by Copilot. OpenCode discovers the same canonical tree
through root `opencode.jsonc` (`"skills": ["./.github/skills"]`); no duplicate
skill tree is maintained. Use the activation matrix to select a workflow;
canonical implementation contracts remain in `docs/`.

| Skill                                                                       | Activate for                                                                                                           |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| [Frontend architecture](./frontend-architecture/SKILL.md)                   | Package boundaries, source ownership, imports, and dependency direction                                                |
| [Component development](./component-development/SKILL.md)                   | New/changed public components and complete route-based documentation                                                   |
| [Design system](./design-system/SKILL.md)                                   | Semantic tokens, themes, customization, and visual-system changes                                                      |
| [External library integration](./external-library-integration/SKILL.md)     | Adding or changing a runtime or development dependency                                                                 |
| [Accessibility and visual quality](./accessibility-visual-quality/SKILL.md) | Keyboard, assistive technology, responsive, theme, or documentation visual design                                      |
| [Component testing](./component-testing/SKILL.md)                           | Unit, accessibility, and theme contract tests                                                                          |
| [Package release governance](./package-release-validation/SKILL.md)         | Immutable releases, GitHub Packages, tarball/consumer validation, and NexSignVault consumption                         |
| [Quality gate integrity](./quality-gate-integrity/SKILL.md)                 | Lint/test/CI failures or quality configuration changes                                                                 |
| [Implementation traceability](./implementation-traceability/SKILL.md)       | Mandatory implementation workflow, records, changelog links, commit trailers, hooks, CI ranges, and release validation |
| [Source documentation](./source-code-documentation/SKILL.md)                | Public API documentation and source comment compliance                                                                 |
| [Project compliance audit](./project-compliance-audit/SKILL.md)             | Comprehensive Nex UI architecture and engineering audits                                                               |
| [Agent and Graphify maintenance](./agent-graphify-maintenance/SKILL.md)     | AGENTS.md, skill catalog, and Graphify updates                                                                         |
| [Motion system](./motion-system/SKILL.md)                                   | Centralized motion, presence, and reduced-motion behavior                                                              |

The mandatory implementation workflow is required for every feature, fix,
refactor, documentation, dependency, and configuration change; start with the
traceability skill and then activate the applicable technical skills.

Run `pnpm docs:check` after changing this catalog, activation matrix, skills,
or agent instructions. `pnpm format:check` also validates their formatting.
Every skill is limited to 200 physical lines.
