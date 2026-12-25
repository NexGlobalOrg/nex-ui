# Independent project development

Nex UI and NexSignVault are independent repositories. NexSignVault consumes
`@nex-ui/react` through a versioned local package tarball; application code
uses only the public package exports and never imports sibling source paths.

For a local Nex UI change, run `pnpm quality` and `pnpm verify:consumer` in
`nex-ui`. The consumer check packs the current build into a temporary,
standalone React app and removes that temporary artifact after verification.
When a coordinated NexSignVault task explicitly requests unpublished package
integration, bump the Nex UI version, pack the verified build into
`NexSignVault/frontend/vendor/`, update the consumer manifest and lockfile, and
verify the consumer with its frozen lockfile. This local artifact does not
publish the package or authorize committing or pushing either repository.

For registry-based integration, authenticate to GitHub Packages with a
user-level token that has only `read:packages`, then install the released
version from the consumer's frozen lockfile.

Never replace public API package consumption with sibling source paths or
commit local registry credentials. Publish only after explicit authorization
and successful package and consumer verification.
