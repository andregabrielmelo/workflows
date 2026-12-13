# Contributing

GitHub flow: work on `feature/<name>` or `fix/<name>`, merge into `main` by pull request. Every
commit is a [Conventional Commit](https://www.conventionalcommits.org/en/v1.0.0/); release-please
cuts releases (`v1.2.0`) from them.

- **Pin every action** to a full commit SHA with its version as a comment, and every downloaded tool
  by version and checksum. Dependabot keeps them current.
- **Never interpolate a pull request's values into a script** (`${{ github.head_ref }}` inside
  `run:`): pass them through `env:`.
- **Changing or removing an input breaks callers:** `feat!:` with a `BREAKING CHANGE:` footer.
  Adding an input with a default doesn't.
- Keep `self-test.yml` calling every workflow and every input that changes behavior.
