---
id: IMP-0041
title: "Standardized documentation code presentation system"
repository: nex-ui
area: "docs"
type: "feature"
status: PLANNED
created: 2026-12-26
updated: 2026-12-26
completed: null
related_implementations:
  ["IMP-0023", "IMP-0035", "IMP-0038", "IMP-0039", "IMP-0040"]
related_issues: []
related_pull_requests: []
related_decisions: []
breaking_change: false
affected_versions: []
---

# IMP-0041 — Standardized documentation code presentation system

## 1. Executive Summary

Centralize every documentation code block in one reusable React component backed
by a Nex UI-owned syntax-highlighting adapter. After evaluating Shiki and
equivalent libraries, add `sugar-high` as a small dev-only dependency isolated
in `src/adapters/code-highlighter-adapter.ts`, exposing Nex-owned token/line
types instead of vendor types. The shared `DocumentationCodeBlock` component
supports TypeScript, TSX, JavaScript, CSS, JSON, Bash, and HTML; renders a
readable monospace block with optional filename, language label, and line
numbers; provides copy-to-clipboard with confirmation feedback; handles long
lines with contained horizontal scrolling; and themes token classes with
semantic syntax color roles defined in both light and dark themes. Existing
inline code distinction, visual hierarchy, examples, and guide code migrate to
the shared component without duplicate implementations. Add unit tests for
language support, metadata, line numbers, copy feedback, and validation that
all displayed examples use valid component APIs; run quality gates and record a
visual limitation if browser inspection is unavailable.

## 2. Background and Context

- After IMP-0040, documentation typography and inline code styling live in
  `src/showcase/documentation/documentation.css`; code blocks use
  `.showcaseCodeBlock`/`.showcaseCode`, a monospace `sm` block on
  `surface-muted` with a copy button.
- `src/showcase/documentation/component-doc-view.tsx` contains the only
  code-block implementation (`ShowcaseCodeBlock`): clipboard copy between
  `IconButton`, `<pre className="showcaseCode">`, and `<code>{code}</code>`.
  It renders raw text without syntax highlighting, language identification,
  filenames, or line numbers.
- `src/showcase/documentation/guide-pages.tsx` duplicates code rendering via
  `GuideCode` (`<pre className="showcaseCode showcaseCodeStatic"><code>`)
  without syntax highlighting or copy feedback.
- Component documentation contains 48 entries with handcrafted TSX/TypeScript
  `importExample` and `examples[].code` snippets plus generated playground
  source. There is no automated check that displayed snippets parse or use
  props from the public component contracts.
- Current dependencies include `lucide-react` (icon adapter) and
  `@floating-ui/react` (positioning adapter); dependency-cruiser enforces their
  import boundaries. `docs/architecture/DEPENDENCY_RULES.md` and
  `docs/engineering/DEPENDENCY_REGISTRY.md` document allowed dependencies.
- Semantic color tokens exist in `src/tokens/semantic.css` for light and dark
  themes. The token checker rejects hardcoded colors and theme-specific
  selectors in component CSS; syntax colors must be semantic tokens.
- Resend and shadcn/ui documentation references use readable monospace code
  blocks with subtle borders, language/file metadata, copy actions, contained
  horizontal scrolling, and distinct light/dark syntax colors.

## 3. Problem Statement

Code rendering is inconsistent and incomplete: component docs and guide pages
use separate implementations, there is no syntax highlighting or language
identification, optional filenames and line numbers are unsupported, copy
feedback exists only in component docs, and long code relies on raw `<pre>`
overflow. Displayed examples are handcrafted and not automatically checked
against public component APIs, so invalid prop names or broken TSX can drift
into the gallery. Adding syntax colors outside the semantic token system would
break theme parity and validation.

## 4. Motivation

A shared code presentation component gives every documentation page the same
readable code treatment, highlights TypeScript/TSX/JavaScript/CSS/JSON/Bash/
HTML accurately enough for documentation, keeps copy and overflow behavior
consistent, and uses semantic syntax tokens so light, dark, and system themes
stay equivalent. Validating displayed examples against TypeScript parsing and
the generated component property reference keeps documentation trustworthy and
aligned with public component contracts.

