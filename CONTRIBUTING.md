# Contributing

Thanks for helping keep flag-icons accurate. Most contributions are fixes to existing flags or additions of new ones. This guide covers both.

## Reporting a wrong flag

Open an issue that names the flag code (for example `ke` or `gb-sct`), describes what is wrong, and links an authoritative source: a government or legal document, or a well-sourced Wikimedia Commons file. Screenshots comparing the current and expected flag help a lot.

## Which flags are accepted

- **Countries and territories** with an [ISO 3166-1 alpha-2](https://www.iso.org/obp/ui/#search/code/) code, using the flag that the territory officially flies.
- **Subdivisions** with an [ISO 3166-2](https://www.iso.org/obp/ui/#search/code/) code and an official flag in wide use, such as `gb-sct` or `es-ct`. These are added case by case, not as complete sets.
- **International organisations** of states with an official flag, such as `eu`, `un` and `asean`.

Not accepted: historical or alternative flags, language or combination flags (for example US and UK together), sports and event flags, and unofficial or political flags. If a request doesn't clearly fit, open an issue to discuss it before doing the work.

## Adding or fixing a flag

1. Every flag needs two files with the same name: `flags/4x3/xx.svg` (`viewBox="0 0 640 480"`) and `flags/1x1/xx.svg` (`viewBox="0 0 512 512"`). The flag's own proportions are kept, centred or cropped to fit the box. Don't stretch it.
2. Start from a vector source with a compatible license (public domain or CC0, such as most flags on Wikimedia Commons) and say where it came from in the pull request.
3. Optimize each file, which also sets its ID from the filename:

   ```bash
   yarn svgo flags/4x3/xx.svg flags/1x1/xx.svg
   ```

   Keep the first line of each file as it is in the repository (`<svg xmlns="http://www.w3.org/2000/svg" id="flag-icons-xx" viewBox="...">`).

4. For a new flag, also:
   - add an entry to `country.json` (`code`, `name`, `capital`, `continent`, `iso`, `flag_1x1`, `flag_4x3`), and run `python3 flags.py` to check that it matches the files;
   - add the code to `$flag-icons-included-countries` in `sass/_variables.scss` (ISO 3166-1 codes in alphabetical order, others under `// Other flags`), then run `yarn build`.
5. Check the result in a browser with `yarn start` at both sizes, and with and without the `fis` class.

## Pull requests

- Keep each pull request to one change: one flag, or one group of closely related flags.
- Add a line to `CHANGELOG.md` under `# Unreleased`, following the existing style, for example `- Fix the Malta flag (#1248)`. If you don't know the PR number yet, open the PR first and then push a commit that adds it.
- Run `yarn test` (Prettier) before pushing. `yarn fix` fixes the formatting.
- Include a before and after screenshot for any visual change.
