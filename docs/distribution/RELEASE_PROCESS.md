# Release process

Nex UI uses Semantic Versioning and publishes
`@gabrielalmeidaflores/nex-ui` to GitHub Packages. Its `repository` metadata
links the package to the public `GabrielAlmeidaFlores/nex-ui` repository.
Publication runs only for a published GitHub Release; the workflow reruns
`pnpm quality` and uses that repository's `GITHUB_TOKEN` with `packages: write`.
The separate publish job rebuilds and verifies its package on its own runner
before publishing; it does not reuse the verification job's build directory.

For each release:

1. Update `package.json` and `CHANGELOG.md` intentionally and keep the React
   peer range compatible. Keep implementation records and linked changelog
   entries consistent; the release workflow validates the checked-out
   traceability documents before quality and tag verification.
2. Install from the frozen lockfile, run `pnpm audit`, and run `pnpm quality`.
   Resolve all known advisories before publishing.
3. Review the packed file list, declarations, CSS, bundle size, and isolated
   consumer output.
4. Push the release commit and create a GitHub Release whose tag matches the
   package version (`vX.Y.Z`). Publishing the release triggers the workflow.
5. Verify the package version and visibility in GitHub Packages. The initial
   publication must be public as explicitly authorized; GitHub Packages
   requires authentication for npm installs even when a package is public.
6. Keep the NexSignVault repository granted read access under the package's
   **Manage Actions access** settings so its workflow can install with its
   own `GITHUB_TOKEN` and `packages: read`.

Do not add a license or claim an open-source license until the owner chooses
one. Never place registry credentials in project files or workflow source.
