# Release process

Nex UI uses Semantic Versioning and publishes
`@nexglobalorg/nex-ui` exclusively to GitHub Packages. The package
manifest uses the verified lowercase owner scope, sets
`publishConfig.registry` to `https://npm.pkg.github.com`, declares
`publishConfig.access: "public"`, and has no npmjs.com publication
configuration. Its `repository`, `homepage`, and `bugs` metadata associate the
package with the public `NexGlobalOrg/nex-ui` repository, while
`description`, `keywords`, and `author` describe the package and owner. No
open-source license is assigned; `license` remains `UNLICENSED` until the owner
decides, and the packed `LICENSE` file records that UNLICENSED status.

## Permanent governance rules

GitHub Packages is the official registry. Published versions, tags, and GitHub
Releases are immutable and must never be overwritten or deleted. Releases use
Semantic Versioning and Conventional Commits through the protected-main release
pull-request flow, require the complete quality and package/consumer gates
before publication, and keep package metadata and documentation synchronized
with the packed artifact. NexSignVault consumes only explicitly pinned published
`@nexglobalorg/nex-ui` versions from GitHub Packages; vendored tarballs
must not be reintroduced. Credentials never belong in repository files, and
automation must preserve branch protection and implementation traceability.
Apply `.agents/skills/package-release-validation/SKILL.md` when changing any of
these contracts.

## Version and release policy

Release Please derives versions and release notes from Conventional Commits
using `release-please-config.json` and `.release-please-manifest.json`. The
minimum accepted baseline is `acceptedReleaseBaseline` in
`scripts/release/validate-release-metadata.mjs` (currently `0.13.0`); the
current package version is declared by `package.json` and repeated in
`.release-please-manifest.json`, and both must be valid exact SemVer values
that agree and are at or above that floor. The release configuration has no
`bootstrap-sha`; Git tags, GitHub Releases, and GitHub Packages publications
are created only by the ordered release workflow after the release pull request
is merged. If a `bootstrap-sha` is added later, it must be a full 40-character
commit hash from the current history.

`package.json` and `.release-please-manifest.json` must always declare the same
version; `pnpm check:release` enforces that along with valid SemVer strings, the
Release Please configuration, and changelog headings. The accepted release floor
is `acceptedReleaseBaseline` in
`scripts/release/validate-release-metadata.mjs`. The plan job verifies that
`package.json` and `.release-please-manifest.json` agree and are at or above the
floor, then passes the floor to the plan, publish, and finalize guards. Because
the floor is not replaced by the post-merge package version, a merged release
candidate at the new version remains publishable while downgrades below the
floor are still rejected. Raising `acceptedReleaseBaseline` is part of accepting
a higher released version. Release versions use Semantic Versioning with
Conventional Commits types:

- `fix`, `perf`, and `revert` produce a patch release.
- `feat` produces a minor release.
- A breaking change marker produces a major release.
- `refactor`, `docs`, `test`, `build`, `ci`, `chore`, and `style` produce no
  release unless paired with a releasing or breaking change; documentation-only
  and development-only changes therefore ship inside the next releasing change.
- Pre-release versions such as `0.14.0-rc.1` are valid SemVer, must still be
  greater than the accepted baseline, and keep the `vX.Y.Z` tag format.
- The first publication is the first planned version above the accepted
  baseline. A version already present in GitHub Packages is never republished;
  the publish step detects it and skips publication, and duplicate tags or
  releases are reconciled instead of recreated.
- The plan job passes the accepted release floor to the publish and finalize
  jobs. A proposed version that is invalid or not greater than the floor fails
  the workflow before publication, so automation cannot downgrade the package.
- Raising `acceptedReleaseBaseline` in
  `scripts/release/validate-release-metadata.mjs` is part of accepting a higher
  released version.

Release Please uses `skip-changelog: true`. Release notes live in the GitHub
Release and release pull request; `CHANGELOG.md` remains the manual
implementation-record changelog and is never rewritten by automation. Its
`## X.Y.Z` headings must stay valid SemVer at or below the package version.

## Release pull requests and protected main

`main` requires pull requests, linear history, squash merges, and required
`quality` and CodeQL checks with no bypass actors, so the pipeline never pushes
version commits directly to `main`. On a `main` push, the workflow runs quality
validation and asks Release Please to either create or update a release pull
request or identify a merged release candidate. Merging the release pull
request publishes the new `package.json` and manifest version through the
normal protected-branch path.

