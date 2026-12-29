# Changelog

## [3.1.1] - 2026-12-29

- fix: Deploys failed if the commit message contained double quotes, e.g. `Revert "Add footer"`, and `$(...)` in a commit message or branch name was run as a command
- **Changed behaviour:** `save2repo` now exits with an error, so the pipeline fails, if anything goes wrong, e.g. if it can't push to the build repository or a required option is missing
- **Changed behaviour:** `--sitename` now also works without `--site`. It used to be ignored, and the site went to `hv-<name>`
- If an upload to Cloudflare fails, show the reason instead of an error about creating the project
- fix: `hv-publish` option values that look like numbers, e.g. `--project 2025` or `--branch 1.10`, are now used exactly as given
- add `prepublishOnly` script which builds project when published to npm


## [3.1.0] - 2026-12-29

- ***This build is broken, DO NOT USE THIS***
- **Changed behaviour:** `hv-publish` now exits with an error, so the pipeline fails, if dept.dev rejects the deploy, the upload fails or a required option is missing
- **Changed behaviour:** `save2repo` now exits with an error if dept.dev rejects the update
- Send the dept.dev token in the `Authorization` header instead of the URL, so it doesn't end up in server logs
- Don't print tokens when a required option is missing
- Don't print the credentials of the build repository

## [3.0.6] - 2025-05-23

- fix: Netlify deployment would fail when creating new sites

## [3.0.5] - 2025-05-14

- avoid warning about wrangler being missing and being installed

## [3.0.4] - 2025-05-14

- fix: Cloudflare would not deploy with uppercase in project name, so we make them lowercase.

## [3.0.3] - 2025-05-12

- Retrieve Github token from app secrets

## [3.0.0] - 2025-05-09

- Add Github as a provider
- Use Infisical to retrieve env vars
- Publish to Cloudflare by default
- Removed heavy Dependencies (like Netlify) for much faster install
- breaking: requires Node 18+

## [2.0.12] - 2025-02-24

- Replaced `hv.dev` with `dept.dev` (endpoint)
