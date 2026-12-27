# Graph Report - nex-ui  (2026-12-25)

## Corpus Check
- 280 files · ~112,383 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 1985 nodes · 3015 edges · 142 communities (101 shown, 41 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 44 edges (avg confidence: 0.91)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `62455f41`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- theme-provider.tsx
- command-search.component.tsx
- compilerOptions
- scripts
- IMP-0003 — Reusable skeleton loading system
- quality.yml
- devDependencies
- eslint.config.mjs
- package.json
- Code reviewer
- README.md
- check-theme-tokens.mjs
- with
- updates
- check-governance.mjs
- Component API reviewer
- Component implementer
- Quality gate integrity
- Dependency reviewer
- PULL_REQUEST_TEMPLATE.md
- Design-system architect
- IMP-0013 — Responsive pagination
- Documentation specialist
- IMP-0005 — Controlled data table and filter primitives
- ESLint specialist
- IMP-0006 — Native control policy and Switch primitive
- pnpm-workspace.yaml
- IMP-0017 — Application splash screen
- IMP-0002 — Unit-only testing governance
- Code quality policy
- docs/AGENTS.md
- vitest
- IMP-0004 — Responsive page headers and controls
- exports
- PACKAGE_BUILD.md
- analyze
- eslint-plugin-nex-ui/package.json
- DEPENDENCY_REGISTRY.md
- Repository hygiene and Git ignore policy
- Changelog
- SECURITY.md
- Floating overlay specialist
- IMP-0008 — Visual consistency and dimension stability
- IMP-0011 — Responsive spacing and overflow
- eslint-plugin-nex-ui/AGENTS.md
- IMP-0000 — <descriptive title>
- Governance and release reviewer
- Native control reviewer
- check-source-comments.mjs
- scripts/AGENTS.md
- Nex UI orchestrator
- pagination.component.tsx
- Select
- src/AGENTS.md
- skills/README.md
- Package distribution specialist
- Performance reviewer
- Quality-gate validator
- button.component.tsx
- Requirements analyst and planner
- Security reviewer
- IMP-0001 — Implementation traceability and commit governance
- Software architect and reuse reviewer
- TypeScript specialist
- IMP-0007 — MultiSelect composition
- tests/AGENTS.md
- IMP-0010 — Accessible file input
- IMP-0014 — Complete design system experience
- Accessibility and UX specialist
- Unit-test specialist
- implementation-governance.mjs
- Vendor encapsulation reviewer
- Nex UI agent ecosystem
- Accessibility and visual quality
- IMP-0015 — Public file dropzone and upload components
- Design system
- External library integration
- Motion system
- Package release validation
- Source code documentation
- component-development/SKILL.md
- Frontend architecture
- Project compliance audit
- ref_node_path
- .github/AGENTS.md
- multi-select.component.tsx
- dialog.test.tsx
- button.component.tsx
- motion-provider.tsx
- ref_node_path
- IMP-0012 — Storybook layout and alignment audit
- verify-package.mjs
- IMP-0009 — Consolidation and readiness audit
- Implementation traceability
- AGENTS.md
- file-dropzone.component.tsx
- file-upload.component.tsx
- commitlint.config.mjs
- check-governance.test.mjs
- Agent and Graphify maintenance
- rewrite-package-declarations.mjs
- no-unauthorized-native-controls.js
- vitest
- no-browser-native-validation.js
- IMP-0016 — Modal-anchored popover layering
- create
- yaml
- Agent instruction governance
- Button
- Select
- select.component.tsx
- switch.component.tsx
- Nex UI capability inventory
- Component testing
- ASYNC_FEEDBACK.md
- PaginationStory
- RESPONSIVE_COMPONENTS.md
- MockResizeObserver

## God Nodes (most connected - your core abstractions)
1. `react` - 52 edges
2. `vitest` - 49 edges
3. `Button` - 47 edges
4. `IMP-0005 — Controlled data table and filter primitives` - 40 edges
5. `IMP-0001 — Implementation traceability and commit governance` - 39 edges
6. `IMP-0002 — Unit-only testing governance` - 39 edges
7. `IMP-0003 — Reusable skeleton loading system` - 39 edges
8. `IMP-0004 — Responsive page headers and controls` - 39 edges
9. `IMP-0006 — Native control policy and Switch primitive` - 39 edges
10. `IMP-0007 — MultiSelect composition` - 39 edges

## Surprising Connections (you probably didn't know these)
- `18. Public API and Contract Changes` --references--> `SkeletonTableColumn`  [INFERRED]
  docs/implementation-plan/0003-reusable-skeleton-loading-system.md → src/components/feedback/skeleton-composition.component.tsx
- `Design tokens` --references--> `ThemeConfiguration`  [INFERRED]
  docs/design/DESIGN_TOKENS.md → src/themes/theme-config.ts
- `Dependency rules` --references--> `IconName`  [INFERRED]
  docs/architecture/DEPENDENCY_RULES.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `IconName`  [INFERRED]
  docs/architecture/PUBLIC_API.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `MotionProvider()`  [INFERRED]
  docs/design/MOTION_SYSTEM.md → src/providers/motion-provider.tsx

## Import Cycles
- None detected.

## Communities (142 total, 41 thin omitted)

### Community 0 - "theme-provider.tsx"
Cohesion: 0.06
Nodes (49): Theme architecture, Theme customization, themeIcons, ThemeSwitcher(), ThemeSwitcherLabels, ThemeSwitcherProps, labels, ThemeSummary() (+41 more)

### Community 1 - "command-search.component.tsx"
Cohesion: 0.09
Nodes (31): Dependency rules, iconComponents, IconName, IconRenderAttributes, renderIcon(), IconButton(), IconButtonProps, Icon() (+23 more)

### Community 2 - "compilerOptions"
Cohesion: 0.04
Nodes (45): compilerOptions, declaration, emitDeclarationOnly, noEmit, outDir, rootDir, types, extends (+37 more)

### Community 3 - "scripts"
Cohesion: 0.07
Nodes (27): scripts, build, check:source-comments, check:theme, clean:build, dev, docs:check, format:check (+19 more)

### Community 4 - "IMP-0003 — Reusable skeleton loading system"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 5 - "quality.yml"
Cohesion: 0.09
Nodes (21): BASE_SHA, HEAD_SHA, jobs, quality, name, on, pull_request, push (+13 more)

### Community 6 - "devDependencies"
Cohesion: 0.07
Nodes (28): devDependencies, @commitlint/config-conventional@21.3.0, eslint@9.39.5, husky@9.1.7, jsdom@31.3.0, parse5@8.1.1, prettier@3.10.3, react@18.3.1 (+20 more)

### Community 7 - "eslint.config.mjs"
Cohesion: 0.17
Nodes (10): jsdocRules, relativeImportRestriction, relativeImportSyntaxRestrictions, testControlRestrictions, @eslint/js@9.39.5, globals@17.15.1, typescript-eslint@8.77.0, @eslint/js (+2 more)

### Community 8 - "package.json"
Cohesion: 0.06
Nodes (32): bugs, url, dependencies, @floating-ui/react@0.27.20, lucide-react@0.468.0, description, @commitlint/cli@21.3.0, dependency-cruiser@18.9.1 (+24 more)

### Community 9 - "Code reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Code reviewer, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 10 - "README.md"
Cohesion: 0.09
Nodes (17): Contributing, Implemented and planned, Package architecture, Assets, Concept review, Nex UI brand identity, Package boundaries, Selected direction (+9 more)

### Community 11 - "check-theme-tokens.mjs"
Cohesion: 0.29
Nodes (9): findCssFiles(), findTokenCycles(), visit(), getColorTokens(), getCustomProperties(), inspectThemeTokens(), primaryDerivedTokens, requiredSemanticColors (+1 more)

### Community 12 - "with"
Cohesion: 0.08
Nodes (27): NODE_AUTH_TOKEN, jobs, publish, verify, name, on, release, permissions (+19 more)

### Community 13 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 14 - "check-governance.mjs"
Cohesion: 0.27
Nodes (11): directoryExists(), externalDirectories, fileExists(), findProjectEntries(), generatedDirectories, inspectGovernance(), instructionReferences(), requiredDocumentation (+3 more)

### Community 16 - "Component API reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Component API reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 17 - "Component implementer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Component implementer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 19 - "Quality gate integrity"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Quality gate integrity, Remediation, Validation

### Community 21 - "Dependency reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Dependency reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 22 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.50
Nodes (3): Change, Release impact, Verification

### Community 23 - "Design-system architect"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Design-system architect, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 24 - "IMP-0013 — Responsive pagination"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 25 - "Documentation specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Documentation specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 26 - "IMP-0005 — Controlled data table and filter primitives"
Cohesion: 0.05
Nodes (40): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+32 more)

