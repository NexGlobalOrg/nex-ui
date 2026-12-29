# Graph Report - nex-ui  (2026-12-29)

## Corpus Check
- 351 files · ~242,020 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .jsonc 1)

## Summary
- 2386 nodes · 4675 edges · 169 communities (137 shown, 32 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 103 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `5b4fd19a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Select
- scripts
- validate-implementation-records.mjs
- compilerOptions
- Icon
- readPlaygroundOption
- ShowcaseContents
- filter-popover.component.tsx
- deploy
- validate-repository-governance.mjs
- IMP-001 — Engineering baseline
- IMP-000 — <descriptive title>
- motion-provider.tsx
- inputs.tsx
- vitest
- affected-module-validation.mjs
- async-select.component.tsx
- README.md
- stories.tsx
- devDependencies
- documentation-model.ts
- routing.ts
- steps
- orchestrate-release.mjs
- readme.test.ts
- dropdown-menu.component.tsx
- index.ts
- IMP-003 — Remove FlowGraph integration from Nex UI
- analyze
- package.json
- Design quality requirements
- ref_node_fs
- guide-pages.tsx
- skills/README.md
- IMP-004 — Adopt the permanent tool-independent engineering delivery standard
- Button
- data-display.tsx
- validate-documentation-design.mjs
- AGENTS.md
- validate-component-documentation.mjs
- registry.ts
- theme-provider.tsx
- showcase.tsx
- CHANGELOG.md
- Switch
- validate-package-distribution.mjs
- documentation-search-index.ts
- Motion system
- Nex UI design governance
- author
- index.js
- ref_node_path
- ref_node_url
- Nex UI capability inventory
- with
- Nex UI visual identity
- validate-design-governance.mjs
- Documentation design standards
- eslint.config.mjs
- validate-theme-tokens.mjs
- verify-isolated-package-consumer.mjs
- finalize
- validate-source-comments.mjs
- Release process
- Implementation traceability
- dry_run
- env
- plan
- pnpm-workspace.yaml
- button.component.tsx
- Documentation standards
- Repository hygiene and Git ignore policy
- meaningful-documentation.js
- publish
- no-unauthorized-native-controls.js
- floating-positioning.test.tsx
- Showcase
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
- Nex UI orchestrator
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
- Quality gate integrity
- text-area.component.tsx
- validate-script-organization.mjs
- Nex UI agent ecosystem
- Mandatory implementation workflow
- Accessibility and visual quality
- Implementation traceability
- Package release governance
- Project compliance audit
- Component showcase
- rewrite-package-declarations.mjs
- renderFileDropzone
- Nex UI brand identity
- Agent and Graphify maintenance
- Component development
- Component testing
- Design system
- External library integration
- Frontend architecture
- Motion system
- Source code documentation
- permissions
- publishConfig
- eslint-plugin-nex-ui/package.json
- no-browser-native-validation.js
- Quality tooling
- Quality gates
- Implementation records
- PULL_REQUEST_TEMPLATE.md
- quality
- react-dom
- exports
- create
- documentation-typography.test.ts
- Asynchronous feedback
- Agent instruction governance
- SOURCE_CODE_DOCUMENTATION.md
- release-please-config.json
- Code quality policy
- commitlint.config.mjs
- DEPENDENCY_REGISTRY.md
- implementation-plan/AGENTS.md
- eslint-plugin-nex-ui/AGENTS.md
- src/AGENTS.md
- tests/AGENTS.md

## God Nodes (most connected - your core abstractions)
1. `vitest` - 81 edges
2. `Button` - 80 edges
3. `react` - 75 edges
4. `scripts` - 56 edges
5. `@testing-library/react` - 42 edges
6. `Icon()` - 42 edges
7. `IMP-001 — Engineering baseline` - 41 edges
8. `IMP-003 — Remove FlowGraph integration from Nex UI` - 41 edges
9. `IMP-004 — Adopt the permanent tool-independent engineering delivery standard` - 41 edges
10. `IMP-000 — <descriptive title>` - 41 edges

## Surprising Connections (you probably didn't know these)
- `Dependency rules` --references--> `IconName`  [INFERRED]
  docs/architecture/DEPENDENCY_RULES.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `IconName`  [INFERRED]
  docs/architecture/PUBLIC_API.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `MotionProvider()`  [INFERRED]
  docs/design/MOTION_SYSTEM.md → src/providers/motion-provider.tsx
- `Public API` --references--> `useMotionPreference()`  [INFERRED]
  docs/design/MOTION_SYSTEM.md → src/providers/motion-provider.tsx
- `Measurable visual standards` --references--> `ThemeConfiguration`  [INFERRED]
  docs/design/DESIGN_TOKENS.md → src/themes/theme-config.ts

## Import Cycles
- None detected.

## Communities (169 total, 32 thin omitted)

### Community 0 - "Select"
Cohesion: 0.07
Nodes (33): PaginationStory(), SelectStory(), getPageTokens(), getTabletPageTokens(), PageToken, Pagination(), PaginationLabels, PaginationProps (+25 more)

### Community 1 - "scripts"
Cohesion: 0.04
Nodes (56): scripts, build, build:showcase, check:release, check:source-comments, check:theme, check:workflows, clean:build (+48 more)

### Community 2 - "validate-implementation-records.mjs"
Cohesion: 0.09
Nodes (52): automatedReleaseFiles, changelogCategories, changelogEntryIds(), createImplementationDraft(), createRecord(), escapeRegExp(), getAutomatedReleaseVersion(), implementationReferences() (+44 more)

### Community 3 - "compilerOptions"
Cohesion: 0.04
Nodes (46): compilerOptions, declaration, emitDeclarationOnly, noEmit, outDir, rootDir, types, extends (+38 more)

### Community 4 - "Icon"
Cohesion: 0.07
Nodes (34): Dependency rules, CommandSearchStory(), DataTableStory(), iconComponents, IconName, IconRenderAttributes, renderIcon(), IconButton (+26 more)

### Community 5 - "readPlaygroundOption"
Cohesion: 0.15
Nodes (22): actionsDocs, ButtonPlayground(), IconButtonPlayground(), IconPlayground(), iconPlaygroundNames, FilterCountPlayground(), PaginationPlayground(), readPlaygroundBoolean() (+14 more)

### Community 6 - "ShowcaseContents"
Cohesion: 0.13
Nodes (18): OnThisPage(), OnThisPageProps, collectDocumentationOutline(), DocumentationHeading, DocumentationHeadingMeasurement, findActiveDocumentationHeading(), readDocumentationStickyOffset(), slugifyDocumentationHeading() (+10 more)

### Community 7 - "filter-popover.component.tsx"
Cohesion: 0.20
Nodes (11): FilterChipsExample(), FilterPopoverStory(), FilterChip(), FilterChipGroup(), FilterChipGroupProps, FilterChipProps, FilterCount(), FilterCountProps (+3 more)

### Community 8 - "deploy"
Cohesion: 0.05
Nodes (44): if, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+36 more)

### Community 9 - "validate-repository-governance.mjs"
Cohesion: 0.07
Nodes (42): allowedProjectOpenCodeKeys, credentialContentPatterns, credentialTextExtensions, directoryExists(), externalDirectories, fileExists(), findProjectEntries(), forbiddenIgnorePatterns (+34 more)

### Community 10 - "IMP-001 — Engineering baseline"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 11 - "IMP-000 — <descriptive title>"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 12 - "motion-provider.tsx"
Cohesion: 0.08
Nodes (32): MotionProviderExample(), MotionPresenceStory(), SplashScreenStory(), MotionPresence(), MotionPresencePreset, MotionPresenceProps, MotionPresenceRenderState, ProgressBar() (+24 more)

### Community 13 - "inputs.tsx"
Cohesion: 0.10
Nodes (22): asyncSelectPlaygroundOptions, CheckboxGroupExample(), CheckboxGroupPlayground(), checkboxGroupPlaygroundOptions, CheckboxPlayground(), FileDropzonePlayground(), FileInputPlayground(), multiSelectPlaygroundOptions (+14 more)

### Community 14 - "vitest"
Cohesion: 0.14
Nodes (10): react, @testing-library/react, @testing-library/user-event, vitest, focusableSelector, FileInputProps, RadioGroup(), RadioGroupOption (+2 more)

### Community 15 - "affected-module-validation.mjs"
Cohesion: 0.11
Nodes (30): comprehensiveRules, createAffectedValidationPlan(), expandAffectedFiles(), findUncoveredSourceFile(), getChangedFiles(), getComprehensiveReason(), getRepositoryRoot(), getRequestedMode() (+22 more)

### Community 16 - "async-select.component.tsx"
Cohesion: 0.07
Nodes (28): AsyncSelectStory(), AsyncSelect(), closePopover(), handleResultsScroll(), handleSearchKeyDown(), handleTriggerKeyDown(), loadNextPage(), loadMorePage() (+20 more)

### Community 17 - "README.md"
Cohesion: 0.07
Nodes (22): Contributing, Implemented and planned, Package architecture, Independent project development, Package build, Accessibility, Component categories, Component gallery (+14 more)

### Community 18 - "stories.tsx"
Cohesion: 0.10
Nodes (22): compositionColumns, CompositionDocument, CompositionGuide(), compositionRows, formatCompositionRange(), ProductCompositionExample(), AlignedFieldsStory(), asyncSelectOptions (+14 more)

### Community 19 - "devDependencies"
Cohesion: 0.06
Nodes (34): devDependencies, @commitlint/cli@21.3.0, @commitlint/config-conventional@21.3.0, eslint@9.39.5, jsdom@31.3.0, parse5@8.1.1, prettier@3.10.3, react@18.3.1 (+26 more)

### Community 20 - "documentation-model.ts"
Cohesion: 0.16
Nodes (21): clampNumber(), ComponentPlayground(), resetToDefaults(), ComponentPlaygroundProps, getSystemColorScheme(), isPlaygroundThemePreference(), isPlaygroundViewport(), PlaygroundControl() (+13 more)

### Community 21 - "routing.ts"
Cohesion: 0.17
Nodes (23): showcaseCategories, buildDocumentationSearchIndex(), buildShowcaseHref(), getShowcaseAssetPath(), getShowcaseBasePath(), getShowcaseCategoryPath(), getShowcaseComponentPath(), getShowcaseGuidePath() (+15 more)

### Community 22 - "steps"
Cohesion: 0.06
Nodes (31): concurrency, cancel-in-progress, group, BASE_SHA, DEFAULT_BRANCH, HEAD_SHA, PR_BODY, PR_TITLE (+23 more)

### Community 23 - "orchestrate-release.mjs"
Cohesion: 0.14
Nodes (21): semver@7.8.6, release-please, semver, assertReleaseAdvancesBaseline(), createReleaseManifest(), finalizeRelease(), isVersionPublished(), planRelease() (+13 more)

### Community 24 - "readme.test.ts"
Cohesion: 0.09
Nodes (30): allowedReadmeTags, collectMarkdownFiles(), excludedMarkdownDirectories, expectedNavAnchors, extractHeadingSlugs(), extractLocalReferences(), headingSlug(), ImageDimensions (+22 more)

### Community 25 - "dropdown-menu.component.tsx"
Cohesion: 0.10
Nodes (28): DropdownMenuStory(), PopoverStory(), FloatingLayer(), FloatingLayerAlignment, FloatingLayerPlacementStrategy, FloatingLayerProps, FloatingLayerSide, toPlacement() (+20 more)

### Community 26 - "index.ts"
Cohesion: 0.08
Nodes (48): Public API, CircularProgressPlayground(), SkeletonGridPlayground(), SkeletonPlayground(), SkeletonRegionPlayground(), skeletonTableColumns, SkeletonTablePlayground(), SkeletonTextPlayground() (+40 more)

### Community 27 - "IMP-003 — Remove FlowGraph integration from Nex UI"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 28 - "analyze"
Cohesion: 0.07
Nodes (27): name, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 29 - "package.json"
Cohesion: 0.08
Nodes (27): bugs, url, dependencies, @floating-ui/react@0.27.20, lucide-react@0.468.0, description, dependency-cruiser@18.9.1, husky@9.1.7 (+19 more)

### Community 30 - "Design quality requirements"
Cohesion: 0.07
Nodes (27): Accent color restraint, Acceptable and unacceptable compositions, Acceptable composition, AI-generated UI anti-patterns, Button variants and action hierarchy, Cards, tables, lists and containers, Component dimensions, Composition rules (+19 more)

### Community 31 - "ref_node_fs"
Cohesion: 0.08
Nodes (20): ApiPropertyColumn, ApiPropertyColumnId, apiPropertyColumns, ApiPropertyRow(), ApiPropertyTable(), ApiPropertyTableProps, isComplexDocumentationType(), summarizeDocumentationType() (+12 more)

### Community 32 - "guide-pages.tsx"
Cohesion: 0.17
Nodes (21): DocumentationCodeLanguage, DocumentationCodeLine, DocumentationCodeToken, getDocumentationCodeLanguageLabel(), highlightDocumentationCode(), languageAliases, languageConfigurations, languageLabels (+13 more)

### Community 33 - "skills/README.md"
Cohesion: 0.13
Nodes (6): Configuration ownership, Validation, Workflow automation, Skill-system instructions, Nex UI skill catalog, Skill activation matrix

### Community 34 - "IMP-004 — Adopt the permanent tool-independent engineering delivery standard"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 35 - "Button"
Cohesion: 0.15
Nodes (19): ToastExample(), ToastPlayground(), AlertDialogExample(), AlertDialogPlayground(), DialogPlayground(), PopoverPlayground(), OverlayFeedbackStory(), DialogContent() (+11 more)

### Community 36 - "data-display.tsx"
Cohesion: 0.17
Nodes (9): BadgePlayground(), dataDisplayDocs, dataTableColumns, DataTablePlayground(), dataTableRows, dataTableSkeletonColumns, paginationLabels, ShowcaseDocumentRow (+1 more)

### Community 37 - "validate-documentation-design.mjs"
Cohesion: 0.20
Nodes (20): collectDeclarations(), documentationDesignPaths, hasDeclaration(), inspectCompleteness(), inspectContentSeparation(), inspectDocumentationDesign(), inspectManualReviewBoundary(), inspectMinimalistComposition() (+12 more)

### Community 38 - "AGENTS.md"
Cohesion: 0.20
Nodes (7): Canonical documentation, Component architecture, Stable field and overlay geometry, Component inventory, Responsive audit — in progress, Responsive component development, Component ownership

### Community 39 - "validate-component-documentation.mjs"
Cohesion: 0.20
Nodes (20): buildComponentReferenceEntry(), collectDocumentationEntries(), collectPackageExports(), collectPublicComponentExports(), extractPropsMembers(), findObjectProperty(), formatGeneratedSource(), generateComponentReference() (+12 more)

### Community 40 - "registry.ts"
Cohesion: 0.13
Nodes (18): ComponentDocumentation, ComponentExample, formatSnippetAttribute(), jsxSnippet(), PlaygroundRenderProps, feedbackDocs, foundationsDocs, showcaseBrandTheme (+10 more)

### Community 41 - "theme-provider.tsx"
Cohesion: 0.05
Nodes (53): Design tokens, Measurable visual standards, Token architecture, Typography roles, Theme architecture, Theme customization, Capabilities, Design tokens and customization (+45 more)

### Community 42 - "showcase.tsx"
Cohesion: 0.16
Nodes (19): ShowcaseCategory, ShowcaseCategoryId, ResolvedShowcaseRoute, ShowcaseGuideId, CategoryCard(), handleAnchorNavigation(), isClientNavigationClick(), ShowcaseBrand() (+11 more)

### Community 43 - "CHANGELOG.md"
Cohesion: 0.29
Nodes (4): Added, Changed, Changelog, [Unreleased]

### Community 44 - "Switch"
Cohesion: 0.40
Nodes (3): SwitchPlayground(), Switch, SwitchProps

### Community 45 - "validate-package-distribution.mjs"
Cohesion: 0.16
Nodes (16): allowedExactPackedFiles, allowedProductionPatterns, forbiddenPackedPatterns, inspectPackedFileSet(), isAllowedPackedFile(), packageRoot, readPackedFile(), referencesNpmRegistry() (+8 more)

### Community 46 - "documentation-search-index.ts"
Cohesion: 0.16
Nodes (18): DocumentationSearch(), DocumentationSearchProps, DocumentationSearchResultMetadata, createExcerpt(), createSectionEntries(), DocumentationSearchEntry, documentationSearchIndex, DocumentationSearchKind (+10 more)

### Community 47 - "Motion system"
Cohesion: 0.40
Nodes (5): Accessibility and ownership, Motion system, Public API, Semantic tokens, Verification

### Community 48 - "Nex UI design governance"
Cohesion: 0.67
Nodes (3): Canonical references, Nex UI design governance, Ownership

### Community 49 - "author"
Cohesion: 0.67
Nodes (3): author, name, url

### Community 51 - "index.js"
Cohesion: 0.21
Nodes (4): interactiveElements, pluginRoot, eslint, @typescript-eslint/parser

### Community 52 - "ref_node_path"
Cohesion: 0.23
Nodes (5): main(), referencedAssetPaths(), requiredRootFiles, directories, verifyShowcaseArtifact()

### Community 53 - "ref_node_url"
Cohesion: 0.14
Nodes (8): vite@7.3.8, @vitejs/plugin-react@5.2.0, vite, @vitejs/plugin-react, inspectWorkflows(), main(), validateWorkflowSource(), getShowcasePagesFallbackPlugin()

### Community 55 - "Nex UI capability inventory"
Cohesion: 0.33
Nodes (5): Current public catalog, Nex UI capability inventory, Readiness and verification gaps, Required capabilities not supplied as public generic APIs, Result

### Community 56 - "with"
Cohesion: 0.20
Nodes (16): steps, steps, steps, steps, id, if, name, run (+8 more)

### Community 57 - "Nex UI visual identity"
Cohesion: 0.13
Nodes (15): Acceptable and unacceptable examples, Acceptable examples, Approved visual language, Core visual principles, Interaction and focus, Light and dark themes, Nex UI visual identity, Radii, borders, and density (+7 more)

### Community 59 - "validate-design-governance.mjs"
Cohesion: 0.24
Nodes (11): countHeading(), designGovernancePaths, inspectDesignGovernance(), inspectReferencePhrases(), inspectRequiredSections(), requiredCompositionSections, requiredDocumentationDesignSections, requiredReferencePhrases (+3 more)

### Community 61 - "Documentation design standards"
Cohesion: 0.15
Nodes (13): Accessible light and dark themes, Automated validation boundaries, Complete component documentation, Content separation and code presentation, Documentation design standards, Manual visual review, Minimalist visual composition, Padding, alignment, and table rules (+5 more)

### Community 62 - "eslint.config.mjs"
Cohesion: 0.15
Nodes (12): jsdocRules, relativeImportRestriction, relativeImportSyntaxRestrictions, testControlRestrictions, @eslint/js@9.39.5, eslint-plugin-jsdoc@65.3.16, globals@17.15.1, typescript-eslint@8.77.0 (+4 more)

### Community 63 - "validate-theme-tokens.mjs"
Cohesion: 0.23
Nodes (11): postcss@8.5.35, postcss, findCssFiles(), findTokenCycles(), visit(), getColorTokens(), getCustomProperties(), inspectThemeTokens() (+3 more)

### Community 64 - "verify-isolated-package-consumer.mjs"
Cohesion: 0.32
Nodes (11): createPackageArchive(), getPackageRoot(), listFiles(), readRegistryToken(), readRegistryVersion(), runCommand(), verifyBuiltStylesheet(), verifyConsumer() (+3 more)

### Community 66 - "finalize"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, if, needs, runs-on, timeout-minutes, jobs (+3 more)

### Community 67 - "validate-source-comments.mjs"
Cohesion: 0.27
Nodes (10): collectComments(), collectHtmlComments(), collectShellComments(), getShellQuoteState(), ignoredDirectories, inspectSourceComments(), listSourceFiles(), runCheck() (+2 more)

### Community 69 - "Release process"
Cohesion: 0.20
Nodes (10): Authentication and package access, Manual dry run, Ordered pipeline, Permanent governance rules, Publication verification, Release process, Release pull requests and protected main, Release verification checklist (+2 more)

### Community 70 - "Implementation traceability"
Cohesion: 0.20
Nodes (10): Changelog, Commit policy, GitHub multi-commit squash messages, Implementation traceability, Lifecycle evidence and sequencing, Mandatory workflow, Pull requests and squash merges, Record lifecycle (+2 more)

### Community 72 - "dry_run"
Cohesion: 0.20
Nodes (10): default, description, required, type, dry_run, on, push, workflow_dispatch (+2 more)

### Community 73 - "env"
Cohesion: 0.20
Nodes (10): BASE_SHA, GH_TOKEN, GITHUB_TOKEN, HEAD_SHA, RELEASE_BASELINE, RELEASE_DRY_RUN, RELEASE_PR_BRANCH, RELEASE_TAG (+2 more)

### Community 74 - "plan"
Cohesion: 0.20
Nodes (10): plan, baseline, has_release, tag_name, version, if, needs, outputs (+2 more)

### Community 75 - "pnpm-workspace.yaml"
Cohesion: 0.29
Nodes (6): allowBuilds, esbuild, minimumReleaseAgeExclude, overrides, rollup, packages

### Community 76 - "button.component.tsx"
Cohesion: 0.09
Nodes (18): LoadingStatePlayground(), MultiSelectStory(), buttonSizes, buttonVariants, loadingIndicatorSizes, renderButton(), ButtonContentLayout, ButtonProps (+10 more)

### Community 77 - "Documentation standards"
Cohesion: 0.22
Nodes (9): Automated validation, Badges and navigation, Documentation maintenance, Documentation standards, Manual review, README content and writing, README identity block, Scope and authority (+1 more)

### Community 78 - "Repository hygiene and Git ignore policy"
Cohesion: 0.22
Nodes (9): Artifact ownership and retention, Environment and credentials, Generated files and package distribution, Graphify and agent knowledge, Ownership, Repository hygiene and Git ignore policy, Reviewing ignore changes, Standalone structure enforcement (+1 more)

### Community 79 - "meaningful-documentation.js"
Cohesion: 0.31
Nodes (4): readFollowingDeclarationName(), repeatsDeclarationName(), splitNameWords(), stripGenericPrefix()

### Community 81 - "publish"
Cohesion: 0.22
Nodes (9): NODE_AUTH_TOKEN, publish, packages, env, if, needs, permissions, runs-on (+1 more)

### Community 82 - "no-unauthorized-native-controls.js"
Cohesion: 0.33
Nodes (8): create(), getCreateElementTag(), reportNativeElement(), getEnclosingFunctionName(), getJSXAttributeValue(), getStringLiteral(), hasCanonicalOwnership(), nativeControlNames

### Community 83 - "floating-positioning.test.tsx"
Cohesion: 0.33
Nodes (8): cleanupCallbacks, createAnchor(), mockBox(), mockRect(), overrideProperty(), PositionedPopoverOptions, renderPositionedPopover(), setViewport()

### Community 84 - "Showcase"
Cohesion: 0.15
Nodes (8): Showcase(), renderDocumentation(), getDocumentation(), renderComponentDoc(), renderShowcaseAt(), originalScrollIntoView, renderShowcaseAt(), TestResizeObserver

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

### Community 98 - "Nex UI orchestrator"
Cohesion: 0.25
Nodes (7): Activation, inputs, and outputs, Completion, escalation, and handoff, Nex UI orchestrator, Permissions and boundaries, Procedure and validation, Purpose and scope, Skills and canonical sources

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

### Community 110 - "Quality gate integrity"
Cohesion: 0.25
Nodes (8): Activation, Definition of done, Implementation, Lifecycle quality evidence, Quality gate integrity, Remediation, Tooling ownership, Validation

### Community 111 - "text-area.component.tsx"
Cohesion: 0.39
Nodes (6): applyRowBounds(), countCharacters(), measureVerticalMetrics(), normalizeRowCount(), renderTextArea(), TextAreaProps

### Community 112 - "validate-script-organization.mjs"
Cohesion: 0.46
Nodes (6): allowedScriptDirectories, inspectScriptOrganization(), main(), requiresReference(), validateScriptOrganization(), validateScriptPath()

### Community 113 - "Nex UI agent ecosystem"
Cohesion: 0.29
Nodes (6): Activation matrix, Complexity and capability ownership, Discovery and boundaries, Nex UI agent ecosystem, Permissions and handoffs, Test strategy and limitations

### Community 114 - "Mandatory implementation workflow"
Cohesion: 0.25
Nodes (8): Applicability by change type, Evidence and completion, Hooks and CI enforcement, Lifecycle states and evidence, Mandatory implementation workflow, Permanent tool-independent delivery standard, Prohibited behavior, Required sequence

### Community 115 - "Accessibility and visual quality"
Cohesion: 0.29
Nodes (7): Accessibility and visual quality, Activation, Definition of done, Implementation, Remediation, Validation, Visual quality gate

### Community 116 - "Implementation traceability"
Cohesion: 0.29
Nodes (7): Activation, Definition of done, Implementation, Implementation traceability, Lifecycle evidence, Remediation, Validation

### Community 117 - "Package release governance"
Cohesion: 0.29
Nodes (7): Activation, Definition of done, Delivery-state evidence, Implementation, Package release governance, Remediation, Validation

### Community 118 - "Project compliance audit"
Cohesion: 0.29
Nodes (7): Activation, Definition of done, Implementation, Project compliance audit, Remediation, Standalone structural enforcement, Validation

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

### Community 125 - "Agent and Graphify maintenance"
Cohesion: 0.33
Nodes (6): Activation, Agent and Graphify maintenance, Definition of done, Implementation, Remediation, Validation

### Community 126 - "Component development"
Cohesion: 0.33
Nodes (6): Activation, Component development, Definition of done, Implementation, Remediation, Validation

### Community 127 - "Component testing"
Cohesion: 0.33
Nodes (6): Activation, Component testing, Definition of done, Implementation, Remediation, Validation

### Community 128 - "Design system"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Design system, Implementation, Remediation, Validation

### Community 129 - "External library integration"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, External library integration, Implementation, Remediation, Validation

### Community 130 - "Frontend architecture"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Frontend architecture, Implementation, Remediation, Validation

### Community 131 - "Motion system"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Motion system, Remediation, Validation

### Community 132 - "Source code documentation"
Cohesion: 0.33
Nodes (6): Activation, Definition of done, Implementation, Remediation, Source code documentation, Validation

### Community 133 - "permissions"
Cohesion: 0.47
Nodes (6): permissions, actions, contents, issues, pull-requests, permissions

### Community 134 - "publishConfig"
Cohesion: 0.27
Nodes (6): publishConfig, access, registry, repository, type, url

### Community 135 - "eslint-plugin-nex-ui/package.json"
Cohesion: 0.33
Nodes (5): exports, name, private, type, version

### Community 137 - "Quality tooling"
Cohesion: 0.33
Nodes (5): Lifecycle governance, Organization and naming, Quality tooling, Structural checks, Tooling ownership categories

### Community 138 - "Quality gates"
Cohesion: 0.50
Nodes (4): Affected-module validation, Canonical commands, Canonical lint responsibilities, Quality gates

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

### Community 153 - "Agent instruction governance"
Cohesion: 0.50
Nodes (4): Agent instruction governance, Enforcement, Inheritance and ownership, Maintenance and review

### Community 156 - "release-please-config.json"
Cohesion: 0.50
Nodes (3): always-update, packages, $schema

## Knowledge Gaps
- **32 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Select`, `validate-implementation-records.mjs`, `Icon`, `ShowcaseContents`, `filter-popover.component.tsx`, `validate-repository-governance.mjs`, `motion-provider.tsx`, `inputs.tsx`, `affected-module-validation.mjs`, `async-select.component.tsx`, `stories.tsx`, `devDependencies`, `routing.ts`, `orchestrate-release.mjs`, `readme.test.ts`, `dropdown-menu.component.tsx`, `index.ts`, `package.json`, `ref_node_fs`, `Button`, `validate-documentation-design.mjs`, `registry.ts`, `theme-provider.tsx`, `Switch`, `validate-package-distribution.mjs`, `index.js`, `ref_node_path`, `ref_node_url`, `validate-design-governance.mjs`, `validate-theme-tokens.mjs`, `verify-isolated-package-consumer.mjs`, `validate-source-comments.mjs`, `button.component.tsx`, `floating-positioning.test.tsx`, `Showcase`, `validate-script-organization.mjs`, `documentation-typography.test.ts`?**
  _High betweenness centrality (0.191) - this node is a cross-community bridge._
- **Should `Select` be split into smaller, more focused modules?**
  _Cohesion score 0.06938775510204082 - nodes in this community are weakly interconnected._
- **Why does `Capabilities` connect `theme-provider.tsx` to `README.md`?**
  _High betweenness centrality (0.145) - this node is a cross-community bridge._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.03571428571428571 - nodes in this community are weakly interconnected._
- **Why does `react` connect `vitest` to `Select`, `Icon`, `ShowcaseContents`, `filter-popover.component.tsx`, `motion-provider.tsx`, `inputs.tsx`, `async-select.component.tsx`, `stories.tsx`, `devDependencies`, `documentation-model.ts`, `dropdown-menu.component.tsx`, `index.ts`, `package.json`, `ref_node_fs`, `guide-pages.tsx`, `Button`, `data-display.tsx`, `registry.ts`, `theme-provider.tsx`, `showcase.tsx`, `Switch`, `documentation-search-index.ts`, `button.component.tsx`, `text-area.component.tsx`, `react-dom`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Should `validate-implementation-records.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.08552188552188553 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._