# Graph Report - nex-ui  (2026-12-28)

## Corpus Check
- 350 files · ~248,228 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 5 file(s) not represented in the graph (top: (none) 4, .jsonc 1)

## Summary
- 2361 nodes · 4700 edges · 166 communities (132 shown, 34 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 122 edges (avg confidence: 0.89)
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
- IMP-002 — Harden commit-range validation after history reset
- showcase.tsx
- Button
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
- validateCommitRange
- analyze
- package.json
- Design quality requirements
- component-doc-view.tsx
- guide-pages.tsx
- IMPLEMENTATION_WORKFLOW.md
- validate-implementation-records.test.mjs
- ThemeProvider
- data-display.tsx
- validate-documentation-design.mjs
- AGENTS.md
- validate-component-documentation.mjs
- theme-switcher.component.tsx
- theme-preference.ts
- theme-config.ts
- theme-provider.tsx
- Showcase
- validate-package-distribution.mjs
- documentation-search-index.ts
- @vitejs/plugin-react
- applyInitialTheme
- Nex UI design governance
- index.js
- verify-showcase-artifact.mjs
- ref_node_path
- theme-provider.test.tsx
- design/COMPONENT_INVENTORY.md
- with
- Nex UI visual identity
- ref_node_fs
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
- Documentation standards
- Repository hygiene and Git ignore policy
- meaningful-documentation.js
- publish
- no-unauthorized-native-controls.js
- floating-positioning.test.tsx
- TestResizeObserver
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
- ref_node_url
- Nex UI agent ecosystem
- resolveCommitRange
- Accessibility and visual quality
- Implementation traceability
- Package release governance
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
- Design tokens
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
5. `Icon()` - 42 edges
6. `@testing-library/react` - 42 edges
7. `IMP-002 — Harden commit-range validation after history reset` - 41 edges
8. `IMP-001 — Engineering baseline` - 41 edges
9. `IMP-000 — <descriptive title>` - 41 edges
10. `readPlaygroundOption()` - 36 edges

## Surprising Connections (you probably didn't know these)
- `Canonical commands` --references--> `resolveCommitRange()`  [INFERRED]
  docs/engineering/QUALITY_GATES.md → scripts/governance/validate-implementation-records.mjs
- `Validation` --references--> `resolveCommitRange()`  [INFERRED]
  .github/skills/implementation-traceability/SKILL.md → scripts/governance/validate-implementation-records.mjs
- `Measurable visual standards` --references--> `ThemeConfiguration`  [INFERRED]
  docs/design/DESIGN_TOKENS.md → src/themes/theme-config.ts
- `Hooks and CI enforcement` --references--> `resolveCommitRange()`  [INFERRED]
  docs/engineering/IMPLEMENTATION_WORKFLOW.md → scripts/governance/validate-implementation-records.mjs
- `8. Acceptance Criteria` --references--> `resolveCommitRange()`  [INFERRED]
  docs/implementation-plan/002-harden-commit-range-validation-after-history-reset.md → scripts/governance/validate-implementation-records.mjs

## Import Cycles
- None detected.

## Communities (166 total, 34 thin omitted)

### Community 0 - "Select"
Cohesion: 0.06
Nodes (40): compositionColumns, CompositionDocument, compositionRows, formatCompositionRange(), ProductCompositionExample(), SelectPlayground(), PaginationStory(), SelectStory() (+32 more)

### Community 1 - "scripts"
Cohesion: 0.04
Nodes (56): scripts, build, build:showcase, check:release, check:source-comments, check:theme, check:workflows, clean:build (+48 more)

### Community 2 - "validate-implementation-records.mjs"
Cohesion: 0.11
Nodes (30): automatedReleaseFiles, changelogCategories, createImplementationDraft(), createRecord(), escapeRegExp(), insertChangelogEntry(), isActiveStatus(), isGeneratedFooterLine() (+22 more)

### Community 3 - "compilerOptions"
Cohesion: 0.04
Nodes (46): compilerOptions, declaration, emitDeclarationOnly, noEmit, outDir, rootDir, types, extends (+38 more)

### Community 4 - "Icon"
Cohesion: 0.08
Nodes (28): Dependency rules, DocumentationSearch(), CommandSearchStory(), iconComponents, IconName, IconRenderAttributes, renderIcon(), IconButtonProps (+20 more)

### Community 5 - "IMP-002 — Harden commit-range validation after history reset"
Cohesion: 0.06
Nodes (33): 10. Impact Analysis, 12. Alternatives Considered, 13. Technical Decisions, 15. Atomic Commit Plan, 16. Detailed Implementation, 18. Public API and Contract Changes, 19. Dependencies, 1. Executive Summary (+25 more)

### Community 6 - "showcase.tsx"
Cohesion: 0.08
Nodes (38): CompositionGuide(), ShowcaseCategory, ShowcaseCategoryId, OnThisPage(), OnThisPageProps, collectDocumentationOutline(), DocumentationHeading, DocumentationHeadingMeasurement (+30 more)

### Community 7 - "Button"
Cohesion: 0.15
Nodes (19): AlertDialogExample(), AlertDialogPlayground(), DialogPlayground(), overlaysDocs, PopoverPlayground(), AlignedFieldsStory(), OverlayFeedbackStory(), DialogContent() (+11 more)

### Community 8 - "deploy"
Cohesion: 0.05
Nodes (45): if, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+37 more)