### Community 27 - "ESLint specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, ESLint specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 28 - "IMP-0006 — Native control policy and Switch primitive"
Cohesion: 0.05
Nodes (38): 10. Affected Areas, 11. Validation Results, 12. Remaining Design-System Work, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+30 more)

### Community 29 - "pnpm-workspace.yaml"
Cohesion: 0.33
Nodes (5): allowBuilds, esbuild, overrides, rollup, packages

### Community 30 - "IMP-0017 — Application splash screen"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 31 - "IMP-0002 — Unit-only testing governance"
Cohesion: 0.05
Nodes (39): 10. Dependency audit, 11. Manifest changes, 12. CI changes, 13. Consumer verification, 14. Governance enforcement, 15. Regression tests, 16. Agent updates, 17. Documentation updates (+31 more)

### Community 34 - "vitest"
Cohesion: 0.21
Nodes (4): interactiveElements, pluginRoot, eslint, @typescript-eslint/parser

### Community 35 - "IMP-0004 — Responsive page headers and controls"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 36 - "exports"
Cohesion: 0.40
Nodes (5): exports, ./styles.css, ./theme-tokens, import, types

### Community 38 - "analyze"
Cohesion: 0.09
Nodes (22): name, permissions, runs-on, steps, jobs, analyze, name, on (+14 more)

