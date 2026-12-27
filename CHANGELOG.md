# Changelog

## [Unreleased]

### Added

- [IMP-0115 — Workspace FlowGraph orchestration](docs/implementation-plan/0115-workspace-flowgraph-orchestration.md): COMPLETED: document in `docs/engineering/WORKFLOW_AUTOMATION.md` and `AGENTS.md` that the same FlowGraph workflows also run from the `nex-workspace` directory for one, several, or all repositories, with canonical workspace definitions in `nex-workspace/.flowgraph`, a sanitized versioned copy in the organization staging, and unchanged per-repository branch, commit, pull request, review, CI, merge, and post-merge governance; pull request #35 was squash-merged as `f0b4db2`, and this follow-up restores the squash body the merge dropped.

### Changed

- [IMP-0114 — FlowGraph development lifecycle certification](docs/implementation-plan/0114-flowgraph-lifecycle-certification.md): COMPLETED: the `feature-delivery` workflow delivered IMP-0112, IMP-0113, and IMP-0114 through quality gates (78 files, 463 tests), parallel reviews, pull request #33, independent PR review, required CI checks, human merge approval, squash merge `9e60e37`, and verified post-merge workflows; failure probes confirmed that a defective delivery cannot reach merge.

### Added

- [IMP-0113 — FlowGraph workflow validation gate](docs/implementation-plan/0113-flowgraph-workflow-validation-gate.md): COMPLETED: validate `.flowgraph` definitions in `pnpm lint` through the official FlowGraph standalone CLI from the pinned `@alvarolorentedev/opencode-flowgraph@2.0.1` development dependency, with nine fixture tests; `pnpm quality` passes with 463 tests.

### Added

- [IMP-0112 — FlowGraph workflow automation](docs/implementation-plan/0112-flowgraph-workflow-automation.md): COMPLETED: add project-local FlowGraph workflows for feature delivery, bug fixes, refactoring, documentation, code review, repository audit, quality validation, dependency updates, and release validation, validated by FlowGraph native validation and `pnpm quality`.

### Changed

- [IMP-0111 — Scripts organization and naming](docs/implementation-plan/0111-scripts-organization-and-naming.md): COMPLETED: the flat `scripts/` directory now uses responsibility subdirectories with action-oriented kebab-case names, every reference is migrated, and a tested validator enforces the structure, naming, references, and orphaned scripts inside `pnpm lint`.

### Fixed

- [IMP-0102 — Release version baseline and SemVer enforcement](docs/implementation-plan/0102-release-version-baseline-and-semver-enforcement.md): In progress: reconcile the Release Please baseline with the declared 0.13.0 package version, reject invalid or downgraded release versions, and enforce consistent release metadata in lint, hooks, and the release workflow.
- [IMP-0110 — GitHub squash subject suffix allowance](docs/implementation-plan/0110-github-squash-subject-suffix.md): COMPLETED: accept the generated ` (#N)` GitHub squash subject suffix when the underlying Conventional header fits the 72-character limit, unblocking ranges that contain commit `6c26b1e`.
- [IMP-0101 — Release workflow pull request authentication](docs/implementation-plan/0101-release-workflow-pull-request-authentication.md): In progress: enable the documented organization and repository Actions policy so the short-lived Release workflow token can create the Release Please pull request, with the requirement, alternatives, and workflow-contract checks recorded.

### Changed

- [IMP-0109 — Final engineering and release readiness audit](docs/implementation-plan/0109-final-engineering-and-release-readiness-audit.md): COMPLETED: audited governance, skills, workflows and remote results on main; `pnpm quality` passes with 440 tests and 94.84% statement coverage, and the pending release chain remains open.

### Changed

- [IMP-0108 — Canonical lint consolidation](docs/implementation-plan/0108-canonical-lint-consolidation.md): In progress: run every static validation—governance, workflow policy, source comments, Stylelint, theme tokens, architecture, documentation and design—inside `pnpm lint`, and teach the validators to resolve nested scripts.

### Changed

- [IMP-0107 — Reliable showcase deployment verification](docs/implementation-plan/0107-reliable-showcase-deployment-verification.md): In progress: validate the built showcase artifact—required files, `/nex-ui/` base paths, referenced assets, SPA fallback, and bundles—inside `pnpm quality` before upload.

### Changed

- [IMP-0106 — Release and Git governance enforcement](docs/implementation-plan/0106-release-and-git-governance-enforcement.md): In progress: pin regression fixtures for both historical GitHub squash message shapes and record agent execution obligations for validation, Git operations, and remote verification.

### Changed

- [IMP-0105 — GitHub Actions modernization](docs/implementation-plan/0105-github-actions-modernization.md): In progress: upgrade actions to Node 24-ready majors pinned to commit SHAs, standardize timeouts, concurrency, and least-privilege permissions, and validate workflow policy inside `pnpm lint`.

### Changed

### Changed

- [IMP-0103 — Automated GitHub Packages publication](docs/implementation-plan/0103-automated-github-packages-publication.md): In progress: move quality gates to deterministic ubuntu runners, verify the published package version in an isolated consumer after publication, and record the first verified GitHub Packages release.

### Changed

