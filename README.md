![Icono — Design icons that belong together. A selection of interface and botanical icons from Kare and Filiz.](docs/icono.png)

# Icono

Icono is an agent skill for designing SVG icon families. It records decisions about the grid, shapes, colors, and visual weight so your next icon fits the set you already have.

Your coding agent draws the SVGs. A local TypeScript CLI checks the files and renders them side by side at **16, 24, 32, and 48 px** on light and dark backgrounds. The CLI needs no API key or model server.

## Explore the examples

| Collection | Style | Preview | Source |
| --- | --- | --- | --- |
| Kare | 24 geometric interface icons in duotone | [View the set](examples/kare/preview/kare.png) | [SVGs](examples/kare/icons/duotone) |
| Filiz | 12 botanical and nature icons in duotone | [View the set](examples/filiz/preview/filiz.png) | [SVGs](examples/filiz/icons/duotone) |
| Reference pack | 5 rounded outline icons | [Compare sizes](examples/reference-pack/preview/contact-sheet.png) | [SVGs](examples/reference-pack/icons/outline) |

After cloning, open `examples/filiz/preview/index.html` or `examples/kare/preview/index.html` in a browser to try different colors, sizes, and backgrounds. Click an icon to download its original SVG.

## Run your first audit

Use Node.js 24 or later and npm. Run these commands from the repository root.

```sh
git clone https://github.com/myenen/icono.git
cd icono
npm ci --prefix skill --ignore-scripts
node skill/scripts/icono.ts audit examples/filiz
node skill/scripts/icono.ts preview examples/filiz
```

The audit prints a JSON report. A successful preview writes [the contact sheet](examples/filiz/preview/contact-sheet.png) and [the audit report](examples/filiz/reports/audit.json) inside the collection.

## Design with an agent

Point your coding agent to [skill/SKILL.md](skill/SKILL.md). If your agent supports local skills, you can also copy the entire `skill/` directory into its skills directory as `icono/`. Keep the references, assets, scripts, and package files together. Install dependencies in the copied directory with `npm ci --ignore-scripts`.

Try this prompt from the repository root.

> Read skill/SKILL.md and create a new duotone set in garden-icons for a gardening app. Start with a leaf, a sprout, a flower, a pine tree, and an acorn. Use organic curves and one color at two opacities. Show me the five icons at 16 and 24 px before expanding the set.

To extend a collection, name the source and the constraints you want to preserve.

> Read skill/SKILL.md and add a fern and a cactus to garden-icons. Match the existing design rules, preserve the original SVGs, update the manifest, and show the complete set on both backgrounds.

The skill and its guides are in English. Give the agent a brief in your preferred language. The Kare and Filiz examples retain their original Turkish labels.

## Start a collection manually

Choose a new directory for each collection. These commands create the project files and empty icon directories.

```sh
# Rounded outline
node skill/scripts/icono.ts init my-icons my-icons

# Organic duotone with a botanical motif guide
node skill/scripts/icono.ts init garden-icons garden-icons --theme botanical
```

1. Review `icon-system.json` for the canvas, safe area, style, and color settings.
2. Draw each SVG in `icons/<style>/` and add its ID, family, and file path to `manifest.json`. For themed sets, include a motif and a short description of the distinctive silhouette. See the [Filiz manifest](examples/filiz/manifest.json).
3. Run `node skill/scripts/icono.ts preview garden-icons` after adding at least one icon. Check whether similar shapes remain distinct at small sizes.

## What gets checked

The CLI supports **one style per collection**. Outline uses inherited round strokes. Duotone uses two filled paths with a shared color and a lower opacity on the secondary layer. See the [SVG rules](skill/references/review.md) for the supported subset.

Automated checks cover the project schemas, duplicate IDs, file paths, allowed SVG elements and attributes, bounds, layer order, and non-empty renders. The agent or designer reviews optical balance, meaning, and family resemblance. Solid and two-tone design guidance is included, but the CLI cannot validate those styles yet.

Exit codes are `0` for success, `1` for validation errors, and `2` for usage or runtime errors.

## Tests

```sh
node --test tests/icono.test.mjs
```

## License

Icono is licensed under the [MIT License](LICENSE).