### Community 39 - "eslint-plugin-nex-ui/package.json"
Cohesion: 0.33
Nodes (5): exports, name, private, type, version

### Community 41 - "Repository hygiene and Git ignore policy"
Cohesion: 0.33
Nodes (6): Environment and credentials, Generated files and package distribution, Graphify and agent knowledge, Ownership, Repository hygiene and Git ignore policy, Reviewing ignore changes

### Community 42 - "Changelog"
Cohesion: 0.20
Nodes (10): 0.1.0, 0.2.0 (unreleased), 0.3.1 (unreleased), 0.3.2 (unreleased), 0.3.3 (unreleased), Added, Changed, Changelog (+2 more)

### Community 47 - "Floating overlay specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Floating overlay specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 48 - "IMP-0008 — Visual consistency and dimension stability"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 49 - "IMP-0011 — Responsive spacing and overflow"
Cohesion: 0.05
Nodes (39): Responsive audit — in progress, 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation (+31 more)

### Community 51 - "IMP-0000 — <descriptive title>"
Cohesion: 0.04
Nodes (44): Changelog and commit linkage, Historical records, Identifier and filename rules, Implementation records, Lifecycle, 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered (+36 more)

### Community 52 - "Governance and release reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Governance and release reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 53 - "Native control reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Native control reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 54 - "check-source-comments.mjs"
Cohesion: 0.27
Nodes (10): collectComments(), collectHtmlComments(), collectShellComments(), getShellQuoteState(), ignoredDirectories, inspectSourceComments(), listSourceFiles(), runCheck() (+2 more)

### Community 56 - "Nex UI orchestrator"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Nex UI orchestrator, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 57 - "pagination.component.tsx"
Cohesion: 0.24
Nodes (8): getPageTokens(), getTabletPageTokens(), PageToken, Pagination(), PaginationLabels, PaginationProps, PaginationRange, validatePaginationInputs()

### Community 58 - "Select"
Cohesion: 0.09
Nodes (26): peerDependencies, react@^18.3.1, react-dom@^18.3.1, react, react-dom, focusableSelector, FloatingLayer(), FloatingLayerAlignment (+18 more)

### Community 62 - "Package distribution specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Package distribution specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 63 - "Performance reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Performance reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 64 - "Quality-gate validator"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Quality-gate validator, Skills and canonical sources

### Community 65 - "button.component.tsx"
Cohesion: 0.06
Nodes (57): Public API, 18. Public API and Contract Changes, Badge(), BadgeProps, BadgeVariant, Card(), CardProps, DataTable() (+49 more)

### Community 66 - "Requirements analyst and planner"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Requirements analyst and planner, Skills and canonical sources

### Community 67 - "Security reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Security reviewer, Skills and canonical sources

### Community 68 - "IMP-0001 — Implementation traceability and commit governance"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 69 - "Software architect and reuse reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Software architect and reuse reviewer

### Community 70 - "TypeScript specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, TypeScript specialist

### Community 71 - "IMP-0007 — MultiSelect composition"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 73 - "IMP-0010 — Accessible file input"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 86 - "IMP-0014 — Complete design system experience"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 87 - "Accessibility and UX specialist"
Cohesion: 0.25
Nodes (7): Accessibility and UX specialist, Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 88 - "Unit-test specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Unit-test specialist

