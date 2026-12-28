# Graph Report - nex-ui  (2026-12-28)

## Corpus Check
- 360 files · ~239,662 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 4 file(s) not represented in the graph (top: (none) 3, .jsonc 1)

## Summary
- 2579 nodes · 4901 edges · 187 communities (154 shown, 33 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 103 edges (avg confidence: 0.88)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `847187c4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Select
- scripts
- validate-implementation-records.mjs
- compilerOptions
- Icon
- feedback.tsx
- showcase.tsx
- index.ts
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
- skeleton-composition.component.tsx
- limits
- analyze
- package.json
- Design quality requirements
- component-doc-view.tsx
- guide-pages.tsx
- skills/README.md
- blocked
- limits
- data-display.tsx
- validate-documentation-design.mjs
- AGENTS.md
- validate-component-documentation.mjs
- foundations.tsx
- theme-provider.tsx
- theme-config.ts
- limits
- limits
- validate-package-distribution.mjs
- documentation-search-index.ts
- limits
- limits
- limits
- limits
- index.js
- ref_node_path
- ref_node_url
- theme-provider.test.tsx
- design/COMPONENT_INVENTORY.md
- with
- Nex UI visual identity
- validate-design-governance.mjs
- nodes
- Documentation design standards
- eslint.config.mjs
- validate-theme-tokens.mjs
- verify-isolated-package-consumer.mjs
- limits
- finalize
- validate-source-comments.mjs
- motion-presence.component.tsx
- Release process
- Implementation traceability
- Workflow automation
- dry_run
- env
- plan
- pnpm-workspace.yaml
- button.component.tsx
- Documentation standards
- Repository hygiene and Git ignore policy
- meaningful-documentation.js
- routes
- publish
- no-unauthorized-native-controls.js
- floating-positioning.test.tsx
- on-this-page.test.tsx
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
- preparation
- quality
- Agent and Graphify maintenance
- Component development
- Component testing
- Design system
- External library integration
- Frontend architecture
- Motion system
- Source code documentation
- permissions
- author
- eslint-plugin-nex-ui/package.json
- no-browser-native-validation.js
- Quality tooling
- Quality gates
- Implementation records
- completion
- routes
- lifecycle-gate
- merge
- repository-sync
- PULL_REQUEST_TEMPLATE.md
- quality
- react-dom
- exports
- create
- documentation-typography.test.ts
- Asynchronous feedback
- Design tokens
- Agent instruction governance
- SOURCE_CODE_DOCUMENTATION.md
- skills-review
- release-please-config.json
- Code quality policy
- publishConfig
- commitlint.config.mjs
- DEPENDENCY_REGISTRY.md
- implementation-plan/AGENTS.md
- eslint-plugin-nex-ui/AGENTS.md
- src/AGENTS.md
- tests/AGENTS.md

## God Nodes (most connected - your core abstractions)
1. `vitest` - 82 edges
2. `Button` - 80 edges
3. `react` - 75 edges
4. `scripts` - 56 edges
5. `@testing-library/react` - 42 edges
6. `Icon()` - 42 edges
7. `IMP-001 — Engineering baseline` - 41 edges
8. `IMP-000 — <descriptive title>` - 41 edges
9. `readPlaygroundOption()` - 36 edges
10. `readPlaygroundBoolean()` - 35 edges

## Surprising Connections (you probably didn't know these)
- `Measurable visual standards` --references--> `ThemeConfiguration`  [INFERRED]
  docs/design/DESIGN_TOKENS.md → src/themes/theme-config.ts
- `Dependency rules` --references--> `IconName`  [INFERRED]
  docs/architecture/DEPENDENCY_RULES.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `IconName`  [INFERRED]
  docs/architecture/PUBLIC_API.md → src/adapters/icon-adapter.tsx
- `Public API` --references--> `DataTableColumn`  [INFERRED]
  docs/architecture/PUBLIC_API.md → src/components/data-display/data-table.component.tsx
- `Public API` --references--> `DataTable()`  [INFERRED]
  docs/architecture/PUBLIC_API.md → src/components/data-display/data-table.component.tsx

## Import Cycles
- None detected.

## Communities (187 total, 33 thin omitted)

### Community 0 - "Select"
Cohesion: 0.05
Nodes (44): compositionColumns, CompositionDocument, CompositionGuide(), compositionRows, formatCompositionRange(), ProductCompositionExample(), SelectPlayground(), PageHeaderPlayground() (+36 more)

### Community 1 - "scripts"
Cohesion: 0.04
Nodes (56): scripts, build, build:showcase, check:release, check:source-comments, check:theme, check:workflows, clean:build (+48 more)

### Community 2 - "validate-implementation-records.mjs"
Cohesion: 0.09
Nodes (48): automatedReleaseFiles, changelogCategories, changelogEntryIds(), createImplementationDraft(), createRecord(), escapeRegExp(), getAutomatedReleaseVersion(), implementationReferences() (+40 more)

### Community 3 - "compilerOptions"
Cohesion: 0.04
Nodes (46): compilerOptions, declaration, emitDeclarationOnly, noEmit, outDir, rootDir, types, extends (+38 more)

### Community 4 - "Icon"
Cohesion: 0.09
Nodes (28): Dependency rules, CommandSearchStory(), DataTableStory(), iconComponents, IconName, IconRenderAttributes, renderIcon(), IconButton (+20 more)

### Community 5 - "feedback.tsx"
Cohesion: 0.11
Nodes (38): Public API, actionsDocs, ButtonPlayground(), IconButtonPlayground(), IconPlayground(), iconPlaygroundNames, readPlaygroundBoolean(), readPlaygroundOption() (+30 more)

### Community 6 - "showcase.tsx"
Cohesion: 0.09
Nodes (37): ShowcaseCategory, ShowcaseCategoryId, OnThisPage(), OnThisPageProps, collectDocumentationOutline(), DocumentationHeading, DocumentationHeadingMeasurement, findActiveDocumentationHeading() (+29 more)

### Community 7 - "index.ts"
Cohesion: 0.05
Nodes (34): ButtonContentLayout, BadgeProps, BadgeVariant, CardProps, DataTableProps, FilterChipGroupProps, FilterChipProps, FilterCountProps (+26 more)

### Community 8 - "deploy"
Cohesion: 0.05
Nodes (44): if, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+36 more)

### Community 9 - "validate-repository-governance.mjs"
Cohesion: 0.08
Nodes (39): credentialContentPatterns, credentialTextExtensions, directoryExists(), externalDirectories, fileExists(), findProjectEntries(), forbiddenIgnorePatterns, generatedDirectories (+31 more)

### Community 10 - "IMP-001 — Engineering baseline"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 11 - "IMP-000 — <descriptive title>"
Cohesion: 0.05
Nodes (41): 10. Impact Analysis, 11. Architecture and Design, 12. Alternatives Considered, 13. Technical Decisions, 14. Implementation Strategy, 15. Atomic Commit Plan, 16. Detailed Implementation, 17. Affected Files and Modules (+33 more)

### Community 12 - "motion-provider.tsx"
Cohesion: 0.09
Nodes (28): motionDocs, MotionPresencePlayground(), MotionProviderExample(), MotionProviderPlayground(), MotionPresenceStory(), SplashScreenStory(), MotionPresence(), ProgressBar() (+20 more)

### Community 13 - "inputs.tsx"
Cohesion: 0.07
Nodes (28): asyncSelectPlaygroundOptions, CheckboxGroupExample(), CheckboxGroupPlayground(), checkboxGroupPlaygroundOptions, CheckboxPlayground(), FileDropzonePlayground(), FileInputPlayground(), inputsDocs (+20 more)

### Community 14 - "vitest"
Cohesion: 0.11
Nodes (16): react, @testing-library/react, @testing-library/user-event, vitest, SwitchPlayground(), focusableSelector, DialogContent(), DialogHarness() (+8 more)

### Community 15 - "affected-module-validation.mjs"
Cohesion: 0.11
Nodes (30): comprehensiveRules, createAffectedValidationPlan(), expandAffectedFiles(), findUncoveredSourceFile(), getChangedFiles(), getComprehensiveReason(), getRepositoryRoot(), getRequestedMode() (+22 more)

### Community 16 - "async-select.component.tsx"
Cohesion: 0.08
Nodes (26): AsyncSelectStory(), AsyncSelect(), closePopover(), handleResultsScroll(), handleSearchKeyDown(), handleTriggerKeyDown(), loadNextPage(), loadMorePage() (+18 more)

### Community 17 - "README.md"
Cohesion: 0.06
Nodes (25): Added, Changelog, [Unreleased], Contributing, Implemented and planned, Package architecture, Independent project development, Package build (+17 more)

### Community 18 - "stories.tsx"
Cohesion: 0.10
Nodes (30): ComponentExample, ToastExample(), AlertDialogExample(), AlertDialogPlayground(), DialogPlayground(), overlaysDocs, PopoverPlayground(), resolveStoryRenderer() (+22 more)

### Community 19 - "devDependencies"
Cohesion: 0.06
Nodes (34): devDependencies, @alvarolorentedev/opencode-flowgraph@2.0.1, @commitlint/config-conventional@21.3.0, dependency-cruiser@18.9.1, husky@9.1.7, jsdom@31.3.0, parse5@8.1.1, prettier@3.10.3 (+26 more)

### Community 20 - "documentation-model.ts"
Cohesion: 0.12
Nodes (28): ComponentDocViewProps, clampNumber(), ComponentPlayground(), resetToDefaults(), ComponentPlaygroundProps, getSystemColorScheme(), isPlaygroundThemePreference(), isPlaygroundViewport() (+20 more)

### Community 21 - "routing.ts"
Cohesion: 0.14
Nodes (28): buildDocumentationSearchIndex(), componentDocumentations, buildShowcaseHref(), getShowcaseAssetPath(), getShowcaseBasePath(), getShowcaseCategoryPath(), getShowcaseComponentPath(), getShowcaseGuidePath() (+20 more)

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
Cohesion: 0.13
Nodes (23): DropdownMenuStory(), FloatingLayer(), FloatingLayerAlignment, FloatingLayerPlacementStrategy, FloatingLayerProps, FloatingLayerSide, toPlacement(), DropdownMenu() (+15 more)

### Community 26 - "skeleton-composition.component.tsx"
Cohesion: 0.12
Nodes (23): DataTablePlayground(), DataTable(), DataTableColumn, DataTableLoading, DataTableSort, getAriaSort(), getSortIndicator(), DataTableAlignment (+15 more)

### Community 27 - "limits"
Cohesion: 0.09
Nodes (27): agent, label, routes, agent, label, routes, agent, label (+19 more)

### Community 28 - "analyze"
Cohesion: 0.07
Nodes (27): name, permissions, runs-on, steps, timeout-minutes, concurrency, cancel-in-progress, group (+19 more)

### Community 29 - "package.json"
Cohesion: 0.08
Nodes (27): bugs, url, dependencies, @floating-ui/react@0.27.20, lucide-react@0.468.0, description, @commitlint/cli@21.3.0, stylelint@18.2.0 (+19 more)

### Community 30 - "Design quality requirements"
Cohesion: 0.07
Nodes (27): Accent color restraint, Acceptable and unacceptable compositions, Acceptable composition, AI-generated UI anti-patterns, Button variants and action hierarchy, Cards, tables, lists and containers, Component dimensions, Composition rules (+19 more)

### Community 31 - "component-doc-view.tsx"
Cohesion: 0.15
Nodes (18): ApiPropertyColumn, ApiPropertyColumnId, apiPropertyColumns, ApiPropertyRow(), ApiPropertyTable(), ApiPropertyTableProps, isComplexDocumentationType(), summarizeDocumentationType() (+10 more)

### Community 32 - "guide-pages.tsx"
Cohesion: 0.17
Nodes (21): DocumentationCodeLanguage, DocumentationCodeLine, DocumentationCodeToken, getDocumentationCodeLanguageLabel(), highlightDocumentationCode(), languageAliases, languageConfigurations, languageLabels (+13 more)

### Community 33 - "skills/README.md"
Cohesion: 0.16
Nodes (3): Skill-system instructions, Nex UI skill catalog, Skill activation matrix

### Community 34 - "blocked"
Cohesion: 0.12
Nodes (24): agent, label, routes, routes, routes, architecture-review, plan-review, pr-review (+16 more)

### Community 35 - "limits"
Cohesion: 0.09
Nodes (23): description, entry, limits, max_recovery_attempts, max_repeat_transitions, max_result_retries, max_steps, node_timeout_seconds (+15 more)

### Community 36 - "data-display.tsx"
Cohesion: 0.13
Nodes (15): BadgePlayground(), dataDisplayDocs, dataTableColumns, dataTableRows, dataTableSkeletonColumns, FilterChipsExample(), FilterCountPlayground(), paginationLabels (+7 more)

### Community 37 - "validate-documentation-design.mjs"
Cohesion: 0.21
Nodes (20): collectDeclarations(), documentationDesignPaths, hasDeclaration(), inspectCompleteness(), inspectContentSeparation(), inspectDocumentationDesign(), inspectManualReviewBoundary(), inspectMinimalistComposition() (+12 more)

### Community 38 - "AGENTS.md"
Cohesion: 0.23
Nodes (7): Canonical documentation, Canonical references, Nex UI design governance, Ownership, Responsive audit — in progress, Responsive component development, Component ownership

### Community 39 - "validate-component-documentation.mjs"
Cohesion: 0.20
Nodes (20): buildComponentReferenceEntry(), collectDocumentationEntries(), collectPackageExports(), collectPublicComponentExports(), extractPropsMembers(), findObjectProperty(), formatGeneratedSource(), generateComponentReference() (+12 more)

### Community 40 - "foundations.tsx"
Cohesion: 0.15
Nodes (17): Capabilities, foundationsDocs, showcaseBrandTheme, ThemeProviderExample(), ThemeProviderPlayground(), ThemeScopePlayground(), ThemeSwitcherExample(), themeIcons (+9 more)

### Community 41 - "theme-provider.tsx"
Cohesion: 0.18
Nodes (12): Theme architecture, ThemeContext, ThemeContextValue, ThemeProviderProps, ThemeScopeProps, ThemeConfiguration, createLocalStorageThemePreferenceStorage(), isThemePreference() (+4 more)

### Community 42 - "theme-config.ts"
Cohesion: 0.21
Nodes (16): Theme customization, Design tokens and customization, applyThemeToElement(), configurationKeys, parseColorOverrides(), parseElevation(), parseFocus(), parseLengthMap() (+8 more)

### Community 43 - "limits"
Cohesion: 0.10
Nodes (19): description, entry, limits, max_recovery_attempts, max_repeat_transitions, max_result_retries, max_steps, node_timeout_seconds (+11 more)

### Community 44 - "limits"
Cohesion: 0.10
Nodes (19): description, entry, limits, max_recovery_attempts, max_repeat_transitions, max_result_retries, max_steps, node_timeout_seconds (+11 more)

### Community 45 - "validate-package-distribution.mjs"
Cohesion: 0.16
Nodes (16): allowedExactPackedFiles, allowedProductionPatterns, forbiddenPackedPatterns, inspectPackedFileSet(), isAllowedPackedFile(), packageRoot, readPackedFile(), referencesNpmRegistry() (+8 more)

### Community 46 - "documentation-search-index.ts"
Cohesion: 0.16
Nodes (18): DocumentationSearch(), DocumentationSearchProps, DocumentationSearchResultMetadata, createExcerpt(), createSectionEntries(), DocumentationSearchEntry, documentationSearchIndex, DocumentationSearchKind (+10 more)

### Community 47 - "limits"
Cohesion: 0.11
Nodes (18): label, routes, workflow, description, entry, limits, max_recovery_attempts, max_repeat_transitions (+10 more)

### Community 48 - "limits"
Cohesion: 0.11
Nodes (18): label, routes, workflow, description, entry, limits, max_recovery_attempts, max_repeat_transitions (+10 more)

### Community 49 - "limits"
Cohesion: 0.11
Nodes (18): label, routes, workflow, description, entry, limits, max_recovery_attempts, max_repeat_transitions (+10 more)

### Community 50 - "limits"
Cohesion: 0.11
Nodes (18): label, routes, workflow, description, entry, limits, max_recovery_attempts, max_repeat_transitions (+10 more)

### Community 51 - "index.js"
Cohesion: 0.18
Nodes (6): eslint@9.39.5, @typescript-eslint/parser@8.77.0, interactiveElements, pluginRoot, eslint, @typescript-eslint/parser

### Community 52 - "ref_node_path"
Cohesion: 0.18
Nodes (10): main(), referencedAssetPaths(), requiredRootFiles, directories, verifyShowcaseArtifact(), collectWorkflowFindings(), execFileAsync, inspectWorkflowDefinitions() (+2 more)

### Community 53 - "ref_node_url"
Cohesion: 0.14
Nodes (8): vite@7.3.8, @vitejs/plugin-react@5.2.0, vite, @vitejs/plugin-react, inspectWorkflows(), main(), validateWorkflowSource(), getShowcasePagesFallbackPlugin()

### Community 54 - "theme-provider.test.tsx"
Cohesion: 0.13
Nodes (8): bootstrapShowcase(), applyInitialTheme(), getSystemTheme(), readInitialPreference(), createMemoryStorage(), ThemeErrorBoundary, ThemeErrorBoundaryState, ThemeValue()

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

### Community 60 - "nodes"
Cohesion: 0.14
Nodes (14): agent, label, agent, label, nodes, ci-monitor, implementation, review-integration (+6 more)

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

### Community 65 - "limits"
Cohesion: 0.17
Nodes (11): description, entry, limits, max_recovery_attempts, max_repeat_transitions, max_result_retries, max_steps, node_timeout_seconds (+3 more)

### Community 66 - "finalize"
Cohesion: 0.17
Nodes (11): concurrency, cancel-in-progress, group, if, needs, runs-on, timeout-minutes, jobs (+3 more)

### Community 67 - "validate-source-comments.mjs"
Cohesion: 0.27
Nodes (10): collectComments(), collectHtmlComments(), collectShellComments(), getShellQuoteState(), ignoredDirectories, inspectSourceComments(), listSourceFiles(), runCheck() (+2 more)

### Community 68 - "motion-presence.component.tsx"
Cohesion: 0.27
Nodes (8): MotionPresencePreset, MotionPresenceProps, MotionPresenceRenderState, getExitDuration(), MotionPresencePhase, MotionPresenceState, parseCssTime(), useMotionPresence()

### Community 69 - "Release process"
Cohesion: 0.20
Nodes (10): Authentication and package access, Manual dry run, Ordered pipeline, Permanent governance rules, Publication verification, Release process, Release pull requests and protected main, Release verification checklist (+2 more)

### Community 70 - "Implementation traceability"
Cohesion: 0.20
Nodes (10): Changelog, Commit policy, GitHub multi-commit squash messages, Implementation traceability, Lifecycle evidence and sequential delivery, Mandatory workflow, Pull requests and squash merges, Record lifecycle (+2 more)

### Community 71 - "Workflow automation"
Cohesion: 0.20
Nodes (9): Available workflows, Concurrency and state, Failure, retry, and recovery, Global prerequisites, Known limitations, Running, Validation, Workflow automation (+1 more)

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
Cohesion: 0.20
Nodes (9): allowBuilds, esbuild, skills, minimumReleaseAgeExclude, overrides, rollup, packages, permissions (+1 more)

### Community 76 - "button.component.tsx"
Cohesion: 0.27
Nodes (7): buttonSizes, buttonVariants, loadingIndicatorSizes, renderButton(), ButtonProps, ButtonSize, ButtonVariant

### Community 77 - "Documentation standards"
Cohesion: 0.22
Nodes (9): Automated validation, Badges and navigation, Documentation maintenance, Documentation standards, Manual review, README content and writing, README identity block, Scope and authority (+1 more)

### Community 78 - "Repository hygiene and Git ignore policy"
Cohesion: 0.22
Nodes (9): Artifact ownership and retention, Environment and credentials, Generated files and package distribution, Graphify and agent knowledge, Ownership, Repository hygiene and Git ignore policy, Reviewing ignore changes, Standalone structure enforcement (+1 more)

### Community 79 - "meaningful-documentation.js"
Cohesion: 0.31
Nodes (4): readFollowingDeclarationName(), repeatsDeclarationName(), splitNameWords(), stripGenericPrefix()

### Community 80 - "routes"
Cohesion: 0.22
Nodes (9): post-merge, agent, label, routes, corrective_required, infrastructure_blocked, permission_blocked, unrecoverable (+1 more)

### Community 81 - "publish"
Cohesion: 0.22
Nodes (9): NODE_AUTH_TOKEN, publish, packages, env, if, needs, permissions, runs-on (+1 more)

### Community 82 - "no-unauthorized-native-controls.js"
Cohesion: 0.33
Nodes (8): create(), getCreateElementTag(), reportNativeElement(), getEnclosingFunctionName(), getJSXAttributeValue(), getStringLiteral(), hasCanonicalOwnership(), nativeControlNames

### Community 83 - "floating-positioning.test.tsx"
Cohesion: 0.33
Nodes (8): cleanupCallbacks, createAnchor(), mockBox(), mockRect(), overrideProperty(), PositionedPopoverOptions, renderPositionedPopover(), setViewport()

### Community 84 - "on-this-page.test.tsx"
Cohesion: 0.22
Nodes (3): originalScrollIntoView, renderShowcaseAt(), TestResizeObserver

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

### Community 112 - "validate-script-organization.mjs"
Cohesion: 0.46
Nodes (6): allowedScriptDirectories, inspectScriptOrganization(), main(), requiresReference(), validateScriptOrganization(), validateScriptPath()

### Community 113 - "Nex UI agent ecosystem"
Cohesion: 0.29
Nodes (6): Activation matrix, Complexity and capability ownership, Discovery and boundaries, Nex UI agent ecosystem, Permissions and handoffs, Test strategy and limitations

### Community 114 - "Mandatory implementation workflow"
Cohesion: 0.29
Nodes (7): Applicability by change type, Evidence and completion, Hooks and CI enforcement, Lifecycle states and evidence, Mandatory implementation workflow, Prohibited behavior, Required sequence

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

### Community 123 - "preparation"
Cohesion: 0.33
Nodes (6): preparation, agent, label, routes, clarification_required, ready

### Community 124 - "quality"
Cohesion: 0.33
Nodes (6): quality, label, routes, workflow, complete, fail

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

### Community 134 - "author"
Cohesion: 0.27
Nodes (6): author, name, url, repository, type, url

### Community 135 - "eslint-plugin-nex-ui/package.json"
Cohesion: 0.33
Nodes (5): exports, name, private, type, version

### Community 137 - "Quality tooling"
Cohesion: 0.33
Nodes (5): Lifecycle governance, Organization and naming, Quality tooling, Structural checks, Tooling ownership categories

### Community 138 - "Quality gates"
Cohesion: 0.40
Nodes (5): Affected-module validation, Canonical commands, Canonical lint responsibilities, FlowGraph workflow validation, Quality gates

### Community 139 - "Implementation records"
Cohesion: 0.40
Nodes (5): Changelog and commit linkage, Identifier and filename rules, Implementation records, Lifecycle, Scope of active history

### Community 140 - "completion"
Cohesion: 0.40
Nodes (5): agent, label, routes, completion, completed

### Community 141 - "routes"
Cohesion: 0.40
Nodes (5): agent, label, routes, git-delivery, pull_request_ready

### Community 142 - "lifecycle-gate"
Cohesion: 0.40
Nodes (5): agent, label, routes, lifecycle-gate, clear

### Community 143 - "merge"
Cohesion: 0.40
Nodes (5): agent, label, routes, merge, merged

### Community 144 - "repository-sync"
Cohesion: 0.40
Nodes (5): repository-sync, agent, label, routes, synced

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

### Community 153 - "Agent instruction governance"
Cohesion: 0.50
Nodes (4): Agent instruction governance, Enforcement, Inheritance and ownership, Maintenance and review

### Community 155 - "skills-review"
Cohesion: 0.50
Nodes (4): skills-review, agent, label, routes

### Community 156 - "release-please-config.json"
Cohesion: 0.50
Nodes (3): always-update, packages, $schema

### Community 158 - "publishConfig"
Cohesion: 0.67
Nodes (3): publishConfig, access, registry

## Knowledge Gaps
- **33 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `vitest` connect `vitest` to `Select`, `validate-implementation-records.mjs`, `Icon`, `feedback.tsx`, `showcase.tsx`, `validate-repository-governance.mjs`, `motion-provider.tsx`, `inputs.tsx`, `affected-module-validation.mjs`, `async-select.component.tsx`, `devDependencies`, `documentation-model.ts`, `routing.ts`, `orchestrate-release.mjs`, `readme.test.ts`, `dropdown-menu.component.tsx`, `skeleton-composition.component.tsx`, `package.json`, `component-doc-view.tsx`, `data-display.tsx`, `validate-documentation-design.mjs`, `validate-component-documentation.mjs`, `foundations.tsx`, `theme-provider.tsx`, `theme-config.ts`, `validate-package-distribution.mjs`, `index.js`, `ref_node_path`, `ref_node_url`, `theme-provider.test.tsx`, `ref_node_fs`, `validate-design-governance.mjs`, `validate-theme-tokens.mjs`, `verify-isolated-package-consumer.mjs`, `validate-source-comments.mjs`, `floating-positioning.test.tsx`, `on-this-page.test.tsx`, `validate-script-organization.mjs`, `documentation-typography.test.ts`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **Should `Select` be split into smaller, more focused modules?**
  _Cohesion score 0.051587301587301584 - nodes in this community are weakly interconnected._
- **Why does `Capabilities` connect `foundations.tsx` to `README.md`?**
  _High betweenness centrality (0.100) - this node is a cross-community bridge._
- **Should `scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.03571428571428571 - nodes in this community are weakly interconnected._
- **Why does `Design tokens and customization` connect `theme-config.ts` to `README.md`, `theme-provider.tsx`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `validate-implementation-records.mjs` be split into smaller, more focused modules?**
  _Cohesion score 0.09254901960784313 - nodes in this community are weakly interconnected._
- **Should `compilerOptions` be split into smaller, more focused modules?**
  _Cohesion score 0.041666666666666664 - nodes in this community are weakly interconnected._