- [IMP-0099 — GitHub squash merge and commit traceability](docs/implementation-plan/0099-github-squash-merge-traceability.md): COMPLETED: squash commits now use the pull request title and body, pull request messages are validated before merge, GitHub multi-commit squash sections, both generated GitHub footer layouts, the narrow automated release pull request message, and several implementation references are supported, and every reference must exist, be changed by the same commit, and publish an Unreleased changelog entry.

### Fixed

- [IMP-0100 — Showcase GitHub Pages deployment recovery](docs/implementation-plan/0100-showcase-github-pages-deployment-recovery.md): COMPLETED: GitHub Pages is enabled with the GitHub Actions build type, the repository homepage points at the published showcase, and the deployment guide records the previously missing setting and the production build verification.

### Fixed

- [IMP-0098 — Package registry host validation](docs/implementation-plan/0098-package-registry-host-validation.md): COMPLETED: the governance and package verification validators now detect npm registry publish configuration by resolved hostname labels instead of URL substrings, clearing the two CodeQL pull request alerts without suppressing the rule or changing the findings.

### Changed

- [IMP-0097 — CodeQL pull request analysis](docs/implementation-plan/0097-codeql-pull-request-analysis.md): COMPLETED: the historical CodeQL commit now uses a scoped Conventional Commit subject and descriptive body, the pull request analysis workflow is recorded in an implementation record, and the outgoing branch history passes Commitlint and implementation traceability without weakening either gate.

### Changed

- [IMP-0096 — Atomic commit recovery and final readiness verification](docs/implementation-plan/0096-atomic-commit-recovery-and-final-readiness.md): COMPLETED: corrected the unpublished CodeQL commit message and recorded it as IMP-0097, created the authorized one-time consolidated Conventional Commit for the accumulated work with full quality evidence (72 test files, 415 tests), pushed the feature branch with upstream tracking, and preserved the atomic commit policy for future implementations.

### Fixed

- [IMP-0095 — Intelligent dropdown positioning and viewport collision prevention](docs/implementation-plan/0095-intelligent-dropdown-positioning.md): In progress: correct shared Floating UI placement, dynamic viewport bounds, scrollable dropdown regions, focus-ring padding, long-label behavior, and positioning guidance across equivalent dropdown components.

### Added

- [IMP-0094 — Automated showcase deployment to GitHub Pages](docs/implementation-plan/0094-automated-showcase-github-pages-deployment.md): In progress: publish the existing showcase to GitHub Pages with a canonical `pnpm build:showcase`, base-aware routing and assets, deep-link fallback, main-only validated deployment workflow, and updated documentation.

### Changed

- [IMP-0093 — Standardized quality commands](docs/implementation-plan/0093-standardized-quality-commands.md): In progress: standardize canonical and affected lint/test/quality commands, route affected commands through the shared validation implementation, update hooks and docs, and preserve comprehensive quality gates.

### Added

- [IMP-0092 — Affected module validation](docs/implementation-plan/0092-affected-module-validation.md): In progress: add graph-backed affected-module validation using Git changes, dependency-cruiser relationships, Vitest related/changed tests, affected lint/style/type/architecture checks, and comprehensive fallback for unsafe or uncertain changes.

### Changed

- [IMP-0091 — Incremental validation and cache optimization](docs/implementation-plan/0091-incremental-validation-and-cache-optimization.md): In progress: add cache-invalidation-safe incremental validation commands for lint, style, format, TypeScript, and affected tests while preserving full pnpm quality for closure.

### Added

- [IMP-0090 — Mandatory implementation quality gates](docs/implementation-plan/0090-mandatory-implementation-quality-gates.md): In progress: establish the mandatory twelve-step implementation-quality workflow across instructions, skills, templates, hooks, and governance validation while preserving existing quality gates.

### Fixed

- [IMP-0060 — Storybook sidebar and header sticky positioning](docs/implementation-plan/0060-storybook-sidebar-header-positioning.md): Planned: centralize the shared Storybook topbar height/layout gap/sticky offset, keep the right outline below the header with viewport-derived independent scrolling, align heading anchor offsets and active tracking, and add governance validation, regression tests, and visual verification.

- [IMP-0051 — Reliable progress bar indicator and measured splash progress](docs/implementation-plan/0051-progress-bar-splash-measured-progress.md): Planned: fix ProgressBar indeterminate rendering with a reliable wrapper indicator and semantic tokens, preserve native determinate semantics, add optional measured progress props to SplashScreen, update motion CSS/tests/gallery docs, and keep existing consumers compatible.

- [IMP-0026 — Standardize table pagination footer padding and spacing](docs/implementation-plan/0026-pagination-footer-spacing.md): Completed: the shared Pagination footer now owns token-based vertical and horizontal padding, balanced group/control gaps, reserved height and consistent navigation targets across responsive states.

- [IMP-0025 — Enforce consistent table column alignment](docs/implementation-plan/0025-table-column-alignment.md): Planned: make one column alignment configuration authoritative for headers, cells, sortable controls, composite content, and loading skeletons across Nex UI and NexSignVault.