## 5. Objectives

- Evaluate Shiki and equivalent syntax highlighters and record the dependency
  decision, license, bundle cost, language support, rendering approach, and
  theme mechanism before selecting one.
- Add one dev-only syntax-highlighting dependency isolated in an approved Nex UI
  adapter with no vendor types exported to documentation code.
- Support syntax highlighting for TypeScript, TSX (including JSX), JavaScript,
  CSS, JSON, Bash (`shell`), and HTML.
- Create one reusable `DocumentationCodeBlock` component in
  `src/showcase/documentation/` and migrate both component documentation and
  guide pages to it; remove duplicate block implementations.
- Support language identification, optional filename, and optional line
  numbers.
- Provide copy-to-clipboard with accessible confirmation feedback that resets.
- Handle long lines with contained horizontal scrolling without breaking the
  page layout; preserve keyboard access to the scroll region.
- Define accessible light and dark syntax token classes through semantic syntax
  color tokens in light and dark theme blocks; no literal colors or
  theme-specific selectors in documentation CSS.
- Keep inline code visually distinct from prose and from code blocks.
- Add a validation test proving every displayed component example/import/
  playground code sample and guide code sample parses and uses valid public
  component props; fix any invalid examples discovered.
- Keep all existing documentation content, examples, interactions, routes,
  sidebar, drawer, and tests working.
- Run focused tests and `pnpm quality`; record actual results and visual
  gate limitations.

## 6. Non-Objectives

- Adding a syntax-highlighting dependency to the published package runtime or
  changing public component APIs.
- Changing component examples' rendered behavior or interactive playgrounds.
- Rewriting documentation copy, navigation, sidebar, or routing.
- Building a Markdown renderer or documentation framework.
- Adding browser automation, screenshot tests, or E2E tests.
- Introducing a full code editor or live editable code panel.

## 7. Requirements

- `DocumentationCodeBlock` is the single code-block renderer used by component
  docs, guides, playground source, imports, and examples; no other component
  renders a `<pre>`/`<code>` block.
- Supported languages: TypeScript, TSX, JavaScript, CSS, JSON, Bash, HTML, with
  aliases (`ts`, `tsx`, `js`, `jsx`, `sh`, `shell`, `html`) normalized by the
  adapter/component and a visible human-readable language label.
- Optional `filename` renders in the code header; optional `showLineNumbers`
  renders accessible line numbers (hidden from assistive text) alongside code.
- Copy button uses `IconButton` with an accessible label, copies the exact raw
  `code` string through the Clipboard API, shows a confirmation state/icon
  (`Copy …` → `Copied …`), resets after a timeout, and guards missing clipboard
  support.
- Syntax highlighting uses a lightweight adapter over the selected library and
  renders React token spans without injecting raw HTML (`dangerouslySetInnerHTML`
  is prohibited). Token classes map to semantic syntax color tokens.
- Code block is a bounded surface: header with metadata/copy action, `<pre>`
  horizontal scroll with `overflow-x: auto`, `max-width: 100%`, `min-width: 0`;
  long lines scroll inside the block without widening the page.
- Readable monospace stack uses `--nex-font-family-mono`; code block body uses
  shared documentation typography tokens (`sm`, normal line-height, primary
  text on `surface-muted`); inline code remains distinct with muted surface,
  padding, radius, and monospace `sm` text.
- Syntax colors use `--nex-color-syntax-*` semantic tokens defined in upstream
  `semantic.css` for both light and dark themes with accessible contrast
  against `surface-muted`; documentation CSS consumes only `var()` references.
- Dependency policy: `sugar-high` added as a devDependency pinned to the
  evaluated version, imported only by the approved adapter, documented in
  dependency rules/registry, enforced by dependency-cruiser, and absent from
  the published tarball.
- All displayed component documentation examples, imports, playground initial
  code, and guide code samples must parse as valid TypeScript/TSX (Bash
  commands checked separately) and every JSX attribute on a public component
  must correspond to its declared/known public API; fix any violations found.
