HV Publish
==========

Within bitbucket pipelines:

```
yarn run build # build your site
npm install -g @hv/publish
save2repo
hv-publish
```
Under the assumption of the build directory being at `./build`.

Run `hv-publish --help` for all options.

## Secrets

### Repositories in DEPT's org: Infisical

Most pipelines only need one secret: an Infisical token in `HVPUBLISH_SECRETS` (or `INFISICAL_TOKEN`, `DACH_HVPUBLISH_SECRETS`). hv-publish loads all other values from Infisical. Values that are already set in the environment win over Infisical.

**Never give this token to a repository outside DEPT's org**, e.g. a client's. It can read every shared secret: Cloudflare and Netlify tokens, the global dept.dev token and the private key of our GitHub App. Anyone who can change a workflow in that repository can print them.

### Repositories outside DEPT's org: only what they need

Without an Infisical token, hv-publish skips Infisical and reads these from the environment:

| Variable | What for | Where it comes from |
|---|---|---|
| `CLOUDFLARE_API_TOKEN` | Uploads the build to Cloudflare Pages | A token with *Cloudflare Pages: Edit* only. It works for every Pages project in its account, so use a Cloudflare account that only holds this site, not the shared one. |
| `CLOUDFLARE_ACCOUNT_ID` | The Cloudflare account to publish to | Not a secret: a variable is fine. |
| `HVIFY_TOKEN` | Adds the deploy to dept.dev | A project token, see below. Never the global token. |
| `GITHUB_TOKEN` | Commit status and GitHub deployment | Provided by GitHub Actions. |

Netlify sites need `NETLIFY_AUTH_TOKEN` instead of the two Cloudflare values. `save2repo` also needs the `GH_BUILD_*` values of our GitHub App, which is only installed in our org: outside it, `save2repo` needs extra setup.

### The dept.dev token (`HVIFY_TOKEN`)

dept.dev accepts two kinds of token:

- The **global token** works for every project. It is in Infisical, for DEPT's own repositories only.
- A **project token** only works for its own project. A dept.dev admin creates it with `node bin/deploy-token.js <project-key>` in hvify. It is shown once: store it as the repository's `HVIFY_TOKEN` secret. See [Deploy tokens](https://github.com/dept/hvify/blob/dept.dev/docs/projects.md#deploy-tokens) in hvify.

hv-publish sends the token in the `Authorization` header, and the pipeline fails if dept.dev rejects the deploy.

### The project on dept.dev

The project is the repository name without its owner (`GITHUB_REPOSITORY` or `BITBUCKET_REPO_SLUG`). **It has to exist before the first deploy**: an admin creates it on https://dept.dev/admin/projects/new. Otherwise dept.dev rejects the deploy and the pipeline fails, with `Project not found` for the global token or `Not authorized` for a project token.

If a repository is renamed, e.g. when it moves to a client's org, pass the old name with `--project`. A project token only works for the project it was created for.

### Example: GitHub Actions outside DEPT's org

```yaml
jobs:
  build:
    runs-on: ubuntu-latest
    # The org's default token may be read-only
    permissions:
      contents: read
      statuses: write
      deployments: write
    steps:
      # ... build to ./build
      - run: npm install --global @hv/publish
      - run: hv-publish --project <dept.dev project> --sitename <pages project>
        env:
          CLOUDFLARE_API_TOKEN: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          CLOUDFLARE_ACCOUNT_ID: ${{ vars.CLOUDFLARE_ACCOUNT_ID }}
          HVIFY_TOKEN: ${{ secrets.HVIFY_TOKEN }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

By default the Cloudflare Pages project is `hv-<name>` (`--name`, which defaults to the project). To use another one, pass `--sitename`. hv-publish creates the Pages project on the first deploy. `--site` is only for Netlify.

Pages names are unique across all of Cloudflare. If the name is still used, e.g. by the same site in DEPT's account, Cloudflare gives the new project a different `*.pages.dev` address. Deploys still work, but choose a new name to keep the addresses predictable.

## Combination Strategy (`hv-publish` and `save2repo`)

`hv-publish` and `save2repo` are very often used in conjunction, but the order may vary:

    - hv-publish
    - save2repo

or

    - save2repo
    - hv-publish

The first should be the normal case. But whatever the order, we want to get most out of the combination:

`hv-publish` should
- publish to Netlify
- save the website info to dept.dev
- save the commit info to dept.dev
    - of the source repository
    - and the build repository

`save2repo` should
- commit to another bitbucket git repository
    - the commit message should include the dept.dev index + commit messages

To make sure this works for both order cases, let's take these steps:

### `hv-publish`, then `save2repo`

- hv-publish
    - publish to Netlify
    - save to dept.dev --> `.hv-publish.json`
- save2repo
    - save to repo, use info of `.hv-publish.json` --> .save2repo.json
    - patch dept.dev

### `save2repo`, then `hv-publish`

- save2repo
    - save to repo, use only commit messages --> `.save2repo.json`
- hv-publish
    - publish to Netlify
    - save to dept.dev, use info of `.save2repo.json`
    - update commit message with info of hv-publish

### Combined

- hv-publish
    - publish to Netlify
    - if `.save2repo.json`
        - save to dept.dev with all info
        - update commit message with info from dept.dev
    - else
        - save to dept.dev without build_repo info
        - save result to `.hv-publish.json`

- save2repo
    - if `.hv-publish.json`
        - commit to repo with info from `.hv-publish.json`
        - patch dept.dev with commit info
    - else
        - commit to repo without dept.dev info (no index)
        - save commit info to `.save2repo.json`