- [IMP-0016 — Modal-anchored popover layering](docs/implementation-plan/0016-modal-anchored-popover-layering.md): Completed: modal-anchored Popovers use a token-backed layer above Dialog; NexSignVault adopted the verified package and validated pointer/keyboard selection in light/dark desktop and mobile layouts.

- [IMP-0013 — Responsive pagination](docs/implementation-plan/0013-responsive-pagination.md): COMPLETED: Focused pagination tests and recorded 320–1920px viewport measurements verify responsive variants; current pnpm quality passes.

- [IMP-0012 — Storybook layout and alignment audit](docs/implementation-plan/0012-storybook-layout-and-alignment-audit.md): COMPLETED: Showcase tests pass and recorded browser measurements cover 320–1920px without page overflow; current pnpm quality passes.

- [IMP-0011 — Responsive spacing and overflow](docs/implementation-plan/0011-responsive-spacing-and-overflow.md): COMPLETED: Shared responsive spacing/overflow fixes and standards tests are present; current pnpm quality passes.
  In progress: improved skeleton composition spacing, scrollable tables and
  constrained control layouts; responsive audit and consumer adoption remain open.

- [IMP-0008 — Visual consistency and dimension stability](docs/implementation-plan/0008-visual-consistency-and-dimension-stability.md): IN_PROGRESS: Unit tests and current pnpm quality pass, but required product-wide manually rendered visual theme/motion viewport audit is still open.
  In progress: stabilized search action slots, selection trigger composition,
  anchor-width overlays, loading button layout, custom text and direction-aware
  indicator placement, skeleton sizing and visibility, and containment of
  visually hidden skeleton headings; preserved sortable table headers during
  loading, added an opt-in motion-aware table-body reveal, and standardized
  table and pagination icons. Loading announcements sit outside their busy
  regions to avoid deferring the status itself, including multi-select and
  standalone loading messages. A shared, opt-in opacity reveal supports local
  content replacements as well as table bodies, without delaying data or
  adding wrappers. The reveal respects reduced and disabled motion.
- Established skeleton-loading-first guidance for new asynchronous content,
  with explicit exceptions for operations better represented by progress.
- Added explicit pending feedback for `CommandSearch` retries while preserving
  the error message and returning focus to the search input.
  Select and MultiSelect now show a decorative spinner in their existing
  trigger icon slot while options load.
  Expanded public gallery examples for constrained
  selections, form alignment, search states, and scoped overlays. Full
  responsive visual review remains open.

### Added

- [IMP-0046 — Standardized API reference tables with complex type details](docs/implementation-plan/0046-api-reference-tables.md): Completed: replaced inline API tables with one shared contract-driven table using standardized Property/Type/Default/Required/Description columns, shared header/cell alignment, expandable complex-type details, bounded scrolling, and cross-component contract validation.

- [IMP-0045 — Global documentation search and command palette](docs/implementation-plan/0045-global-documentation-search.md): Completed: added a topbar/Cmd/Ctrl+K command palette backed by a runtime index generated from component docs, categories, guides, shared section titles, and public properties, with grouped keyboard-navigable results, meaningful empty states, and direct section/property navigation.

- [IMP-0044 — Shared contract-aware component playground architecture](docs/implementation-plan/0044-shared-playground-architecture.md): Planned: centralize playground controls/preview/source layout with reset-to-defaults, visible labels, independent preview theme and conditional viewport previews, contract-typed controls, and dependency rules that prevent invalid property combinations.

- [IMP-0043 — Contextual On this page documentation navigation](docs/implementation-plan/0043-on-this-page-navigation.md): Completed: added an automatically derived sticky documentation outline with unique heading IDs, fragment links and scroll/hash active highlighting, desktop visibility, smaller-screen hiding/collapse, reduced-motion-compliant styling, and unit tests.

- [IMP-0041 — Standardized documentation code presentation system](docs/implementation-plan/0041-code-presentation-system.md): Planned: centralize documentation code blocks in one reusable highlighted component with language identification, optional filenames and line numbers, copy confirmation, long-line scrolling, semantic light/dark syntax tokens, and API validation for all displayed examples.

- [IMP-0037 — Reusable asynchronous searchable select component](docs/implementation-plan/0037-async-searchable-select.md): Planned: add public AsyncSelect with integrated search, consumer async page loading, configurable debounce, near-bottom pagination, stale/duplicate request protection, selected-value preservation, loading/empty/error/retry states, keyboard accessibility, custom option rendering, Storybook examples, tests, and documentation.

- [IMP-0029 — Authoritative visual identity and Resend-derived design language](docs/implementation-plan/0029-authoritative-visual-identity.md): Completed: established the authoritative Nex UI visual identity with Resend-derived principles, approved/unacceptable examples, measurable token criteria, light/dark theme parity, and design-governance enforcement.

- [IMP-0023 — Comprehensive component documentation and coverage enforcement](docs/implementation-plan/0023-comprehensive-component-documentation.md): Completed: documented all 47 public components with category-grouped showcase entries, interactive playgrounds, copyable examples, TypeScript-derived property references, and a `pnpm docs:components` coverage/freshness gate wired into `pnpm quality` and component governance.