### Community 9 - "validate-repository-governance.mjs"
Cohesion: 0.07
Nodes (41): allowedProjectOpenCodeKeys, credentialContentPatterns, credentialTextExtensions, directoryExists(), externalDirectories, fileExists(), findProjectEntries(), forbiddenIgnorePatterns (+33 more)

### Community 10 - "IMP-001 — Engineering baseline"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 11 - "IMP-000 — <descriptive title>"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 12 - "motion-provider.tsx"
Cohesion: 0.10
Nodes (23): MotionPresencePreset, MotionPresenceProps, MotionPresenceRenderState, ToastPosition, ToastProps, ToastVariant, getExitDuration(), MotionPresencePhase (+15 more)

### Community 13 - "inputs.tsx"
Cohesion: 0.05
Nodes (60): actionsDocs, ButtonPlayground(), IconButtonPlayground(), IconPlayground(), iconPlaygroundNames, readPlaygroundBoolean(), readPlaygroundOption(), CircularProgressPlayground() (+52 more)

### Community 14 - "vitest"
Cohesion: 0.08
Nodes (19): react, @testing-library/react, @testing-library/user-event, vitest, FileDropzonePlayground(), PageHeaderPlayground(), focusableSelector, iconNames (+11 more)

### Community 15 - "affected-module-validation.mjs"
Cohesion: 0.11
Nodes (30): comprehensiveRules, createAffectedValidationPlan(), expandAffectedFiles(), findUncoveredSourceFile(), getChangedFiles(), getComprehensiveReason(), getRepositoryRoot(), getRequestedMode() (+22 more)

### Community 16 - "async-select.component.tsx"
Cohesion: 0.08
Nodes (27): AsyncSelectStory(), AsyncSelect(), closePopover(), handleResultsScroll(), handleSearchKeyDown(), handleTriggerKeyDown(), loadNextPage(), loadMorePage() (+19 more)

### Community 17 - "README.md"
Cohesion: 0.08
Nodes (22): Contributing, Implemented and planned, Package architecture, Independent project development, Package build, Accessibility, Component categories, Component gallery (+14 more)

### Community 18 - "stories.tsx"
Cohesion: 0.09
Nodes (26): MotionProviderExample(), MotionProviderPlayground(), asyncSelectOptions, componentStories, MotionPresenceStory(), placementOptions, PopoverAlignment, popoverAlignmentOptions (+18 more)

### Community 19 - "devDependencies"
Cohesion: 0.06
Nodes (36): devDependencies, @commitlint/cli@21.3.0, @commitlint/config-conventional@21.3.0, dependency-cruiser@18.9.1, jsdom@31.3.0, parse5@8.1.1, prettier@3.10.3, react@18.3.1 (+28 more)

### Community 20 - "documentation-model.ts"
Cohesion: 0.10
Nodes (34): ComponentDocViewProps, clampNumber(), ComponentPlayground(), resetToDefaults(), ComponentPlaygroundProps, getSystemColorScheme(), isPlaygroundThemePreference(), isPlaygroundViewport() (+26 more)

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
Cohesion: 0.12
Nodes (24): DropdownMenuStory(), FloatingLayer(), FloatingLayerAlignment, FloatingLayerPlacementStrategy, FloatingLayerProps, FloatingLayerSide, toPlacement(), DropdownMenu() (+16 more)

