# flag-icons

SVG country flags (`flags/4x3/`, `flags/1x1/`) plus the SASS/CSS to use them. See [README.md](README.md) for usage.

## Commands

- `yarn build`: compile `sass/` to `css/flag-icons.css` and `css/flag-icons.min.css`
- `yarn svgo path/to/flag.svg`: optimize a flag SVG and set its `flag-icons-<code>` ID from the filename
- `yarn test`: Prettier check (`yarn fix` to fix)
- `yarn start`: serve the demo on `localhost:8000`

## Changelog

Every pull request updates `CHANGELOG.md` in the same PR. Do not open a PR without it.

- Add one short line for the change under a `# Unreleased` heading at the top of the file, creating that heading if it is missing. Do not bump the version or rename the heading; that happens in the release PR (see Releasing).
- Follow the existing style: start with a verb (`Add`, `Fix`, `Update`), name the flag or feature, and end with the PR number, e.g. `- Fix the Malta flag (#1248)`. If the PR number isn't known yet, open the PR first, then push a commit adding it.
- Group related changes into one line, as the existing entries do (`Fix the X, Y and Z flags (#1, #2, #3)`).

## Releasing

Release only when the maintainer asks, for example by saying "publish". That request covers the whole release, including merging the release PR. Bump the minor version unless they ask for a major or patch one.

1. Open a release PR from a `release-x.y.z` branch. It bumps `version` in `package.json`, renames `# Unreleased` in `CHANGELOG.md` to the new version, and updates the `flag-icons@x.y.z` CDN links in `README.md` and `index.html`. It needs no changelog line of its own.
2. Merge it once the checks pass. The new version on `main` runs `.github/workflows/npm-publish.yml`, which publishes to npm and then creates the `vX.Y.Z` tag and GitHub release with that changelog section as notes. Do not create the release by hand.
3. Check that the workflow passed and that npm and the GitHub release show the new version. If a job failed, re-run the failed jobs.

Publishing uses npm trusted publishing (no npm token), which is tied to the workflow's filename, so do not rename it. The publish job must not run `yarn` (setup-node's `.npmrc` breaks yarn when there is no token).