- [IMP-0021 — Dropdown menu component](docs/implementation-plan/0021-dropdown-menu-component.md): Planned: add a public contextual action menu with a three-dot trigger, keyboard navigation, collision-aware placement and destructive separation.

- [IMP-0020 — Dialog composition standard](docs/implementation-plan/0020-dialog-composition-standard.md): Planned: structure Dialog into header, body and footer regions with width variants, a close action and shared action placement.

- [IMP-0019 — TextArea component](docs/implementation-plan/0019-text-area-component.md): Planned: add a themed multiline text control with labels, validation, row bounds, automatic height, and character counters.

- [IMP-0018 — Composition quality requirements and design governance validation](docs/implementation-plan/0018-composition-quality-requirements-and-design-governance.md): Planned: state canonical composition quality requirements with examples, require visual self-review, and add a design-governance validator.

- [IMP-0017 — Application splash screen](docs/implementation-plan/0017-application-splash-screen.md): IN_PROGRESS: SplashScreen component, docs and unit tests exist; required rendered-browser theme/motion/viewport validation remains unrecorded.

- [IMP-0015 — Public file dropzone and upload components](docs/implementation-plan/0015-public-file-dropzone-and-upload.md):
  Added generic public file dropzone and upload item components with native
  selection, drag feedback, validation callbacks, removal, caller-supplied
  progress and retry actions; no upload transport or fake progress is included.

- [IMP-0014 — Complete design system experience](docs/implementation-plan/0014-complete-design-system-experience.md):
  Added generic accessible Dialog, AlertDialog and Toast components with
  semantic themes, motion lifecycle, focus restoration and public gallery coverage.

- [IMP-0010 — Accessible file input](docs/implementation-plan/0010-file-input.md):
  Add a generic, accessible file-selection primitive with native form
  semantics, localized labels, and theme-aware focus and disabled states.

- [IMP-0007 — MultiSelect composition](docs/implementation-plan/0007-multi-select.md):
  Added a form-compatible multi-value picker composed from CheckboxGroup and a
  named Popover dialog, with selection feedback, loading and validation states,
  repeated native form values, gallery and public API coverage, focused unit
  tests, and an isolated consumer verification. Built Nex UI 0.8.0 and adopted
  its unpublished local artifact in NexSignVault.
- [IMP-0006 — Native control policy and Switch primitive](docs/implementation-plan/0006-native-control-policy-and-switch.md):
  Added a public, form-compatible Switch with owned visuals, loading and
  validation states, semantic theme tokens, reduced-motion behavior, gallery
  coverage, and a narrowly authorized native checkbox implementation.
  Restricted TextInput to text-entry modes so it cannot expose unowned native
  picker and number-spinner controls. Built and verified Nex UI 0.7.0 and
  adopted its versioned local artifact in NexSignVault; no public publication
  occurred.
- [IMP-0005 — Controlled data table and filter primitives](docs/implementation-plan/0005-controlled-data-table-and-filter-primitives.md):
  Added controlled generic table and pagination APIs, reusable anchored
  filtering and search presentation, gallery examples, and unit coverage.
  Built and verified the versioned local consumer artifact `0.6.0`. A
  subsequent narrow-screen review updated Pagination to stack page-size
  selection and wrap page controls without document-level horizontal overflow.
- [IMP-0004 — Responsive page headers and controls](docs/implementation-plan/0004-responsive-page-header-and-controls.md):
  Added the public, container-aware PageHeader composition, full-width and
  constrained gallery examples, and shared layout/button tokens; Button
  variants preserve a 44px minimum interactive target. Gallery table overflow
  is contained in a keyboard-accessible region. The consumer artifact is
  versioned as `0.5.0`.
- [IMP-0003 — Reusable skeleton loading system](docs/implementation-plan/0003-reusable-skeleton-loading-system.md):
  Added themed skeleton region, text, grid, list, and table compositions with
  localized busy-status announcements and decorative, non-interactive rows.
  Built and verified the versioned local consumer artifact `0.4.0`.

### Changed

- [IMP-0089 — Atomic commit recovery and final readiness](docs/implementation-plan/0089-atomic-commit-recovery-and-final-readiness.md): In progress: inventoried every staged, unstaged and untracked Nex UI change, mapped all 325 paths to 16 proposed atomic commits with exact files, staging commands, messages and trailers, verified `pnpm quality` (68 files/390 tests, coverage 95.11/88.55/97.87/95.03, package/consumer verification), and documented runtime/commit/merge blockers.

- [IMP-0088 — Build warning remediation](docs/implementation-plan/0088-build-warning-remediation.md): COMPLETED: final library and showcase production builds emit zero warnings after justified dependency externalization and stable showcase vendor grouping; clean lockfile install, lint, tests, package and isolated-consumer verification pass; no suppression or manual node_modules edits.

- [IMP-0087 — JavaScript bundle performance optimization](docs/implementation-plan/0087-javascript-bundle-performance-optimization.md): COMPLETED: externalized declared Nex UI dependencies, splitting library bundle from 206.83 kB to 123.17 kB and package size to 79759 compressed bytes; split stable showcase vendors into sub-500 kB chunks; quality, package and isolated-consumer verification pass.

