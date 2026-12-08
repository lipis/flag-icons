# flag-icons

SVG country flags (`flags/4x3/`, `flags/1x1/`) plus the SASS/CSS to use them. See [README.md](README.md) for usage.

## Commands

- `yarn build`: compile `sass/` to `css/flag-icons.css` and `css/flag-icons.min.css`
- `yarn svgo path/to/flag.svg`: optimize a flag SVG (then `yarn ids` updates the flag IDs)
- `yarn test`: Prettier check (`yarn fix` to fix)
- `yarn start`: serve the demo on `localhost:8000`

## Changelog

Every pull request updates `CHANGELOG.md` in the same PR. Do not open a PR without it.

- Add one short line for the change under a `# Unreleased` heading at the top of the file, creating that heading if it is missing. Do not bump the version or rename the heading; the maintainer does that on release.
- Follow the existing style: start with a verb (`Add`, `Fix`, `Update`), name the flag or feature, and end with the PR number, e.g. `- Fix the Malta flag (#1248)`. If the PR number isn't known yet, open the PR first, then push a commit adding it.
- Group related changes into one line, as the existing entries do (`Fix the X, Y and Z flags (#1, #2, #3)`).
