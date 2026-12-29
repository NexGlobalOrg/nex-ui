---
id: IMP-003
title: "Standardize documentation structure and remove historical documentation accumulation"
repository: nex-ui
area: "documentation"
type: "documentation"
status: AWAITING_DELIVERY
created: 2026-12-28
updated: 2026-12-29
completed: null
related_implementations: []
related_issues: []
related_pull_requests:
  - "https://github.com/NexGlobalOrg/nex-ui/pull/37"
  - "https://github.com/NexGlobalOrg/nex-ui/pull/43"
related_decisions: []
depends_on: []
remediation_of:
  - IMP-001
  - IMP-002
remediation_reason: "IMP-001 and IMP-002 remain active awaiting-delivery records; documentation structure standardization reconciles the merged commit-range validation work into the lowercase documentation layout and preserves all baseline and validation gates."
breaking_change: false
affected_versions: []
---

# IMP-003 — Standardize documentation structure and remove historical documentation accumulation

## 1. Executive Summary

Standardize repository-owned documentation by enduring responsibility, remove date-based temporary audit snapshots after preserving unresolved findings and durable knowledge, convert documentation filenames/directories to descriptive lowercase kebab-case, and extend existing documentation/repository governance validators with permanent structure enforcement and positive/negative tests.

## 2. Background and Context

Nex UI contains `docs/audits/2026-12-23-consolidation-readiness/component-inventory.md`, a dated audit snapshot. Documentation files use legacy uppercase-underscore filenames and validators/docs reference historical audit paths.

## 3. Problem Statement

Date-based and consolidation-snapshot directories accumulate stale reports alongside authoritative documentation; duplicate/contradictory statements drift from current contracts, links break as snapshots move, and uppercase-underscore filenames violate the documentation naming standard. Temporary audit sessions should live in implementation records/Git history, not permanent documentation trees.

## 4. Motivation

Enduring responsibility organization keeps one authoritative document per subject, preserves unresolved findings and durable architectural knowledge, avoids broken/duplicate docs and enables deterministic enforcement in existing lint gates.

## 5. Objectives

Audit all project-owned documentation; extract unresolved findings and durable knowledge from the date-based audit snapshot; remove obsolete audit snapshot directories only after preservation and reference updates; rename documentation files/directories (excluding conventional names, sequential plans/ADRs, intentional assets/fixtures/generated contract docs) to lowercase kebab-case; extend existing governance validators/tests; update AGENTS.md, skills, engineering documentation, catalogs/references and CI docs; run full gates and deliver independent PRs for manual owner merge.

## 6. Non-Objectives

No product runtime/API/design/dependency/version changes; no deletion of intentional screenshots, fixtures, generated contract docs or legitimate ADRs; no duplicate validation system; no weakening/suppression of gates; no automatic merge; no changes to global Ralph agents or workspace/organization configuration outside this repository.

## 7. Requirements

Organize docs by enduring responsibility, not dates/phases/temporary activity. Descriptive lowercase kebab-case names for documentation directories/files; preserve AGENTS.md, README.md, CHANGELOG.md, TEMPLATE.md, sequential implementation plans and ADRs. Reject date/timestamp/audit-session/consolidation/readiness snapshot path names and temporary documentation files. Maintain one authoritative document per subject; record future findings/evidence in implementation records; preserve unresolved requirements in active implementation plan; remove obsolete audit dirs after verifying preservation; keep intentional assets/fixtures/generated docs/ADRs; update all internal references/links; enforce root ownership/naming/temporary-snapshot/broken-reference rules in existing validators with positive/negative tests.

## 8. Acceptance Criteria

Nex UI audit snapshot removed and reference updated; all non-conventional docs use lowercase kebab-case with all links/references updated; documentation standard policy updated in AGENTS.md/skills/engineering docs; existing validators reject date/timestamp/temporary snapshot paths, prohibited naming, empty documentation directories, broken internal references/assets and implementation-record naming/ownership issues; semantic duplication is review-owned with passing regression tests integrated in canonical lint; README assets intact; canonical lint/format/typecheck/tests/coverage/build/quality pass; PRs independently reviewed/checked and left open for owner merge.