Release Please creates the release pull request commit
`chore(release): release X.Y.Z` (optionally with a GitHub pull-request suffix).
Implementation governance accepts only that exact subject when the commit
changes only `package.json` and `.release-please-manifest.json` with matching
versions. Ordinary commits still require Commitlint and the implementation
trailer and record rules.

Creating a pull request with the repository `GITHUB_TOKEN` requires the
organization and repository Actions workflow permission
`can_approve_pull_request_reviews` to be enabled (**Allow GitHub Actions to
create and approve pull requests**). The organization policy gates the
repository setting: a repository update fails with HTTP 409 while the
organization policy is off. Both are enabled, while
`default_workflow_permissions` stays `read`, so every job still declares its
own minimal `permissions`. Check both values with
`gh api orgs/NexGlobalOrg/actions/permissions/workflow` and
`gh api repos/NexGlobalOrg/nex-ui/actions/permissions/workflow` before
diagnosing a release pull-request failure.

The workflow keeps an optional narrow alternative: a fine-grained
`RELEASE_PLEASE_TOKEN` secret (or a GitHub App installation token) with
`contents: write`, `pull-requests: write`, and `issues: write` for this
repository only. The plan and finalize jobs use
`secrets.RELEASE_PLEASE_TOKEN || github.token`, so a narrower credential can be
adopted without workflow changes. Publish authentication always uses the native
`GITHUB_TOKEN`. No workflow approves pull requests, no long-lived personal
access token is stored, and `main` protections are unchanged.

Pull requests created with `GITHUB_TOKEN` do not trigger `pull_request` workflow
runs, so the plan job explicitly dispatches the required checks after creating
or updating the release pull request. A follow-up step runs
`gh workflow run quality.yml` and `gh workflow run codeql.yml` for the release PR
branch using the job's short-lived token and the plan job's `actions: write`
permission. `quality.yml` and `codeql.yml` accept `workflow_dispatch` for this
purpose. `release-please-config.json` sets `always-update: true` so the release
PR branch is force-updated against the latest `main` even when release notes are
unchanged; strict required status checks then validate the current branch head.
`pnpm check:release` rejects a configuration without `always-update: true`. The
dispatch never approves or merges the release pull request.

A release candidate that is detected on `main` and a dry-run
`workflow_dispatch` both avoid creating pull requests, tags, or publications.

## Ordered pipeline

`.github/workflows/release.yml` triggers only on pushes to `main` and explicit
manual `workflow_dispatch`; it never triggers on pull requests or feature
branches. Workflow-level permissions are empty, external actions are pinned to
immutable commit SHAs, and Node `24.18.0` and pnpm `12.18.0` are pinned. A
non-cancelling concurrency group serializes release runs.

Each run follows this order:

1. The `quality` job sets up pinned Node/pnpm, installs from the frozen
   lockfile, validates the incoming commit range through the centralized
   governance resolver with raw `BASE_SHA`, `HEAD_SHA`, and `DEFAULT_BRANCH`
   event values, runs `pnpm audit`, and runs the complete `pnpm quality`
   pipeline. Nothing publishes if any check fails.
2. The `plan` job runs `pnpm release:plan` with Release Please manifest state.
   It outputs the candidate version and tag for a merged release pull request,
   or creates/updates the release pull request for eligible unreleased commits.
   When a release pull request is created or updated, it dispatches the required
   Quality and CodeQL workflows on that pull request branch.
3. The `publish` job runs only for a release candidate on `main` and outside
   dry-run mode. It verifies that `package.json` name/version and tag `vX.Y.Z`
   match the planned version, runs `pnpm build`, strict
   `pnpm package:verify` (production tarball allowlist, required LICENSE/README,
   metadata, and export targets), and `pnpm verify:consumer` (packed install,
   public root/theme-token imports, styles, themes, and TypeScript), checks
   GitHub Packages for the version, and publishes idempotently with
   `pnpm publish --no-git-checks --access public` using `NODE_AUTH_TOKEN` from
   `GITHUB_TOKEN` and the scoped GitHub Packages registry. After publishing it
   runs `pnpm verify:consumer -- --registry <version>`, which installs the exact
   published version from GitHub Packages in a fresh isolated consumer and
   repeats the type check, Vite build, theme-token stylesheet check, and
   runtime export assertions.