- Existing test expectations for copy button accessible names and example
  interactions continue to pass.

## 8. Acceptance Criteria

- One shared `DocumentationCodeBlock` is used everywhere code blocks render;
  `component-doc-view.tsx` and `guide-pages.tsx` contain no duplicate code-block
  rendering.
- A code block displays its language label, optional filename, optional line
  numbers, highlighted tokens, and copy action with `Copied` confirmation.
- All seven requested languages render highlighted tokens; long lines scroll
  horizontally within the code block and do not cause page overflow.
- Copy action copies the original source, updates accessible feedback, and
  resets; missing clipboard is handled without errors.
- Light and dark themes use semantic syntax token roles with no hardcoded colors
  or theme-specific selectors in documentation CSS; token validation passes.
- Example validation test passes (and any invalid examples are fixed), proving
  displayed component APIs align with public contracts.
- Focused tests pass; `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
  `pnpm check:theme`, `pnpm lint:architecture`, `pnpm docs:check`,
  `pnpm format:check`, `pnpm test`, and `pnpm quality` pass (or remaining
  blockers are reported exactly).
- Browser visual review is recorded honestly; if unavailable, use
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
  uninspected states.

## 9. Existing Implementation Analysis

- `src/showcase/documentation/component-doc-view.tsx` defines
  `ShowcaseCodeBlock` with `useState`, `IconButton`, clipboard copy, `.showcaseCodeBlock`,
  `.showcaseCode`, and copy-button label patterns:
  `Copy ${label}` / `Copied ${label}`. `label` is passed as
  `${componentName} import`, `${componentName} playground source`, or
  `${componentName} ${example.title} example`.
- `src/showcase/documentation/guide-pages.tsx` defines `GuideCode` as a raw
  `<pre className="showcaseCode showcaseCodeStatic"><code>` without copy or
  highlighting; guide code includes TSX/TypeScript and Bash installation
  commands.
- `src/showcase/documentation/documentation.css` styles `.showcaseCodeBlock`,
  `.showcaseCode`, `.showcaseCodeStatic`, `.showcaseCopyButton`, and inline
  `.showcaseDocText code`. `.showcaseCode` owns the border/background and
  `padding-inline-end: space-10` for the absolutely positioned copy button.
- `tests/documentation-typography.test.ts` asserts the current `.showcaseCode`
  border/background and inline code rules; it must be updated for the new
  header/body code surface.
- `src/tokens/semantic.css` defines light/dark semantic color roles and is
  validated by `src/scripts/design/validate-theme-tokens.mjs`; no syntax tokens exist.
- `docs/architecture/DEPENDENCY_RULES.md`, `docs/engineering/DEPENDENCY_REGISTRY.md`
  and `dependency-cruiser.cjs` currently allow third-party UI libraries only in
  `src/adapters/icon-adapter.tsx` and `src/adapters/floating-ui-adapter.tsx`.
- `docs/engineering/DEPENDENCY_REGISTRY.md` lists all direct dependencies with
  verified versions/licenses; `sugar-high` must be added there.
- Documentation example strings are handcrafted; static extraction found
  about 68 static snippets plus generated playground source, with some
  multi-root JSX fragments requiring fragment wrapping during validation.

## 10. Impact Analysis

Affected files/modules:

- `src/adapters/code-highlighter-adapter.ts` (new): isolates `sugar-high`,
  language configs, token generation, and Nex-owned token/line types.
- `src/showcase/documentation/code-block.tsx` (new): reusable
  `DocumentationCodeBlock` with metadata, line numbers, highlighted tokens,
  copy feedback, and scroll handling.
- `src/showcase/documentation/component-doc-view.tsx`: remove embedded
  `ShowcaseCodeBlock`; use shared component and pass language/label metadata.
- `src/showcase/documentation/guide-pages.tsx`: replace `GuideCode` with shared
  component; pass language and optional filename/line-number metadata.
- `src/showcase/documentation/documentation.css`: code-block shell/header/token
  and line-number styles; remove absolute copy button and static code special
  casing; inline code stays distinct.
- `src/tokens/semantic.css`: add light/dark syntax color tokens.
- `docs/design/DESIGN_TOKENS.md`: document syntax color roles and usage.
- `dependency-cruiser.cjs`, `docs/architecture/DEPENDENCY_RULES.md`,
  `docs/engineering/DEPENDENCY_REGISTRY.md`: isolate `sugar-high` in the code
  highlighter adapter and document version/license.
- `package.json` / lockfile: add `sugar-high` devDependency.
- Tests: new code-block/adapter tests (languages, line numbers, copy, long
  lines/style source), new documentation example API validation test, and
  updates to `tests/documentation-typography.test.ts` and any showcase tests
  impacted by markup/accessible names.
- Record/changelog.

No public package exports, component APIs, runtime bundle, themes resolution,
or NexSignVault changes.

## 11. Architecture and Design

- Dependency layer: `src/adapters/code-highlighter-adapter.ts` imports
  `parse`/`generate` from `sugar-high/core` and language configs from
  `sugar-high/lang/typescript`, `javascript`, `css`, `json`, `shell`, and
  `html`. It maps public `DocumentationCodeLanguage` values
  (`typescript`, `tsx`, `javascript`, `css`, `json`, `bash`, `html`) to
  canonical sugar-high configs, normalizes aliases, invokes `parse`/`generate`,
  and returns Nex-owned `readonly DocumentationCodeLine[]` with line numbers
  and tokens (`className` + text). Vendor types and default library classes do
  not leak; token CSS classes are Nex-owned (`showcaseCodeTokenKeyword`,
  `showcaseCodeTokenString`, etc.).
- Highlighting output: renderer maps `GeneratedLine`/`GeneratedToken` text and
  token types into React `<span>` elements. No `dangerouslySetInnerHTML`.
  Highlighting is synchronous and works in jsdom.
- Component design: `DocumentationCodeBlock` props:
  `code`, `language`, optional `filename`, optional `showLineNumbers`,
  optional `label` for copy accessible-name context. Renders a `<figure>` with
  a header (`figcaption`) containing filename (when provided), language label,
  and `IconButton` copy action, then `<pre tabIndex={0}>` with `<code>` and
  line spans. Each line renders an optional `aria-hidden` line-number span and
  token spans; token spans preserve whitespace via CSS.
- Copy behavior: clipboard API with guarded absence, copied state toggled after
  resolve and reset via timeout; useEffect cleanup clears timer; accessible
  button label uses `Copy ${context}` / `Copied ${context}`; visually hidden
  live region announces confirmation.
- Language labels/aliases: `typescript` → "TypeScript", `tsx` → "TSX",
  `javascript` → "JavaScript", `css` → "CSS", `json` → "JSON", `bash` →
  "Bash", `html` → "HTML"; accept aliases in adapter normalization for
  robustness.
- CSS: `.showcaseCodeBlock` is the bordered `surface-muted` container with
  `md` radius and `min-width: 0; max-width: 100%`. Header uses subtle bottom
  border, `space-2`/`space-3` padding, muted metadata, filename in mono,
  language label in metadata typography, copy button in the header (not
  absolute). `<pre>` has padding `space-4`, `overflow-x: auto`, mono `sm`,
  normal line-height, no nested border/background; `<code>` content uses
  `display: block; min-width: max-content; white-space: pre;`. Line spans use
  flex/grid with fixed line-number column; line numbers use muted mono text and
  `user-select: none`. Long lines make only the `<pre>` scroll.
- Semantic syntax tokens: add `--nex-color-syntax-keyword`,
  `-string`, `-comment`, `-property`, `-entity`, `-jsx`, `-class`, `-sign`
  (and aliases mapped to them) in light/dark `semantic.css`; document them in
  `DESIGN_TOKENS.md`. Documentation CSS maps token classes to these variables
  only. Default code text uses `--nex-color-text-primary`; comments use
  italic? Avoid relying on italics only; color carries distinction; keep
  readable.
- Validation of example APIs: new unit test imports `componentDocumentations`
  and `componentReference`; collects `importExample`, `examples[].code`, and
  playground code from initial control values; parses with the TypeScript
  compiler API (wrapping multi-root JSX fragments), then checks JSX attributes
  on known public components against declared props plus known inherited/native
  attributes; also validates guide code sample constants where exported.
  Fix any invalid prop/syntax discovered in docs content.

## 12. Alternatives Considered

- **Shiki 4.8.2 (MIT)**: highest-fidelity TextMate/VS Code highlighting and
  dual-theme support, but larger dependency surface (`@shikijs/*`,
  `@shikijs/vscode-textmate`, engines; web bundle ~695KB gzip, fine-grained
  still pulls grammars/themes/engine), async/WASM or JavaScript regex engine
  setup, and HTML/HAST output requiring `dangerouslySetInnerHTML` or additional
  HAST-to-React tooling; its dual-theme CSS variables rely on theme selectors
  or inline literal colors that conflict with the semantic token checker.
  Rejected for a small showcase-only docs surface.
- **highlight.js 11.13.0 (BSD-3-Clause)**: synchronous and capable, but larger
  package (~5.7MB unpacked), HTML-string rendering, and heavier setup for the
  limited seven-language showcase; rejected as larger without clear benefit.
- **PrismJS 1.30.0 (MIT)**: synchronous and class-based, but ~2MB unpacked,
  global/plugin-oriented integration model, and HTML output; rejected as more
  integration overhead than needed.
- **sugar-high 2.8.2 (MIT)**: selected. ~108KB unpacked, no runtime
  dependencies (verified package metadata), synchronous pure JS, supports
  JavaScript/JSX, TypeScript/TSX, CSS, JSON, Shell/Bash, and HTML directly,
  exposes `parse`/`generate` typed line/token nodes suitable for React without
  HTML injection, `cx`/`markLine` customization for token classes/line
  metadata, and MIT license. Lower grammar fidelity than Shiki is acceptable
  for short documentation snippets and keeps themes semantic.
- **Custom regex highlighter**: rejected because maintaining language grammars
  and escaping is unnecessary risk versus a small reviewed MIT library;
  sugar-high is isolated behind one adapter.
- **No highlighting library (plain monospace with copy)**: rejected because
  the task requires syntax highlighting across seven languages.

## 13. Technical Decisions

- Select `sugar-high@2.8.2` as a devDependency; isolate all imports in
  `src/adapters/code-highlighter-adapter.ts`; add a dependency-cruiser rule
  (`sugar-high-only-in-code-highlighter-adapter`) and document version, MIT
  license, purpose, boundary, and replacement implications in the dependency
  registry/rules.
- Use direct per-language config imports from `sugar-high/core` and
  `sugar-high/lang/*` (not the full registry) to keep the gallery bundle small.
- Render token nodes as React elements; forbid `dangerouslySetInnerHTML`.
- Syntax color roles are semantic tokens added to `semantic.css` light/dark
  blocks; documentation CSS consumes them only; no theme-specific selectors.
- Line numbers are opt-in via `showLineNumbers`, rendered as `aria-hidden`
  spans with data attributes for tests; code text remains selectable/copyable.
- Copy state resets after a short timeout; accessible name changes and a live
  region announces success.
- Filenames are optional metadata in the header; language labels are always
  shown. Guide code blocks pass meaningful filenames/line numbers where useful,
  and component import/example/playground blocks pass language and existing
  copy labels.
- All displayed component examples must pass the new API validation test; fix
  snippets rather than relaxing the check.

## 14. Implementation Strategy

1. Create and validate this record and linked `CHANGELOG.md` entry.
2. Evaluate/record dependency choice (already performed; capture exact package
   metadata/license); add `sugar-high@2.8.2` devDependency and update lockfile.
3. Add code highlighter adapter with Nex-owned types, language mapping, token
   classes, and unit tests for all supported languages/aliases/defaults.
4. Add semantic syntax tokens to `semantic.css` and document them in
   `DESIGN_TOKENS.md`; run `pnpm check:theme`.
5. Create `DocumentationCodeBlock` with metadata header, copy feedback, line
   numbers, token rendering, accessible scrolling; add CSS styles in
   `documentation.css`; remove obsolete code block styles.
6. Migrate `component-doc-view.tsx` and `guide-pages.tsx` to the shared
   component; delete duplicate code block implementations; update tests and
   preserve copy button accessible-name expectations.
7. Add documentation example API validation test; fix any invalid examples or
   guide code found.
8. Update dependency rules/registry/dependency-cruiser; verify tarball excludes
   sugar-high and package runtime.
9. Run focused tests, `pnpm lint`, `pnpm typecheck`, `pnpm lint:styles`,
   `pnpm check:theme`, `pnpm lint:architecture`, `pnpm docs:check`,
   `pnpm format:check`, `pnpm test`, and `pnpm quality`.
10. Attempt manual browser review of code blocks across languages, themes,
    wide/narrow layouts, long lines, copy, and line numbers; otherwise record
    `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
    uninspected states.
11. Finalize record/results and changelog; run `pnpm implementation:validate`.

## 15. Atomic Commit Plan

One Nex UI commit covering dependency addition, adapter, semantic syntax tokens,
shared code-block component, documentation CSS, component/guide migration,
example validation test, dependency docs/rules, record, and changelog. Runtime
Git mutation is prohibited; leave changes unstaged and report the boundary.

## 16. Detailed Implementation

Planned; record verified outcomes after implementation.

## 17. Affected Files and Modules

- `src/adapters/code-highlighter-adapter.ts` (new)
- `src/showcase/documentation/code-block.tsx` (new)
- `src/showcase/documentation/component-doc-view.tsx`
- `src/showcase/documentation/guide-pages.tsx`
- `src/showcase/documentation/documentation.css`
- `src/tokens/semantic.css`
- `docs/design/DESIGN_TOKENS.md`
- `docs/architecture/DEPENDENCY_RULES.md`
- `docs/engineering/DEPENDENCY_REGISTRY.md`
- `dependency-cruiser.cjs`
- `package.json`, `pnpm-lock.yaml`
- `tests/code-highlighter-adapter.test.ts` (new)
- `tests/documentation-code-block.test.tsx` (new)
- `tests/documentation-examples-api.test.ts` (new)
- `tests/documentation-typography.test.ts` (update)
- `src/showcase/showcase.test.tsx` (update if accessible names/markup change)
- `docs/implementation-plan/0041-code-presentation-system.md`, `CHANGELOG.md`

## 18. Public API and Contract Changes

No published package API changes. Internal documentation component props and
adapter exports are showcase-only; semantic CSS syntax tokens are additive
Nex UI token roles consumed by documentation CSS.

## 19. Dependencies

- Add devDependency `sugar-high@2.8.2` (MIT, no runtime dependencies verified).
- Import boundary: only `src/adapters/code-highlighter-adapter.ts` may import
  `sugar-high` or `sugar-high/*`; dependency-cruiser enforces this.
- No change to `dependencies` or `peerDependencies`; published tarball must not
  include sugar-high or reference it.

## 20. Data and State Changes

No persistence. Component local state: copied confirmation flag/timer and
highlighted lines computed from code/language props.

## 21. Security Considerations

- Render highlighted tokens as React elements; do not use
  `dangerouslySetInnerHTML`; source text from trusted documentation content is
  escaped by React.
- Copy action only uses the browser Clipboard API when available and handles
  rejection; no external requests or secrets.
- Dependency is dev-only and license-verified (MIT); transitive dependency
  metadata checked via package metadata.

## 22. Performance Considerations

- sugar-high is synchronous, tiny, and limited to per-language config imports;
  highlighting runs per rendered code block and is fast for short snippets.
- Only selected route's component docs/examples mount (from IMP-0038), so code
  highlighting overhead is bounded per page.
- No WASM or asynchronous highlighter initialization.

## 23. Accessibility Considerations

- Code blocks use semantic `<figure>`, `<figcaption>`, `<pre>`, `<code>`;
  token spans are presentational.
- `<pre>` is keyboard-focusable and labelled when it scrolls horizontally;
  long lines scroll inside the block.
- Copy button uses `IconButton` with explicit localized accessible label;
  confirmation changes the label and announces through a polite live region.
- Line numbers are `aria-hidden="true"`; code text remains read linearly.
- Language/filename metadata uses text labels, not color alone; syntax colors
  meet contrast with token backgrounds in light and dark themes.

## 24. Internationalization Considerations

Documentation copy remains English. Code language labels and copy feedback
strings are documentation-only; consuming application components remain
localized through their own props. No package locale resources change.

## 25. Theme and UI/UX Considerations

- Code surfaces stay neutral (`surface-muted`, `border-subtle`, `md` radius)
  with no shadows/gradients; header uses compact token padding; copy action is
  quiet in the header.
- Syntax token classes map to semantic light/dark syntax color roles; no
  hardcoded colors or theme-specific selectors in documentation CSS.
- Inline code remains monospace `sm` on `surface-muted` with subtle radius,
  visibly distinct from prose and block code.
- Long code lines scroll inside the code block; page/content width stays
  bounded; responsive layouts keep the header/copy control usable.
- Readable monospace uses `--nex-font-family-mono`; code body uses `sm`/normal
  line-height; optional line numbers use muted metadata typography.

## 26. Error Handling

- Unknown/unsupported language aliases fall back predictably to a default
  TypeScript/plain handling without throwing (adapter normalizes supported
  aliases; unsupported values rejected by TypeScript types and runtime
  fallback).
- Clipboard absence or rejection leaves the button uncopied without throwing.
- Timer cleanup prevents state updates after unmount.
- Example validation test fails with actionable snippet/source context for any
  parse or invalid-prop finding.

## 27. Edge Cases

- Empty code string renders an empty code line without crashing.
- Trailing newlines and blank lines preserve line count and line numbers.
- Long single lines scroll horizontally; line numbers stay aligned and do not
  scroll out with code (sticky/fixed column in line layout).
- Copy button during copied state resets after timeout; repeated clicks
  update timer safely.
- Multi-root JSX snippets (common in component examples) parse for API
  validation via fragment wrapping.
- Playground code generated from initial control values includes unresolved
  placeholder identifiers (e.g., `open={open}`); validation checks syntax and
  prop names, not runtime variable resolution.
- Bash commands are validated as shell text, not TypeScript/TSX.

## 28. Unit Testing Strategy

- Adapter tests: all seven languages produce tokenized lines; aliases normalize;
  empty/long content; TSX/JSX tokens include expected classes; no vendor token
  class leakage.
- Component tests: language label rendered; optional filename rendered;
  optional line numbers rendered with `aria-hidden` and correct count; copy
  button copies raw source and shows/reset confirmation; missing clipboard safe;
  long lines remain wrapped in scrollable `<pre>`; tokens render as spans;
  heading/metadata markup accessible.
- Source/CSS tests: documentation CSS maps token classes to semantic
  `--nex-color-syntax-*` vars, no hardcoded colors/theme selectors; code block
  container owns border/background and overflow; inline code remains distinct;
  shared component is the only code block renderer (component docs and guides
  import it; no duplicate pre/code block implementations).
- API validation test: every documentation example/import/playground initial
  source and guide code sample parses; JSX attributes on known public components
  match declared props or known native/inherited attributes; fix any
  violations.
- Update `tests/documentation-typography.test.ts` code block expectations and
  any showcase tests affected by accessible names/labels.

## 29. Actual Unit Test Results

To be recorded after execution.

## 30. Quality Gate Results

To be recorded after execution.

## 31. Migration and Compatibility

No published package consumer migration. Documentation routes/content/examples
remain compatible; code blocks gain highlighting/metadata/copy behavior.
New semantic syntax tokens are additive and validated in both themes. `sugar-high`
is dev-only and absent from package output.

## 32. Rollback Strategy

Revert dependency, adapter, shared component, semantic syntax tokens,
documentation CSS/markup migration, tests, rules/docs, record, and changelog.
No package API/data migration required.

## 33. Risks and Mitigations

- Risk of bundle/dependency bloat: use per-language imports and devDependency;
  verify tarball/consumer and record bundle rationale.
- Risk of invalid example snippets discovered late: validation test runs early
  in implementation; fix snippets and rerun.
- Risk of syntax theme contrast failures: define light/dark syntax tokens,
  verify token checker and contrast calculations, document roles.
- Risk of page overflow from long code: bounded block, `<pre>` overflow-x,
  min-width rules, and unit/source assertions; manual visual check recorded.
- Risk of breaking copy button accessible-name tests: preserve `Copy ${label}`
  and `Copied ${label}` patterns exactly.
- Risk of CSS order/specificity with token classes: keep code block styles in
  `documentation.css` imported after shell styles and before component styles;
  use documented class names.
- Risk of external library leaking vendor classes/types: adapter maps token
  types to Nex-owned classes and exports only Nex-owned types; dependency
  boundary enforced.

## 34. Known Limitations

No browser visual inspection is available in this headless session. Highlighted
colors, long-line scrolling, line-number alignment, copy feedback, header
layout, light/dark/system contrast, and narrow-width behavior require manual
browser verification. sugar-high provides lightweight heuristic highlighting
rather than full TextMate grammar fidelity. No browser automation or screenshot
tests are added.

## 35. Implementation Deviations

None at planning time.

## 36. Implementation Progress

- 2026-12-26: Read applicable `AGENTS.md` files and skills; audited current
  code-block implementations, CSS, semantic tokens, dependency rules, and
  example content. Evaluated Shiki, highlight.js, PrismJS, and sugar-high using
  published package metadata and documentation; selected sugar-high. Record
  created; implementation not started.

## 37. Related Resources

- [Dependency rules](../../docs/architecture/DEPENDENCY_RULES.md)
- [Dependency registry](../../docs/engineering/DEPENDENCY_REGISTRY.md)
- [Design tokens](../../docs/design/DESIGN_TOKENS.md)
- [Visual identity](../../docs/design/VISUAL_IDENTITY.md)
- [IMP-0040 documentation visual hierarchy](./0040-documentation-visual-hierarchy.md)
- [External library integration skill](../../.github/skills/external-library-integration/SKILL.md)
- [Accessibility and visual quality skill](../../.github/skills/accessibility-visual-quality/SKILL.md)

## 38. Final Outcome

Pending implementation.

## 39. Validation Plan

Focused tests during implementation:

- `pnpm exec vitest run tests/code-highlighter-adapter.test.ts tests/documentation-code-block.test.tsx tests/documentation-examples-api.test.ts tests/documentation-typography.test.ts src/showcase/showcase.test.tsx`

Static and quality gates:

- `pnpm check:theme` (semantic syntax token parity/references; no hardcoded
  colors or theme selectors in documentation CSS)
- `pnpm lint:styles`
- `pnpm lint:architecture` (dependency-cruiser sugar-high boundary)
- `pnpm typecheck`
- `pnpm lint`
- `pnpm docs:check`
- `pnpm format:check`
- `pnpm test`
- `pnpm quality`

Acceptance evidence:

- Adapter/component tests verify all seven languages, metadata, line numbers,
  copy feedback/reset, long-line scroll container, and React token rendering.
- Example API validation test passes, demonstrating every displayed example/
  import/playground/guide sample uses valid syntax and known public props.
- Dependency registry/rules and dependency-cruiser rule updated; package
  verification confirms `sugar-high` is absent from the published tarball and
  consumer build.
- `pnpm quality` passes end to end (or remaining blockers reported exactly with
  command output).
- Manual/visual review of the gallery code blocks in light, dark, and system
  themes at wide/narrow widths, checking syntax contrast, filename/language
  header, copy feedback, line numbers, long-line containment, and inline code
  distinction. If browser inspection is unavailable, record
  `Visual gate: NOT VERIFIED — browser inspection unavailable` and list
  uninspected states (all seven languages; component/guide/composition pages;
  light/dark/system; wide/narrow viewports; copy/focus states).
- Update sections 29/30/35/36/38 and the `CHANGELOG.md` entry with actual
  results.