## 9. Existing Implementation Analysis

Nex UI audit snapshot contains one historical component-inventory.md linked from docs/design/component-inventory.md; unique unresolved content is missing enterprise component families, unverified visual/browser/Storybook coverage, and readiness gaps.

## 10. Impact Analysis

Affected: documentation trees and filenames, internal Markdown references/assets, documentation/skill/engineering governance docs and AGENTS instructions, existing governance validators and tests, skill references, README links, implementation plan/CHANGELOG. Unaffected: product source, contracts, runtime, builds, package versions, release metadata, screenshots/fixtures/generated docs/ADRs, global Ralph agents, remote settings and existing canonical pending work preserved in isolated worktrees.

## 11. Architecture and Design

Documentation is organized by enduring responsibility: architecture, design, distribution, engineering, implementation-plan, screenshots and intentional assets. Temporary audit evidence moves to active implementation records and Git history. Lowercase kebab-case file/directory naming is enforced in existing documentation/repository governance validators; date-based/timestamp/audit-snapshot path patterns and temporary naming are rejected deterministically. Unresolved audit gaps are summarized in this record; the authoritative component inventory remains in docs/design/component-inventory.md.

## 12. Alternatives Considered

Keeping date-based audit directories violates the standard and accumulates stale reports. Deleting without preserving unresolved findings risks losing requirements. Duplicating docs into multiple versions violates one-authoritative-document rule. Adding a new validator duplicates existing governance systems and is rejected in favor of extending existing validators.

## 13. Technical Decisions

Use `git mv` for documentation moves to preserve history; update all references atomically. Preserve conventional names and sequential plans/ADRs; apply lowercase kebab-case to ordinary documentation filenames/directories. Move unresolved audit findings into this implementation plan. Extend existing documentation/repository governance validators and tests with path-naming/date/temp/broken-link checks.

## 14. Implementation Strategy

1. Inventory docs and extract unresolved/durable information. 2. Remove temporary audit snapshot directories after preserving findings/references. 3. Consolidate overlapping engineering/design guidance into authoritative documents. 4. Rename documentation files/dirs to lowercase kebab-case and update all references/tests/validators. 5. Update AGENTS.md, skills, engineering docs and documentation standard policy. 6. Extend existing validators/tests with positive/negative cases. 7. Run focused tests, link/asset checks, discovery checks, and full canonical repository gates; deliver independent commits/PRs through the repository branch, hook, and pull-request workflow for manual owner merge.

## 15. Atomic Commit Plan

One coherent documentation-governance commit per repository containing removals/renames, consolidated guidance, validator/tests, instructions and updated references; add additional commit only if independently valid. Preserve unrelated canonical pending changes.

## 16. Detailed Implementation

Executed during implementation following the audit inventory and validator/test updates; exact results and deviations recorded in validation sections.

## 17. Affected Files and Modules

Docs directories/files and references; docs/AGENTS.md, root/subdirectory AGENTS.md; skills and skill catalogs; engineering documentation policy; existing documentation/repository governance validators and tests; README links; implementation plan and CHANGELOG. Intentional screenshots, fixtures, generated contracts and ADRs preserved.

## 18. Public API and Contract Changes

No runtime API changes. Documentation filesystem structure/naming policy becomes lowercase kebab-case for ordinary docs with preserved conventional/sequential names; validators publish permanent deterministic rules.

## 19. Dependencies

No new runtime or package dependencies; reuses existing validator/test tooling and maintained link tools.

## 20. Data and State Changes

No application data/state changes; documentation paths and references change.

## 21. Security Considerations

Preserve security review unresolved findings in the plan; do not drop secret-scanning/license/dependency follow-ups. No credentials introduced; existing validators/permissions/CI strictness preserved.

## 22. Performance Considerations

No runtime performance impact; validator traversal remains deterministic and excludes dependencies/generated/vendor/fixture trees as existing validators do.

## 23. Accessibility Considerations

No UI changes; preserve documentation describing accessibility/visual review gaps and do not claim verified accessibility where evidence is missing.