- [IMP-0086 — Complete visual readiness validation](docs/implementation-plan/0086-complete-visual-readiness-validation.md): In progress: execute visual/accessibility/responsive/motion skills, inspect complete showcase and product pages across 320–1920px light/dark, correct confirmed visual defects, strengthen enforcement/tests, capture evidence and run quality gates.

- [IMP-0085 — Historical implementation plan reconciliation](docs/implementation-plan/0085-historical-implementation-plan-reconciliation.md): COMPLETED: Completed reconciliation audit of all Nex UI IN_PROGRESS records with matrix, status corrections and validation evidence.

- [IMP-0084 — Git repository state recovery](docs/implementation-plan/0084-git-repository-state-recovery.md): Completed audit: Nex UI main is synchronized with origin/main and protected by the active Protect main ruleset; feature branch diverges and existing work remains preserved; no recovery needed.

- [IMP-0083 — Final comprehensive readiness validation](docs/implementation-plan/0083-final-comprehensive-readiness-validation.md): Completed final audit: formatted records and re-ran `pnpm quality` to exit 0; 68 test files / 390 tests passed with 95.11% statements and 88.55% branches; docs/design/package/isolated-consumer verification passed; suppression and workflow checks recorded; fixed the 390px Button-page horizontal overflow with label wrapping + regression test and verified `scrollWidth=390`; atomic Git commits remain for human execution due runtime policy; visual readiness is qualified by remaining historical in-progress records.

- [IMP-0082 — Unit test quality and coverage audit](docs/implementation-plan/0082-unit-test-quality-and-coverage-audit.md): IN_PROGRESS: Coverage and quality gates pass and the Button wrapping regression test was added; full weak/duplicate/over-mocked/rule-validator test quality audit remains open.

- [IMP-0081 — Asynchronous feedback and motion audit](docs/implementation-plan/0081-async-feedback-and-motion-audit.md): IN_PROGRESS: Async/motion audit partially performed and tests/build pass, but remaining skeleton-parity, transition, reduced-motion and sidebar/overlay evidence/fixes are open.

- [IMP-0080 — Responsive layout audit](docs/implementation-plan/0080-responsive-layout-audit.md): IN_PROGRESS: Confirmed 390px Button overflow fixed with regression test and verified scrollWidth 390; broader component/overlay/viewport responsive matrix remains open.

- [IMP-0079 — Visual identity and UI/UX quality audit](docs/implementation-plan/0079-visual-identity-and-ui-ux-quality-audit.md): IN_PROGRESS: Visual audit partially executed; design governance checks pass, but complete running-app page/showcase visual review and remaining corrections are open.

- [IMP-0078 — Complete component quality audit](docs/implementation-plan/0078-complete-component-quality-audit.md): IN_PROGRESS: Component audit is incomplete; known gaps include missing SkeletonRegion behavior tests and unrecorded per-component dimension/API evidence.

- [IMP-0077 — Source code documentation enforcement](docs/implementation-plan/0077-source-code-documentation-enforcement.md): COMPLETED: Documentation lint rules, source-comment checks, docs/checks and rule tests are active; current pnpm quality passes.

- [IMP-0076 — Architecture and structural audit](docs/implementation-plan/0076-architecture-and-structural-audit.md): IN_PROGRESS: Dependency-cruiser, architecture and quality checks pass, but the complete architecture audit dimensions/evidence are not recorded.

- [IMP-0075 — Automated engineering standards enforcement](docs/implementation-plan/0075-automated-engineering-standards-enforcement.md): IN_PROGRESS: Lint, custom rules, validators and tests pass, but the requirement-to-enforcement matrix and explicit non-automatable-requirement documentation are not complete.

- [IMP-0074 — Skills ecosystem audit and improvement](docs/implementation-plan/0074-skills-ecosystem-audit-and-improvement.md): IN_PROGRESS: Skill catalog and governance checks pass, but the full skill-by-skill audit matrix and validation-evidence record are not completed.

- [IMP-0073 — Professional README and visual documentation redesign](docs/implementation-plan/0073-professional-readme-and-visual-documentation-redesign.md): Completed: redesigned README with NexGlobalOrg links, expanded front light/dark desktop/mobile screenshots for collections, data tables, overlays, skeleton loading, design tokens and responsive views, and passed `pnpm test:docs`, `pnpm docs:check`, `pnpm format:check`, and full `pnpm quality`.

- [IMP-0072 — Publish under NexGlobalOrg and migrate the Nex UI package namespace](docs/implementation-plan/0072-publish-under-nexglobalorg-and-package-migration.md): Blocked: audited repository transfer state, NexGlobalOrg target, package namespace references, release configuration, token scopes, public-disclosure risks, and blocking prerequisites; no transfer, push, or package publication was performed.

- [IMP-0071 — Professional Nex UI branding and README redesign](docs/implementation-plan/0071-professional-branding-and-readme-redesign.md): Completed: adopted canonical Nex UI icon/logo assets, redesigned README with showcase overview and refreshed screenshots, updated branding/documentation standards and tests, and passed `pnpm docs:check`, `pnpm format:check`, and full `pnpm quality`.

