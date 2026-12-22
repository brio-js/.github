# brio-js/.github

What every repository of the [brio-js](https://github.com/brio-js) organization shares: reusable workflows, issue and
pull request templates, and the organization profile (`profile/README.md`).

## Reusable workflows

A repository calls them from short files of its own, for example:

```yaml
jobs:
  package:
    uses: brio-js/.github/.github/workflows/package-check.yml@main
```

| Workflow | What it does | The caller provides |
| --- | --- | --- |
| `package-check.yml` | Type check, tests, build and package contents (Node 22), tests (Node 24) | Scripts `typecheck`, `test`, `build`; input `package-files` when the package ships other files |
| `browser-tests.yml` | Playwright in Chromium with SwiftShader, report uploaded on failure | Script `test:e2e` |
| `site-check.yml` | The production build of a website | Script `build`, `bun.lock` |
| `release-version.yml` | Fails a pull request into `main` that brings no new version | `CHANGELOG.md` |
| `package-release.yml` | Publishes to npm: the stable version from `main`, `x.y.z-next.<run>` from `develop` | A workflow named `release.yml`, script `check` |

They use the composite actions of [`actions/`](./actions). Both are used from `main`, so a change here reaches every
repository when it is merged into `main`: merge it into `develop` first and check it with a caller that points at
`@develop`.

## Releasing a package

Every merge into `main` of a package repository releases the version in its `package.json`:

1. On `develop`, run `npm version <x.y.z> --no-git-tag-version`, rename `## [Unreleased]` in `CHANGELOG.md` to
   `## [<x.y.z>] - <date>`, keep an empty `## [Unreleased]` above it and update the links at the bottom.
2. Open a pull request from `develop` into `main` and merge it when CI is green.

A merge into `develop` publishes a prerelease on the `next` dist-tag. A package marked `"private": true` publishes
nothing.

### Setting up npm for a package

Publishing uses [trusted publishing](https://docs.npmjs.com/trusted-publishers), so no npm token is stored. A
maintainer sets it up once per package, because it needs their npm login and second factor:

1. **First version only**: npm can trust a workflow only for a package that exists. Remove `"private": true`, build,
   and publish by hand from a clean checkout of `main` (`npm publish --access public --tag next` for a prerelease).
2. On npmjs.com, open the package settings, **Trusted Publisher**, GitHub Actions, and enter the organization
   `brio-js`, the repository name and the workflow `release.yml` (the calling file, not `package-release.yml`), with
   publishing allowed. A new trusted publisher must publish within 2 days, so do it right before a release.
3. After a release has used it, delete the `NPM_TOKEN` secret, if the repository has one. npm stops accepting tokens
   that bypass the second factor in January 2027.

## Checks of this repository

```sh
node --test tests/*.test.mjs
actionlint
```

## License

[MIT](./LICENSE.txt)