### Community 26 - "index.ts"
Cohesion: 0.08
Nodes (44): Public API, DataTablePlayground(), SkeletonGridPlayground(), SkeletonRegionPlayground(), SkeletonStory(), BadgeProps, BadgeVariant, Card() (+36 more)

### Community 27 - "validateCommitRange"
Cohesion: 0.20
Nodes (19): 11. Architecture and Design, 14. Implementation Strategy, 28. Unit Testing Strategy, 3. Problem Statement, 7. Requirements, 9. Existing Implementation Analysis, getAutomatedReleaseVersion(), main() (+11 more)

### Community 28 - "analyze"
Cohesion: 0.07
Nodes (27): name, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 29 - "package.json"
Cohesion: 0.06
Nodes (32): author, name, url, bugs, url, dependencies, @floating-ui/react@0.27.20, lucide-react@0.468.0 (+24 more)

### Community 30 - "Design quality requirements"
Cohesion: 0.07
Nodes (27): Accent color restraint, Acceptable and unacceptable compositions, Acceptable composition, AI-generated UI anti-patterns, Button variants and action hierarchy, Cards, tables, lists and containers, Component dimensions, Composition rules (+19 more)

### Community 31 - "component-doc-view.tsx"
Cohesion: 0.14
Nodes (19): ApiPropertyColumn, ApiPropertyColumnId, apiPropertyColumns, ApiPropertyRow(), ApiPropertyTable(), ApiPropertyTableProps, isComplexDocumentationType(), summarizeDocumentationType() (+11 more)

### Community 32 - "guide-pages.tsx"
Cohesion: 0.17
Nodes (21): DocumentationCodeLanguage, DocumentationCodeLine, DocumentationCodeToken, getDocumentationCodeLanguageLabel(), highlightDocumentationCode(), languageAliases, languageConfigurations, languageLabels (+13 more)

### Community 33 - "IMPLEMENTATION_WORKFLOW.md"
Cohesion: 0.21
Nodes (5): Added, Changelog, Fixed, [Unreleased], Skill-system instructions

### Community 34 - "validate-implementation-records.test.mjs"
Cohesion: 0.23
Nodes (12): changelogEntryIds(), implementationReferences(), parseSquashCommitSections(), addLaterRecord(), createGitHarness(), recordContent(), twoRecordContext(), validHarness() (+4 more)

### Community 35 - "ThemeProvider"
Cohesion: 0.20
Nodes (10): Theme architecture, Capabilities, ThemeProviderExample(), ThemeProviderPlayground(), ThemeScopePlayground(), getSystemTheme(), restoreAttribute(), ThemeProvider() (+2 more)

### Community 36 - "data-display.tsx"
Cohesion: 0.07
Nodes (32): BadgePlayground(), dataDisplayDocs, dataTableColumns, dataTableRows, dataTableSkeletonColumns, FilterChipsExample(), FilterCountPlayground(), paginationLabels (+24 more)

### Community 37 - "validate-documentation-design.mjs"
Cohesion: 0.20
Nodes (20): collectDeclarations(), documentationDesignPaths, hasDeclaration(), inspectCompleteness(), inspectContentSeparation(), inspectDocumentationDesign(), inspectManualReviewBoundary(), inspectMinimalistComposition() (+12 more)

### Community 38 - "AGENTS.md"
Cohesion: 0.17
Nodes (6): Canonical documentation, Responsive audit — in progress, Responsive component development, Nex UI skill catalog, Skill activation matrix, Component ownership

### Community 39 - "validate-component-documentation.mjs"
Cohesion: 0.20
Nodes (20): buildComponentReferenceEntry(), collectDocumentationEntries(), collectPackageExports(), collectPublicComponentExports(), extractPropsMembers(), findObjectProperty(), formatGeneratedSource(), generateComponentReference() (+12 more)

### Community 40 - "theme-switcher.component.tsx"
Cohesion: 0.23
Nodes (9): ThemeSwitcherExample(), themeIcons, ThemeSwitcher(), ThemeSwitcherLabels, ThemeSwitcherProps, labels, ThemeSummary(), useTheme() (+1 more)

### Community 41 - "theme-preference.ts"
Cohesion: 0.27
Nodes (4): createLocalStorageThemePreferenceStorage(), isThemePreference(), localStorageThemePreferenceStorage, ThemePreferenceStorage

### Community 42 - "theme-config.ts"
Cohesion: 0.22
Nodes (15): Design tokens and customization, applyThemeToElement(), configurationKeys, parseColorOverrides(), parseElevation(), parseFocus(), parseLengthMap(), parseThemeConfiguration() (+7 more)

