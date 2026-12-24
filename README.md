<p align="center">
    <a href="https://github.com/brio-js/.github"><img src="https://raw.githubusercontent.com/brio-js/.github/main/brand/covers/dot-github.jpg" alt="One toolbox, every repo. A workflow file that calls the shared package check." width="100%"></a>
</p>

<h1 align="center">brio-js/.github</h1>

<p align="center">
    <strong>The shared workflows, templates and brand of the BrioJS organization.</strong>
</p>

<p align="center">
    <a href="https://github.com/brio-js/.github/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/brio-js/.github/ci.yml?branch=main&label=CI&labelColor=241c15" alt="CI"></a>
    <a href="https://github.com/brio-js/.github/blob/main/LICENSE.txt"><img src="https://img.shields.io/badge/license-MIT-7c6b5a?labelColor=241c15" alt="License: MIT"></a>
</p>

<p align="center">
    <a href="#reusable-workflows"><strong>Reusable workflows</strong></a> ·
    <a href="#releasing-a-package"><strong>Releasing a package</strong></a> ·
    <a href="#brand"><strong>Brand</strong></a> ·
    <a href="https://github.com/brio-js"><strong>Organization</strong></a>
</p>

---

What every repository of the [brio-js](https://github.com/brio-js) organization shares: reusable workflows, issue and
pull request templates, the organization profile (`profile/README.md`) and the brand (`brand/`).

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

## Brand

Every README of the organization opens with a cover from [`brand/covers/`](./brand/covers), linked from `main`, so a new
cover reaches every repository and npm page at once. All of them come from one template:

| File | What it holds |
| --- | --- |
| `brand/covers.js` | The title, text, color and picture of each cover |
| `brand/covers.css` | The look: the colors and fonts of the website |
| `brand/captures/` | The pictures, all real: scenes, games and pages of BrioJS |
| `brand/logo.svg`, `brand/logo.png` | Capibrio, the logo |

To change one, edit the template and run `node brand/render.mjs [id]` (it needs Playwright with a Chromium). Each module
has one color, the same in its cover, its badges and the family table:

| Module | Color | Module | Color |
| --- | --- | --- | --- |
| core | `#f19a32` | website | `#dc5a2a` |
| xr | `#b8436b` | benchmark | `#7a4fa3` |
| mcp | `#2f5c40` | .github | `#7c6b5a` |
| playground | `#2c7a7b` | | |

The pictures of the demo games and benchmark scenes show third-party assets, credited in
[`playground`](https://playground.briojs.gregorium.com/credits) and [`benchmark`](https://github.com/brio-js/benchmark#assets-and-licenses).

## Checks of this repository

```sh
node --test tests/*.test.mjs
actionlint
```

## The BrioJS family

| Repository | What it is |
| --- | --- |
| [![core](https://img.shields.io/badge/core-f19a32?style=flat-square)](https://github.com/brio-js/core) | The engine: 2D, 3D, ECS, WebGL2, audio, input and save states |
| [![xr](https://img.shields.io/badge/xr-b8436b?style=flat-square)](https://github.com/brio-js/xr) | Virtual reality through WebXR |
| [![mcp](https://img.shields.io/badge/mcp-2f5c40?style=flat-square)](https://github.com/brio-js/mcp) | The Model Context Protocol server, which connects AI agents to a game |
| [![playground](https://img.shields.io/badge/playground-2c7a7b?style=flat-square)](https://github.com/brio-js/playground) | The IDE in the browser, the player and the demo games |
| [![website](https://img.shields.io/badge/website-dc5a2a?style=flat-square)](https://github.com/brio-js/website) | The landing page |
| [![benchmark](https://img.shields.io/badge/benchmark-7a4fa3?style=flat-square)](https://github.com/brio-js/benchmark) | Brio Bench: real game scenes, measured on your GPU |
| [![.github](https://img.shields.io/badge/.github-7c6b5a?style=flat-square)](https://github.com/brio-js/.github) | **Shared workflows, templates and brand** (you are here) |

## License

[MIT](./LICENSE.txt)
