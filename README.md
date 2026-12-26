# flag-icons

[![npm version](https://img.shields.io/npm/v/flag-icons)](https://www.npmjs.com/package/flag-icons)
[![npm downloads](https://img.shields.io/npm/dm/flag-icons)](https://www.npmjs.com/package/flag-icons)
[![MIT license](https://img.shields.io/npm/l/flag-icons)](LICENSE)

A curated collection of all country flags in SVG, plus the CSS to use them with a single class. Every flag comes in 4:3 and 1:1.

**[Browse and search all the flags](https://flagicons.lipis.dev)** or **[play Flag the World](https://flagicons.lipis.dev/game/)**, a game to learn them.

<p>
  <img src="flags/4x3/gr.svg" alt="Greece" width="64" />
  <img src="flags/4x3/jp.svg" alt="Japan" width="64" />
  <img src="flags/4x3/br.svg" alt="Brazil" width="64" />
  <img src="flags/4x3/ke.svg" alt="Kenya" width="64" />
  <img src="flags/4x3/ca.svg" alt="Canada" width="64" />
  <img src="flags/4x3/nz.svg" alt="New Zealand" width="64" />
  <img src="flags/4x3/in.svg" alt="India" width="64" />
  <img src="flags/4x3/za.svg" alt="South Africa" width="64" />
</p>

## Install

Install it with the package manager you use, or [download](https://github.com/lipis/flag-icons/archive/main.zip) the whole project:

```bash
npm install flag-icons
# or
yarn add flag-icons
# or
composer require lipis/flag-icons
```

Then add the CSS to your page in one of these ways.

### With a bundler

```js
import "flag-icons/css/flag-icons.min.css";
```

### From a CDN

```html
<link
  rel="stylesheet"
  href="https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.10.0/css/flag-icons.min.css"
/>
```

### With Sass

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

All the variables are in [`sass/_variables.scss`](sass/_variables.scss). Including only the flags you need keeps the CSS small.

## Usage

Add the classes `fi` and `fi-xx` to an empty `<span>`, where `xx` is the lowercase [ISO 3166-1 alpha-2 code](https://www.iso.org/obp/ui/#search/code/) of the country:

```html
<span class="fi fi-gr"></span>
<!-- square -->
<span class="fi fi-gr fis"></span>
```

| Class   | What it does                                                       |
| ------- | ------------------------------------------------------------------ |
| `fi`    | Shows the flag inline with text, as tall as the font size          |
| `fi-xx` | Picks the flag, for example `fi-gr`                                |
| `fis`   | Uses the square 1:1 flag instead of the 4:3 one                    |
| `fib`   | Use it instead of `fi` to show the flag as an element's background |

There are also flags for some regions and organizations, such as `gb-sct`, `es-ct`, `eu` and `un`. The [demo](https://flagicons.lipis.dev) lists every code.

### Size

An inline flag follows the font size, so change the `font-size` to resize it:

```html
<span class="fi fi-gr" style="font-size: 2rem"></span>
```

### As a background

Use `fib` instead of `fi` on any element, and set its size yourself. The flag is centered and scaled to fit, so use a 4:3 ratio, or 1:1 with `fis`, to avoid gaps around it:

```html
<div class="fib fi-gr" style="width: 64px; height: 48px"></div>
```

### Accessibility

Screen readers skip the flags, because they are background images. That is fine when the country name is next to the flag. When the flag stands alone, give it a name:

```html
<span class="fi fi-gr" role="img" aria-label="Greece"></span>
```

### As plain images

Every flag is also a standalone SVG, in [`flags/4x3`](flags/4x3) and [`flags/1x1`](flags/1x1), so you can use the files without the CSS:

```html
<img src="flags/4x3/gr.svg" alt="Greece" width="64" height="48" />
```

## Country data

The package also ships [`country.json`](country.json), a list of every flag:

```json
{
  "capital": "Athens",
  "code": "gr",
  "continent": "Europe",
  "flag_1x1": "flags/1x1/gr.svg",
  "flag_4x3": "flags/4x3/gr.svg",
  "iso": true,
  "name": "Greece"
}
```

`iso` is `true` when the code is an official ISO 3166-1 code.

## Troubleshooting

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

## Development

Clone the project and run `yarn` to install the dependencies. Then you can:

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
```

To have only specific countries in the CSS file, edit the `$flag-icons-included-countries` list in [`sass/_variables.scss`](sass/_variables.scss) and build it again.

## Contributing

Found a wrong flag, or want to add one? See [CONTRIBUTING.md](CONTRIBUTING.md) for what is accepted and how to do it.

## Credits

- This project wouldn't exist without the awesome and now deleted collection of SVG flags by [koppi](https://github.com/koppi).
- Thank you [Andrejs Abrickis](https://twitter.com/andrejsabrickis) for providing the `flag-icons` name on [npm](https://www.npmjs.com/package/flag-icons).
- The map in the game is made with [Natural Earth](https://www.naturalearthdata.com).

## License

[MIT](LICENSE)