4. The `finalize` job runs only after successful publication. Release Please
   creates the matching Git tag and GitHub Release with generated notes; it
   rejects candidates that do not match the planned version/tag.

Job permissions are minimal: `quality` has `contents: read`; `plan` needs
`actions: write` for the required-check dispatch plus release-PR branch, label,
and pull-request writes; `publish` has `contents: read` and `packages: write`;
`finalize` has `contents`, `issues`, and `pull-requests` write for the release
and release-PR state. No token is committed to the repository.

## Publication verification

A successful `pnpm publish` exit code is not evidence of publication. The
publish job verifies the registered version by installing
`@nexglobalorg/nex-ui@<version>` from GitHub Packages in an isolated consumer;
the release counts as complete only when the registry version, the `vX.Y.Z`
tag, and the GitHub Release agree. Quality and release workflows run on
`ubuntu-latest`: nothing in the pipeline is platform-specific, and hosted macOS
runners stayed unavailable long enough to block pull requests and releases.

## Retries and duplicate protection

The registry is checked for the planned version before publishing. If a
previous run published the package but failed during tag/release creation,
rerun the workflow with `workflow_dispatch` and `dry_run` set to `false`:
publication is skipped for the existing version and finalization completes the
tag/release. Duplicate GitHub Release errors are treated as already finalized
when Release Please reports the tag/release exists, and Release Please updates
its release-pull-request labels to reconcile state. Concurrent runs are
serialized, and an already-tagged release is not published again.

## Manual dry run

`pnpm release:dry-run` runs the Release Please plan in read-only mode and
prints the candidate release or release pull request without creating a PR,
tag, release, or package. It requires a GitHub token with repository read
access and must not be used to bypass protected-branch review. Workflow
`workflow_dispatch` defaults to `dry_run: true`, which skips publish and
finalize jobs.

## Authentication and package access

- **Publisher authentication:** Use the native GitHub Actions `GITHUB_TOKEN`.
  Do not add a long-lived personal access token secret for publishing.
- **Scoped registry resolution:** The project `.npmrc` remains credential-free and contains
  only `@nexglobalorg:registry=https://npm.pkg.github.com` (plus the
  existing `save-exact` setting). Unscoped npm dependencies continue to use
  their default registry.
- **NexSignVault package access:** Before the
  `NexGlobalOrg/NexSignVault` repository can install the published
  package from GitHub Packages with its own `GITHUB_TOKEN`, a package owner
  must open the package settings in GitHub, add
  `NexGlobalOrg/NexSignVault` under **Manage Actions access**, and grant
  the `Read` role. This is a manual owner/package-admin action after the
  package exists; GitHub's package REST API requires package permissions not
  available to ordinary repository tokens. The consumer workflow then requests
  `packages: read` alongside `contents: read`, uses `setup-node` with the
  GitHub Packages registry/scope, and supplies `GITHUB_TOKEN` through
  `NODE_AUTH_TOKEN`; no PAT is necessary for that CI installation path.
- **Local developers:** Follow the user-level token setup in
  [local development](./local-development.md). Never commit tokens or an
  authenticated `.npmrc` to this repository.

## Release verification checklist

1. Confirm the release pull request contains only the versioned package manifest
   and Release Please manifest changes and preserves implementation records and
   their `[Unreleased]` changelog entries.
2. Confirm quality, centralized commit-range validation, audit, package
   verification, and consumer verification pass before publication.
3. Confirm the published version and release tag both equal the planned
   Semantic Version, confirm the post-publication registry consumer
   verification passed, and confirm package visibility in GitHub Packages. The
   initial publication must be public as explicitly authorized; GitHub Packages
   requires authentication for npm installs even when a package is public.
4. Keep the NexSignVault repository granted read access under the package's
   **Manage Actions access** settings so its workflow can install with its
   own `GITHUB_TOKEN` and `packages: read`.
5. If a run fails after publication, rerun the release workflow with
   `dry_run: false` rather than publishing manually.

Do not add an open-source license or claim one until the owner chooses it;
keep the manifest's `UNLICENSED` value and the UNLICENSED `LICENSE` notice
until that decision. Never place registry credentials in project files or
workflow source, and do not add a competing npmjs.com registry or publish
configuration.