- [IMP-0070 — Documentation and AI governance consolidation](docs/implementation-plan/0070-documentation-and-ai-governance-consolidation.md): Completed: consolidated duplicated AGENTS guidance into references to canonical design, engineering, and instruction policies; added workspace governance/navigation documentation; preserved required gate phrases and validation checks.

- [IMP-0069 — Quality pipeline execution graph consolidation](docs/implementation-plan/0069-quality-pipeline-execution-graph.md): Completed: separated `lint` from `docs:check` ownership and removed duplicate `docs:check` invocations from `quality` and pre-commit while preserving both gates once per workflow; full `pnpm quality` passed.

- [IMP-0068 — Showcase and documentation application isolation](docs/implementation-plan/0068-showcase-documentation-application-isolation.md): Completed: consolidated the custom Vite documentation application under `showcase/`, moved documentation-only syntax highlighting into the showcase, added `@showcase/*` and dependency boundaries, preserved `pnpm storybook` and added `pnpm showcase`/`showcase:build`, updated package verification and tests, and passed the complete quality pipeline including independent consumer verification.

- [IMP-0067 — Standalone repository dependency ownership and workspace isolation](docs/implementation-plan/0067-standalone-repository-dependency-isolation.md): Planned: declare the missing `eslint-plugin-jsdoc` development dependency, refresh the lockfile, update dependency and local-development guidance, remove reliance on parent workspace packages, and validate Nex UI in isolation.

- [IMP-0066 — Repository hygiene and generated artifact retention policy](docs/implementation-plan/0066-repository-hygiene-and-artifact-policy.md): Planned: define explicit generated-artifact ownership and retention, consolidate `.gitignore`, add safe cleanup commands, update hygiene/AGENTS guidance, and add enforceable ignore-policy validation and tests without rewriting history.

- [IMP-0065 — Nex organization branding and centralized visual governance](docs/implementation-plan/0065-nex-organization-branding.md): Blocked: audited organization/user state, repository ownership, existing Nex UI/NexSignVault brand assets, and local `.github` presence; branding/profile work cannot proceed until `nex` is a real organization with transferred repositories and the proposed visual identity is approved.

- [IMP-0064 — Post-migration nex organization audit](docs/implementation-plan/0064-post-migration-nex-organization-audit.md): Blocked: audited organization/account state, repository ownership, local remotes, package probes, and Actions history; no transferred organization or migration exists, so no migration corrections or post-migration validation could be performed.

- [IMP-0063 — GitHub Packages migration to the nex organization namespace](docs/implementation-plan/0063-nex-organization-package-migration.md): Blocked: inspected personal package/repository state and GitHub package-transfer behavior; migration to `@nex/nex-ui` cannot proceed until the `nex` organization and repository ownership exist and verified package publication/consumer migration can run, without deleting prior package versions or exposing credentials.

- [IMP-0062 — Repository references migration to the nex organization](docs/implementation-plan/0062-repository-references-nex-organization.md): Blocked: audited active owner references, metadata, badges, release automation, validators, docs, and local remote; references cannot be updated until the `nex` organization exists and the repository transfer is verified, while historical records and personal authorship remain preserved.

- [IMP-0061 — GitHub personal repository transfer to nex organization](docs/implementation-plan/0061-github-personal-repository-transfer.md): Blocked: inventoried all 28 personal repositories, releases/tags, Actions, secret names, environments, protections, rulesets, webhooks, Pages, and actions permissions; transfer cannot execute because `nex` is an existing user account rather than an organization, required scopes are missing, and user confirmation is pending.

- [IMP-0059 — Package release governance skill and enforceable release hygiene](docs/implementation-plan/0059-package-release-governance-skill.md): Planned: improve the package-release governance skill with permanent producer/consumer rules, update AGENTS and skill indexes, and add unit-tested credential hygiene validation without weakening existing release, package, or implementation checks.

- [IMP-0058 — First official Nex UI release execution and validation](docs/implementation-plan/0058-first-official-release-execution-and-validation.md): Blocked: audited remote package versions, tags, releases, Actions runs, and workflow state; no release was executed because remote main lacks the automated release pipeline and the release candidate remains unstaged in the local working tree under runtime Git restrictions.

- [IMP-0057 — Professional public README, gallery screenshots, and GitHub repository metadata](docs/implementation-plan/0057-public-presentation-and-repository-metadata.md): Completed: refined the public README presentation, refreshed actual-gallery light/dark screenshots, aligned package and GitHub repository descriptions/topics, and validated documentation, metadata, and quality gates without inventing claims or publishing a release.

- [IMP-0056 — Distributable package audit and production artifact validation](docs/implementation-plan/0056-distributable-package-audit-and-validation.md): Completed: hardened the package manifest allowlist and existing package/consumer verification scripts to require only compiled production artifacts, declarations, CSS, theme tokens, README, LICENSE, and metadata; reject internal files; and validate public imports, themes, styles, and TypeScript from the packed artifact in isolated consumer and release pipelines.

- [IMP-0055 — Production GitHub Actions release pipeline with ordered publish and release creation](docs/implementation-plan/0055-production-release-pipeline.md): Planned: restructure the main-push release workflow into ordered quality, version planning, build/package verification, consumer verification, idempotent GitHub Packages publication, and post-publish tag/release creation with pinned actions, least-privilege permissions, concurrency and safe retry handling.