## 24. Internationalization Considerations

No locale changes; preserve unresolved i18n review findings in the plan.

## 25. Theme and UI/UX Considerations

No visual/theme behavior changes; preserve UX/motion guidance in permanent docs; do not remove screenshot assets.

## 26. Error Handling

Validators fail nonzero with actionable paths for date/timestamp/temporary/prohibited documentation naming and broken references; no findings suppressed.

## 27. Edge Cases

Exclude node_modules, .git, build/dist/coverage, fixtures/testdata, vendor, screenshots/assets and legitimate generated documentation from naming rules where appropriate; preserve AGENTS.md/README.md/CHANGELOG.md/TEMPLATE.md, numbered implementation plans and ADRs; handle nested docs and case normalization; ensure renamed files with spaces/uppercase are updated in links, catalogs, tests and scripts.

## 28. Unit Testing Strategy

Extend existing validator tests with positive/negative cases for date-based/timestamp directories, prohibited uppercase-underscore doc names, temporary snapshot names, allowed conventional/sequential names, broken internal references, excluded generated/asset/fixture paths, and documentation inventory/link consistency. Run focused tests and full canonical suites.

## 29. Actual Unit Test Results

- Focused governance tests: `pnpm exec vitest run scripts/governance/validate-repository-governance.test.mjs scripts/documentation/validate-design-governance.test.mjs scripts/documentation/validate-documentation-design.test.mjs tests/readme.test.ts` passed (4 files, 70 tests), including positive/negative documentation structure policy cases and implementation-record naming/ownership cases.
- Focused implementation-record tests: `pnpm exec vitest run scripts/governance/validate-implementation-records.test.mjs` passed (30 tests).
- Replacement-head full canonical suite via `pnpm quality`: 77 files passed / 491 tests passed; README tests passed 11 tests; coverage 94.84% statements, 88.33% branches, 97.89% functions, 94.89% lines; package and isolated consumer verified.
- Repository-link checks passed: `pnpm docs:check`, governance validator, design/documentation design/component documentation validators, README assets and skill discovery.

## 30. Quality Gate Results

- `pnpm quality` passed on 2026-12-28: `pnpm lint` (governance, release, workflows, script organization, source comments, styles, theme, architecture, docs and ESLint max-warnings=0), `pnpm typecheck`, `pnpm test:coverage`, `pnpm docs:check`, `pnpm format:check`, `pnpm build:showcase`, `pnpm verify:showcase`, `pnpm build`, `pnpm package:verify` (58 production files, 80,781 compressed bytes) and `pnpm verify:consumer` (isolated packed-artifact consumer).
- `graphify update . --force` regenerated `graphify-out/` without deleted snapshot/prohibited references; `graphify check-update .` passed.
- Repository-local validation completed without external workflow orchestration; no external workflow validation, execution runs, or run IDs are required or recorded.
- Delivery action: atomic commits are pushed on `feature/documentation-structure`; the pull request is open for independent review, required CI on the reviewed HEAD/base, and manual owner merge. No remote completion is claimed before merge and post-merge verification.

## 31. Migration and Compatibility

Internal documentation links/references and validator constants migrated together; no external package/API migration. Preserve git history via moves and leave unrelated work untouched.

## 32. Rollback Strategy

Revert the repository commit/PR; no history rewrite or remote mutation. Preserve unrelated canonical changes.

## 33. Risks and Mitigations

Risk: losing unresolved findings when deleting audit snapshots. Mitigation: read every file and preserve unresolved requirements in this plan/permanent docs; update all references. Risk: broken links after renames. Mitigation: global reference updates, link/docs validators and tests. Risk: over-broad validator false positives. Mitigation: explicit exclusions and positive tests for assets/fixtures/generated/ADRs/conventional files. Risk: touching pending work. Mitigation: isolated worktrees from baseline.

## 34. Known Limitations

Semantic duplication/outdated ownership remains review-owned and cannot be fully proven by deterministic validators; use review skills. Historical metrics/evidence removed from docs remain available in Git history/implementation records. Copilot/other client link compatibility may vary for lowercase paths; use standard Markdown relative links.

