# Contributing

## Branches and commits

GitHub flow: `main` is always releasable, and work happens on short branches (`feature/<name>`,
`fix/<name>`) merged by pull request. release-please cuts releases from `main`.

Every commit is a [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/), because
the version and the changelog come from them. **A change that reports new problems is a breaking
change** for the projects using the config: `feat!: …` with a `BREAKING CHANGE:` footer. So is
raising a peer dependency's lowest version.

## Checking a change

```bash
npm ci
npm test
npm run format:check   # npm run format to fix
```

__CHECKS__

## Releasing

1. Merge pull requests into `main`. release-please keeps a release pull request open with the next
   version and changelog.
2. Merge it. It tags the release (`v1.1.0`), and `release.yml` publishes the package with npm's
   trusted publishing and provenance.

One-time setup: create the `redakas` scope on npmjs.com, publish the package once by hand (trusted
publishing is configured on an existing package), add this repository and `release.yml` as its
trusted publisher, and create the `npm` environment. After the first release, remove `release-as`
from `release-please-config.json`.

## Working across the Redakas packages

Each `@redakas/*` package is its own repository, cloned side by side. One that uses another as a
dev dependency names it `file:../<repository>` until that package is published, so a change is
tried at once. Before this repository's first release, replace each with the published version:

```bash
npm install --save-dev @redakas/prettier-config@^1.0.0
```