- [IMP-0054 — Automated semantic versioning with Release Please and protected-branch release flow](docs/implementation-plan/0054-automated-semantic-versioning-release-please.md): Planned: establish the verified 0.1.0 release baseline, add Conventional-Commit release policy and Release Please release PR automation, chain conditional tag verification/publication with native `GITHUB_TOKEN`, preserve `CHANGELOG.md` governance, add dry-run support and tests, and avoid recursive or duplicate releases without publishing a real package.

- [IMP-0053 — GitHub Packages authentication, workflow permissions, and consumer access](docs/implementation-plan/0053-github-packages-authentication-and-permissions.md): Completed: hardened release workflow to minimum job-level `contents`/`packages` permissions using native `GITHUB_TOKEN`, validated credential-free scoped `.npmrc` resolution, documented local and cross-repository NexSignVault authentication, and recorded manual GitHub package-access approval requirements without publishing a package.

- [IMP-0052 — GitHub Packages registry and package metadata configuration](docs/implementation-plan/0052-github-packages-registry-configuration.md): Completed: configured public GitHub Packages publish access and complete package metadata (repository/homepage/bugs/author/license/description/keywords), enforced the registry and metadata contract in governance tests, and updated distribution documentation and the package release skill without modifying the release pipeline.

- [IMP-0050 — Shared README and repository documentation standards](docs/implementation-plan/0050-readme-documentation-standards.md): Planned: establish the canonical README and repository documentation standard, standardize hero/badges/navigation and screenshot assets/dimensions/naming, extend local Markdown/link/screenshot validation in docs:check, update documentation-related skills and AGENTS instructions, and remove obsolete screenshots.

- [IMP-0049 — Update README documentation screenshots from the running gallery](docs/implementation-plan/0049-readme-screenshots-update.md): Planned: replace obsolete README screenshots with real light/dark captures of the current route-based documentation, playgrounds, code examples, and API reference at consistent viewport dimensions, document the capture process, update README validation/tests, and remove unreferenced old assets.

- [IMP-0048 — Professional minimalist README redesign and validation](docs/implementation-plan/0048-readme-redesign.md): Completed: redesigned README with centered theme-aware branding, organized workflow badges and navigation, accurate grouped public-API capabilities, preserved install/auth/architecture/security information, practical gallery/usage examples, and automated README link/asset/badge/command/package validation.

- [IMP-0047 — Documentation design skill standards and automated validation](docs/implementation-plan/0047-documentation-design-skills-audit.md): Completed: added canonical documentation design standards with Resend, shadcn/ui, Material UI, Mantine, and Adobe Spectrum references, updated existing design/development skills, added measurable documentation-design source validation wired into design:check, and formalized manual visual review boundaries.

- [IMP-0042 — Standardized three-section component documentation template](docs/implementation-plan/0042-standardized-component-documentation-template.md): Planned: restructure every component documentation page into shared Overview, Playground, and API sections with progressive-disclosure technical contracts, derived defaults/callbacks, and strengthened completeness validation.

- [IMP-0040 — Shared documentation typography and visual hierarchy](docs/implementation-plan/0040-documentation-visual-hierarchy.md): Planned: introduce a shared documentation stylesheet and consistent token-based typography scale for page titles, sections, body copy, inline code, code blocks, technical tables, and examples; flatten documentation cards and normalize heading semantics.

- [IMP-0039 — Persistent collapsible documentation sidebar and mobile navigation](docs/implementation-plan/0039-persistent-documentation-sidebar.md): Planned: add shadcn-inspired sectioned sidebar with collapsible categories, active highlighting, independent scrolling, guide routes/pages, and accessible responsive mobile navigation drawer.

- [IMP-0038 — Route-based component documentation architecture](docs/implementation-plan/0038-route-based-documentation-architecture.md): Completed: replaced the single-page showcase with a categorized History API-routed documentation shell, direct overview/category/component/composition-guide/not-found pages, selected-only documentation and example rendering, updated tests and README guidance without adding a router dependency.

- [IMP-0036 — Component internal padding and spacing contract](docs/implementation-plan/0036-component-internal-padding-contract.md): Planned: correct shared DropdownMenu, CommandSearch and MultiSelect internal padding for long/wrapped content and size consistency, add padding contract tests, update Storybook examples, and require proactive spacing-defect review in the visual skill.

- [IMP-0035 — Mandatory visual quality gate for UI implementation completion](docs/implementation-plan/0035-mandatory-visual-quality-gate.md): Completed: made rendered visual inspection mandatory across the skill, AGENTS, design docs and governance checks with review categories, before-and-after screenshots when available, approved Storybook comparison, explicit visually unverified reporting, and unit-tested evidence phrase enforcement.

- [IMP-0034 — Refined file upload experience in shared components](docs/implementation-plan/0034-refined-file-upload-experience.md): Planned: refine the shared FileDropzone and FileUpload presentation with compact upload affordance, structured file items, consistent iconography/padding, aligned actions, semantic progress/error states, and token-timed transitions while preserving APIs and validation.

