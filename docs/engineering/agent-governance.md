# Agent governance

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

## Inheritance and ownership

The root `AGENTS.md` applies throughout this independent package. Before
editing a target, explicitly read the root and every existing `AGENTS.md` in
its ancestor directories, in order; discovery varies by coding agent and has
not been verified for every client. Local guidance can specialize but never
weaken its ancestors. Activate applicable workflows via the skill matrix.

The repository root and every independently maintained package/application
identified by a `package.json` require instructions. `src/modules`, if added,
and registered business module roots have one instruction file per immediate
module directory. The present repository has no such business modules. Other
boundaries are registered in `agents.config.json` with an architectural justification.
The private ESLint plugin is a nested package and owns its own instructions.
Directory creation alone does not establish a boundary.

For example, `src/components/actions/Button.tsx` inherits root, `src`, and
`src/components` instructions; an `actions/AGENTS.md` would be invalid unless
independently justified and registered. A new independent package with its
own manifest requires its own instructions even before registration.

## Maintenance and review

For a new directory, inspect its responsibility, ancestors, unique constraints
and canonical docs. Inherit by default; update the nearest owner if necessary.
Create a separate instruction file only for a meaningful independent boundary,
register specialized boundaries with a specific rationale, and run
`pnpm docs:check`. Update the registry when ownership changes; remove stale
entries after moving or retiring boundaries. Never register a directory merely
to silence a finding. Do not add instructions in generated output, caches,
vendored code or external dependencies; maintain guidance at the source owner.

Creating, registering, moving, consolidating or removing instructions and
changing inheritance or architectural rules requires semantic review: read
complete affected files, compare ancestor rules and canonical docs, preserve
valid unique instructions at the correct owner, update references, and verify
representative tasks. Automation cannot establish semantic completeness or
absence of duplication. Review whether local rules conflict with global policy.
Keep detailed engineering policy in canonical docs, workflows in `SKILL.md`,
and instructions concise and actionable. Both instruction and skill files are
limited to 200 physical lines.

## Enforcement

`pnpm docs:check` uses the existing governance validator and registry to check
required and allowed boundaries, package and registered module discovery,
stale registrations, justification, capitalization, nonempty content, local
documentation and skill links, generated placements, and line limits. External
dependency directories are not traversed or modified. The complete
`pnpm quality` command runs this check locally, in pre-push and in CI.
Validators enforce objective properties, not semantic quality. Fix findings
at their cause; no suppression or artificial registration is allowed.