### Community 43 - "theme-provider.tsx"
Cohesion: 0.29
Nodes (8): Theme customization, ThemeContext, ThemeContextValue, ThemeProviderProps, ThemeScopeProps, ThemeConfiguration, ResolvedTheme, ThemePreference

### Community 44 - "Showcase"
Cohesion: 0.27
Nodes (7): Showcase(), renderDocumentation(), getDocumentation(), renderComponentDoc(), renderShowcaseAt(), originalScrollIntoView, renderShowcaseAt()

### Community 45 - "validate-package-distribution.mjs"
Cohesion: 0.16
Nodes (16): allowedExactPackedFiles, allowedProductionPatterns, forbiddenPackedPatterns, inspectPackedFileSet(), isAllowedPackedFile(), packageRoot, readPackedFile(), referencesNpmRegistry() (+8 more)

### Community 46 - "documentation-search-index.ts"
Cohesion: 0.16
Nodes (17): DocumentationSearchProps, DocumentationSearchResultMetadata, createExcerpt(), createSectionEntries(), DocumentationSearchEntry, documentationSearchIndex, DocumentationSearchKind, DocumentationSearchOptions (+9 more)

### Community 47 - "@vitejs/plugin-react"
Cohesion: 0.33
Nodes (4): vite@7.3.8, @vitejs/plugin-react@5.2.0, vite, @vitejs/plugin-react

### Community 49 - "Nex UI design governance"
Cohesion: 0.67
Nodes (3): Canonical references, Nex UI design governance, Ownership

### Community 51 - "index.js"
Cohesion: 0.18
Nodes (6): eslint@9.39.5, @typescript-eslint/parser@8.77.0, interactiveElements, pluginRoot, eslint, @typescript-eslint/parser

### Community 52 - "verify-showcase-artifact.mjs"
Cohesion: 0.31
Nodes (5): main(), referencedAssetPaths(), requiredRootFiles, directories, verifyShowcaseArtifact()

### Community 53 - "ref_node_path"
Cohesion: 0.24
Nodes (5): postcss@8.5.35, postcss, inspectWorkflows(), main(), validateWorkflowSource()

### Community 54 - "theme-provider.test.tsx"
Cohesion: 0.25
Nodes (3): createMemoryStorage(), ThemeErrorBoundary, ThemeErrorBoundaryState

### Community 55 - "design/COMPONENT_INVENTORY.md"
Cohesion: 0.12
Nodes (13): Component architecture, Stable field and overlay geometry, Current public catalog, Nex UI capability inventory, Readiness and verification gaps, Required capabilities not supplied as public generic APIs, Result, Component inventory (+5 more)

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
Cohesion: 0.29
Nodes (9): findCssFiles(), findTokenCycles(), visit(), getColorTokens(), getCustomProperties(), inspectThemeTokens(), primaryDerivedTokens, requiredSemanticColors (+1 more)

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
Cohesion: 0.18
Nodes (11): BASE_SHA, DEFAULT_BRANCH, GH_TOKEN, GITHUB_TOKEN, HEAD_SHA, RELEASE_BASELINE, RELEASE_DRY_RUN, RELEASE_PR_BRANCH (+3 more)

### Community 74 - "plan"
Cohesion: 0.20
Nodes (10): plan, baseline, has_release, tag_name, version, if, needs, outputs (+2 more)

### Community 75 - "pnpm-workspace.yaml"
Cohesion: 0.20
Nodes (9): allowBuilds, esbuild, skills, minimumReleaseAgeExclude, overrides, rollup, packages, permissions (+1 more)

### Community 77 - "Documentation standards"
Cohesion: 0.22
Nodes (9): Automated validation, Badges and navigation, Documentation maintenance, Documentation standards, Manual review, README content and writing, README identity block, Scope and authority (+1 more)

### Community 78 - "Repository hygiene and Git ignore policy"
Cohesion: 0.07
Nodes (23): Agent instruction governance, Enforcement, Inheritance and ownership, Maintenance and review, Artifact ownership and retention, Environment and credentials, Generated files and package distribution, Graphify and agent knowledge (+15 more)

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
Cohesion: 0.21
Nodes (9): createDeferredPage(), cleanupCallbacks, createAnchor(), mockBox(), mockRect(), overrideProperty(), PositionedPopoverOptions, renderPositionedPopover() (+1 more)

