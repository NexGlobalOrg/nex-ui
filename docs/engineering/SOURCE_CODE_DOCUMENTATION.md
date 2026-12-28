# Source code documentation

Document exported functions, components, hooks, classes, interfaces, type
aliases, meaningful constants, and public interface properties using accurate
English JSDoc/TSDoc. Explain responsibilities and relevant parameters,
returns, errors, side effects, constraints, accessibility behavior, and
controlled/uncontrolled semantics without narrating obvious implementation.
The presence of a comment is not enough: metadata-only labels, empty tags,
repeated names, and generic placeholders do not explain a declaration.

The centralized `eslint-plugin-jsdoc` rules and custom
`nex-ui/meaningful-documentation` and `nex-ui/require-export-documentation`
rules require applicable declarations and public interface properties to
carry useful descriptions and reject structurally detectable weak patterns.
JSDoc/TSDoc is the only permitted source comment form. Standalone line, block,
CSS, HTML, and shell comments are prohibited.

`pnpm lint` checks JavaScript and TypeScript comments, including suppression
directives. `pnpm check:source-comments` checks CSS, HTML, and shell instead.
Neither validator can determine the language or semantic quality of arbitrary
prose; review English, parameters, returns, remarks and exceptions manually.
See the [plugin guide](../../packages/eslint-plugin-nex-ui/README.md) for rule
ownership, tests, and editor loading.