## 35. Implementation Deviations

No functional deviations. The pre-existing implementation-record validator already enforced record filename/identifier alignment, repository ownership and heading alignment; regression tests were added to lock those rules, while deterministic documentation-structure checks were added to existing governance validation. Generated `graphify-out/` artifacts were refreshed after documentation renames/removals. Delivery-hook compatibility: fixture Git helpers and affected-validation Git commands scrub inherited `GIT_*` variables so real pre-commit hooks in linked worktrees cannot mutate parent or worktree Git metadata; no validation was skipped or weakened.

## 36. Implementation Progress

2026-12-28: Documentation audit, snapshot removal, durable responsive guidance consolidation, lowercase kebab-case renames, reference/policy updates, validator enforcement with positive/negative tests, full local quality gates completed. Delivery (commit/push/open PR/CI/review) remains awaiting owner-controlled manual merge.

2026-12-29: Review correction removed obsolete FlowGraph validation and run-ID evidence, synchronized PR/CI delivery records, and isolated fixture Git commands from inherited hook environment variables; validation behavior was not weakened.

2026-12-29: Reconciled onto updated main containing IMP-002 commit-range validation (#38, merge commit 9dc47db44e75): resolved the quality-gate documentation conflict, updated IMP-002 links to lowercase documentation paths, declared IMP-002 remediation for prospective sequencing, and regenerated Graphify outputs without dropping either implementation.

## 37. Related Resources

Applicable AGENTS.md, docs/AGENTS.md, skills, documentation standards, existing governance validators/tests, README, implementation plans and CHANGELOG.

## 38. Final Outcome

AWAITING_DELIVERY: documentation structure standardization is implemented and validated on `feature/documentation-structure`; PR https://github.com/NexGlobalOrg/nex-ui/pull/37 is open (superseded by replacement branch `feature/replacement-documentation-structure`). Independent review and required CI for the final reviewed HEAD/base, plus manual owner merge, remain pending. No auto-merge is performed.

## 39. Validation Plan

1. Verify audit snapshot removal preserves all referenced durable knowledge/unresolved findings in this record and permanent docs.
2. Run focused documentation/repository governance validator tests with positive/negative cases for date/timestamp directories, prohibited naming, temporary snapshots, broken references and allowed conventional/sequential/excluded paths.
3. Run documentation link/reference checks, README asset checks, skill discovery checks and canonical lint/format/typecheck/tests/coverage/build/full quality gates.
4. Verify repository documentation references resolve and changed documentation contains no obsolete external-orchestration requirements.
5. Deliver via atomic commit, PR, independent PR review and required CI; leave PR open for manual owner merge; record commit SHAs, PR URLs, CI URLs and remaining limitations.

## 40. Mandatory Implementation Workflow

- [x] 1. Read applicable AGENTS.md files, skills and engineering documentation.
- [x] 2. Create and validate this numbered plan and CHANGELOG entry before edits.
- [x] 3. Implement the changes.
- [x] 4. Add or update relevant unit tests.
- [x] 5. Execute applicable skills.
- [x] 6. Execute relevant standard and custom lint validations.
- [x] 7. Execute affected unit tests.
- [x] 8. Execute applicable type checking.
- [x] 9. Execute applicable build and architecture validations.
- [x] 10. Correct all introduced or affected violations.
- [x] 11. Record actual validation results.
- [x] 12. Create atomic Conventional Commits.

## 41. Expanded documentation architecture audit and consolidation

The full-content audit classifies project-owned docs by enduring subject:
architecture, design, distribution, engineering, implementation-plan, screenshots
(no empty/unnecessary categories). Engineering docs remain directly under
`docs/engineering/` unless a cohesive subfolder is justified; no artificial
mirroring of other repositories is imposed. Organization-wide policy stays in
organization docs; repository-specific policy stays local.

Consolidation decisions:

- Remove `docs/audits/2026-12-23-consolidation-readiness/component-inventory.md` after preserving unresolved capability gaps in this record; replace its link in `docs/design/component-inventory.md` with current authoritative inventory guidance.
- Remove temporary in-progress `docs/design/RESPONSIVE_AUDIT.md`; preserve unresolved viewport/theme/accessibility follow-ups in this record and consolidate durable responsive rules into `docs/design/responsive-components.md`.
- Merge `docs/engineering/CODE_QUALITY_POLICY.md` into `docs/engineering/quality-gates.md` (single quality-policy authority) and update all references/validators/tests.
- Merge `docs/engineering/WORKFLOW_AUTOMATION.md` into `docs/engineering/implementation-traceability.md` (configuration ownership and workflow validation are part of implementation/automation governance) and update references.
- Merge overlapping `docs/engineering/AGENT_ECOSYSTEM.md` and `docs/engineering/AGENT_INSTRUCTION_GOVERNANCE.md` into one authoritative `docs/engineering/agent-governance.md` (ecosystem inventory + instruction ownership) with `agents.config.json` inventory path and validator/tests updated.
- Rename all ordinary documentation files (excluding AGENTS.md, README.md, TEMPLATE.md, sequential implementation plans, and preserved assets) to descriptive lowercase kebab-case and update all links, scripts, tests, skills and README references.

Expanded enforcement: existing documentation/repository governance validators must enforce allowed documentation categories/paths, lowercase kebab-case naming, rejection of date/timestamp/temporary milestone/snapshot directories and files, no empty documentation directories, valid internal links and asset references, implementation-record naming/ownership, and preserved conventional/sequential/asset exclusions. No duplicate Husky/CI validator logic; tests exist in existing validator suites and run through canonical lint.

Unresolved findings preserved from removed Nex UI audit/snapshot docs: missing enterprise component families and readiness gaps; unverified full visual/browser/Storybook coverage; Storybook production build/visual baselines; responsive viewport/container/theme measurements pending. Dependency/secret scanning and backend/frontend module audit findings belong to their owning repository records.

Capability gap catalog preserved from the removed dated component-inventory snapshot (current implemented public APIs remain documented in `docs/design/component-inventory.md`):

| Family                | Current implemented                                                        | Required but not implemented                                                                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Foundations           | Icon                                                                       | Typography, Text, Heading, Label, Caption, VisuallyHidden, Separator, Spacer, Portal                                                                                                                                       |
| Actions               | Button, IconButton                                                         | ButtonGroup, ToggleButton, ToggleButtonGroup, SplitButton, Link, CopyButton, FloatingActionButton                                                                                                                          |
| Inputs                | TextInput                                                                  | TextArea, NumberInput, PasswordInput, SearchInput, MaskedInput, PinInput, InputGroup, EditableText                                                                                                                         |
| Selection             | Select, Checkbox, CheckboxGroup, RadioGroup, Switch                        | MultiSelect, Combobox, Autocomplete, Slider, RangeSlider, SegmentedControl, ColorPicker, RatingInput                                                                                                                       |
| Forms                 | —                                                                          | FormField, FormLabel, FieldDescription, FieldError, FieldGroup, FormSection, FormActions, RequiredIndicator                                                                                                                |
| Date and time         | —                                                                          | Calendar, DatePicker, DateRangePicker, TimePicker, DateTimePicker, MonthPicker, YearPicker                                                                                                                                 |
| Files and media       | —                                                                          | FileUploader, FileDropzone, FileList, FilePreview, ImageViewer, Image, Avatar, AvatarGroup                                                                                                                                 |
| Overlays              | Popover, CommandSearch                                                     | Dialog, AlertDialog, ConfirmationDialog, Drawer, Sheet, Tooltip, HoverCard, DropdownMenu, ContextMenu, CommandPalette                                                                                                      |
| Data presentation     | Badge, Card                                                                | Table, DataTable, Pagination, FilterBar, SelectionToolbar, ColumnVisibilityControl, StatusIndicator, Tag, StatCard, Accordion, Collapsible, Timeline, TreeView, DescriptionList, KeyValueList, List, ListItem, VirtualList |
| Feedback              | EmptyState, LoadingState, Spinner, Skeleton, ProgressBar, CircularProgress | Alert, Banner, Toast, NotificationCenter, ErrorState, InlineLoadingIndicator, LoadingOverlay                                                                                                                               |
| Navigation            | —                                                                          | Tabs, Breadcrumb, Sidebar, NavigationMenu, Menubar, Stepper, BottomNavigation                                                                                                                                              |
| Layout                | —                                                                          | Box, Stack, Inline, Flex, Grid, Container, ScrollArea, AspectRatio, ResizablePanel, SplitPane                                                                                                                              |
| Application patterns  | —                                                                          | AppShell, Header, Footer, Toolbar, PageHeader, PageLayout, PageContent, PageSection, SidebarLayout, DashboardLayout, SettingsLayout, ResponsiveNavigationLayout                                                            |
| Charts                | —                                                                          | LineChart, BarChart, AreaChart, PieChart, DonutChart, ScatterChart, Sparkline, ChartLegend, ChartTooltip                                                                                                                   |
| Advanced interactions | —                                                                          | KanbanBoard, DragAndDropList, SortableList, TransferList, InfiniteScroll, Carousel, SearchCommand, CodeBlock, JsonViewer                                                                                                   |
| Theme/configuration   | ThemeProvider, ThemeSwitcher, ThemeScope, MotionProvider                   | LocaleProvider, DirectionProvider, IconProvider, OverlayProvider                                                                                                                                                           |

Additional preserved findings: `Spinner` can be composed inline but there is no separate `InlineLoadingIndicator` public contract; the library has no generic `Dialog` or `DataTable` (NexSignVault product dialogs/table do not satisfy library requirements); `Popover` portals into the nearest theme scope and tracks anchor movement, and consumers with a nested clipping scope can supply an explicit `portalRoot`. The public API includes 21 reusable visual/interaction components plus theme/motion providers and utilities, which do not satisfy the missing enterprise families. Missing capabilities have no public exports, component tests, stories, accessibility/theme verification, or independent consumer evidence; this catalog is not a design specification, and each future tranche needs explicit API/behavior criteria without placeholder or redundant name-only components. Readiness against the full enterprise catalog remains `NOT_IMPLEMENTED`; browser automation was not unit-only policy compliant, no Storybook production-build script/build was verified, and full Storybook/visual baselines and responsive viewport/container/theme measurements remain pending.

## 42. Exact enforcement impact and rename exclusions

Primary existing validators/tests to extend: `scripts/governance/validate-repository-governance.mjs` and `.test.mjs` (required documentation paths, docs/a11y/README/skill reference checks, documentation structure/naming/no-empty-directory rules), `scripts/documentation/validate-documentation-design.mjs` and test (README/documentation references), `scripts/governance/validate-implementation-records.mjs` and test (implementation record naming/ownership), plus any hardcoded renamed paths in `scripts/documentation/validate-component-documentation.mjs`, `scripts/documentation/validate-source-comments.mjs`, and `scripts/release/validate-release-metadata.mjs`/tests. The required-documentation lists in `validate-repository-governance.mjs` must be updated to the lowercase kebab-case paths and owned by docs structure validation. Canonical commands: `pnpm lint`, `pnpm docs:check`, `pnpm format:check`, `pnpm test`, `pnpm test:coverage`, `pnpm quality`.

Rename/exclusion rules: ordinary root `docs/` Markdown files become lowercase kebab-case (exceptions: `AGENTS.md`, `README.md`, `TEMPLATE.md`, numbered implementation-plan files, screenshots/assets). Date/timestamp/prohibited patterns reject directory/file basenames starting with `YYYY-MM-DD`/timestamp or containing temporary milestone/readiness/consolidation snapshot forms; legitimate enduring names such as `responsive-components.md` remain allowed. Exclude `.git`, `node_modules`, generated/build/coverage/vendor/fixture directories and `graphify-out/` from documentation path enumeration. Remove the historical audit snapshot and regenerate/validate `graphify-out` (or update manifest references) before quality gates so graph freshness checks do not reference removed docs.