### Community 85 - "Nex UI engineering instructions"
Cohesion: 0.25
Nodes (8): Agent execution obligations, Design and visual quality, FlowGraph workflows, Implementation and documentation, Nex UI engineering instructions, Purpose and architecture, Validation and governance, Zero validation suppression policy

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

### Community 112 - "ref_node_url"
Cohesion: 0.21
Nodes (7): allowedScriptDirectories, inspectScriptOrganization(), main(), requiresReference(), validateScriptOrganization(), validateScriptPath(), getShowcasePagesFallbackPlugin()

### Community 113 - "Nex UI agent ecosystem"
Cohesion: 0.29
Nodes (6): Activation matrix, Complexity and capability ownership, Discovery and boundaries, Nex UI agent ecosystem, Permissions and handoffs, Test strategy and limitations

### Community 114 - "resolveCommitRange"
Cohesion: 0.15
Nodes (20): Applicability by change type, Evidence and completion, Hooks and CI enforcement, Lifecycle states and evidence, Mandatory implementation workflow, Prohibited behavior, Required sequence, 17. Affected Files and Modules (+12 more)

### Community 115 - "Accessibility and visual quality"
Cohesion: 0.29
Nodes (7): Accessibility and visual quality, Activation, Definition of done, Implementation, Remediation, Validation, Visual quality gate

### Community 116 - "Implementation traceability"
Cohesion: 0.15
Nodes (12): Affected-module validation, Canonical commands, Canonical lint responsibilities, FlowGraph workflow validation, Quality gates, Activation, Definition of done, Implementation (+4 more)

### Community 117 - "Package release governance"
Cohesion: 0.29
Nodes (7): Activation, Definition of done, Delivery-state evidence, Implementation, Package release governance, Remediation, Validation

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
Cohesion: 0.40
Nodes (4): Change, Implementation traceability, Release impact, Verification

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

### Community 152 - "Design tokens"
Cohesion: 0.50
Nodes (4): Design tokens, Measurable visual standards, Token architecture, Typography roles

### Community 156 - "release-please-config.json"
Cohesion: 0.50
Nodes (3): always-update, packages, $schema

## Knowledge Gaps
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Select`, `Icon`, `showcase.tsx`, `Button`, `validate-repository-governance.mjs`, `motion-provider.tsx`, `inputs.tsx`, `affected-module-validation.mjs`, `async-select.component.tsx`, `stories.tsx`, `devDependencies`, `documentation-model.ts`, `routing.ts`, `orchestrate-release.mjs`, `readme.test.ts`, `dropdown-menu.component.tsx`, `index.ts`, `package.json`, `component-doc-view.tsx`, `validate-implementation-records.test.mjs`, `data-display.tsx`, `validate-documentation-design.mjs`, `validate-component-documentation.mjs`, `theme-switcher.component.tsx`, `theme-preference.ts`, `theme-config.ts`, `Showcase`, `validate-package-distribution.mjs`, `@vitejs/plugin-react`, `index.js`, `verify-showcase-artifact.mjs`, `ref_node_path`, `theme-provider.test.tsx`, `ref_node_fs`, `validate-design-governance.mjs`, `validate-theme-tokens.mjs`, `verify-isolated-package-consumer.mjs`, `validate-source-comments.mjs`, `floating-positioning.test.tsx`, `ref_node_url`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **Should `Select` be split into smaller, more focused modules?**
  _Cohesion score 0.05807622504537205 - nodes in this community are weakly interconnected._
- **Why does `Capabilities` connect `ThemeProvider` to `README.md`, `theme-switcher.component.tsx`?**
  _High betweenness centrality (0.098) - this node is a cross-community bridge._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.03571428571428571 - nodes in this community are weakly interconnected._
- **Why does `react` connect `vitest` to `Select`, `Icon`, `showcase.tsx`, `Button`, `motion-provider.tsx`, `inputs.tsx`, `async-select.component.tsx`, `stories.tsx`, `devDependencies`, `documentation-model.ts`, `dropdown-menu.component.tsx`, `index.ts`, `package.json`, `component-doc-view.tsx`, `guide-pages.tsx`, `data-display.tsx`, `theme-config.ts`, `theme-provider.tsx`, `documentation-search-index.ts`, `theme-provider.test.tsx`, `text-area.component.tsx`, `react-dom`?**
  _High betweenness centrality (0.064) - this node is a cross-community bridge._
- **Should `validate-implementation-records.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.10967741935483871 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._