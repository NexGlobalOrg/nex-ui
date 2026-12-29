# Independent project development

Nex UI and NexSignVault are independent repositories. NexSignVault consumes
`@nex-ui/react` through a versioned local package tarball; application code
uses only the public package exports and never imports sibling source paths.

Each repository owns its manifests, lockfiles, dependencies, build output, and
quality commands. The parent directory is only a container: it must not contain
a `package.json`, lockfile, or `node_modules`, and no repository may resolve
dependencies from a parent directory. Run commands from inside the repository:

```sh
cd nex-ui
pnpm install --frozen-lockfile
pnpm quality
```

For an isolated validation, copy or check out the repository outside any parent
`node_modules` tree, install from its frozen lockfile, and run `pnpm quality`.
Cross-repository development must use the public package artifact and explicit
version pinning described below—not sibling source imports or inherited
workspace packages.

For a local Nex UI change, run `pnpm quality` and `pnpm verify:consumer` in
`nex-ui`. The consumer check packs the current build into a temporary,
standalone React app and removes that temporary artifact after verification.
When a coordinated NexSignVault task explicitly requests unpublished package
integration, bump the Nex UI version, pack the verified build into
`NexSignVault/frontend/vendor/`, update the consumer manifest and lockfile, and
verify the consumer with its frozen lockfile. This local artifact does not
publish the package or authorize committing or pushing either repository.

For registry-based integration, use GitHub Packages as the exclusive npm
registry and authenticate locally through a user-level token. Create a classic
GitHub personal access token with only `read:packages` for installation. A
`write:packages` scope is only needed for an explicitly authorized manual
recovery action; GitHub Actions release publishing normally uses the native
`GITHUB_TOKEN` through the ordered release workflow. Configure it in your
user-level npm configuration, never in this repository:

```ini
@nexglobalorg:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GH_PACKAGES_READ_TOKEN}
```

Export `GH_PACKAGES_READ_TOKEN` in your shell and install the released version:

```sh
pnpm add @nexglobalorg/nex-ui@<version>
```

Keep the registry entry scoped to `@nexglobalorg` so unrelated npm
dependencies are not redirected to GitHub Packages. Do not commit tokens,
authenticated `.npmrc` files, or credentials to either repository.

Cross-repository installation from `NexGlobalOrg/NexSignVault` follows
the same scoped package contract. Its current checked-in vendor tarball path
remains unchanged until a coordinated adoption; before registry-based CI
installation, a package owner must grant `NexGlobalOrg/NexSignVault`
read access under the package's **Manage Actions access** settings. The
consumer workflow then uses its own `GITHUB_TOKEN` with `packages: read` and
`contents: read`, configured through `setup-node` and `NODE_AUTH_TOKEN`; no
long-lived PAT is required for CI. This access grant is a manual GitHub package
setting because repository-scoped tokens cannot manage package permissions.

Never replace public API package consumption with sibling source paths or
commit local registry credentials. Publish only through the authorized release
workflow after successful quality, package, and consumer verification. To
preview the next semantic version or release pull request without mutating
GitHub, set a repository read token and run `pnpm release:dry-run`; the command
does not create a release PR, tag, release, or package. Workflow dispatch
defaults to the same read-only dry run. See the
[release process](./release-process.md) for pipeline ordering, manual GitHub
settings, and retry behavior. Showcase documentation deployment is a separate
GitHub Pages workflow described in
[showcase deployment](./showcase-deployment.md).
