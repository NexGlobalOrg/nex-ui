# Nex UI design governance

This index defines the authority and ownership of Nex UI's visual and
composition contracts. Read it before creating or changing a public component
or reusable composition.

## Ownership

| Layer                       | Owner                 | Contract                                                                                        |
| --------------------------- | --------------------- | ----------------------------------------------------------------------------------------------- |
| Design system               | Nex UI                | Public component APIs, semantic tokens, themes, accessibility behavior, and motion              |
| Shared composition patterns | Nex UI                | Application-independent ways to compose public components, including responsive page archetypes |
| Product UX                  | Consuming application | Business language, domain workflows, route-specific hierarchy, and product states               |
| Product implementation      | Consuming application | Uses public Nex UI exports; does not fork generic controls or theme behavior                    |

If a pattern contains domain rules, API state, product copy, or workflow
decisions, keep that composition in the consumer. Promote it into Nex UI only
after a genuine application-independent reuse need is demonstrated.

## Canonical references

- [Visual identity](./visual-identity.md) is the authoritative statement of Nex
  UI's visual character, Resend-derived principles, approved/prohibited visual
  language, acceptable and unacceptable examples, and light/dark theme parity.
- [Shared composition patterns](./composition-patterns.md) define reusable
  structure and state behavior without prescribing product-specific content.
  They also hold the canonical
  [design quality requirements](./composition-patterns.md#design-quality-requirements)
  and concrete acceptable and unacceptable composition examples.
- [Component inventory](./component-inventory.md) is authoritative for
  implemented public APIs and their ownership contracts.
- [Design tokens](./design-tokens.md), [brand identity](./brand-identity.md),
  [theme architecture](./theme-architecture.md), and
  [theme customization](./theme-customization.md) define visual values and
  theme behavior.
- [Responsive components](./responsive-components.md) and
  [responsive audit](./responsive-components.md) define container behavior and
  verified responsive findings.
- [Motion system](./motion-system.md) and
  [asynchronous feedback](./async-feedback.md) define transitions and loading
  contracts.
- [Documentation standards](../engineering/documentation-standards.md) define
  README, repository Markdown, screenshot, writing, and maintenance rules.
- [Documentation design standards](./documentation-design.md) define mandatory
  standards for route-based component documentation, persistent navigation and
  contextual table of contents, shared typography/spacing, prose/code/preview/
  control separation, complete component documentation, accessible light and dark
  themes, responsive layouts, padding/alignment tables, minimalist composition,
  automated validation boundaries, and manual visual review.

Use the [component-development](../../.github/skills/component-development/SKILL.md)
and [accessibility-visual-quality](../../.github/skills/accessibility-visual-quality/SKILL.md)
skills for implementation and review. Inspect existing public components,
stories, and patterns before composing new surfaces. A passing unit suite does
not establish rendered geometry, density, or hierarchy; the rendered visual
quality gate and recorded visual self-review are mandatory before declaring UI
work complete. Inspect the rendered interface against the approved visual
identity across typography, spacing, alignment, component proportions, visual
hierarchy, color usage, responsiveness, interactive states, loading states, and
light and dark themes. When browser inspection capabilities are available,
capture and record before-and-after screenshots and compare rendered components
against approved Nex UI Storybook examples. When inspection cannot be performed,
explicitly report the implementation as visually unverified rather than claiming
completion. `pnpm design:check` verifies that the canonical requirements,
examples, responsive policy, asynchronous feedback, and documentation design
documents remain present and discoverable, and validates measurable
documentation-design source invariants.
