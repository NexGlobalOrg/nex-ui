# Graph Report - nex-ui-39  (2026-12-29)

## Corpus Check
- 351 files · ~261,220 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .jsonc 1)

## Summary
- 2637 nodes · 4994 edges · 170 communities (138 shown, 32 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 125 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `015b2c00`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Select
- scripts
- validate-implementation-records.mjs
- compilerOptions
- Icon
- IMP-002 — Harden commit-range validation after history reset
- showcase.tsx
- button.component.tsx
- deploy
- validate-repository-governance.mjs
- IMP-001 — Engineering baseline
- IMP-000 — <descriptive title>
- react
- inputs.tsx
- IMP-004 — Adopt vendor-neutral agent assets
- affected-module-validation.mjs
- async-select.component.tsx
- README.md
- vitest
- devDependencies
- IMP-005 — Standardize skills and validation traceability
- routing.ts
- steps
- orchestrate-release.mjs
- readme.test.ts
- Button
- index.ts
- validateCommitRange
- analyze
- package.json
- Design quality requirements
- component-doc-view.tsx
- guide-pages.tsx
- SKILL_ACTIVATION.md
- validate-implementation-records.test.mjs
- IMP-003 — Standardize documentation structure and remove historical documentation accumulation
- filter-popover.component.tsx
- validate-documentation-design.mjs
- AGENTS.md
- validate-component-documentation.mjs
- stories.tsx
- popover.component.tsx
- theme-provider.tsx
- Nex UI orchestrator
- Package release governance
- validate-package-distribution.mjs
- documentation-search-index.ts
- @vitejs/plugin-react
- Project compliance audit
- motion-provider.tsx
- dropdown-menu.component.tsx
- Agent and Graphify maintenance
- source-code-documentation.md
- data-display.tsx
- validation-cache.mjs
- IMP-006 — Remove FlowGraph integration from Nex UI
- with
- Nex UI visual identity
- validate-workflow-policy.mjs
- validate-design-governance.mjs
- Quality gate integrity
- Documentation design standards
- eslint.config.mjs
- ref_node_fs
- verify-isolated-package-consumer.mjs
- Accessibility and visual quality
- finalize
- ref_node_path
- Component development
- Release process
- Implementation traceability
- documentation-model.ts
- dry_run
- env
- plan
- pnpm-workspace.yaml
- Agent governance
- Documentation standards
- Repository hygiene and Git ignore policy
- meaningful-documentation.js
- Design system
- publish
- no-unauthorized-native-controls.js
- Popover
- @testing-library/user-event
- Nex UI engineering instructions
- Showcase deployment
- Screenshot generation
- Code reviewer
- Component API reviewer
- Component implementer
- Dependency reviewer
- Design-system architect
- Documentation specialist
- ESLint specialist
- Floating overlay specialist
- Governance and release reviewer
- Native control reviewer
- External library integration
- Package distribution specialist
- Performance reviewer
- Quality-gate validator
- Requirements analyst and planner
- Security reviewer
- Software architect and reuse reviewer
- TypeScript specialist
- Accessibility and UX specialist
- Unit-test specialist
- Vendor encapsulation reviewer
- updates
- Implementation traceability
- text-area.component.tsx
- ref_node_url
- Quality gates
- resolveCommitRange
- Motion system
- Source code documentation
- IMP-007 — Adopt the permanent tool-independent engineering delivery standard
- feedback.tsx
- Component showcase
- rewrite-package-declarations.mjs
- renderFileDropzone
- Nex UI brand identity
- motion-presence.component.tsx
- documentation-typography.test.ts
- verify-showcase-artifact.mjs
- Mandatory implementation workflow
- component-architecture.md
- Nex UI design governance
- createDeferredPage
- permissions
- CHANGELOG.md
- eslint-plugin-nex-ui/package.json
- no-browser-native-validation.js
- Quality tooling
- Implementation records
- PULL_REQUEST_TEMPLATE.md
- quality
- react-dom
- exports
- create
- Asynchronous feedback
- release-please-config.json
- commitlint.config.mjs
- implementation-plan/AGENTS.md
- eslint-plugin-nex-ui/AGENTS.md
- src/AGENTS.md
- tests/AGENTS.md

## God Nodes (most connected - your core abstractions)
1. `vitest` - 81 edges
2. `Button` - 80 edges
3. `react` - 75 edges
4. `scripts` - 56 edges
5. `IMP-003 — Standardize documentation structure and remove historical documentation accumulation` - 43 edges
6. `Icon()` - 42 edges
7. `@testing-library/react` - 42 edges
8. `IMP-006 — Remove FlowGraph integration from Nex UI` - 41 edges
9. `IMP-007 — Adopt the permanent tool-independent engineering delivery standard` - 41 edges
10. `IMP-001 — Engineering baseline` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Dependency rules` --references--> `IconName`  [INFERRED]
  docs/architecture/dependency-rules.md → src/adapters/icon-adapter.tsx
- `Validation` --references--> `resolveCommitRange()`  [INFERRED]
  .agents/skills/implementation-traceability/SKILL.md → scripts/governance/validate-implementation-records.mjs
- `Hooks and CI enforcement` --references--> `resolveCommitRange()`  [INFERRED]
  docs/engineering/implementation-workflow.md → scripts/governance/validate-implementation-records.mjs
- `Canonical commands` --references--> `resolveCommitRange()`  [INFERRED]
  docs/engineering/quality-gates.md → scripts/governance/validate-implementation-records.mjs
- `Public API` --references--> `SkeletonTableColumn`  [INFERRED]
  docs/architecture/public-api.md → src/components/feedback/skeleton-composition.component.tsx

## Import Cycles
- None detected.

## Communities (170 total, 32 thin omitted)

### Community 0 - "Select"
Cohesion: 0.06
Nodes (39): PaginationStory(), SelectStory(), getPageTokens(), getTabletPageTokens(), PageToken, Pagination(), PaginationLabels, PaginationProps (+31 more)

### Community 1 - "scripts"
Cohesion: 0.04
Nodes (56): scripts, build, build:showcase, check:release, check:source-comments, check:theme, check:workflows, clean:build (+48 more)

### Community 2 - "validate-implementation-records.mjs"
Cohesion: 0.10
Nodes (35): automatedReleaseFiles, changelogCategories, createImplementationDraft(), createRecord(), escapeRegExp(), insertChangelogEntry(), isActiveStatus(), isGeneratedFooterLine() (+27 more)

### Community 3 - "compilerOptions"
Cohesion: 0.04
Nodes (46): compilerOptions, declaration, emitDeclarationOnly, noEmit, outDir, rootDir, types, extends (+38 more)

### Community 4 - "Icon"
Cohesion: 0.12
Nodes (24): CommandSearchStory(), iconComponents, IconName, IconRenderAttributes, renderIcon(), IconButtonProps, renderIconButton(), Icon() (+16 more)

### Community 5 - "IMP-002 — Harden commit-range validation after history reset"
Cohesion: 0.06
Nodes (32): 10. Impact Analysis, 12. Alternatives Considered, 13. Technical Decisions, 15. Atomic Commit Plan, 18. Public API and Contract Changes, 19. Dependencies, 1. Executive Summary, 20. Data and State Changes (+24 more)

### Community 6 - "showcase.tsx"
Cohesion: 0.09
Nodes (37): CompositionGuide(), ShowcaseCategory, ShowcaseCategoryId, OnThisPage(), OnThisPageProps, collectDocumentationOutline(), DocumentationHeading, DocumentationHeadingMeasurement (+29 more)

### Community 7 - "button.component.tsx"
Cohesion: 0.09
Nodes (17): MultiSelectStory(), buttonSizes, buttonVariants, loadingIndicatorSizes, renderButton(), ButtonContentLayout, ButtonProps, ButtonSize (+9 more)

### Community 8 - "deploy"
Cohesion: 0.05
Nodes (45): if, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+37 more)

### Community 9 - "validate-repository-governance.mjs"
Cohesion: 0.06
Nodes (48): allowedProjectOpenCodeKeys, credentialContentPatterns, credentialTextExtensions, directoryExists(), externalDirectories, fileExists(), findProjectEntries(), forbiddenIgnorePatterns (+40 more)

### Community 10 - "IMP-001 — Engineering baseline"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 11 - "IMP-000 — <descriptive title>"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 12 - "react"
Cohesion: 0.09
Nodes (13): react, @testing-library/react, FileDropzone, FileDropzoneProps, FileValidationResult, FileInput, FileInputProps, SearchInputProps (+5 more)

### Community 13 - "inputs.tsx"
Cohesion: 0.10
Nodes (33): ButtonPlayground(), IconButtonPlayground(), IconPlayground(), iconPlaygroundNames, FilterCountPlayground(), PaginationPlayground(), readPlaygroundBoolean(), readPlaygroundNumber() (+25 more)

### Community 14 - "IMP-004 — Adopt vendor-neutral agent assets"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 15 - "affected-module-validation.mjs"
Cohesion: 0.18
Nodes (24): comprehensiveRules, createAffectedValidationPlan(), expandAffectedFiles(), findUncoveredSourceFile(), getChangedFiles(), getComprehensiveReason(), getRepositoryRoot(), getRequestedMode() (+16 more)

### Community 16 - "async-select.component.tsx"
Cohesion: 0.11
Nodes (21): AsyncSelectStory(), AsyncSelect(), closePopover(), handleResultsScroll(), handleSearchKeyDown(), handleTriggerKeyDown(), loadNextPage(), loadMorePage() (+13 more)

### Community 17 - "README.md"
Cohesion: 0.06
Nodes (27): Contributing, Dependency rules, Implemented and planned, Package architecture, Independent project development, Package build, Dependency registry, Automated vs semantic validation (+19 more)

### Community 18 - "vitest"
Cohesion: 0.11
Nodes (5): interactiveElements, pluginRoot, eslint, @typescript-eslint/parser, vitest

### Community 19 - "devDependencies"
Cohesion: 0.05
Nodes (36): devDependencies, @commitlint/config-conventional@21.3.0, dependency-cruiser@18.9.1, eslint@9.39.5, husky@9.1.7, parse5@8.1.1, prettier@3.10.3, react@18.3.1 (+28 more)

### Community 20 - "IMP-005 — Standardize skills and validation traceability"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 21 - "routing.ts"
Cohesion: 0.18
Nodes (22): buildDocumentationSearchIndex(), buildShowcaseHref(), getShowcaseAssetPath(), getShowcaseBasePath(), getShowcaseCategoryPath(), getShowcaseComponentPath(), getShowcaseGuidePath(), getShowcaseHomePath() (+14 more)

### Community 22 - "steps"
Cohesion: 0.06
Nodes (31): concurrency, cancel-in-progress, group, BASE_SHA, DEFAULT_BRANCH, HEAD_SHA, PR_BODY, PR_TITLE (+23 more)

### Community 23 - "orchestrate-release.mjs"
Cohesion: 0.14
Nodes (21): semver@7.8.6, release-please, semver, assertReleaseAdvancesBaseline(), createReleaseManifest(), finalizeRelease(), isVersionPublished(), planRelease() (+13 more)

### Community 24 - "readme.test.ts"
Cohesion: 0.09
Nodes (30): allowedReadmeTags, collectMarkdownFiles(), excludedMarkdownDirectories, expectedNavAnchors, extractHeadingSlugs(), extractLocalReferences(), headingSlug(), ImageDimensions (+22 more)

### Community 25 - "Button"
Cohesion: 0.09
Nodes (31): ToastExample(), ToastPlayground(), motionDocs, MotionPresencePlayground(), MotionProviderExample(), MotionProviderPlayground(), AlertDialogExample(), AlertDialogPlayground() (+23 more)

### Community 26 - "index.ts"
Cohesion: 0.10
Nodes (25): BadgeProps, BadgeVariant, DataTableColumn, DataTableLoading, DataTableProps, DataTableSort, DataTableAlignment, dataTableColumnAlignments (+17 more)

### Community 27 - "validateCommitRange"
Cohesion: 0.21
Nodes (17): 11. Architecture and Design, 14. Implementation Strategy, 16. Detailed Implementation, 17. Affected Files and Modules, 28. Unit Testing Strategy, 3. Problem Statement, 7. Requirements, 9. Existing Implementation Analysis (+9 more)

### Community 28 - "analyze"
Cohesion: 0.07
Nodes (27): name, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 29 - "package.json"
Cohesion: 0.06
Nodes (34): author, name, url, bugs, url, dependencies, @floating-ui/react@0.27.20, lucide-react@0.468.0 (+26 more)

### Community 30 - "Design quality requirements"
Cohesion: 0.07
Nodes (27): Accent color restraint, Acceptable and unacceptable compositions, Acceptable composition, AI-generated UI anti-patterns, Button variants and action hierarchy, Cards, tables, lists and containers, Component dimensions, Composition rules (+19 more)

### Community 31 - "component-doc-view.tsx"
Cohesion: 0.14
Nodes (19): ApiPropertyColumn, ApiPropertyColumnId, apiPropertyColumns, ApiPropertyRow(), ApiPropertyTable(), ApiPropertyTableProps, isComplexDocumentationType(), summarizeDocumentationType() (+11 more)

### Community 32 - "guide-pages.tsx"
Cohesion: 0.17
Nodes (21): DocumentationCodeLanguage, DocumentationCodeLine, DocumentationCodeToken, getDocumentationCodeLanguageLabel(), highlightDocumentationCode(), languageAliases, languageConfigurations, languageLabels (+13 more)

### Community 33 - "SKILL_ACTIVATION.md"
Cohesion: 0.18
Nodes (4): Skill-system instructions, Nex UI skill catalog, Lifecycle activation, Skill activation matrix

### Community 34 - "validate-implementation-records.test.mjs"
Cohesion: 0.23
Nodes (12): changelogEntryIds(), implementationReferences(), parseSquashCommitSections(), addLaterRecord(), createGitHarness(), recordContent(), twoRecordContext(), validHarness() (+4 more)

### Community 35 - "IMP-003 — Standardize documentation structure and remove historical documentation accumulation"
Cohesion: 0.05
Nodes (43): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+35 more)

### Community 36 - "filter-popover.component.tsx"
Cohesion: 0.13
Nodes (16): FilterChipsExample(), CheckboxGroupExample(), FilterPopoverStory(), FilterChip(), FilterChipGroup(), FilterChipGroupProps, FilterChipProps, FilterCount() (+8 more)

### Community 37 - "validate-documentation-design.mjs"
Cohesion: 0.20
Nodes (20): collectDeclarations(), documentationDesignPaths, hasDeclaration(), inspectCompleteness(), inspectContentSeparation(), inspectDocumentationDesign(), inspectManualReviewBoundary(), inspectMinimalistComposition() (+12 more)

### Community 38 - "AGENTS.md"
Cohesion: 0.23
Nodes (5): Canonical documentation, Component inventory, Responsive component development, Verification follow-up, Component ownership

### Community 39 - "validate-component-documentation.mjs"
Cohesion: 0.20
Nodes (20): buildComponentReferenceEntry(), collectDocumentationEntries(), collectPackageExports(), collectPublicComponentExports(), extractPropsMembers(), findObjectProperty(), formatGeneratedSource(), generateComponentReference() (+12 more)

### Community 40 - "stories.tsx"
Cohesion: 0.08
Nodes (25): AlignedFieldsStory(), asyncSelectOptions, ComponentStory, placementOptions, PopoverAlignment, popoverAlignmentOptions, PopoverCorner, popoverCorners (+17 more)

### Community 41 - "popover.component.tsx"
Cohesion: 0.31
Nodes (7): FloatingLayer(), FloatingLayerAlignment, FloatingLayerPlacementStrategy, FloatingLayerProps, FloatingLayerSide, toPlacement(), PopoverProps

### Community 42 - "theme-provider.tsx"
Cohesion: 0.06
Nodes (56): Design tokens, Measurable visual standards, Token architecture, Typography roles, Theme architecture, Theme customization, Capabilities, Design tokens and customization (+48 more)

### Community 43 - "Nex UI orchestrator"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Nex UI orchestrator, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 44 - "Package release governance"
Cohesion: 0.17
Nodes (12): Activation, Definition of done, Delivery-state evidence, Evidence, Implementation, Package release governance, Prerequisites, Prohibited patterns (+4 more)

### Community 45 - "validate-package-distribution.mjs"
Cohesion: 0.15
Nodes (16): allowedExactPackedFiles, allowedProductionPatterns, forbiddenPackedPatterns, inspectPackedFileSet(), isAllowedPackedFile(), packageRoot, readPackedFile(), referencesNpmRegistry() (+8 more)

### Community 46 - "documentation-search-index.ts"
Cohesion: 0.16
Nodes (18): DocumentationSearch(), DocumentationSearchProps, DocumentationSearchResultMetadata, createExcerpt(), createSectionEntries(), DocumentationSearchEntry, documentationSearchIndex, DocumentationSearchKind (+10 more)

### Community 47 - "@vitejs/plugin-react"
Cohesion: 0.33
Nodes (4): vite@7.3.8, @vitejs/plugin-react@5.2.0, vite, @vitejs/plugin-react

### Community 48 - "Project compliance audit"
Cohesion: 0.17
Nodes (12): Activation, Definition of done, Evidence, Implementation, Prerequisites, Prohibited patterns, Project compliance audit, Related skills (+4 more)

### Community 49 - "motion-provider.tsx"
Cohesion: 0.16
Nodes (16): Accessibility and ownership, Motion system, Public API, Semantic tokens, Verification, getServerPreference(), getSystemPreference(), MotionPreference (+8 more)

### Community 50 - "dropdown-menu.component.tsx"
Cohesion: 0.17
Nodes (16): DropdownMenuStory(), DropdownMenu(), handleClose(), handleSelect(), updateOpen(), DropdownMenuContent(), DropdownMenuContentProps, DropdownMenuProps (+8 more)

### Community 51 - "Agent and Graphify maintenance"
Cohesion: 0.18
Nodes (11): Activation, Agent and Graphify maintenance, Definition of done, Evidence, Implementation, Prerequisites, Prohibited patterns, Related skills (+3 more)

### Community 53 - "data-display.tsx"
Cohesion: 0.07
Nodes (28): compositionColumns, CompositionDocument, compositionRows, formatCompositionRange(), ProductCompositionExample(), BadgePlayground(), dataDisplayDocs, dataTableColumns (+20 more)

### Community 54 - "validation-cache.mjs"
Cohesion: 0.25
Nodes (6): cacheDefinitions, hashValidationInputs(), packageRoot, resolveValidationCachePath(), runCli(), temporaryDirectories

### Community 55 - "IMP-006 — Remove FlowGraph integration from Nex UI"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 56 - "with"
Cohesion: 0.20
Nodes (16): steps, steps, steps, steps, id, if, name, run (+8 more)

### Community 57 - "Nex UI visual identity"
Cohesion: 0.13
Nodes (15): Acceptable and unacceptable examples, Acceptable examples, Approved visual language, Core visual principles, Interaction and focus, Light and dark themes, Nex UI visual identity, Radii, borders, and density (+7 more)

### Community 58 - "validate-workflow-policy.mjs"
Cohesion: 0.53
Nodes (3): inspectWorkflows(), main(), validateWorkflowSource()

### Community 59 - "validate-design-governance.mjs"
Cohesion: 0.24
Nodes (11): countHeading(), designGovernancePaths, inspectDesignGovernance(), inspectReferencePhrases(), inspectRequiredSections(), requiredCompositionSections, requiredDocumentationDesignSections, requiredReferencePhrases (+3 more)

### Community 60 - "Quality gate integrity"
Cohesion: 0.15
Nodes (13): Activation, Definition of done, Evidence, Implementation, Lifecycle quality evidence, Prerequisites, Prohibited patterns, Quality gate integrity (+5 more)

### Community 61 - "Documentation design standards"
Cohesion: 0.15
Nodes (13): Accessible light and dark themes, Automated validation boundaries, Complete component documentation, Content separation and code presentation, Documentation design standards, Manual visual review, Minimalist visual composition, Padding, alignment, and table rules (+5 more)

### Community 62 - "eslint.config.mjs"
Cohesion: 0.15
Nodes (12): jsdocRules, relativeImportRestriction, relativeImportSyntaxRestrictions, testControlRestrictions, @eslint/js@9.39.5, eslint-plugin-jsdoc@65.3.16, globals@17.15.1, typescript-eslint@8.77.0 (+4 more)

### Community 63 - "ref_node_fs"
Cohesion: 0.19
Nodes (11): postcss@8.5.35, postcss, findCssFiles(), findTokenCycles(), visit(), getColorTokens(), getCustomProperties(), inspectThemeTokens() (+3 more)

### Community 64 - "verify-isolated-package-consumer.mjs"
Cohesion: 0.32
Nodes (11): createPackageArchive(), getPackageRoot(), listFiles(), readRegistryToken(), readRegistryVersion(), runCommand(), verifyBuiltStylesheet(), verifyConsumer() (+3 more)

### Community 65 - "Accessibility and visual quality"
Cohesion: 0.17
Nodes (12): Accessibility and visual quality, Activation, Definition of done, Evidence, Implementation, Prerequisites, Prohibited patterns, Related skills (+4 more)

### Community 66 - "finalize"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, if, needs, runs-on, timeout-minutes, jobs (+3 more)

### Community 67 - "ref_node_path"
Cohesion: 0.26
Nodes (10): collectComments(), collectHtmlComments(), collectShellComments(), getShellQuoteState(), ignoredDirectories, inspectSourceComments(), listSourceFiles(), runCheck() (+2 more)

### Community 68 - "Component development"
Cohesion: 0.06
Nodes (33): Activation, Component development, Definition of done, Evidence, Implementation, Prerequisites, Prohibited patterns, Related skills (+25 more)

### Community 69 - "Release process"
Cohesion: 0.20
Nodes (10): Authentication and package access, Manual dry run, Ordered pipeline, Permanent governance rules, Publication verification, Release process, Release pull requests and protected main, Release verification checklist (+2 more)

### Community 70 - "Implementation traceability"
Cohesion: 0.15
Nodes (13): Changelog, Commit policy, Configuration ownership, GitHub multi-commit squash messages, Implementation traceability, Lifecycle evidence and sequencing, Mandatory workflow, Pull requests and squash merges (+5 more)

### Community 71 - "documentation-model.ts"
Cohesion: 0.11
Nodes (31): actionsDocs, clampNumber(), ComponentPlayground(), resetToDefaults(), ComponentPlaygroundProps, getSystemColorScheme(), isPlaygroundThemePreference(), isPlaygroundViewport() (+23 more)

### Community 72 - "dry_run"
Cohesion: 0.20
Nodes (10): default, description, required, type, dry_run, on, push, workflow_dispatch (+2 more)

### Community 73 - "env"
Cohesion: 0.18
Nodes (11): BASE_SHA, DEFAULT_BRANCH, GH_TOKEN, GITHUB_TOKEN, HEAD_SHA, RELEASE_BASELINE, RELEASE_DRY_RUN, RELEASE_PR_BRANCH (+3 more)

### Community 74 - "plan"
Cohesion: 0.20
Nodes (10): plan, baseline, has_release, tag_name, version, if, needs, outputs (+2 more)

### Community 75 - "pnpm-workspace.yaml"
Cohesion: 0.29
Nodes (6): allowBuilds, esbuild, minimumReleaseAgeExclude, overrides, rollup, packages

### Community 76 - "Agent governance"
Cohesion: 0.22
Nodes (9): Activation matrix, Agent governance, Complexity and capability ownership, Discovery and boundaries, Enforcement, Inheritance and ownership, Maintenance and review, Permissions and handoffs (+1 more)

### Community 77 - "Documentation standards"
Cohesion: 0.22
Nodes (9): Automated validation, Badges and navigation, Documentation maintenance, Documentation standards, Manual review, README content and writing, README identity block, Scope and authority (+1 more)

### Community 78 - "Repository hygiene and Git ignore policy"
Cohesion: 0.22
Nodes (9): Artifact ownership and retention, Environment and credentials, Generated files and package distribution, Graphify and agent knowledge, Ownership, Repository hygiene and Git ignore policy, Reviewing ignore changes, Standalone structure enforcement (+1 more)

### Community 79 - "meaningful-documentation.js"
Cohesion: 0.31
Nodes (4): readFollowingDeclarationName(), repeatsDeclarationName(), splitNameWords(), stripGenericPrefix()

### Community 80 - "Design system"
Cohesion: 0.17
Nodes (11): Activation, Definition of done, Design system, Evidence, Implementation, Prerequisites, Prohibited patterns, Related skills (+3 more)

### Community 81 - "publish"
Cohesion: 0.22
Nodes (9): NODE_AUTH_TOKEN, publish, packages, env, if, needs, permissions, runs-on (+1 more)

### Community 82 - "no-unauthorized-native-controls.js"
Cohesion: 0.33
Nodes (8): create(), getCreateElementTag(), reportNativeElement(), getEnclosingFunctionName(), getJSXAttributeValue(), getStringLiteral(), hasCanonicalOwnership(), nativeControlNames

### Community 83 - "Popover"
Cohesion: 0.21
Nodes (13): PopoverStory(), cleanupCallbacks, createAnchor(), mockBox(), mockRect(), overrideProperty(), PositionedPopoverOptions, renderPositionedPopover() (+5 more)

### Community 84 - "@testing-library/user-event"
Cohesion: 0.12
Nodes (8): @testing-library/user-event, bootstrapShowcase(), Showcase(), renderDocumentation(), renderShowcaseAt(), originalScrollIntoView, renderShowcaseAt(), TestResizeObserver

### Community 85 - "Nex UI engineering instructions"
Cohesion: 0.25
Nodes (8): Agent execution obligations, Design and visual quality, Implementation and documentation, Nex UI engineering instructions, Permanent delivery standard, Purpose and architecture, Validation and governance, Zero validation suppression policy

### Community 86 - "Showcase deployment"
Cohesion: 0.25
Nodes (8): Artifact verification, Base path and routing, GitHub Actions workflow, Production build, Repository configuration, Showcase deployment, Validation, Validation

### Community 87 - "Screenshot generation"
Cohesion: 0.25
Nodes (7): Capture procedure, Current assets, Optimize and save assets, Prerequisites and launch, Review checklist, Screenshot generation, Update references and validate

### Community 88 - "Code reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Code reviewer, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 89 - "Component API reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Component API reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 90 - "Component implementer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Component implementer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 91 - "Dependency reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Dependency reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 92 - "Design-system architect"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Design-system architect, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 93 - "Documentation specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Documentation specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 94 - "ESLint specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, ESLint specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 95 - "Floating overlay specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Floating overlay specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 96 - "Governance and release reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Governance and release reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 97 - "Native control reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Native control reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 98 - "External library integration"
Cohesion: 0.17
Nodes (11): Activation, Definition of done, Evidence, External library integration, Implementation, Prerequisites, Prohibited patterns, Related skills (+3 more)

### Community 99 - "Package distribution specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Package distribution specialist, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 100 - "Performance reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Performance reviewer, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 101 - "Quality-gate validator"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Quality-gate validator, Skills and canonical sources

### Community 102 - "Requirements analyst and planner"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Requirements analyst and planner, Skills and canonical sources

### Community 103 - "Security reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Security reviewer, Skills and canonical sources

### Community 104 - "Software architect and reuse reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Software architect and reuse reviewer

### Community 105 - "TypeScript specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, TypeScript specialist

### Community 106 - "Accessibility and UX specialist"
Cohesion: 0.25
Nodes (7): Accessibility and UX specialist, Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

### Community 107 - "Unit-test specialist"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Unit-test specialist

### Community 108 - "Vendor encapsulation reviewer"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources, Vendor encapsulation reviewer

### Community 109 - "updates"
Cohesion: 0.25
Nodes (7): interval, updates, directory, open-pull-requests-limit, package-ecosystem, schedule, version

### Community 110 - "Implementation traceability"
Cohesion: 0.17
Nodes (12): Activation, Definition of done, Evidence, Implementation, Implementation traceability, Lifecycle evidence, Prerequisites, Prohibited patterns (+4 more)

### Community 111 - "text-area.component.tsx"
Cohesion: 0.39
Nodes (6): applyRowBounds(), countCharacters(), measureVerticalMetrics(), normalizeRowCount(), renderTextArea(), TextAreaProps

### Community 112 - "ref_node_url"
Cohesion: 0.21
Nodes (7): allowedScriptDirectories, inspectScriptOrganization(), main(), requiresReference(), validateScriptOrganization(), validateScriptPath(), getShowcasePagesFallbackPlugin()

### Community 113 - "Quality gates"
Cohesion: 0.33
Nodes (6): Affected-module validation, Canonical commands, Canonical lint responsibilities, Code quality policy, Quality gates, Zero suppressions

### Community 114 - "resolveCommitRange"
Cohesion: 0.40
Nodes (10): 8. Acceptance Criteria, findMergeBaseCommit(), gitCommandFailure(), listRangeCommits(), normalizeDefaultBranch(), refExists(), resolveCommitRange(), resolveCommitSha() (+2 more)

### Community 115 - "Motion system"
Cohesion: 0.17
Nodes (11): Activation, Definition of done, Evidence, Implementation, Motion system, Prerequisites, Prohibited patterns, Related skills (+3 more)

### Community 116 - "Source code documentation"
Cohesion: 0.18
Nodes (11): Activation, Definition of done, Evidence, Implementation, Prerequisites, Prohibited patterns, Related skills, Remediation (+3 more)

### Community 117 - "IMP-007 — Adopt the permanent tool-independent engineering delivery standard"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 118 - "feedback.tsx"
Cohesion: 0.15
Nodes (24): Public API, CircularProgressPlayground(), LoadingStatePlayground(), SkeletonGridPlayground(), SkeletonPlayground(), SkeletonRegionPlayground(), skeletonTableColumns, SkeletonTablePlayground() (+16 more)

### Community 119 - "Component showcase"
Cohesion: 0.29
Nodes (7): Component collection, Component showcase, Data tables and pagination, Design tokens, Overlays and menus, Responsive components, Skeleton loading

### Community 120 - "rewrite-package-declarations.mjs"
Cohesion: 0.38
Nodes (6): declarationsRoot, packageRoot, resolvePublicSpecifier(), rewriteDeclarations(), transformDeclaration(), visit()

### Community 121 - "renderFileDropzone"
Cohesion: 0.38
Nodes (4): renderFileDropzone(), handleChange(), handleDrop(), reportFiles()

### Community 122 - "Nex UI brand identity"
Cohesion: 0.33
Nodes (6): Assets, Concept review, Nex UI brand identity, Package boundaries, Selected direction, Usage rules

### Community 123 - "motion-presence.component.tsx"
Cohesion: 0.27
Nodes (8): MotionPresencePreset, MotionPresenceProps, MotionPresenceRenderState, getExitDuration(), MotionPresencePhase, MotionPresenceState, parseCssTime(), useMotionPresence()

### Community 125 - "verify-showcase-artifact.mjs"
Cohesion: 0.31
Nodes (5): main(), referencedAssetPaths(), requiredRootFiles, directories, verifyShowcaseArtifact()

### Community 126 - "Mandatory implementation workflow"
Cohesion: 0.25
Nodes (8): Applicability by change type, Evidence and completion, Hooks and CI enforcement, Lifecycle states and evidence, Mandatory implementation workflow, Permanent tool-independent delivery standard, Prohibited behavior, Required sequence

### Community 128 - "Nex UI design governance"
Cohesion: 0.67
Nodes (3): Canonical references, Nex UI design governance, Ownership

### Community 133 - "permissions"
Cohesion: 0.47
Nodes (6): permissions, actions, contents, issues, pull-requests, permissions

### Community 134 - "CHANGELOG.md"
Cohesion: 0.20
Nodes (5): Added, Changed, Changelog, Fixed, [Unreleased]

### Community 135 - "eslint-plugin-nex-ui/package.json"
Cohesion: 0.33
Nodes (5): exports, name, private, type, version

### Community 137 - "Quality tooling"
Cohesion: 0.33
Nodes (5): Lifecycle governance, Organization and naming, Quality tooling, Structural checks, Tooling ownership categories

### Community 139 - "Implementation records"
Cohesion: 0.33
Nodes (6): Changelog and commit linkage, Identifier and filename rules, Implementation records, Lifecycle, Scope of active history, Sequencing and remediation

### Community 145 - "PULL_REQUEST_TEMPLATE.md"
Cohesion: 0.33
Nodes (5): Change, Implementation traceability, Independent review and merge ownership, Release impact, Validation evidence

### Community 146 - "quality"
Cohesion: 0.40
Nodes (5): quality, if, permissions, runs-on, timeout-minutes

### Community 147 - "react-dom"
Cohesion: 0.40
Nodes (5): react-dom@18.3.1, peerDependencies, react@^18.3.1, react-dom@^18.3.1, react-dom

### Community 148 - "exports"
Cohesion: 0.40
Nodes (5): exports, ./styles.css, ./theme-tokens, import, types

### Community 149 - "create"
Cohesion: 0.70
Nodes (4): create(), checkExportedDeclaration(), checkInterfaceProperties(), hasDocumentation()

### Community 151 - "Asynchronous feedback"
Cohesion: 0.50
Nodes (4): Asynchronous feedback, Component contracts, Skeleton loading first, Verification

### Community 156 - "release-please-config.json"
Cohesion: 0.50
Nodes (3): always-update, packages, $schema

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Select`, `Icon`, `showcase.tsx`, `button.component.tsx`, `validate-repository-governance.mjs`, `react`, `affected-module-validation.mjs`, `async-select.component.tsx`, `devDependencies`, `routing.ts`, `orchestrate-release.mjs`, `readme.test.ts`, `Button`, `index.ts`, `package.json`, `component-doc-view.tsx`, `validate-implementation-records.test.mjs`, `filter-popover.component.tsx`, `validate-documentation-design.mjs`, `validate-component-documentation.mjs`, `stories.tsx`, `theme-provider.tsx`, `validate-package-distribution.mjs`, `@vitejs/plugin-react`, `motion-provider.tsx`, `dropdown-menu.component.tsx`, `data-display.tsx`, `validation-cache.mjs`, `validate-workflow-policy.mjs`, `validate-design-governance.mjs`, `ref_node_fs`, `verify-isolated-package-consumer.mjs`, `ref_node_path`, `documentation-model.ts`, `Popover`, `@testing-library/user-event`, `ref_node_url`, `feedback.tsx`, `motion-presence.component.tsx`, `documentation-typography.test.ts`, `verify-showcase-artifact.mjs`?**
  _High betweenness centrality (0.139) - this node is a cross-community bridge._
- **Should `Select` be split into smaller, more focused modules?**
  _Cohesion score 0.05649717514124294 - nodes in this community are weakly interconnected._
- **Why does `Capabilities` connect `theme-provider.tsx` to `README.md`?**
  _High betweenness centrality (0.111) - this node is a cross-community bridge._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.03571428571428571 - nodes in this community are weakly interconnected._
- **Why does `react` connect `react` to `Select`, `Icon`, `showcase.tsx`, `button.component.tsx`, `inputs.tsx`, `async-select.component.tsx`, `devDependencies`, `Button`, `index.ts`, `package.json`, `component-doc-view.tsx`, `guide-pages.tsx`, `filter-popover.component.tsx`, `stories.tsx`, `popover.component.tsx`, `theme-provider.tsx`, `documentation-search-index.ts`, `motion-provider.tsx`, `dropdown-menu.component.tsx`, `data-display.tsx`, `documentation-model.ts`, `Popover`, `text-area.component.tsx`, `feedback.tsx`, `motion-presence.component.tsx`, `react-dom`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `validate-implementation-records.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.10317460317460317 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._