### Community 89 - "implementation-governance.mjs"
Cohesion: 0.13
Nodes (31): changelogCategories, createImplementationDraft(), createRecord(), escapeRegExp(), insertChangelogEntry(), isQualifiedImplementationReference(), listMarkdownFiles(), main() (+23 more)

### Community 90 - "Vendor encapsulation reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Vendor encapsulation reviewer

### Community 91 - "Nex UI agent ecosystem"
Cohesion: 0.29
Nodes (6): Activation matrix, Complexity and capability ownership, Discovery and boundaries, Nex UI agent ecosystem, Permissions and handoffs, Test strategy and limitations

### Community 92 - "Accessibility and visual quality"
Cohesion: 0.33
Nodes (6): Accessibility and visual quality, Activation, Definition of done, Implementation, Remediation, Validation

### Community 93 - "IMP-0015 — Public file dropzone and upload components"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 94 - "Design system"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Design system, Implementation, Remediation, Validation

### Community 95 - "External library integration"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, External library integration, Implementation, Remediation, Validation

### Community 96 - "Motion system"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Motion system, Remediation, Validation

### Community 97 - "Package release validation"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Package release validation, Remediation, Validation

### Community 98 - "Source code documentation"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Remediation, Source code documentation, Validation

### Community 99 - "component-development/SKILL.md"
Cohesion: 0.10
Nodes (14): Component architecture, Stable field and overlay geometry, Component inventory, Accessibility and ownership, Motion system, Public API, Semantic tokens, Verification (+6 more)

### Community 100 - "Frontend architecture"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Frontend architecture, Implementation, Remediation, Validation

### Community 101 - "Project compliance audit"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Project compliance audit, Remediation, Validation

### Community 102 - "ref_node_path"
Cohesion: 0.29
Nodes (3): postcss@8.5.35, postcss, packageRoot

### Community 104 - "multi-select.component.tsx"
Cohesion: 0.15
Nodes (9): Checkbox, CheckboxGroup(), CheckboxGroupOption, CheckboxGroupProps, CheckboxProps, MultiSelect(), MultiSelectOption, MultiSelectProps (+1 more)

### Community 105 - "dialog.test.tsx"
Cohesion: 0.18
Nodes (13): DialogContent(), DialogHarness(), EmptyDialog(), useDialogFocus(), Button, Toast(), AlertDialog(), AlertDialogProps (+5 more)

### Community 106 - "button.component.tsx"
Cohesion: 0.24
Nodes (8): buttonSizes, buttonVariants, loadingIndicatorSizes, renderButton(), ButtonContentLayout, ButtonProps, ButtonSize, ButtonVariant

### Community 107 - "motion-provider.tsx"
Cohesion: 0.12
Nodes (22): columns, DocumentRow, rows, Popover(), PopoverPlacementStrategy, PopoverSide, PopoverHarness(), getServerPreference() (+14 more)

### Community 109 - "ref_node_path"
Cohesion: 0.32
Nodes (4): vite@7.3.8, @vitejs/plugin-react@5.2.0, vite, @vitejs/plugin-react

### Community 110 - "IMP-0012 — Storybook layout and alignment audit"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 111 - "verify-package.mjs"
Cohesion: 0.20
Nodes (10): createPackageArchive(), packageRoot, runCommand(), verifyConsumer(), writeConsumerFiles(), allowedPackedFiles, packageRoot, requiredFiles (+2 more)

### Community 112 - "IMP-0009 — Consolidation and readiness audit"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 113 - "Implementation traceability"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Implementation traceability, Remediation, Validation

### Community 114 - "AGENTS.md"
Cohesion: 0.12
Nodes (14): Implementation and documentation, Nex UI engineering instructions, Purpose and architecture, Validation and governance, Zero validation suppression policy, Changelog, Commit policy, Implementation traceability (+6 more)

### Community 115 - "file-dropzone.component.tsx"
Cohesion: 0.38
Nodes (4): renderFileDropzone(), handleChange(), handleDrop(), reportFiles()

### Community 116 - "file-upload.component.tsx"
Cohesion: 0.19
Nodes (8): ProgressBar(), ProgressBarProps, SplashScreen(), SplashScreenProps, FileUpload(), FileUploadProps, FileUploadStatus, SplashScreenStory()

### Community 118 - "check-governance.test.mjs"
Cohesion: 0.32
Nodes (6): configure(), directory(), docs, expectFinding(), filesystem, write()

