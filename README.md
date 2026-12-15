# flag-icons

> A curated collection of all country flags in SVG — plus the CSS for easier integration. See the [demo](https://flagicons.lipis.dev).

## Install

You can either [download](https://github.com/lipis/flag-icons/archive/main.zip) the whole project as is or install it via npm, Yarn or Composer:

```bash
npm install flag-icons
# or
yarn add flag-icons
# or
composer require lipis/flag-icons
```

## Usage

First, you need to import the CSS:

```js
import "/node_modules/flag-icons/css/flag-icons.min.css";
```

or use CDN:

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.8.0/css/flag-icons.min.css"
/>
```

or use Sass:

```scss
@use "node_modules/flag-icons/sass/flag-icons";

// or with custom configuration
@use "node_modules/flag-icons/sass/flag-icons" with (
  // Override path to flags directory
  $flag-icons-path: "node_modules/flag-icons/flags",

  // Include only specific country flags
  $flag-icons-included-countries: (
    "gr",
    "de",
    "gb",
  )
);
```

You can find all available variables in [`sass/_variables.scss`](sass/_variables.scss).

For using the flags inline with text add the classes `.fi` and `.fi-xx` (where `xx` is the [ISO 3166-1-alpha-2 code](https://www.iso.org/obp/ui/#search/code/) of a country) to an empty `<span>`. If you want to have a squared version flag then add the class `fis` as well. For example:

```html
<span class="fi fi-gr"></span> <span class="fi fi-gr fis"></span>
```

You could also apply this to any element, but in that case you'll have to use `fib` instead of `fi` and you're set. This will add the correct background with the following CSS properties:

```css
background-size: contain;
background-position: 50%;
background-repeat: no-repeat;
```

This means the flag will appear in the middle of the element, so you will have to set the correct size manually: a 4:3 ratio, or 1:1 if you also add the `fis` class.

### Angular and other esbuild builds

Builds that copy every referenced file into one folder without a hash, such as Angular 18+ with `"outputHashing": "none"` or `"bundles"`, fail with `Two output files share the same path but have different contents: media/xx.svg`. That happens because `flags/4x3/xx.svg` and `flags/1x1/xx.svg` share a file name. Either turn on hashing for media files (`"outputHashing": "media"` or `"all"`), or use the SASS build without the square flags:

```scss
@forward "node_modules/flag-icons/sass/variables" with (
  $flag-icons-use-square: false
);
@use "node_modules/flag-icons/sass/flag-icons-base";
@use "node_modules/flag-icons/sass/flag-icons-list";
```

### Detailed flags in Safari

Safari can draw some detailed flags (for example `es`, `pt` and `mt`) with glitches at certain sizes, mostly when the `font-size` is a multiple of 12px (12px, 24px, 36px). This is a bug in Safari's SVG renderer and can't be fixed in the SVG files. Other browsers draw them correctly. If you see it, use a slightly different size, such as 13px instead of 12px, or set an explicit `width` and `height` that aren't multiples of 12. See [#1326](https://github.com/lipis/flag-icons/issues/1326).

## Country data

The package also ships [`country.json`](country.json), a list of every flag with its code, name, capital, continent, whether the code is an official ISO 3166-1 code, and the paths to its `4x3` and `1x1` SVGs.

## Development

Run `yarn` to install the dependencies after cloning the project, and then you'll be able to:

Build the `*.scss` files into `css/`

```bash
yarn build
```

Serve the demo on `localhost:8000`

```bash
yarn start
```

Check the formatting with Prettier (`yarn fix` fixes it)

```bash
yarn test
```

Optimize a flag after adding or changing it

```bash
yarn svgo flags/4x3/xx.svg
yarn ids
```

To have only specific countries in the CSS file, edit the `$flag-icons-included-countries` list in [`sass/_variables.scss`](sass/_variables.scss) and build it again.

To add or fix a flag, see [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

- This project wouldn't exist without the awesome and now deleted collection of SVG flags by [koppi](https://github.com/koppi).
- Thank you [Andrejs Abrickis](https://twitter.com/andrejsabrickis) for providing the `flag-icons` name on [npm](https://www.npmjs.com/package/flag-icons).
