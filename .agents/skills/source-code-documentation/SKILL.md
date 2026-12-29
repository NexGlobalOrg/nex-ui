---
name: source-code-documentation
description: Maintain meaningful public API JSDoc/TSDoc and enforce documentation-only source comments.
---

# Source code documentation

## Activation

Use when adding/changing a public API, updating documentation, or addressing a
source-comment violation.

## Implementation

1. Read `AGENTS.md` and `docs/engineering/source-code-documentation.md`; inspect
   the canonical ESLint plugin and the non-JavaScript comment scanner.
2. Document exported functions, components, hooks, classes, interfaces, type
   aliases, meaningful constants, and public properties with accurate English
   JSDoc/TSDoc.
   A comment's presence alone is insufficient; explain verified responsibility
   or behavior rather than adding metadata-only labels, empty tags, or
   placeholders.
3. Explain API purpose, parameters, return values, errors, side effects,
   constraints, accessibility, and controlled/uncontrolled semantics only when
   meaningful. Avoid restating syntax or obvious implementation.
4. Remove standalone implementation comments, line/block comments, CSS/HTML/
   shell comments, and all lint/type directives. Make the implementation
   self-explanatory or move durable guidance into Markdown documentation.
5. Inspect actual parser-reported comments. ESLint owns JavaScript and
   TypeScript; the scanner owns CSS, HTML and shell. Keep documentation
   examples outside source comment nodes.
6. Repository README, maintained Markdown, and screenshots follow
   [documentation standards](../../../docs/engineering/documentation-standards.md);
   update them with affected behavior, commands, architecture, or visual
   examples and keep local references/screenshots valid.

## Validation

Run focused unit tests, `pnpm lint`, and `pnpm check:source-comments`; run
`pnpm docs:check` after docs or skill edits. Do not invoke E2E tests.

## Remediation

For missing API documentation, write accurate documentation at the public
declaration. For an implementation comment, improve naming or extract
canonical Markdown documentation. Never use an ESLint directive, broad
suppression, or scanner exclusion.

## Definition of done

Public contracts are documented, source comments are documentation-only, and
ESLint, unit, and non-JavaScript comment checks pass.