### Community 122 - "Agent and Graphify maintenance"
Cohesion: 0.33
Nodes (6): Activation, Agent and Graphify maintenance, Definition of done, Implementation, Remediation, Validation

### Community 124 - "rewrite-package-declarations.mjs"
Cohesion: 0.38
Nodes (6): declarationsRoot, packageRoot, resolvePublicSpecifier(), rewriteDeclarations(), transformDeclaration(), visit()

### Community 125 - "no-unauthorized-native-controls.js"
Cohesion: 0.33
Nodes (8): create(), getCreateElementTag(), reportNativeElement(), getEnclosingFunctionName(), getJSXAttributeValue(), getStringLiteral(), hasCanonicalOwnership(), nativeControlNames

### Community 126 - "vitest"
Cohesion: 0.11
Nodes (10): @testing-library/react, @testing-library/user-event, vitest, labels, TabletResizeObserver, FileInput, FileInputProps, options (+2 more)

### Community 129 - "IMP-0016 — Modal-anchored popover layering"
Cohesion: 0.05
Nodes (39): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+31 more)

### Community 132 - "create"
Cohesion: 0.70
Nodes (4): create(), checkExportedDeclaration(), checkInterfaceProperties(), hasDocumentation()

### Community 138 - "Agent instruction governance"
Cohesion: 0.50
Nodes (4): Agent instruction governance, Enforcement, Inheritance and ownership, Maintenance and review

### Community 139 - "Button"
Cohesion: 0.20
Nodes (10): FilterChip(), FilterChipGroup(), FilterChipGroupProps, FilterChipProps, FilterCount(), FilterCountProps, FilterPopover(), FilterPopoverProps (+2 more)

### Community 140 - "Select"
Cohesion: 0.30
Nodes (14): findEnabledIndex(), isSelectGroup(), renderOptionContent(), Select(), closeListbox(), handleTriggerKeyDown(), handleTypeahead(), initialActiveIndex() (+6 more)

### Community 141 - "select.component.tsx"
Cohesion: 0.30
Nodes (8): loadingPlaceholderWidths, SelectEntry, themeOptions, SelectGroup, SelectItem, SelectOption, SelectOptionRenderState, SelectProps

### Community 142 - "switch.component.tsx"
Cohesion: 0.33
Nodes (4): 18. Public API and Contract Changes, Switch, SwitchProps, TextInputType

### Community 143 - "Nex UI capability inventory"
Cohesion: 0.40
Nodes (5): Current public catalog, Nex UI capability inventory, Readiness and verification gaps, Required capabilities not supplied as public generic APIs, Result

### Community 144 - "Component testing"
Cohesion: 0.33
Nodes (6): Activation, Component testing, Definition of done, Implementation, Remediation, Validation

### Community 145 - "ASYNC_FEEDBACK.md"
Cohesion: 0.50
Nodes (4): Asynchronous feedback, Component contracts, Skeleton loading first, Verification

## Knowledge Gaps
- **41 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `react` connect `Select` to `theme-provider.tsx`, `command-search.component.tsx`, `devDependencies`, `package.json`, `pagination.component.tsx`, `button.component.tsx`, `multi-select.component.tsx`, `dialog.test.tsx`, `button.component.tsx`, `motion-provider.tsx`, `file-upload.component.tsx`, `vitest`, `Button`, `select.component.tsx`, `switch.component.tsx`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **Should `theme-provider.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.05824561403508772 - nodes in this community are weakly interconnected._
- **Why does `vitest` connect `vitest` to `theme-provider.tsx`, `command-search.component.tsx`, `devDependencies`, `package.json`, `check-theme-tokens.mjs`, `vitest`, `check-source-comments.mjs`, `Select`, `button.component.tsx`, `implementation-governance.mjs`, `ref_node_path`, `multi-select.component.tsx`, `dialog.test.tsx`, `motion-provider.tsx`, `ref_node_path`, `file-upload.component.tsx`, `check-governance.test.mjs`, `yaml`, `Button`, `select.component.tsx`, `switch.component.tsx`?**
  _High betweenness centrality (0.092) - this node is a cross-community bridge._
- **Should `command-search.component.tsx` be split into smaller, more focused modules?**
  _Cohesion score 0.08888888888888889 - nodes in this community are weakly interconnected._
- **Why does `scripts` connect `scripts` to `package.json`?**
  _High betweenness centrality (0.051) - this node is a cross-community bridge._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.0425531914893617 - nodes in this community are weakly interconnected._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._