- [IMP-0033 — Decorative styling restraint in shared components](docs/implementation-plan/0033-decorative-styling-restraint.md): Completed: removed switch thumb shadow, replaced SearchInput inset shadow with a token border, reduced popover/toast/upload radii to md (dialog stays lg, count chip sm), kept semantic status colors and overlay-only elevation, and documented/tested decorative restraint.

- [IMP-0032 — Balanced density and whitespace in shared defaults and showcase](docs/implementation-plan/0032-density-whitespace-balance.md): Completed: compacted shared FileDropzone/EmptyState defaults, tightened showcase rhythm, documented measurable density ranges, and added density validation.

- [IMP-0031 — Typography hierarchy alignment and Storybook typography standards](docs/implementation-plan/0031-typography-hierarchy-alignment.md): Completed: normalized component/showcase weights, table/form typography, compact title scale and line-heights, removed decorative uppercase and raw typography values, and added Stylelint/unit enforcement plus role documentation.

- [IMP-0030 — Refine and unify the design token architecture](docs/implementation-plan/0030-design-token-architecture.md): Completed: added defined density/spacing/elevation/dimension/typography/motion tokens, removed duplicated token literals and undefined theme-config outputs, and migrated component CSS to authoritative tokens while preserving light/dark parity.

- [IMP-0028 — Design skill effectiveness and measurable instruction enforcement](docs/implementation-plan/0028-design-skill-effectiveness.md): Completed: removed subjective design wording, made visual-skill consultation mandatory for any visible UI edit, added measurable acceptance criteria and a binary visual quality gate, and enforced key instruction phrases through design governance.

- [IMP-0027 — Measurable visual identity and AI anti-pattern standards](docs/implementation-plan/0027-measurable-visual-identity.md): Planned: replace qualitative design guidance with measurable token standards, enforce token-only spacing/radius values, strengthen component defaults, and document realistic product composition in the showcase.

- [IMP-0024 — Validation plans and atomic commit workflow](docs/implementation-plan/0024-validation-plans-and-atomic-commits.md): Completed: every implementation record now requires and follows a Validation Plan section, existing records were backfilled, and AGENTS/governance require atomic commits for completed coherent work.

- [IMP-0009 — Consolidation and readiness audit](docs/implementation-plan/0009-consolidation-and-readiness-audit.md): SUPERSEDED: Superseded by IMP-0083 final comprehensive readiness validation, which re-ran complete lint, coverage, build, package and isolated-consumer gates.

- [IMP-0002 — Unit-only testing governance](docs/implementation-plan/0002-unit-only-testing-governance.md):
  Removed Nex UI E2E, integration, browser, and visual automation infrastructure
  and dependencies; added centralized unit-only governance while preserving
  Vitest coverage gates and manual Storybook/preview functionality.
- [IMP-0001 — Implementation traceability and commit governance](docs/implementation-plan/0001-implementation-traceability-governance.md):
  Implemented repository-local record validation, Commitlint hooks, CI and
  release checks, and agent guidance; local atomic commits remain blocked by
  the preexisting mixed worktree.

## 0.3.3 (unreleased)

- Add themed Checkbox and CheckboxGroup controls with mixed, loading,
  disabled, validation, ref, and native form semantics.
- Add RadioGroup with typed choices, native keyboard behavior, disabled
  options, controlled state, and associated validation feedback.
- Demonstrate selection control states in the public component gallery and
  restrict native input ownership to their canonical implementations.

## 0.3.2 (unreleased)

- Add a typed select-only combobox with grouped options, keyboard navigation,
  typeahead, controlled values, validation copy, and a collision-aware listbox.
- Compose ThemeSwitcher and gallery controls from the canonical Select.
- Forward Button refs and support direct compound content for design-system
  consumers that own a custom button layout.

## 0.3.1 (unreleased)

- Keep body-level overlays as positioned boxes while mirroring motion-provider
  state, so their geometry and scoped reduced-motion behavior remain intact.

- Escape clipping ancestors with a body-level popover portal while preserving
  scoped Nex UI theme values and motion preferences.
- Add configurable preferred-side fallback and automatic best-fit placement,
  dynamically constrained sizing, and placement-aware popover transitions.

## 0.2.0 (unreleased)

- Add the generic, accessible `CommandSearch` overlay with grouped options,
  keyboard navigation, explicit selection, focus restoration, and responsive
  sizing.
- Derive primary interaction, focus, accent, and selection roles from the
  scoped brand color.
- Expose the complete semantic color set through validated theme
  configuration.
- Apply semantic selected-state styling to pressed or expanded icon buttons.
- Enforce primary-derived theme roles and reject hardcoded or mode-specific
  component colors.

## 0.1.0

- Publish the versioned component package on GitHub Packages.
- Establish an independent React package with public ESM and declaration
  outputs.
- Add semantic light/dark/system theme contracts, validated customization,
  and persistent preferences.
- Provide Button, IconButton, Icon, TextInput, Badge, Card, EmptyState,
  Spinner, Popover, and ThemeSwitcher primitives.
- Include all icon names required by the current Nexdoc consumer behind the
  Nex UI icon adapter.
- Add a runnable public-component gallery and independent quality governance.
