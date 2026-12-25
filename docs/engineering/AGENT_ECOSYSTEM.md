# Nex UI agent ecosystem

## Discovery and boundaries

Open the Nex UI repository as the VS Code workspace root. Copilot discovers
custom agents from `.github/agents/*.agent.md` and skills from
`.github/skills/<name>/SKILL.md`. Nex UI remains an independent package; these
profiles do not own consumer applications, NexSignVault, or publication.

The registry in [`agents.config.json`](../../agents.config.json) is the
machine-readable source for agent names, capability owners, allowed tools,
read-only roles, required sections, and this inventory path. The central
`pnpm docs:check` command validates profile files, frontmatter, skill links,
capability ownership, required sections, and inventory parity.

## Activation matrix

| Work                                                                   | Primary profile                   | Add a second role when                                         |
| ---------------------------------------------------------------------- | --------------------------------- | -------------------------------------------------------------- |
| Turn a request into bounded acceptance criteria and affected paths     | `requirements-analyst`            | An architectural or API decision needs a separate owner        |
| Reusable component, package boundary, or dependency direction          | `software-architect`              | A component API review or implementation is needed             |
| Component implementation and public exports                            | `component-implementer`           | Accessibility, overlay, forms, or distribution is in scope     |
| Tokens, themes, visual primitives, or motion                           | `design-system-architect`         | Component-level implementation is independently bounded        |
| Floating overlay positioning, focus, portal, and collision             | `floating-overlay-specialist`     | An independent accessibility or API review is needed           |
| Strict TypeScript or declaration compatibility                         | `typescript-specialist`           | Public component contract review is needed                     |
| Centralized ESLint policy or rule tests                                | `eslint-specialist`               | Source documentation enforcement changes                       |
| Focused observable behavior tests                                      | `unit-test-specialist`            | A concrete quality-gate failure needs diagnosis                |
| Public source and architecture documentation                           | `documentation-specialist`        | A repository-wide compliance finding is in scope               |
| Implementation records, changelog, commit trailers, and release checks | `governance-reviewer`             | A concrete quality-gate failure needs diagnosis                |
| Dependency, security, performance, API, or native-control review       | Matching read-only reviewer       | The finding requires a bounded implementation owner            |
| Build, tarball, exports, or isolated consumer validation               | `package-distribution-specialist` | A concrete export or dependency boundary changes               |
| Cross-cutting work coordination                                        | `orchestrator`                    | The task spans independent owners or requires a formal handoff |

Use the matching skill in `.github/skills/SKILL_ACTIVATION.md` as the detailed
procedure. Avoid loading every profile: select the smallest role set justified
by the changed code and risk. The orchestrator coordinates independent work
but does not replace the implementation owner or final validation.

## Complexity and capability ownership

- **Small:** one localized declaration or behavior with no public contract
  change; use one specialist and focused unit validation.
- **Medium:** a component, theme, overlay, or source boundary with multiple
  callers; add architecture or API review as needed.
- **Large:** public API, package distribution, centralized lint policy, or
  cross-cutting architecture; require requirements analysis, an explicit
  owner, independent review, and all applicable static/unit checks.

Each registered capability has exactly one owner in `agents.config.json`.
Aliases such as `implementation-planner` and `impact-analyst` are capabilities
owned by `requirements-analyst`, not separate custom-agent files.

| Capability                                                                                                   | Owner                             |
| ------------------------------------------------------------------------------------------------------------ | --------------------------------- |
| `orchestrator`                                                                                               | `orchestrator`                    |
| `requirements-analyst`, `implementation-planner`, `impact-analyst`                                           | `requirements-analyst`            |
| `software-architect`, `component-reuse-reviewer`                                                             | `software-architect`              |
| `typescript-specialist`                                                                                      | `typescript-specialist`           |
| `eslint-specialist`                                                                                          | `eslint-specialist`               |
| `unit-test-specialist`                                                                                       | `unit-test-specialist`            |
| `code-reviewer`                                                                                              | `code-reviewer`                   |
| `security-reviewer`                                                                                          | `security-reviewer`               |
| `performance-reviewer`                                                                                       | `performance-reviewer`            |
| `dependency-reviewer`                                                                                        | `dependency-reviewer`             |
| `documentation-specialist`                                                                                   | `documentation-specialist`        |
| `governance-reviewer`, `git-release-specialist`                                                              | `governance-reviewer`             |
| `quality-gate-validator`                                                                                     | `quality-gate-validator`          |
| `design-system-architect`, `design-token-specialist`, `theme-specialist`, `motion-design-specialist`         | `design-system-architect`         |
| `component-implementer`, `form-component-specialist`, `async-interaction-specialist`, `storybook-specialist` | `component-implementer`           |
| `component-api-reviewer`                                                                                     | `component-api-reviewer`          |
| `ui-ux-specialist`, `accessibility-specialist`, `responsive-design-specialist`                               | `ui-ux-specialist`                |
| `floating-overlay-specialist`                                                                                | `floating-overlay-specialist`     |
| `native-control-reviewer`                                                                                    | `native-control-reviewer`         |
| `vendor-encapsulation-reviewer`                                                                              | `vendor-encapsulation-reviewer`   |
| `package-distribution-specialist`                                                                            | `package-distribution-specialist` |

## Permissions and handoffs

Review-only profiles are restricted to `read` and `search`. Implementation
profiles receive only the tools named in their frontmatter; the orchestrator
may use the `agent` tool for independent, bounded work. No profile may publish,
commit, push, change hosted protections, or perform destructive operations
without explicit user authorization.

The orchestrator's handoff must state the objective, scope, constraints,
affected paths, evidence, decisions, risks, permitted actions, validation
commands, and expected return format. Assign one owner to overlapping edits.
Reviewers report findings and do not silently implement them.

## Test strategy and limitations

Do not introduce E2E, integration, Playwright, Cypress, browser automation, or
visual-regression suites. Add focused unit tests for new observable behavior
and custom governance logic. Testing-exclusive browser infrastructure and
dependencies are prohibited. Preserve manual Storybook/gallery preview and
report runtime visual, viewport, and assistive-technology limitations that
unit tests cannot establish.

Profiles for unrelated product areas or future capabilities are not present.
Add a role only when an actual Nex UI ownership boundary and a capability
justify it; register the capability owner, tool permissions, skill links, and
tests at the same time.
